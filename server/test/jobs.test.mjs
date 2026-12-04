import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  expectError, paymentNow, seedBooking, signedVnpayParams, startTv1Test, validPng,
} from './support/tv1.mjs';

test('S4 R6 staff accesses only assigned jobs and cancelled bookings lock writes while keeping GET readable', async (t) => {
  const { request, rawRequest } = await startTv1Test(t);

  const staffJobs = await request('staff3', 'GET', '/api/jobs', 200);
  assert.deepEqual(
    staffJobs.jobs.map((j) => j.id),
    ['J-GS-1021-shoot', 'J-GS-1021-edit'],
  );

  const ownJob = await request('staff3', 'GET', '/api/jobs/J-GS-1021-shoot', 200);
  assert.equal(ownJob.job.bookingCode, 'GS-1021');
  const updated = await request('staff3', 'PATCH', '/api/jobs/J-GS-1021-shoot', 200, {
    status: 'done',
    note: 'Đã chụp xong lớp 12A3',
  });
  assert.equal(updated.job.status, 'done');

  expectError(await request('linh', 'GET', '/api/jobs', 403), 'FORBIDDEN');
  expectError(await request('staff3', 'GET', '/api/jobs/J-GS-1022-shoot', 404), 'NOT_FOUND');
  expectError(
    await request('staff3', 'PATCH', '/api/jobs/J-GS-1017-shoot', 404, { status: 'in_progress' }),
    'NOT_FOUND',
  );

  await request('thao', 'POST', '/api/bookings/GS-1021/cancel', 200, {
    reason: 'Khách xin hủy lịch lớp 12A3.',
  });

  const readableAfterCancel = await request('staff3', 'GET', '/api/jobs/J-GS-1021-shoot', 200);
  assert.equal(readableAfterCancel.job.status, 'done');

  expectError(
    await request('staff3', 'PATCH', '/api/jobs/J-GS-1021-shoot', 409, { status: 'in_progress' }),
    'CONFLICT',
  );

  const form = new FormData();
  form.append('file', new Blob([validPng(256)], { type: 'image/png' }), 'after-cancel.png');
  const uploadAfterCancel = await rawRequest('POST', '/api/bookings/GS-1021/previews', {
    as: 'staff3',
    body: form,
  });
  assert.equal(uploadAfterCancel.status, 409);
  expectError(await uploadAfterCancel.json(), 'CONFLICT');
});

test('R6 active 70% payment locks shoot/makeup from leaving done with retryAt, reopens on expiry/fail, and locks after paid_in_full', async (t) => {
  const { db, request, merchant, gatewaySecret } = await startTv1Test(t);

  // Before selection and 70% payment, edit job cannot start.
  expectError(
    await request('tuan', 'PATCH', '/api/jobs/J-GS-1017-edit', 409, { status: 'in_progress' }),
    'CONFLICT',
  );

  await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, {
    photoIds: ['ph-1017-01'],
  });
  expectError(
    await request('tuan', 'PATCH', '/api/jobs/J-GS-1017-edit', 409, { status: 'in_progress' }),
    'CONFLICT',
  );
  const { job: editAfterSelection } = await request('tuan', 'GET', '/api/jobs/J-GS-1017-edit', 200);
  assert.equal(editAfterSelection.status, 'todo');

  const created70 = await request('linh', 'POST', '/api/bookings/GS-1017/payments', 201, {
    kind: 'remaining',
  });
  const { payment } = created70;
  assert.equal(payment.kind, 'remaining');
  assert.equal(payment.status, 'pending');

  const shootLocked = expectError(
    await request('tuan', 'PATCH', '/api/jobs/J-GS-1017-shoot', 409, { status: 'in_progress' }),
    'CONFLICT',
  );
  assert.equal(Date.parse(shootLocked.details?.retryAt), Date.parse(payment.expiresAt));

  const makeupLocked = expectError(
    await request('mai', 'PATCH', '/api/jobs/J-GS-1017-makeup', 409, { status: 'todo' }),
    'CONFLICT',
  );
  assert.equal(Date.parse(makeupLocked.details?.retryAt), Date.parse(payment.expiresAt));

  // Expire the 70% attempt at the fixed clock deadline -> backward transitions unlock.
  await db.query(
    `UPDATE payments SET created_at = $2::timestamptz - INTERVAL '15 minutes', expires_at = $2 WHERE id = $1`,
    [payment.id, paymentNow],
  );
  const makeupUnlocked = await request('mai', 'PATCH', '/api/jobs/J-GS-1017-makeup', 200, {
    status: 'in_progress',
  });
  assert.equal(makeupUnlocked.job.status, 'in_progress');
  await request('mai', 'PATCH', '/api/jobs/J-GS-1017-makeup', 200, { status: 'done' });

  const shootUnlocked = await request('tuan', 'PATCH', '/api/jobs/J-GS-1017-shoot', 200, {
    status: 'in_progress',
  });
  assert.equal(shootUnlocked.job.status, 'in_progress');
  await request('tuan', 'PATCH', '/api/jobs/J-GS-1017-shoot', 200, { status: 'done' });

  // Failed gateway cancel also unlocks transitions immediately.
  const second70 = await request('linh', 'POST', '/api/bookings/GS-1017/payments', 201, {
    kind: 'remaining',
  });
  const cancelledAtGateway = await request(
    'linh',
    'POST',
    '/api/payments/confirm',
    200,
    signedVnpayParams(second70.payment, merchant, gatewaySecret, {
      vnp_ResponseCode: '24',
      vnp_TransactionStatus: '02',
      vnp_TransactionNo: '82000101',
    }),
  );
  assert.equal(cancelledAtGateway.payment.status, 'failed');
  const reopenedAfterFail = await request('tuan', 'PATCH', '/api/jobs/J-GS-1017-shoot', 200, {
    status: 'in_progress',
  });
  assert.equal(reopenedAfterFail.job.status, 'in_progress');

  // Once paid_in_full (GS-1018), shoot/makeup are permanently locked (details: null) and edit is unlocked until finalLink.
  const paidShoot = expectError(
    await request('tuan', 'PATCH', '/api/jobs/J-GS-1018-shoot', 409, { status: 'in_progress' }),
    'CONFLICT',
  );
  assert.equal(paidShoot.details, null);
  const paidMakeup = expectError(
    await request('mai', 'PATCH', '/api/jobs/J-GS-1018-makeup', 409, { status: 'in_progress' }),
    'CONFLICT',
  );
  assert.equal(paidMakeup.details, null);

  const editStepBack = await request('tuan', 'PATCH', '/api/jobs/J-GS-1018-edit', 200, {
    status: 'in_progress',
  });
  assert.equal(editStepBack.job.status, 'in_progress');
  await request('tuan', 'PATCH', '/api/jobs/J-GS-1018-edit', 200, { status: 'done' });

  await request('thao', 'PUT', '/api/bookings/GS-1018/final-link', 200, {
    url: 'https://drive.example.com/gs-1018',
  });
  expectError(
    await request('tuan', 'PATCH', '/api/jobs/J-GS-1018-edit', 409, { status: 'in_progress' }),
    'CONFLICT',
  );
});

