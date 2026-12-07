import { randomUUID } from 'node:crypto';

import {
  findResourceClashes, loadResources, readBusyIntervals, resourcesForItem,
} from '../availability/service.mjs';
import { readBookingSlots } from './records.mjs';

// The caller holds the booking row. Payment confirmation and G10 share this key order.
export async function lockScheduleResources(db, schedules) {
  const keys = new Set();
  for (const { date, items } of schedules) {
    for (const item of items) {
      for (const { type, id } of resourcesForItem(item)) keys.add(`${type}:${id}:${date}`);
    }
  }
  for (const key of [...keys].sort()) {
    await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [key]);
  }
}

// Only call for an already verified deposit or a move of a previously booked slot.
export async function reserveBookingResources(db, code, date, { items: proposedItems, previous } = {}) {
  const items = proposedItems ?? await readBookingSlots(db, code);
  const affected = previous ? [previous, { date, items }] : [{ date, items }];
  await lockScheduleResources(db, affected);
  const resources = await loadResources(db);
  const busy = await readBusyIntervals(db, date, code);
  const clashes = findResourceClashes(items, resources, busy);
  if (clashes.length) {
    return {
      ok: false,
      reservationFailure: { message: 'Khung giờ vừa có người đặt. Studio sẽ liên hệ bạn', clashes },
    };
  }

  await db.query('DELETE FROM resource_reservations WHERE booking_code = $1', [code]);
  for (const item of items) {
    for (const { type, id } of resourcesForItem(item)) {
      await db.query(
        `INSERT INTO resource_reservations (id, booking_code, booking_item_id, resource_type,
                                             resource_id, shoot_date, start_time, end_time)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [`res-${randomUUID()}`, code, item.id, type, id, date, item.start, item.end],
      );
    }
  }
  return { ok: true, reservationFailure: null };
}
