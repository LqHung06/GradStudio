import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defaultAppNow, expectError, signedVnpayParams, startTv2Test } from './support/tv2.mjs';

test('R3 R8 S4 payments enforce server amounts, reject tampered confirms, remove PA3 test-gateway, and apply on-time deposit once', async (t) => {
  const { db, request, merchant, gatewaySecret } = await startTv2Test(t);

  // PA#3 mock route must not exist in PA#4.
  expectError(
    await request('customer2', 'POST', '/api/test-gateway/PAY-1', 404, { result: 'success' }),
    'NOT_FOUND',
  );

  // Invalid kind (400) and out-of-scope booking (404) are refused before creating any payment.
  const badKind = expectError(
    await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 400, { kind: 'full' }),
    'VALIDATION',
  );
  assert.ok(badKind.fields.kind);
  expectError(
    await request('linh', 'POST', '/api/bookings/GS-1022/payments', 404, { kind: 'remaining' }),
    'NOT_FOUND',
  );

  // Client-supplied amount/status must never override the server booking snapshot (R3).
  const created = await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 201, {
    kind: 'deposit',
    amount: 1000,
    status: 'succeeded',
  });
  const { payment, redirectUrl } = created;
  assert.equal(payment.id, 'PAY-1');
  assert.equal(payment.bookingCode, 'GS-1023');
  assert.equal(payment.kind, 'deposit');
  assert.equal(payment.amount, 540000);
  assert.equal(payment.status, 'pending');
  assert.equal(payment.provider, 'vnpay');
  assert.equal(payment.lateCapture, null);
  assert.ok(payment.gatewayRef);
  assert.match(redirectUrl, /^https:\/\/sandbox\.vnpaytest\.vn\/paymentv2\/vpcpay\.html\?/);
  const parsedUrl = new URL(redirectUrl);
  assert.equal(parsedUrl.searchParams.get('vnp_Amount'), '54000000');
  assert.equal(parsedUrl.searchParams.get('vnp_ReturnUrl'), 'http://localhost:4173/thanh-toan/ket-qua');
  assert.ok(parsedUrl.searchParams.get('vnp_ExpireDate'));

  // S4 ownership on GET /api/payments/:id.
  const ownRead = await request('customer2', 'GET', `/api/payments/${payment.id}`, 200);
  assert.equal(ownRead.payment.id, payment.id);
  expectError(await request('linh', 'GET', `/api/payments/${payment.id}`, 404), 'NOT_FOUND');

  // Confirm verification order: invalid signature (400), wrong merchant (400), wrong owner (404), wrong amount (400).
  const validBody = signedVnpayParams(payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000011' });
  expectError(
    await request('customer2', 'POST', '/api/payments/confirm', 400, {
      params: { ...validBody.params, vnp_SecureHash: '0'.repeat(128) },
    }),
    'VALIDATION',
  );
  expectError(
    await request(
      'customer2',
      'POST',
      '/api/payments/confirm',
      400,
      signedVnpayParams(payment, 'WRONGMER', gatewaySecret, { vnp_TransactionNo: '91000012' }),
    ),
    'VALIDATION',
  );
  expectError(await request('linh', 'POST', '/api/payments/confirm', 404, validBody), 'NOT_FOUND');
  expectError(
    await request(
      'customer2',
      'POST',
      '/api/payments/confirm',
      400,
      signedVnpayParams(payment, merchant, gatewaySecret, {
        vnp_Amount: '100000',
        vnp_TransactionNo: '91000013',
      }),
    ),
    'VALIDATION',
  );

  // Gateway cancel (24) marks failed without mutating booking and permits retry.
  const cancelBody = signedVnpayParams(payment, merchant, gatewaySecret, {
    vnp_ResponseCode: '24',
    vnp_TransactionStatus: '02',
    vnp_TransactionNo: '91000014',
  });
  const cancelled = await request('customer2', 'POST', '/api/payments/confirm', 200, cancelBody);
  assert.equal(cancelled.payment.status, 'failed');
  assert.equal(cancelled.booking.status, 'awaiting_deposit');
  assert.equal(cancelled.booking.paymentStatus, 'unpaid');

  // Retry succeeds on time, and sequential + concurrent replays apply exactly once.
  const retry = await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 201, {
    kind: 'deposit',
  });
  const confirmOk = signedVnpayParams(retry.payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000015' });
  const [first, second] = await Promise.all([
    request('customer2', 'POST', '/api/payments/confirm', 200, confirmOk),
    request('customer2', 'POST', '/api/payments/confirm', 200, confirmOk),
  ]);
  assert.equal(first.payment.status, 'succeeded');
  assert.equal(second.payment.status, 'succeeded');
  assert.equal(first.booking.status, 'booked');
  assert.equal(first.booking.paymentStatus, 'deposit_paid');

  const { rows: jobRows } = await db.query('SELECT id FROM jobs WHERE booking_code = $1', ['GS-1023']);
  assert.equal(jobRows.length, 3);
  const { rows: remRows } = await db.query('SELECT id FROM reminders WHERE booking_code = $1', ['GS-1023']);
  assert.equal(remRows.length, 1);
});

