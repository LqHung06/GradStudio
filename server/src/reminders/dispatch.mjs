import { pathToFileURL } from 'node:url';
import nodemailer from 'nodemailer';

import { getServerNow, readConfig } from '../config.mjs';
import { createPool } from '../db/index.mjs';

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
 * Atomically claims due queued reminders in PostgreSQL and dispatches them via SMTP.
 */
export async function dispatchDueReminders(options = {}) {
  const config = options.config ?? readConfig();
  if (!config.databaseUrl) {
    throw new Error('Missing required DATABASE_URL environment variable.');
  }

  const ownsPool = !options.db;
  const pool = options.db ?? createPool(config.databaseUrl);
  const now = getServerNow(config);
  const transport = options.transport ?? createTransport(config.smtp);
  const mailFrom = config.smtp.from || 'studio@gradstudio.test';

  let sentCount = 0;
  let failedCount = 0;

  try {
    const { rows: claimed } = await pool.query(
      `UPDATE reminders r
       SET claiming_at = $1
       FROM (
         SELECT r2.id
         FROM reminders r2
         JOIN bookings b ON b.code = r2.booking_code
         WHERE r2.email_status = 'queued'
           AND r2.cancelled_at IS NULL
           AND r2.claiming_at IS NULL
           AND r2.send_at <= $1
           AND b.status <> 'cancelled'
         ORDER BY r2.send_at ASC, r2.id ASC
         FOR UPDATE OF r2 SKIP LOCKED
       ) due
       WHERE r.id = due.id
       RETURNING r.id, r.booking_code, r.customer_id, r.message, r.email_subject, r.email_location`,
      [now],
    );

    for (const reminder of claimed) {
      const { rows: userRows } = await pool.query(
        'SELECT email, name FROM users WHERE id = $1',
        [reminder.customer_id],
      );
      const recipient = userRows[0];

      if (!recipient?.email) {
        await pool.query(
          `UPDATE reminders
           SET email_status = 'failed', claiming_at = NULL, last_error = $2
           WHERE id = $1`,
          [reminder.id, 'Không tìm thấy email khách hàng'],
        );
        failedCount += 1;
        continue;
      }

      try {
        await transport.sendMail({
          from: mailFrom,
          to: recipient.email,
          subject: reminder.email_subject,
          text: buildEmailBody(reminder),
        });
        await pool.query(
          `UPDATE reminders
           SET email_status = 'sent', sent_at = $2, claiming_at = NULL, last_error = NULL
           WHERE id = $1`,
          [reminder.id, now],
        );
        sentCount += 1;
      } catch (error) {
        const reason = String(error?.message || 'Lỗi gửi email SMTP').slice(0, 500);
        await pool.query(
          `UPDATE reminders
           SET email_status = 'failed', claiming_at = NULL, last_error = $2
           WHERE id = $1`,
          [reminder.id, reason],
        );
        failedCount += 1;
      }
    }

    return { claimed: claimed.length, sent: sentCount, failed: failedCount };
  } finally {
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
      console.log(`Dispatched reminders: claimed=${summary.claimed}, sent=${summary.sent}, failed=${summary.failed}`);
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
