import { pathToFileURL } from 'node:url';
import nodemailer from 'nodemailer';

import { getServerNow, readConfig } from '../config.mjs';
import { createPool } from '../db/index.mjs';

import { CLAIM_STAGE_PENDING } from './service.mjs';

export { CLAIM_STAGE_PENDING };
export const CLAIM_STAGE_SENDING = 'claim:sending';
const AMBIGUOUS_CRASH_ERROR =
  'Phiên gửi trước dừng đột ngột khi đang gửi SMTP; đánh dấu thất bại để tránh gửi trùng';

function buildEmailBody(reminder) {
  const lines = [reminder.message];
  if (
    reminder.email_location &&
    !String(reminder.message || '').toLowerCase().includes(String(reminder.email_location).toLowerCase())
  ) {
    lines.push(`Địa điểm: ${reminder.email_location}`);
  }
  return lines.join('\n');
}

function createTransport(smtp) {
  const options = {
    host: smtp.host || '127.0.0.1',
    port: Number(smtp.port || 1025),
    secure: Number(smtp.port) === 465,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000,
  };
  if (smtp.user) {
    options.auth = {
      user: smtp.user,
      pass: smtp.pass || '',
    };
  }
  return nodemailer.createTransport(options);
}

/**
 * Determines how to reconcile an orphaned reminder claim whose worker advisory lock is no longer held.
 * - `cancelled`: reminder or booking was cancelled -> clear claim without sending.
 * - `superseded`: worker crashed before SMTP (`claim:pending`) and a newer queued reminder exists for the booking -> cancel old row without sending.
 * - `retry`: worker crashed before entering SMTP (`claim:pending`) with no replacement -> clear claim so it can be retried safely.
 * - `mark_failed`: worker crashed mid-SMTP (`claim:sending`) or unknown state -> mark failed to avoid duplicate email.
 */
export function classifyOrphanedClaim({
  lastError,
  cancelledAt,
  bookingStatus,
  hasNewerQueuedReminder = false,
}) {
  if (cancelledAt || bookingStatus === 'cancelled') {
    return 'cancelled';
  }
  if (lastError === CLAIM_STAGE_PENDING) {
    return hasNewerQueuedReminder ? 'superseded' : 'retry';
  }
  return 'mark_failed';
}

async function tryAcquireReminderLock(client, reminderId) {
  const { rows } = await client.query(
    'SELECT pg_try_advisory_lock(hashtext($1)) AS locked',
    [`reminder:${reminderId}`],
  );
  return Boolean(rows[0]?.locked);
}

async function releaseReminderLock(client, reminderId) {
  await client.query(
    'SELECT pg_advisory_unlock(hashtext($1))',
    [`reminder:${reminderId}`],
  );
}

/**
 * Reconciles orphaned in-flight claims left behind by crashed workers without touching live workers.
 */
export async function reconcileOrphanedClaims(client, now = new Date()) {
  const { rows: claimedRows } = await client.query(
    `SELECT r.id, r.last_error, r.cancelled_at, b.status AS booking_status
     FROM reminders r
     JOIN bookings b ON b.code = r.booking_code
     WHERE r.email_status = 'queued' AND r.claiming_at IS NOT NULL
     ORDER BY r.claiming_at ASC, r.id ASC`,
  );

  let released = 0;
  let superseded = 0;
  let markedFailed = 0;

  for (const row of claimedRows) {
    const locked = await tryAcquireReminderLock(client, row.id);
    if (!locked) {
      // Another live dispatcher holds this reminder's session lock.
      continue;
    }

    try {
      const { rows: freshRows } = await client.query(
        `SELECT r.id, r.email_status, r.claiming_at, r.last_error, r.cancelled_at,
                b.status AS booking_status,
                EXISTS (
                  SELECT 1
                  FROM reminders newer
                  WHERE newer.booking_code = r.booking_code
                    AND newer.id <> r.id
                    AND newer.email_status IN ('queued', 'sent')
                    AND newer.cancelled_at IS NULL
                    AND newer.created_at >= r.created_at
                ) AS has_newer_queued
         FROM reminders r
         JOIN bookings b ON b.code = r.booking_code
         WHERE r.id = $1`,
        [row.id],
      );
      const fresh = freshRows[0];
      if (!fresh || fresh.email_status !== 'queued' || !fresh.claiming_at) {
        continue;
      }

      const action = classifyOrphanedClaim({
        lastError: fresh.last_error,
        cancelledAt: fresh.cancelled_at,
        bookingStatus: fresh.booking_status,
        hasNewerQueuedReminder: Boolean(fresh.has_newer_queued),
      });

      if (action === 'superseded') {
        await client.query(
          `UPDATE reminders
           SET cancelled_at = $2, claiming_at = NULL, last_error = NULL
           WHERE id = $1 AND email_status = 'queued' AND claiming_at IS NOT NULL`,
          [fresh.id, now],
        );
        superseded += 1;
      } else if (action === 'retry' || action === 'cancelled') {
        await client.query(
          `UPDATE reminders
           SET claiming_at = NULL, last_error = NULL
           WHERE id = $1 AND email_status = 'queued' AND claiming_at IS NOT NULL`,
          [fresh.id],
        );
        released += 1;
      } else {
        await client.query(
          `UPDATE reminders
           SET email_status = 'failed', claiming_at = NULL, last_error = $2
           WHERE id = $1 AND email_status = 'queued' AND claiming_at IS NOT NULL`,
          [fresh.id, AMBIGUOUS_CRASH_ERROR],
        );
        markedFailed += 1;
      }
    } finally {
      await releaseReminderLock(client, row.id);
    }
  }

  return { released, superseded, markedFailed };
}

