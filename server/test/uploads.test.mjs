import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import { expectError, startTv1Test, validJpeg, validPng } from './support/tv1.mjs';

async function uploadPreview(rawRequest, as, code, bytes, { filename, type }) {
  const form = new FormData();
  if (bytes !== null) form.append('file', new Blob([bytes], { type }), filename);
  return rawRequest('POST', `/api/bookings/${code}/previews`, { as, body: form });
}

test('S5 upload accepts exact 5 MiB PNG and JPEG with random server paths and rejects 5 MiB + 1 byte', async (t) => {
  const { db, uploadDir, rawRequest } = await startTv1Test(t);

  const { rows: [{ count: initialPhotos }] } = await db.query(
    'SELECT COUNT(*)::int AS count FROM photos WHERE booking_code = $1',
    ['GS-1022'],
  );
  assert.equal(initialPhotos, 1);

  const exactLimit = 5 * 1024 * 1024;
  const pngRes = await uploadPreview(rawRequest, 'tuan', 'GS-1022', validPng(exactLimit), {
    filename: 'preview-37.png',
    type: 'image/png',
  });
  assert.equal(pngRes.status, 201);
  const pngBody = await pngRes.json();
  assert.equal(pngBody.totalPhotos, initialPhotos + 1);
  assert.equal(pngBody.photo.url, `/api/bookings/GS-1022/previews/${pngBody.photo.id}`);

  const jpegBytes = validJpeg(1024);
  const jpgRes = await uploadPreview(rawRequest, 'tuan', 'GS-1022', jpegBytes, {
    filename: '../../evil.jpg',
    type: 'image/jpeg',
  });
  assert.equal(jpgRes.status, 201);
  const jpgBody = await jpgRes.json();
  assert.equal(jpgBody.totalPhotos, initialPhotos + 2);

  const { rows: storedRows } = await db.query(
    'SELECT id, storage_key, mime_type, size_bytes FROM photos WHERE id = ANY($1::text[])',
    [[pngBody.photo.id, jpgBody.photo.id]],
  );
  assert.equal(storedRows.length, 2);
  for (const row of storedRows) {
    assert.ok(!row.storage_key.includes('evil'));
    assert.ok(!row.storage_key.includes('..'));
    assert.ok(!row.storage_key.includes('/'));
    const diskBytes = await readFile(join(uploadDir, row.storage_key));
    assert.equal(diskBytes.length, row.size_bytes);
  }
  const jpgRow = storedRows.find((r) => r.id === jpgBody.photo.id);
  assert.equal(jpgRow.mime_type, 'image/jpeg');
  assert.match(jpgRow.storage_key, /\.(jpg|jpeg)$/i);

  const filesBeforeReject = (await readdir(uploadDir)).sort();
  const overLimitRes = await uploadPreview(rawRequest, 'tuan', 'GS-1022', validPng(exactLimit + 1), {
    filename: 'over-limit.png',
    type: 'image/png',
  });
  assert.equal(overLimitRes.status, 400);
  const overErr = expectError(await overLimitRes.json(), 'VALIDATION');
  assert.ok(overErr.fields.file);
  assert.deepEqual((await readdir(uploadDir)).sort(), filesBeforeReject);
});

test('S5 upload verifies magic bytes, rejects spoofed MIME files, and leaves zero orphans', async (t) => {
  const { db, uploadDir, rawRequest } = await startTv1Test(t);

  const validRes = await uploadPreview(rawRequest, 'tuan', 'GS-1022', validPng(512), {
    filename: 'valid.png',
    type: 'image/png',
  });
  assert.equal(validRes.status, 201);

  const { rows: beforeCount } = await db.query('SELECT COUNT(*)::int AS count FROM photos');
  const filesBefore = (await readdir(uploadDir)).sort();

  const spoofedPayloads = [
    { bytes: Buffer.from('<html><body>xss</body></html>'), filename: 'evil.jpg', type: 'image/jpeg' },
    { bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), filename: 'evil.png', type: 'image/png' },
    { bytes: Buffer.from('%PDF-1.4\n%fake\n'), filename: 'doc.jpg', type: 'image/jpeg' },
  ];

  for (const payload of spoofedPayloads) {
    const res = await uploadPreview(rawRequest, 'tuan', 'GS-1022', payload.bytes, payload);
    assert.equal(res.status, 400, `Expected 400 for spoofed ${payload.filename}`);
    const err = expectError(await res.json(), 'VALIDATION');
    assert.ok(err.fields.file);
  }

  const { rows: afterCount } = await db.query('SELECT COUNT(*)::int AS count FROM photos');
  assert.equal(afterCount[0].count, beforeCount[0].count);
  assert.deepEqual((await readdir(uploadDir)).sort(), filesBefore);
});

