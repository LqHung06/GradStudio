import { randomUUID } from 'node:crypto';

import { formatIsoPlus07 } from '../config.mjs';
import { AppError } from '../errors.mjs';
import { loadSettings } from '../settings/routes.mjs';

export const CLAIM_STAGE_PENDING = 'claim:pending';

function formatDateVn(isoDate) {
  const [year, month, day] = String(isoDate).split('-');
  if (!year || !month || !day) return String(isoDate);
  return `${day}/${month}/${year}`;
}

/**
 * Computes reminder schedule and copy from booking items and lead hours (UTC+7).
 */
export function computeReminderPlan({ bookingCode, shootDate, items, reminderHoursBefore }) {
  const validItems = (items || []).filter(
    (item) => item && (item.kind === 'makeup' || item.kind === 'shoot') && item.startTime && item.endTime,
  );
  if (validItems.length === 0) {
    throw new AppError(409, 'CONFLICT', 'Booking chưa có lịch hợp lệ để tạo nhắc lịch');
  }

  const ordered = [...validItems].sort((a, b) => {
    if (a.startTime !== b.startTime) {
      return a.startTime.localeCompare(b.startTime);
    }
    if (a.kind === b.kind) return 0;
    return a.kind === 'makeup' ? -1 : 1;
  });

  const makeupItem = ordered.find((item) => item.kind === 'makeup') ?? null;
  const shootItem = ordered.find((item) => item.kind === 'shoot') ?? null;
  const earliest = makeupItem ?? shootItem ?? ordered[0];

  const earliestStartIso = `${shootDate}T${earliest.startTime}:00+07:00`;
  const earliestStart = new Date(earliestStartIso);
  if (Number.isNaN(earliestStart.getTime())) {
    throw new AppError(409, 'CONFLICT', 'Mốc thời gian lịch chụp không hợp lệ');
  }

  const leadHours = Number(reminderHoursBefore) || 24;
  const sendAt = new Date(earliestStart.getTime() - leadHours * 60 * 60 * 1000);

  const emailLocation = shootItem?.roomName || makeupItem?.roomName || 'GradStudio';
  const dateVn = formatDateVn(shootDate);
  const milestoneParts = ordered.map((item) => {
    if (item.kind === 'makeup') {
      return `make-up ${item.startTime}–${item.endTime}`;
    }
    return item.roomName
      ? `chụp ${item.startTime}–${item.endTime} tại ${item.roomName}`
      : `chụp ${item.startTime}–${item.endTime}`;
  });

  const message = `Nhắc lịch ${bookingCode} ngày ${dateVn}: ${milestoneParts.join(', ')}. Địa điểm: ${emailLocation}.`;
  const emailSubject = `[GradStudio] Nhắc lịch chụp ${bookingCode} ngày ${dateVn}`;

  return {
    earliestKind: earliest.kind,
    earliestStart,
    earliestStartIso,
    sendAt,
    sendAtIso: formatIsoPlus07(sendAt),
    message,
    emailSubject,
    emailLocation,
  };
}

/**
 * Idempotently creates or updates the active queued reminder for a booking inside a transaction.
 */
export async function enqueueReminderForBooking(client, bookingCode) {
  const { rows: bookingRows } = await client.query(
    `SELECT code, customer_id, TO_CHAR(shoot_date, 'YYYY-MM-DD') AS shoot_date
     FROM bookings
     WHERE code = $1`,
    [bookingCode],
  );
  const booking = bookingRows[0];
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
  }

  const { rows: itemRows } = await client.query(
    `SELECT bi.kind, bi.start_time, bi.end_time, r.name AS room_name
     FROM booking_items bi
     LEFT JOIN rooms r ON r.id = bi.room_id
     WHERE bi.booking_code = $1
     ORDER BY bi.position ASC, bi.id ASC`,
    [bookingCode],
  );

  const settings = await loadSettings(client);
  const plan = computeReminderPlan({
    bookingCode: booking.code,
    shootDate: booking.shoot_date,
    items: itemRows.map((row) => ({
      kind: row.kind,
      startTime: row.start_time,
      endTime: row.end_time,
      roomName: row.room_name ?? null,
    })),
    reminderHoursBefore: settings.reminderHoursBefore,
  });

  // Lock queued rows before deciding which reminder to reuse or cancel. This
  // serializes the decision with the dispatcher's transition into SMTP.
  const { rows: queuedReminders } = await client.query(
    `SELECT id, claiming_at
     FROM reminders
     WHERE booking_code = $1
       AND email_status = 'queued'
       AND cancelled_at IS NULL
     ORDER BY created_at DESC, id DESC
     FOR UPDATE`,
    [booking.code],
  );
  await client.query(
    `UPDATE reminders
     SET cancelled_at = NOW(), claiming_at = NULL, last_error = NULL
     WHERE booking_code = $1
       AND email_status = 'queued'
       AND cancelled_at IS NULL
       AND claiming_at IS NOT NULL
       AND last_error = $2`,
    [booking.code, CLAIM_STAGE_PENDING],
  );

  const reusable = queuedReminders.find(({ claiming_at: claimingAt }) => claimingAt === null);
  if (reusable) {
    const { rows: updated } = await client.query(
      `UPDATE reminders
       SET earliest_kind = $2,
           earliest_start = $3,
           send_at = $4,
           message = $5,
           email_subject = $6,
           email_location = $7
       WHERE id = $1
       RETURNING id, booking_code, send_at, email_status, message`,
      [
        reusable.id,
        plan.earliestKind,
        plan.earliestStart,
        plan.sendAt,
        plan.message,
        plan.emailSubject,
        plan.emailLocation,
      ],
    );
    return formatReminder(updated[0]);
  }

  const id = `rm-${randomUUID().slice(0, 12)}`;
  const { rows: inserted } = await client.query(
    `INSERT INTO reminders (
       id, booking_code, customer_id, earliest_kind, earliest_start,
       send_at, message, email_subject, email_location, email_status
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'queued')
     RETURNING id, booking_code, send_at, email_status, message`,
    [
      id,
      booking.code,
      booking.customer_id,
      plan.earliestKind,
      plan.earliestStart,
      plan.sendAt,
      plan.message,
      plan.emailSubject,
      plan.emailLocation,
    ],
  );
  return formatReminder(inserted[0]);
}

export function formatReminder(row) {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    sendAt: formatIsoPlus07(row.send_at),
    channels: ['email', 'account'],
    emailStatus: row.email_status,
    text: row.message,
  };
}

/**
 * Strictly read-only query of a customer's visible (non-cancelled) reminders.
 */
export async function listCustomerReminders(pool, customerId) {
  const { rows } = await pool.query(
    `SELECT id, booking_code, send_at, email_status, message
     FROM reminders
     WHERE customer_id = $1 AND cancelled_at IS NULL
     ORDER BY send_at DESC, created_at DESC, id ASC`,
    [customerId],
  );
  return rows.map(formatReminder);
}
