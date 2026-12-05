import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expectError, startTv2Test } from './support/tv2.mjs';

test('R5 S4 only booking owner selects 1..limit unique booking photos and paid_in_full locks selection', async (t) => {
  const { request } = await startTv2Test(t);

  const gallery = await request('linh', 'GET', '/api/bookings/GS-1017/photos', 200);
  assert.equal(gallery.bookingCode, 'GS-1017');
  assert.equal(gallery.limit, 30);
  assert.deepEqual(gallery.selectedIds, []);
  assert.equal(gallery.photos.length, 36);
  assert.equal(gallery.photos[0].url, `/api/bookings/GS-1017/previews/${gallery.photos[0].id}`);

  // Positive control: owner saves 2 photos, then updates to 25 before 70% payment.
  const firstSave = await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, {
    photoIds: ['ph-1017-01', 'ph-1017-02'],
  });
  assert.deepEqual(firstSave.selectedIds, ['ph-1017-01', 'ph-1017-02']);

  const twentyFive = Array.from({ length: 25 }, (_, i) => `ph-1017-${String(i + 1).padStart(2, '0')}`);
  const updatedSave = await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, {
    photoIds: twentyFive,
  });
  assert.equal(updatedSave.selectedIds.length, 25);

  // Refusals: empty, duplicate, >30, and foreign photo IDs all return 400 without mutating saved selection.
  const emptyErr = expectError(
    await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 400, { photoIds: [] }),
    'VALIDATION',
  );
  assert.ok(emptyErr.fields.photoIds);

  const dupErr = expectError(
    await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 400, {
      photoIds: ['ph-1017-01', 'ph-1017-01'],
    }),
    'VALIDATION',
  );
  assert.ok(dupErr.fields.photoIds);

  const thirtyOne = Array.from({ length: 31 }, (_, i) => `ph-1017-${String(i + 1).padStart(2, '0')}`);
  const overLimitErr = expectError(
    await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 400, { photoIds: thirtyOne }),
    'VALIDATION',
  );
  assert.ok(overLimitErr.fields.photoIds);

  const foreignErr = expectError(
    await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 400, { photoIds: ['ph-101'] }),
    'VALIDATION',
  );
  assert.ok(foreignErr.fields.photoIds);

  // Saved selection must remain the last valid 25 photos.
  const afterRefusals = await request('linh', 'GET', '/api/bookings/GS-1017/photos', 200);
  assert.deepEqual(afterRefusals.selectedIds, twentyFive);

  // S4 ownership: customer2 cannot read or modify Linh's gallery.
  expectError(await request('customer2', 'GET', '/api/bookings/GS-1017/photos', 404), 'NOT_FOUND');
  expectError(
    await request('customer2', 'PUT', '/api/bookings/GS-1017/selection', 404, { photoIds: ['ph-1017-01'] }),
    'NOT_FOUND',
  );

  // Paid booking GS-1018 locks selection (409).
  expectError(
    await request('linh', 'PUT', '/api/bookings/GS-1018/selection', 409, { photoIds: ['ph-1018-01'] }),
    'CONFLICT',
  );
});

test('R6 S4 remaining 70% requires saved selection plus done shoot/makeup and receive completes booking and thread', async (t) => {
  const { db, request } = await startTv2Test(t);

  // GS-1017 starts with selectedCount: 0 -> 70% payment refused (409).
  expectError(
    await request('linh', 'POST', '/api/bookings/GS-1017/payments', 409, { kind: 'remaining' }),
    'CONFLICT',
  );

  // Save selection, then verify incomplete makeup or shoot blocks 70% payment.
  await request('linh', 'PUT', '/api/bookings/GS-1017/selection', 200, {
    photoIds: ['ph-1017-01', 'ph-1017-02'],
  });
  await db.query("UPDATE jobs SET status = 'in_progress' WHERE id = 'J-GS-1017-makeup'");
  expectError(
    await request('linh', 'POST', '/api/bookings/GS-1017/payments', 409, { kind: 'remaining' }),
    'CONFLICT',
  );

  await db.query("UPDATE jobs SET status = 'done' WHERE id = 'J-GS-1017-makeup'");
  await db.query("UPDATE jobs SET status = 'in_progress' WHERE id = 'J-GS-1017-shoot'");
  expectError(
    await request('linh', 'POST', '/api/bookings/GS-1017/payments', 409, { kind: 'remaining' }),
    'CONFLICT',
  );

  // Once shoot + makeup are done and selection is saved -> 201 with exact remaining 1.260.000đ.
  await db.query("UPDATE jobs SET status = 'done' WHERE id = 'J-GS-1017-shoot'");
  const created70 = await request('linh', 'POST', '/api/bookings/GS-1017/payments', 201, {
    kind: 'remaining',
  });
  assert.equal(created70.payment.id, 'PAY-1');
  assert.equal(created70.payment.kind, 'remaining');
  assert.equal(created70.payment.amount, 1260000);
  assert.equal(created70.payment.status, 'pending');

  // Receive requires paid_in_full + finalLink: GS-1018 has no finalLink -> 409.
  expectError(await request('linh', 'POST', '/api/bookings/GS-1018/receive', 409), 'CONFLICT');

  // S4: Linh cannot receive Khoa's GS-1022 -> 404.
  expectError(await request('linh', 'POST', '/api/bookings/GS-1022/receive', 404), 'NOT_FOUND');

  // Positive control: GS-1019 has paid_in_full + finalLink -> 200, booking completed + conversation done.
  const received = await request('linh', 'POST', '/api/bookings/GS-1019/receive', 200);
  assert.equal(received.booking.code, 'GS-1019');
  assert.equal(received.booking.status, 'completed');
  assert.equal(received.booking.paymentStatus, 'paid_in_full');

  const { rows: convRows } = await db.query(
    'SELECT status FROM conversations WHERE id = $1',
    [received.booking.conversationId],
  );
  assert.equal(convRows[0]?.status, 'done');

  // Repeat receive -> 409 CONFLICT.
  expectError(await request('linh', 'POST', '/api/bookings/GS-1019/receive', 409), 'CONFLICT');
});
