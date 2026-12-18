import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expectError, startTv3Test } from './support/tv3.mjs';
import {
  agreedItems,
  makeup,
  paymentNow,
  readJobs,
  seedBooking,
  seedPayment,
  shoot,
  sunday,
} from './support/tv3-fixtures.mjs';

const cancellation = { reason: 'Khách xin hủy vì đổi kế hoạch.' };
const movedSchedule = {
  date: sunday,
  items: [makeup('15:00', '16:00'), shoot('16:00', '18:00')],
};

async function ageToDeadline(db, payment) {
  // The app clock is fixed. Give this pending fixture a deadline equal to that clock.
  const { rowCount } = await db.query(
    `UPDATE payments SET created_at = $2::timestamptz - INTERVAL '15 minutes', expires_at = $2
     WHERE id = $1`,
    [payment.id, paymentNow],
  );
  assert.equal(rowCount, 1);
}

function assertRetryAt(error, payment) {
  assert.equal(Date.parse(error.details?.retryAt), Date.parse(payment.expiresAt));
}

test('R7 a pending deposit locks both reschedule and cancel up to the deadline', async (t) => {
  const { db, request } = await startTv3Test(t);
  const payment = await seedPayment(db, { id: 'PAY-30', code: 'GS-1023' });
  const path = '/api/bookings/GS-1023';
  const lockedMove = expectError(await request('thao', 'PATCH', path, 409, movedSchedule), 'CONFLICT');
  assertRetryAt(lockedMove, payment);
  const lockedCancel = expectError(await request('thao', 'POST', `${path}/cancel`, 409, cancellation), 'CONFLICT');
  assertRetryAt(lockedCancel, payment);

  const unchanged = await request('customer2', 'GET', path, 200);
  assert.equal(unchanged.booking.status, 'awaiting_deposit');
  assert.deepEqual(
    unchanged.booking.items.map((item) => item.start),
    ['13:00', '14:00'],
  );

  await ageToDeadline(db, payment);
  const moved = await request('thao', 'PATCH', path, 200, movedSchedule);
  assert.equal(moved.booking.code, 'GS-1023');
  assert.equal(moved.booking.status, 'awaiting_deposit');
  assert.equal(moved.booking.paymentStatus, 'unpaid');
  assert.deepEqual(
    moved.booking.items.map((item) => item.start),
    ['15:00', '16:00'],
  );
  const cancelled = await request('thao', 'POST', `${path}/cancel`, 200, cancellation);
  assert.equal(cancelled.booking.status, 'cancelled');
  assert.equal(cancelled.booking.paymentStatus, 'unpaid');
  const { rows } = await db.query('SELECT amount FROM payments WHERE id = $1', [payment.id]);
  assert.deepEqual(rows, [{ amount: 540000 }]);
});

test('R7 a done shoot remains the primary reason while the 70% attempt supplies retryAt', async (t) => {
  const { db, request } = await startTv3Test(t);
  await seedBooking(db, {
    code: 'GS-1017',
    conversationId: 'c-linh-1017',
    customerId: 'u-linh',
    date: '2026-10-17',
    items: agreedItems,
    booked: true,
    progress: { makeup: { status: 'done' }, shoot: { status: 'done' } },
  });
  await seedPayment(db, {
    id: 'PAY-1017-1',
    code: 'GS-1017',
    status: 'succeeded',
    createdAt: '2026-10-16T13:00:00+07:00',
    expiresAt: '2026-10-16T13:15:00+07:00',
  });
  await db.query(
    `INSERT INTO photos (id, booking_code, storage_key, mime_type, size_bytes, alt, uploaded_by)
     VALUES ($1, $2, $3, 'image/png', 100, $4, $5)`,
    ['ph-1017-01', 'GS-1017', 'fixture-preview.png', 'Ảnh xem trước số 1', 'u-tuan'],
  );
  await db.query('INSERT INTO photo_selections (booking_code, photo_id, position) VALUES ($1, $2, 0)', [
    'GS-1017',
    'ph-1017-01',
  ]);
  const payment = await seedPayment(db, {
    id: 'PAY-70',
    code: 'GS-1017',
    kind: 'remaining',
    amount: 1260000,
  });
  const path = '/api/bookings/GS-1017';
  const heldMove = expectError(await request('thao', 'PATCH', path, 409, movedSchedule), 'CONFLICT');
  assert.equal(heldMove.message, 'Việc chụp ảnh đã bắt đầu hoặc đã hoàn thành.');
  assertRetryAt(heldMove, payment);
  const heldCancel = expectError(await request('thao', 'POST', `${path}/cancel`, 409, cancellation), 'CONFLICT');
  assert.match(heldCancel.message, /đang thanh toán/iu);
  assertRetryAt(heldCancel, payment);

  await ageToDeadline(db, payment);
  const stillBlocked = expectError(await request('thao', 'PATCH', path, 409, movedSchedule), 'CONFLICT');
  assert.equal(stillBlocked.message, heldMove.message);
  assert.equal(stillBlocked.details, null);
  const eligibleMove = await request('thao', 'PATCH', '/api/bookings/GS-1023', 200, movedSchedule);
  assert.equal(eligibleMove.booking.code, 'GS-1023');
  const cancelled = await request('thao', 'POST', `${path}/cancel`, 200, cancellation);
  assert.equal(cancelled.booking.status, 'cancelled');
  assert.equal(cancelled.booking.paymentStatus, 'deposit_paid');
});