test('R4 verified 30% deposit creates 2 jobs for shoot-only and exactly 3 jobs when makeup comes from package, extra, or both', async (t) => {
  const { db, request, merchant, gatewaySecret } = await startTv1Test(t);

  const cases = [
    {
      code: 'GS-1031',
      date: '2026-10-27',
      packageId: 'pkg-cv',
      extraIds: [],
      items: [{ kind: 'shoot', start: '14:00', end: '15:30', staffId: 'u-tuan', roomId: 'r-b' }],
      expectedKinds: ['edit', 'shoot'],
      txNo: '82000201',
    },
    {
      code: 'GS-1032',
      date: '2026-10-28',
      packageId: 'pkg-cv',
      extraIds: ['ex-makeup'],
      items: [
        { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
        { kind: 'shoot', start: '14:00', end: '15:30', staffId: 'u-tuan', roomId: 'r-b' },
      ],
      expectedKinds: ['edit', 'makeup', 'shoot'],
      txNo: '82000202',
    },
    {
      code: 'GS-1033',
      date: '2026-10-29',
      packageId: 'pkg-tn-premium',
      extraIds: [],
      items: [
        { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
        { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
      ],
      expectedKinds: ['edit', 'makeup', 'shoot'],
      txNo: '82000203',
    },
    {
      code: 'GS-1034',
      date: '2026-10-30',
      packageId: 'pkg-tn-premium',
      extraIds: ['ex-makeup'],
      items: [
        { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
        { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
      ],
      expectedKinds: ['edit', 'makeup', 'shoot'],
      txNo: '82000204',
    },
  ];

  for (const c of cases) {
    await seedBooking(db, {
      code: c.code,
      conversationId: `c-${c.code.toLowerCase()}`,
      customerId: 'u-linh',
      date: c.date,
      packageId: c.packageId,
      extraIds: c.extraIds,
      items: c.items,
      editorId: 'u-tuan',
    });

    const beforeJobs = await db.query('SELECT id FROM jobs WHERE booking_code = $1', [c.code]);
    assert.equal(beforeJobs.rows.length, 0);

    const started = await request('linh', 'POST', `/api/bookings/${c.code}/payments`, 201, {
      kind: 'deposit',
    });
    const confirmBody = signedVnpayParams(started.payment, merchant, gatewaySecret, {
      vnp_TransactionNo: c.txNo,
    });
    const confirmed = await request('linh', 'POST', '/api/payments/confirm', 200, confirmBody);
    assert.equal(confirmed.booking.status, 'booked');

    const { rows: afterRows } = await db.query(
      'SELECT id, kind FROM jobs WHERE booking_code = $1 ORDER BY kind',
      [c.code],
    );
    assert.deepEqual(
      afterRows.map((r) => r.kind),
      c.expectedKinds,
    );
    assert.deepEqual(
      afterRows.map((r) => r.id),
      c.expectedKinds.map((kind) => `J-${c.code}-${kind}`),
    );

    const replayed = await request('linh', 'POST', '/api/payments/confirm', 200, confirmBody);
    assert.equal(replayed.payment.status, 'succeeded');
    const { rows: replayRows } = await db.query('SELECT id FROM jobs WHERE booking_code = $1', [c.code]);
    assert.equal(replayRows.length, c.expectedKinds.length);
  }
});