test('S4 upload allows shoot/edit staff and refuses unauthenticated, customer, makeup artist, or unassigned staff', async (t) => {
  const { rawRequest } = await startTv1Test(t);
  const bytes = validPng(256);

  const okRes = await uploadPreview(rawRequest, 'tuan', 'GS-1022', bytes, {
    filename: 'ok.png',
    type: 'image/png',
  });
  assert.equal(okRes.status, 201);

  const anonRes = await uploadPreview(rawRequest, null, 'GS-1022', bytes, {
    filename: 'anon.png',
    type: 'image/png',
  });
  assert.equal(anonRes.status, 401);
  expectError(await anonRes.json(), 'UNAUTHENTICATED');

  const customerRes = await uploadPreview(rawRequest, 'linh', 'GS-1017', bytes, {
    filename: 'cust.png',
    type: 'image/png',
  });
  assert.equal(customerRes.status, 403);
  expectError(await customerRes.json(), 'FORBIDDEN');

  const makeupRes = await uploadPreview(rawRequest, 'mai', 'GS-1017', bytes, {
    filename: 'makeup.png',
    type: 'image/png',
  });
  assert.equal(makeupRes.status, 403);
  expectError(await makeupRes.json(), 'FORBIDDEN');

  const unassignedRes = await uploadPreview(rawRequest, 'staff3', 'GS-1022', bytes, {
    filename: 'other.png',
    type: 'image/png',
  });
  assert.equal(unassignedRes.status, 404);
  expectError(await unassignedRes.json(), 'NOT_FOUND');
});

test('S4 S5 GET preview streams raw image bytes with safe headers only to booking owner, assigned staff, and admin', async (t) => {
  const { fixtures, rawRequest } = await startTv1Test(t);
  const path = '/api/bookings/GS-1017/previews/ph-1017-01';

  for (const allowedRole of ['linh', 'mai', 'tuan', 'thao']) {
    const res = await rawRequest('GET', path, { as: allowedRole });
    assert.equal(res.status, 200, `Expected 200 for ${allowedRole}`);
    assert.equal(res.headers.get('content-type'), 'image/png');
    assert.equal(res.headers.get('cache-control'), 'private, no-store');
    const body = Buffer.from(await res.arrayBuffer());
    assert.equal(Buffer.compare(body, fixtures.p1017.bytes), 0);
  }

  const jpegBytes = validJpeg(400);
  const up = await uploadPreview(rawRequest, 'tuan', 'GS-1017', jpegBytes, {
    filename: 'shot.jpg',
    type: 'image/jpeg',
  });
  assert.equal(up.status, 201);
  const { photo } = await up.json();
  const jpegRes = await rawRequest('GET', `/api/bookings/GS-1017/previews/${photo.id}`, { as: 'linh' });
  assert.equal(jpegRes.status, 200);
  assert.equal(jpegRes.headers.get('content-type'), 'image/jpeg');
  assert.equal(Buffer.compare(Buffer.from(await jpegRes.arrayBuffer()), jpegBytes), 0);

  const anon = await rawRequest('GET', path);
  assert.equal(anon.status, 401);
  expectError(await anon.json(), 'UNAUTHENTICATED');

  for (const [deniedUser, targetPath] of [
    ['customer2', path],
    ['staff3', path],
    ['linh', '/api/bookings/GS-1017/previews/ph-101'],
  ]) {
    const res = await rawRequest('GET', targetPath, { as: deniedUser });
    assert.equal(res.status, 404, `Expected 404 for ${deniedUser} on ${targetPath}`);
    expectError(await res.json(), 'NOT_FOUND');
  }
});