/**
 * Claims at most one due, non-cancelled reminder while holding its session advisory lock.
 */
async function claimNextDueReminder(client, now, skippedIds = []) {
  await client.query('BEGIN');
  let lockedId = null;
  try {
    const { rows } = await client.query(
      `SELECT r.id, r.booking_code, r.customer_id, r.message, r.email_subject, r.email_location
       FROM reminders r
       JOIN bookings b ON b.code = r.booking_code
       WHERE r.email_status = 'queued'
         AND r.cancelled_at IS NULL
         AND r.claiming_at IS NULL
         AND r.send_at <= $1
         AND b.status <> 'cancelled'
         AND NOT (r.id = ANY($2::text[]))
       ORDER BY r.send_at ASC, r.id ASC
       LIMIT 1
       FOR UPDATE OF r SKIP LOCKED`,
      [now, skippedIds],
    );

    const candidate = rows[0];
    if (!candidate) {
      await client.query('COMMIT');
      return { reminder: null, skippedId: null };
    }

    const locked = await tryAcquireReminderLock(client, candidate.id);
    if (!locked) {
      await client.query('COMMIT');
      return { reminder: null, skippedId: candidate.id };
    }
    lockedId = candidate.id;

    await client.query(
      `UPDATE reminders
       SET claiming_at = $2, last_error = $3
       WHERE id = $1`,
      [candidate.id, now, CLAIM_STAGE_PENDING],
    );
    await client.query('COMMIT');
    return { reminder: candidate, skippedId: null };
  } catch (error) {
    await client.query('ROLLBACK');
    if (lockedId) {
      await releaseReminderLock(client, lockedId).catch(() => {});
    }
    throw error;
  }
}

/**
 * Atomically claims due queued reminders one-by-one in PostgreSQL and dispatches them via SMTP.
 */
export async function dispatchDueReminders(options = {}) {
  const config = options.config ?? readConfig();
  if (!config.databaseUrl && !options.db) {
    throw new Error('Missing required DATABASE_URL environment variable.');
  }

  const ownsPool = !options.db;
  const pool = options.db ?? createPool(config.databaseUrl);
  const now = getServerNow(config);
  const transport = options.transport ?? createTransport(config.smtp);
  const mailFrom = config.smtp.from || 'studio@gradstudio.test';

  let claimedCount = 0;
  let sentCount = 0;
  let failedCount = 0;
  let skippedCancelled = 0;

  const client = await pool.connect();
  try {
    await reconcileOrphanedClaims(client, now);

    const skippedIds = [];
    while (true) {
      const { reminder, skippedId } = await claimNextDueReminder(client, now, skippedIds);
      if (skippedId) {
        skippedIds.push(skippedId);
        continue;
      }
      if (!reminder) {
        break;
      }

      claimedCount += 1;
      try {
        const { rows: userRows } = await client.query(
          'SELECT email, name FROM users WHERE id = $1',
          [reminder.customer_id],
        );
        const recipient = userRows[0];

        if (!recipient?.email) {
          await client.query(
            `UPDATE reminders
             SET email_status = 'failed', claiming_at = NULL, last_error = $2
             WHERE id = $1`,
            [reminder.id, 'Không tìm thấy email khách hàng'],
          );
          failedCount += 1;
          continue;
        }

        // Re-check cancellation right before SMTP and transition claim:pending -> claim:sending.
        const { rowCount: readyToSend } = await client.query(
          `UPDATE reminders r
           SET last_error = $2
           FROM bookings b
           WHERE r.id = $1
             AND b.code = r.booking_code
             AND r.email_status = 'queued'
             AND r.cancelled_at IS NULL
             AND r.claiming_at IS NOT NULL
             AND b.status <> 'cancelled'`,
          [reminder.id, CLAIM_STAGE_SENDING],
        );

        if (readyToSend === 0) {
          await client.query(
            `UPDATE reminders
             SET claiming_at = NULL, last_error = NULL
             WHERE id = $1 AND email_status = 'queued'`,
            [reminder.id],
          );
          skippedIds.push(reminder.id);
          skippedCancelled += 1;
          continue;
        }

        try {
          await transport.sendMail({
            from: mailFrom,
            to: recipient.email,
            subject: reminder.email_subject,
            text: buildEmailBody(reminder),
          });
          await client.query(
            `UPDATE reminders
             SET email_status = 'sent', sent_at = $2, claiming_at = NULL, last_error = NULL
             WHERE id = $1`,
            [reminder.id, now],
          );
          sentCount += 1;
        } catch (error) {
          const reason = String(error?.message || 'Lỗi gửi email SMTP').slice(0, 500);
          await client.query(
            `UPDATE reminders
             SET email_status = 'failed', claiming_at = NULL, last_error = $2
             WHERE id = $1`,
            [reminder.id, reason],
          );
          failedCount += 1;
        }
      } finally {
        await releaseReminderLock(client, reminder.id);
      }
    }

    return {
      claimed: claimedCount,
      sent: sentCount,
      failed: failedCount,
      skippedCancelled,
    };
  } finally {
    client.release();
    if (!options.transport && typeof transport.close === 'function') {
      transport.close();
    }
    if (ownsPool) {
      await pool.end();
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  dispatchDueReminders()
    .then((summary) => {
      console.log(
        `Dispatched reminders: claimed=${summary.claimed}, sent=${summary.sent}, failed=${summary.failed}`,
      );
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