test('R7 reschedule changes scheduled job assignments without losing their IDs or progress', async (t) => {
  const { db, request } = await startTv3Test(t);
  await db.query('UPDATE jobs SET status = $2, note = $3 WHERE id = $1', [
    'J-GS-1021-makeup',
    'in_progress',
    'Đã chuẩn bị bàn makeup.',
  ]);
  await db.query('UPDATE jobs SET note = $2 WHERE id = $1', ['J-GS-1021-shoot', 'Mang đèn dự phòng.']);
  const before = await readJobs(db, 'GS-1021');
  const previous = Object.fromEntries(before.map((job) => [job.kind, job]));
  assert.equal(before.length, 3);

  const schedule = { date: sunday, items: [makeup('13:00', '17:00'), shoot('13:00', '17:00')] };
  const { booking } = await request('thao', 'PATCH', '/api/bookings/GS-1021', 200, schedule);
  assert.equal(booking.code, 'GS-1021');
  assert.equal(booking.status, 'booked');
  assert.equal(booking.date, sunday);
  assert.equal(booking.items.find((item) => item.kind === 'shoot').staff.id, 'u-tuan');

  assert.deepEqual(await readJobs(db, 'GS-1021'), [
    previous.edit,
    { ...previous.makeup, date: sunday, start: '13:00', end: '17:00' },
    { ...previous.shoot, date: sunday, start: '13:00', end: '17:00', roomId: 'r-b', staffId: 'u-tuan' },
  ]);
});

test('S4 Admin booking detail preserves the three reconciliation reasons from the payment records', async (t) => {
  const { db, request } = await startTv3Test(t);
  const code = 'GS-1023';
  const createdAt = '2026-10-23T13:00:00+07:00';
  const expiresAt = '2026-10-23T13:15:00+07:00';
  const gatewayPayAt = '2026-10-23T13:04:00+07:00';
  const fixtures = [
    ['PAY-RECEIPT-1', '82000003', '2026-10-23T13:17:00+07:00', 'received_after_expiry', 'Nhận sau hạn'],
    ['PAY-RECEIPT-2', '82000004', '2026-10-23T13:07:00+07:00', 'received_after_cancel', 'Nhận sau khi hủy'],
    [
      'PAY-RECEIPT-3',
      '82000005',
      '2026-10-23T13:05:00+07:00',
      'received_for_superseded_attempt',
      'Thực thu lượt cũ đã bị thay thế',
    ],
  ];
  await db.query('UPDATE bookings SET status = $1, cancelled_at = $2 WHERE code = $3', [
    'cancelled',
    '2026-10-23T13:06:00+07:00',
    code,
  ]);
  for (const [id, transactionNo, receivedAt, , label] of fixtures) {
    await seedPayment(db, { id, code, status: 'failed', createdAt, expiresAt });
    await db.query(
      `INSERT INTO late_payment_receipts (id, payment_id, booking_code, kind, amount, gateway_tx_id,
         gateway_paid_at, received_at, expires_at, status_label)
       VALUES ($1, $1, $2, 'deposit', 540000, $3, $4, $5, $6, $7)`,
      [id, code, transactionNo, gatewayPayAt, receivedAt, expiresAt, label],
    );
  }

  const path = `/api/bookings/${code}`;
  const admin = await request('thao', 'GET', path, 200);
  assert.equal(admin.booking.status, 'cancelled');
  assert.equal(admin.booking.paymentStatus, 'unpaid');
  assert.equal(admin.lateCaptures.length, fixtures.length);
  const byPayment = new Map(admin.lateCaptures.map((entry) => [entry.paymentId, entry]));
  for (const [id, gatewayTransactionNo, receivedAt, status, label] of fixtures) {
    const entry = byPayment.get(id);
    assert.ok(entry, `Missing Admin receipt for ${id}`);
    assert.equal(entry.kind, 'deposit');
    assert.equal(Date.parse(entry.expiresAt), Date.parse(expiresAt));
    assert.deepEqual(entry.lateCapture, {
      status,
      label,
      amount: 540000,
      gatewayTransactionNo,
      gatewayPayDate: '20261023130400',
      receivedAt: entry.lateCapture.receivedAt,
    });
    assert.equal(Date.parse(entry.lateCapture.receivedAt), Date.parse(receivedAt));
  }

  const customer = await request('customer2', 'GET', path, 200);
  assert.equal(customer.booking.code, code);
  assert.equal(Object.hasOwn(customer, 'lateCaptures'), false);
});
