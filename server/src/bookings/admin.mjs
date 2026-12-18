import { inspectSchedule, requireFreeSchedule, validateSchedule } from '../availability/service.mjs';
import { getServerNow } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import { createJobsForBooking } from '../jobs/service.mjs';
import { asPlainObject } from '../validation.mjs';
import { hasCompatibleMakeup, hasMakeupExtra } from './catalog.mjs';
import { lockBooking, readBooking, readBookingGuards, readBookingSlots } from './records.mjs';
import { lockScheduleResources, reserveBookingResources } from './reservations.mjs';

function requireAllowed(reason, retryAt = null) {
  if (reason) {
    throw new AppError(409, 'CONFLICT', reason, { details: retryAt ? { retryAt } : null });
  }
}

function validateServiceScope(booking, current, items) {
  const needsMakeup =
    booking.requires_makeup ||
    hasMakeupExtra(booking.extras.map((extra) => extra.id)) ||
    current.some((item) => item.kind === 'makeup');
  const kinds = new Set(items.map((item) => item.kind));
  if (
    kinds.size !== items.length ||
    !kinds.has('shoot') ||
    current.length !== items.length ||
    current.some((item) => !kinds.has(item.kind)) ||
    items.length !== (needsMakeup ? 2 : 1) ||
    (needsMakeup && !hasCompatibleMakeup(items))
  ) {
    throw new AppError(409, 'CONFLICT', 'Lịch mới phải giữ đúng phạm vi chụp và makeup của booking.');
  }
}

function sameSchedule(previous, schedule) {
  return (
    previous.date === schedule.date &&
    previous.items.length === schedule.items.length &&
    previous.items.every((slot) =>
      schedule.items.some(
        (item) =>
          item.kind === slot.kind &&
          item.start === slot.start &&
          item.end === slot.end &&
          item.staffId === slot.staffId &&
          item.roomId === slot.roomId,
      ),
    )
  );
}

async function writeSchedule(db, code, date, items) {
  await db.query('UPDATE bookings SET shoot_date = $2 WHERE code = $1', [code, date]);
  for (const item of items) {
    await db.query(
      'UPDATE booking_items SET start_time = $2, end_time = $3, staff_id = $4, room_id = $5 WHERE id = $1',
      [item.id, item.start, item.end, item.staffId, item.roomId],
    );
    await db.query(
      `UPDATE jobs SET shoot_date = $3, start_time = $4, end_time = $5, staff_id = $6, room_id = $7,
                       booking_item_id = $8
       WHERE booking_code = $1 AND kind = $2`,
      [code, item.kind, date, item.start, item.end, item.staffId, item.roomId, item.id],
    );
  }
}

export async function rescheduleBooking(pool, config, code, body, enqueueReminderForBooking) {
  return withTransaction(pool, async (db) => {
    const row = await lockBooking(db, code);
    const guards = await readBookingGuards(db, row, getServerNow(config));
    requireAllowed(guards.rescheduleBlockedReason, guards.paymentRetryAt);
    const schedule = await validateSchedule(db, body);
    const previous = { date: row.date, items: await readBookingSlots(db, code) };
    validateServiceScope(row, previous.items, schedule.items);
    const items = schedule.items.map((item) => ({
      ...item,
      id: previous.items.find((slot) => slot.kind === item.kind).id,
    }));

    const recovering = row.status === 'awaiting_deposit' && row.payment_status === 'deposit_paid';
    if (sameSchedule(previous, schedule) && !recovering) {
      const { booking } = await readBooking(db, code);
      return { booking };
    }

    if (recovering) {
      const { rowCount } = await db.query(
        "SELECT id FROM payments WHERE booking_code = $1 AND kind = 'deposit' AND status = 'succeeded' LIMIT 1",
        [code],
      );
      if (!rowCount) throw new AppError(409, 'CONFLICT', 'Booking chưa có giao dịch cọc đã xác minh.');
    }

    const occupiesSlot = recovering || row.status === 'booked';
    if (occupiesSlot) {
      if (typeof enqueueReminderForBooking !== 'function') {
        throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Chưa kết nối bộ lập nhắc lịch của studio.');
      }
      const reserved = await reserveBookingResources(db, code, schedule.date, { items, previous });
      if (!reserved.ok) {
        const { suggestions } = await inspectSchedule(db, schedule, code);
        const { message, clashes } = reserved.reservationFailure;
        throw new AppError(409, 'CLASH', message, { details: { clashes, suggestions } });
      }
      await writeSchedule(db, code, schedule.date, items);
      await db.query("UPDATE bookings SET status = 'booked', reservation_failure = NULL WHERE code = $1", [code]);
      await createJobsForBooking(db, code);
      await enqueueReminderForBooking(db, code);
    } else {
      await lockScheduleResources(db, [previous, schedule]);
      await requireFreeSchedule(db, schedule, code);
      await writeSchedule(db, code, schedule.date, items);
    }
    const { booking } = await readBooking(db, code);
    return { booking };
  });
}

export async function cancelBooking(pool, config, code, value) {
  const body = asPlainObject(value);
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (reason.length < 5 || reason.length > 500) {
    throw validationError({ reason: 'Lý do hủy phải có từ 5 đến 500 ký tự' });
  }
  return withTransaction(pool, async (db) => {
    const row = await lockBooking(db, code);
    const now = getServerNow(config);
    const guards = await readBookingGuards(db, row, now);
    requireAllowed(guards.cancelBlockedReason, guards.paymentRetryAt);
    await lockScheduleResources(db, [{ date: row.date, items: await readBookingSlots(db, code) }]);
    await db.query('DELETE FROM resource_reservations WHERE booking_code = $1', [code]);
    await db.query(
      "UPDATE reminders SET cancelled_at = $2 WHERE booking_code = $1 AND email_status = 'queued' AND cancelled_at IS NULL",
      [code, now],
    );
    await db.query(
      "UPDATE bookings SET status = 'cancelled', cancelled_reason = $2, cancelled_at = $3 WHERE code = $1",
      [code, reason, now],
    );
    const { booking } = await readBooking(db, code);
    return { booking };
  });
}

export async function saveFinalLink(pool, config, code, value) {
  const { url } = asPlainObject(value);
  const parsed = typeof url === 'string' ? URL.parse(url) : null;
  if (!parsed || !/^https:\/\//i.test(url) || /\s/.test(url) || parsed.protocol !== 'https:' || url.length > 500) {
    throw validationError({ url: 'Link ảnh phải là URL HTTPS tối đa 500 ký tự' });
  }
  return withTransaction(pool, async (db) => {
    const row = await lockBooking(db, code);
    const guards = await readBookingGuards(db, row, getServerNow(config));
    requireAllowed(guards.finalLinkBlockedReason);
    await db.query('UPDATE bookings SET final_link = $2 WHERE code = $1', [code, url]);
    const { booking } = await readBooking(db, code);
    return { booking };
  });
}
