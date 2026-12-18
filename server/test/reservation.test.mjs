import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';

import { expectError, startTv3Test } from './support/tv3.mjs';
import {
  agreedItems,
  makeup,
  readJobs,
  readReminders,
  seedBooking,
  seedPayment,
  shoot,
  sunday,
} from './support/tv3-fixtures.mjs';

function confirmedCapture(attempt, merchant, secret, transactionNo) {
  const signed = new URLSearchParams({
    vnp_Amount: String(attempt.amount * 100),
    vnp_BankCode: 'NCB',
    vnp_CardType: 'ATM',
    vnp_OrderInfo: `Coc30-${attempt.gatewayRef}`,
    vnp_PayDate: '20261023140000',
    vnp_ResponseCode: '00',
    vnp_TmnCode: merchant,
    vnp_TransactionNo: transactionNo,
    vnp_TransactionStatus: '00',
    vnp_TxnRef: attempt.gatewayRef,
  });
  signed.sort();
  const vnp_SecureHash = createHmac('sha512', secret).update(signed.toString()).digest('hex');
  return { params: { ...Object.fromEntries(signed), vnp_SecureHash } };
}

test('R4 two timely deposits compete for one slot and G10 recovers the loser under the same code', async (t) => {
  const { db, request, merchant, gatewaySecret } = await startTv3Test(t);
  await seedBooking(db, {
    code: 'GS-1024',
    conversationId: 'c-linh',
    customerId: 'u-linh',
    date: sunday,
    items: agreedItems,
    extraIds: ['ex-makeup', 'ex-costume'],
    editorId: 'u-ha',
  });
  const contenders = [
    { code: 'GS-1023', as: 'customer2', transactionNo: '82000001' },
    { code: 'GS-1024', as: 'linh', transactionNo: '82000002' },
  ];
  const codes = contenders.map(({ code }) => code);
  const attempts = await Promise.all(contenders.map(({ code }) => seedPayment(db, { id: `PAY-${code}`, code })));

  const reservations = 'SELECT booking_code FROM resource_reservations WHERE booking_code = ANY($1::text[])';
  assert.deepEqual((await db.query(reservations, [codes])).rows, []);

  // Both requests carry valid return parameters signed with this test's disposable merchant secret.
  const responses = await Promise.allSettled(
    contenders.map(({ as, transactionNo }, index) =>
      request(
        as,
        'POST',
        '/api/payments/confirm',
        200,
        confirmedCapture(attempts[index], merchant, gatewaySecret, transactionNo),
      ),
    ),
  );
  const outcomes = responses.map((result) => {
    if (result.status === 'rejected') throw result.reason;
    return result.value;
  });
  assert.deepEqual(
    outcomes.map((result) => result.booking.code),
    codes,
  );
  assert.deepEqual(outcomes.map((result) => result.booking.status).sort(), ['awaiting_deposit', 'booked']);
  for (const [index, { payment, booking }] of outcomes.entries()) {
    assert.equal(payment.id, attempts[index].id);
    assert.equal(payment.status, 'succeeded');
    assert.equal(payment.amount, 540000);
    assert.equal(booking.paymentStatus, 'deposit_paid');
  }

  const winner = outcomes.find((result) => result.booking.status === 'booked');
  const loser = outcomes.find((result) => result.booking.status === 'awaiting_deposit');
  const losingCode = loser.booking.code;
  assert.equal(winner.payment.reservationFailure, null);
  assert.ok(loser.payment.reservationFailure?.message);
  assert.ok(loser.payment.reservationFailure?.clashes?.length > 0);
  const holders = (await db.query(reservations, [codes])).rows.map((row) => row.booking_code);
  assert.deepEqual([...new Set(holders)], [winner.booking.code]);
  assert.equal((await readJobs(db, winner.booking.code)).length, 3);
  const winnerReminders = await readReminders(db, winner.booking.code);
  assert.equal(winnerReminders.length, 1);
  assert.equal(winnerReminders[0].kind, 'makeup');
  assert.equal(winnerReminders[0].sendAt.toISOString(), '2026-10-24T06:00:00.000Z');
  assert.deepEqual(await readJobs(db, losingCode), []);
  assert.deepEqual(await readReminders(db, losingCode), []);

  const path = `/api/bookings/${losingCode}`;
  const original = await request('thao', 'GET', path, 200);
  expectError(await request('thao', 'PATCH', path, 409, { date: sunday, items: agreedItems }), 'CLASH');
  const stillAwaiting = await request('thao', 'GET', path, 200);
  assert.deepEqual(stillAwaiting.booking, original.booking);
  assert.deepEqual(await readJobs(db, losingCode), []);
  assert.deepEqual(await readReminders(db, losingCode), []);

  const newSchedule = {
    date: sunday,
    items: [makeup('17:00', '18:00'), shoot('18:00', '20:00')],
  };
  const { booking } = await request('thao', 'PATCH', path, 200, newSchedule);
  assert.equal(booking.code, losingCode);
  assert.equal(booking.status, 'booked');
  assert.equal(booking.paymentStatus, 'deposit_paid');
  assert.deepEqual(booking.package, original.booking.package);
  assert.deepEqual(booking.extras, original.booking.extras);
  assert.deepEqual([booking.price, booking.deposit, booking.remaining], [1800000, 540000, 1260000]);
  assert.deepEqual(
    booking.items.map(({ kind, start, end, staff, room }) => ({
      kind,
      start,
      end,
      staffId: staff.id,
      roomId: room?.id ?? null,
    })),
    newSchedule.items,
  );

  const jobs = await readJobs(db, losingCode);
  assert.deepEqual(
    jobs.map((job) => job.id),
    ['edit', 'makeup', 'shoot'].map((kind) => `J-${losingCode}-${kind}`),
  );
  assert.equal(jobs.find((job) => job.kind === 'edit').staffId, original.adminActions.editor.id);
  const reminders = await readReminders(db, losingCode);
  assert.equal(reminders.length, 1);
  assert.equal(reminders[0].kind, 'makeup');
  assert.equal(reminders[0].status, 'queued');
  assert.equal(reminders[0].sendAt.toISOString(), '2026-10-24T10:00:00.000Z');
  const { rows: paid } = await db.query('SELECT id, status, amount FROM payments WHERE booking_code = $1', [
    losingCode,
  ]);
  assert.deepEqual(paid, [{ id: loser.payment.id, status: 'succeeded', amount: 540000 }]);
  const newHolders = (await db.query(reservations, [codes])).rows.map((row) => row.booking_code);
  assert.deepEqual([...new Set(newHolders)].sort(), codes);

  await request('thao', 'PATCH', path, 200, newSchedule);
  assert.deepEqual(await readJobs(db, losingCode), jobs);
  assert.equal((await readReminders(db, losingCode)).length, 1);
});
