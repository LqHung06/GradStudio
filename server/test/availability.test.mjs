import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expectError, startTv3Test } from './support/tv3.mjs';
import { makeup, saturday, shoot } from './support/tv3-fixtures.mjs';

const free = { available: true, clashes: [], suggestions: [] };

function check(request, items, { date = saturday, status = 200 } = {}) {
  return request('thao', 'POST', '/api/availability/check', status, { date, items });
}

function minutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

test('R1 Mai is busy at 09:00 on GS-1021 and each offered alternative is free', async (t) => {
  const { request } = await startTv3Test(t);
  const items = [makeup('09:00', '10:00'), shoot('10:00', '12:00')];
  const result = await check(request, items);
  assert.equal(result.available, false);
  assert.equal(result.clashes.length, 1);
  const [clash] = result.clashes;
  assert.equal(clash.itemIndex, 0);
  assert.deepEqual(clash.resource, { id: 'u-mai', name: 'Mai', type: 'staff' });
  assert.equal(clash.busyFrom, '08:00');
  assert.equal(clash.busyTo, '12:00');
  assert.match(clash.reason, /Mai/u);

  assert.ok(result.suggestions.length > 0, 'A free alternative should be offered');
  for (const suggestion of result.suggestions) {
    assert.match(suggestion.date, /^\d{4}-\d{2}-\d{2}$/u);
    assert.ok(suggestion.label);
    assert.equal(suggestion.items.length, items.length);
    const shift = minutes(suggestion.items[0].start) - minutes(items[0].start);
    for (const [index, moved] of suggestion.items.entries()) {
      const original = items[index];
      assert.deepEqual(moved, {
        ...original,
        start: moved.start,
        end: moved.end,
      });
      assert.equal(minutes(moved.start) - minutes(original.start), shift);
      assert.equal(minutes(moved.end) - minutes(original.end), shift);
    }
    assert.deepEqual(await check(request, suggestion.items, { date: suggestion.date }), free);
  }
});

test('R1 GS-1021 blocks a shared room alone and releases its staff and room at 12:00', async (t) => {
  const { request } = await startTv3Test(t);
  const result = await check(request, [shoot('09:00', '10:00', 'u-tuan', 'r-a')]);
  assert.equal(result.available, false);
  assert.equal(result.clashes.length, 1);
  const [clash] = result.clashes;
  assert.equal(clash.itemIndex, 0);
  assert.deepEqual(clash.resource, { id: 'r-a', name: 'Phòng A', type: 'room' });
  assert.equal(clash.busyFrom, '08:00');
  assert.equal(clash.busyTo, '12:00');

  assert.deepEqual(await check(request, [shoot('09:00', '10:00')]), free);
  assert.deepEqual(await check(request, [shoot('12:00', '13:00', 'u-ha', 'r-a')]), free);
});

test('R1 availability uses each date’s opening hours and permits an interval ending at closing', async (t) => {
  const { db, request } = await startTv3Test(t);
  await db.query('UPDATE settings SET weekday_open = $1, weekday_close = $2 WHERE id = 1', ['09:00', '18:00']);

  assert.deepEqual(await check(request, [shoot('08:00', '09:00')]), free);
  assert.deepEqual(await check(request, [shoot('19:00', '20:00')]), free);

  const monday = '2026-10-26';
  const early = expectError(
    await check(request, [shoot('08:00', '10:00')], {
      date: monday,
      status: 400,
    }),
    'VALIDATION',
  );
  assert.match(early.fields['items.0.start'], /09:00/u);
  const late = expectError(
    await check(request, [shoot('17:00', '19:00')], {
      date: monday,
      status: 400,
    }),
    'VALIDATION',
  );
  assert.match(late.fields['items.0.end'], /18:00/u);
  assert.deepEqual(await check(request, [shoot('17:00', '18:00')], { date: monday }), free);
});

test('R1 a room-only clash blocks a proposal and another room permits the same time', async (t) => {
  const { request } = await startTv3Test(t);
  const path = '/api/conversations/c-linh/proposals';
  const failure = expectError(
    await request('thao', 'POST', path, 409, {
      date: saturday,
      items: [shoot('09:00', '10:00', 'u-tuan', 'r-a')],
    }),
    'CLASH',
  );
  assert.deepEqual(
    failure.details.clashes.map(({ resource }) => resource.id),
    ['r-a'],
  );

  const { proposal } = await request('thao', 'POST', path, 201, {
    date: saturday,
    items: [shoot('09:00', '10:00')],
  });
  assert.equal(proposal.status, 'pending');
  assert.equal(proposal.items[0].room.id, 'r-b');
});
