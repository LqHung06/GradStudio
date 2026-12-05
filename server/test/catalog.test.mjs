import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expectError, startTv2Test } from './support/tv2.mjs';

test('R3 S1 catalog serves fixed package pricing, includesMakeup flags, free extras, and rejects invalid serviceId', async (t) => {
  const { request } = await startTv2Test(t);

  const { services } = await request(null, 'GET', '/api/services', 200);
  assert.equal(services.length, 3);
  const kyYeu = services.find((s) => s.id === 'sv-ky-yeu');
  assert.ok(kyYeu);
  assert.equal(kyYeu.fromPrice, 4200000);
  assert.equal(kyYeu.priceUnit, null);

  const filtered = await request(null, 'GET', '/api/packages?serviceId=sv-tot-nghiep', 200);
  assert.ok(filtered.packages.length >= 1);
  assert.ok(filtered.packages.every((p) => p.serviceId === 'sv-tot-nghiep'));
  assert.equal(filtered.packages.find((p) => p.id === 'pkg-tn-premium')?.includesMakeup, true);

  const invalidService = expectError(
    await request(null, 'GET', '/api/packages?serviceId=sv-khong-ton-tai', 400),
    'VALIDATION',
  );
  assert.ok(invalidService.fields.serviceId);

  // S1 SQLi probe on serviceId query filter must return 400 VALIDATION, never 500.
  const sqliService = expectError(
    await request(null, 'GET', "/api/packages?serviceId=sv-tot-nghiep'%20OR%20'1'='1", 400),
    'VALIDATION',
  );
  assert.ok(sqliService.fields.serviceId);

  const { package: premium } = await request(null, 'GET', '/api/packages/pkg-tn-premium', 200);
  assert.equal(premium.price, 1800000);
  assert.equal(premium.editedPhotos, 30);
  assert.equal(premium.includesMakeup, true);
  assert.deepEqual(premium.service, { id: 'sv-tot-nghiep', name: 'Tốt nghiệp' });

  const { package: cv } = await request(null, 'GET', '/api/packages/pkg-cv', 200);
  assert.equal(cv.price, 690000);
  assert.equal(cv.editedPhotos, 12);
  assert.equal(cv.includesMakeup, false);
  assert.deepEqual(cv.service, { id: 'sv-chan-dung', name: 'Chân dung/CV' });

  expectError(await request(null, 'GET', '/api/packages/pkg-missing', 404), 'NOT_FOUND');

  const { extras } = await request(null, 'GET', '/api/extras', 200);
  assert.deepEqual(
    extras.map((e) => e.id).sort(),
    ['ex-costume', 'ex-makeup'],
  );
  for (const extra of extras) {
    assert.equal(Object.hasOwn(extra, 'price'), false, 'Extras have no separate surcharge');
  }

  const { photos } = await request(null, 'GET', '/api/portfolio', 200);
  assert.ok(photos.length >= 2);
  const { reviews } = await request(null, 'GET', '/api/reviews', 200);
  assert.ok(reviews.length >= 2);
});