test('R8 expiry boundary 14:14/14:15/14:17 records Nhận sau hạn only for Admin without mutating booking or selection for both 30% and 70%', async (t) => {
  const { db, request, merchant, gatewaySecret } = await startTv2Test(t, {
    appNow: '2026-10-23T14:17:00+07:00',
  });

  // 1) Deposit 30% on GS-1023: expiresAt = 14:15, gateway paid 14:14, server receives at 14:17.
  const dep = await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 201, {
    kind: 'deposit',
  });
  await db.query(
    `UPDATE payments SET created_at = '2026-10-23T14:00:00+07:00', expires_at = '2026-10-23T14:15:00+07:00' WHERE id = $1`,
    [dep.payment.id],
  );
  const lateDepBody = signedVnpayParams(dep.payment, merchant, gatewaySecret, {
    vnp_PayDate: '20261023141400',
    vnp_TransactionNo: '91000021',
  });
  const lateDep = await request('customer2', 'POST', '/api/payments/confirm', 200, lateDepBody);
  assert.equal(lateDep.payment.status, 'failed');
  assert.equal(lateDep.payment.lateCapture, null, 'Customer never sees lateCapture');
  assert.equal(lateDep.booking.status, 'awaiting_deposit');
  assert.equal(lateDep.booking.paymentStatus, 'unpaid');

  // Replay must not duplicate reconciliation rows.
  await request('customer2', 'POST', '/api/payments/confirm', 200, lateDepBody);
  const { rows: depReceipts } = await db.query(
    'SELECT status_label, amount, gateway_tx_id FROM late_payment_receipts WHERE booking_code = $1',
    ['GS-1023'],
  );
  assert.equal(depReceipts.length, 1);
  assert.equal(depReceipts[0].status_label, 'Nhận sau hạn');
  assert.equal(depReceipts[0].amount, 540000);

  const adminReadDep = await request('thao', 'GET', `/api/payments/${dep.payment.id}`, 200);
  assert.equal(adminReadDep.payment.lateCapture?.status, 'received_after_expiry');
  assert.equal(adminReadDep.payment.lateCapture?.label, 'Nhận sau hạn');

  // 2) Remaining 70% on GS-1017: expiresAt = 14:17 (exact boundary receivedAt === expiresAt -> failed).
  await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, { photoIds: ['ph-1017-01'] });
  const rem = await request('linh', 'POST', '/api/bookings/GS-1017/payments', 201, {
    kind: 'remaining',
  });
  await db.query(
    `UPDATE payments SET created_at = '2026-10-23T14:02:00+07:00', expires_at = '2026-10-23T14:17:00+07:00' WHERE id = $1`,
    [rem.payment.id],
  );
  const lateRemBody = signedVnpayParams(rem.payment, merchant, gatewaySecret, {
    vnp_PayDate: '20261023141600',
    vnp_TransactionNo: '91000022',
  });
  const lateRem = await request('linh', 'POST', '/api/payments/confirm', 200, lateRemBody);
  assert.equal(lateRem.payment.status, 'failed');
  assert.equal(lateRem.payment.lateCapture, null);
  assert.equal(lateRem.booking.paymentStatus, 'deposit_paid');

  // Selection must remain unlocked so customer can update selection and retry 70%.
  const updatedSelection = await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, {
    photoIds: ['ph-1017-01', 'ph-1017-02'],
  });
  assert.equal(updatedSelection.selectedIds.length, 2);

  const retry70 = await request('linh', 'POST', '/api/bookings/GS-1017/payments', 201, {
    kind: 'remaining',
  });
  const ok70 = await request(
    'linh',
    'POST',
    '/api/payments/confirm',
    200,
    signedVnpayParams(retry70.payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000023' }),
  );
  assert.equal(ok70.payment.status, 'succeeded');
  assert.equal(ok70.booking.paymentStatus, 'paid_in_full');
});

test('R8 two-ID expired-then-replaced, superseded before-expiry, and post-cancel captures record distinct Admin reconciliation labels', async (t) => {
  const { db, request, merchant, gatewaySecret } = await startTv2Test(t, { appNow: defaultAppNow });

  // Case A: Attempt A expired (13:55 < 14:00), closed failed when B created, then A capture arrives -> still "Nhận sau hạn".
  const attemptA = await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 201, {
    kind: 'deposit',
  });
  await db.query(
    `UPDATE payments SET created_at = '2026-10-23T13:40:00+07:00', expires_at = '2026-10-23T13:55:00+07:00' WHERE id = $1`,
    [attemptA.payment.id],
  );
  const attemptB = await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 201, {
    kind: 'deposit',
  });
  const lateAPayload = signedVnpayParams(attemptA.payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000031' });
  const lateA = await request('customer2', 'POST', '/api/payments/confirm', 200, lateAPayload);
  assert.equal(lateA.payment.status, 'failed');
  assert.equal(lateA.payment.lateCapture, null);
  await request('customer2', 'POST', '/api/payments/confirm', 200, lateAPayload);
  const { rows: rowsA } = await db.query(
    'SELECT status_label FROM late_payment_receipts WHERE gateway_tx_id = $1',
    ['91000031'],
  );
  assert.equal(rowsA.length, 1);
  assert.equal(rowsA[0].status_label, 'Nhận sau hạn');
  const adminA = await request('thao', 'GET', `/api/payments/${attemptA.payment.id}`, 200);
  assert.equal(adminA.payment.lateCapture?.status, 'received_after_expiry');
  assert.equal(adminA.payment.lateCapture?.label, 'Nhận sau hạn');

  // Case B: Attempt B superseded by C (still before B's 14:15 deadline), C settles on time, then B capture arrives before 14:15.
  const attemptC = await request('customer2', 'POST', '/api/bookings/GS-1023/payments', 201, {
    kind: 'deposit',
  });
  const okC = await request(
    'customer2',
    'POST',
    '/api/payments/confirm',
    200,
    signedVnpayParams(attemptC.payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000032' }),
  );
  assert.equal(okC.payment.status, 'succeeded');
  assert.equal(okC.booking.status, 'booked');

  const supersededBPayload = signedVnpayParams(attemptB.payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000033' });
  const supersededB = await request('customer2', 'POST', '/api/payments/confirm', 200, supersededBPayload);
  assert.equal(supersededB.payment.status, 'failed');
  assert.equal(supersededB.payment.lateCapture, null);
  await request('customer2', 'POST', '/api/payments/confirm', 200, supersededBPayload);
  const { rows: rowsB } = await db.query(
    'SELECT status_label FROM late_payment_receipts WHERE gateway_tx_id = $1',
    ['91000033'],
  );
  assert.equal(rowsB.length, 1);
  assert.equal(rowsB[0].status_label, 'Thực thu lượt cũ đã bị thay thế');
  const { rows: jobsAfterB } = await db.query('SELECT id FROM jobs WHERE booking_code = $1', ['GS-1023']);
  assert.equal(jobsAfterB.length, 3);
  const { rows: remsAfterB } = await db.query('SELECT id FROM reminders WHERE booking_code = $1', ['GS-1023']);
  assert.equal(remsAfterB.length, 1);
  const adminB = await request('thao', 'GET', `/api/payments/${attemptB.payment.id}`, 200);
  assert.equal(adminB.payment.lateCapture?.status, 'received_for_superseded_attempt');
  assert.equal(adminB.payment.lateCapture?.label, 'Thực thu lượt cũ đã bị thay thế');

  // Case C: Booking cancelled before expiry, then capture arrives before expiry -> "Nhận sau khi hủy", booking stays cancelled.
  await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, { photoIds: ['ph-1017-01'] });
  const attemptCancel = await request('linh', 'POST', '/api/bookings/GS-1017/payments', 201, {
    kind: 'remaining',
  });
  await db.query("UPDATE bookings SET status = 'cancelled', cancelled_at = NOW() WHERE code = 'GS-1017'");
  const cancelCapturePayload = signedVnpayParams(attemptCancel.payment, merchant, gatewaySecret, { vnp_TransactionNo: '91000034' });
  const afterCancel = await request('linh', 'POST', '/api/payments/confirm', 200, cancelCapturePayload);
  assert.equal(afterCancel.payment.status, 'failed');
  assert.equal(afterCancel.payment.lateCapture, null);
  assert.equal(afterCancel.booking.status, 'cancelled');
  assert.equal(afterCancel.booking.paymentStatus, 'deposit_paid');
  await request('linh', 'POST', '/api/payments/confirm', 200, cancelCapturePayload);
  const { rows: rowsC } = await db.query(
    'SELECT status_label FROM late_payment_receipts WHERE gateway_tx_id = $1',
    ['91000034'],
  );
  assert.equal(rowsC.length, 1);
  assert.equal(rowsC[0].status_label, 'Nhận sau khi hủy');
  const adminCancel = await request('thao', 'GET', `/api/payments/${attemptCancel.payment.id}`, 200);
  assert.equal(adminCancel.payment.lateCapture?.status, 'received_after_cancel');
  assert.equal(adminCancel.payment.lateCapture?.label, 'Nhận sau khi hủy');
});
