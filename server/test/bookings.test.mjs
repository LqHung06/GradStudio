import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expectError, startTv3Test } from './support/tv3.mjs';
import {
  agreedItems,
  makeup,
  saturday,
  seedAcceptedPremiumProposal,
  seedBooking,
  shoot,
  sunday,
} from './support/tv3-fixtures.mjs';

const thread = '/api/conversations/c-linh';
const premium = { packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân' };
const cv = { packageId: 'pkg-cv', shootType: 'Chân dung cá nhân' };

function sendPreference(
  request,
  { service = premium, date = saturday, time = '09:00', extraIds = ['ex-makeup'] } = {},
) {
  return request('linh', 'POST', `${thread}/messages`, 201, {
    text: `Mình muốn đăng ký lúc ${time}.`,
    request: { ...service, preferredDate: date, preferredTime: time, extraIds },
  });
}

async function propose(request, items, date = saturday) {
  const { proposal } = await request('thao', 'POST', `${thread}/proposals`, 201, {
    date,
    items,
  });
  assert.equal(proposal.status, 'pending');
  return proposal;
}

async function accept(request, proposal) {
  const reply = await request('linh', 'PATCH', `${thread}/proposals/${proposal.id}`, 200, {
    decision: 'accepted',
  });
  assert.equal(reply.proposal.status, 'accepted');
  assert.equal(reply.conversation.status, 'scheduled');
}

function create(request, proposal, { status = 201, service = premium, extraIds = [] } = {}) {
  return request('thao', 'POST', '/api/bookings', status, {
    conversationId: 'c-linh',
    proposalId: proposal.id,
    ...service,
    extraIds,
    editorId: 'u-ha',
  });
}

async function assertProposalSuperseded(request, original) {
  const { conversation } = await request('thao', 'GET', thread, 200);
  assert.equal(conversation.status, 'consulting');
  assert.equal(conversation.acceptedProposalId, null);
  const previous = conversation.messages.find((message) => message.proposal?.id === original.id);
  assert.equal(previous?.proposal.status, 'superseded');
}

test('R2 a structured move from 14:00 to 16:00 requires another agreement before GS-1024', async (t) => {
  const { request } = await startTv3Test(t);
  await sendPreference(request);
  const original = await propose(request, agreedItems);
  await accept(request, original);

  const changed = await sendPreference(request, { time: '16:00' });
  assert.equal(changed.message.type, 'request');
  assert.equal(changed.conversation.status, 'consulting');
  const { conversation } = await request('thao', 'GET', thread, 200);
  assert.equal(conversation.bookingCode, null);
  assert.equal(conversation.acceptedProposalId, null);
  assert.equal(conversation.createBookingBlockedReason, 'Khách đã gửi yêu cầu đổi giờ');
  assert.equal(
    conversation.messages.find((message) => message.proposal?.id === original.id)?.proposal.status,
    'superseded',
  );

  const stale = expectError(await create(request, original, { status: 409 }), 'CONFLICT');
  assert.equal(stale.message, conversation.createBookingBlockedReason);
  expectError(
    await request('linh', 'PATCH', `${thread}/proposals/${original.id}`, 409, {
      decision: 'accepted',
    }),
    'CONFLICT',
  );

  const replacement = await propose(request, [makeup('15:00', '16:00'), shoot('16:00', '18:00')]);
  expectError(await create(request, replacement, { status: 409 }), 'CONFLICT');
  await accept(request, replacement);
  const { booking } = await create(request, replacement);
  assert.equal(booking.code, 'GS-1024');
  assert.equal(booking.conversationId, 'c-linh');
  assert.equal(booking.customer.id, 'u-linh');
  assert.equal(booking.date, saturday);
  assert.deepEqual(booking.items, replacement.items);
  assert.equal(booking.items.find((item) => item.kind === 'shoot').start, '16:00');
  assert.equal(booking.package.id, 'pkg-tn-premium');
  assert.equal(booking.status, 'awaiting_deposit');
  assert.equal(booking.paymentStatus, 'unpaid');
  assert.deepEqual([booking.price, booking.deposit, booking.remaining], [1800000, 540000, 1260000]);
  const detail = await request('thao', 'GET', '/api/bookings/GS-1024', 200);
  assert.equal(detail.adminActions.editor.id, 'u-ha');
  const linked = await request('linh', 'GET', thread, 200);
  assert.equal(linked.conversation.bookingCode, 'GS-1024');
  expectError(await create(request, replacement, { status: 409 }), 'CONFLICT');
});

test('R2 a structured date-only change invalidates the accepted proposal', async (t) => {
  const { request } = await startTv3Test(t);
  const preference = { time: '16:30', extraIds: ['ex-makeup'] };
  const items = [makeup('15:30', '16:30'), shoot('16:30', '18:30')];
  await sendPreference(request, preference);
  const original = await propose(request, items);
  await accept(request, original);
  const before = await request('thao', 'GET', thread, 200);
  assert.equal(before.conversation.acceptedProposalId, original.id);

  const changed = await sendPreference(request, { ...preference, date: sunday });
  assert.equal(changed.conversation.status, 'consulting');
  await assertProposalSuperseded(request, original);
  expectError(await create(request, original, { status: 409 }), 'CONFLICT');

  const replacement = await propose(request, items, sunday);
  await accept(request, replacement);
  const { booking } = await create(request, replacement);
  assert.equal(booking.date, sunday);
  assert.equal(booking.package.id, premium.packageId);
  assert.deepEqual(booking.items, replacement.items);
  assert.deepEqual(
    booking.extras.map((extra) => extra.id),
    preference.extraIds,
  );
});

test('R2 a structured package-only change invalidates the accepted proposal', async (t) => {
  const { db, request } = await startTv3Test(t);
  const newService = { ...cv, packageId: 'pkg-cv-plus' };
  await db.query(
    `INSERT INTO packages (id, service_id, name, duration_hours, edited_photos, price, includes_makeup)
     SELECT $1, service_id, $2, duration_hours, edited_photos, price, includes_makeup
     FROM packages WHERE id = $3`,
    [newService.packageId, 'Gói Chân dung CV Plus', cv.packageId],
  );
  const preference = { service: cv, time: '14:00', extraIds: ['ex-costume'] };
  const items = [shoot('14:00', '15:30')];
  await sendPreference(request, preference);
  const original = await propose(request, items);
  await accept(request, original);
  const before = await request('thao', 'GET', thread, 200);
  assert.equal(before.conversation.acceptedProposalId, original.id);

  const changed = await sendPreference(request, { ...preference, service: newService });
  assert.equal(changed.conversation.status, 'consulting');
  await assertProposalSuperseded(request, original);
  expectError(await create(request, original, { status: 409, service: newService }), 'CONFLICT');

  const replacement = await propose(request, items);
  await accept(request, replacement);
  const { booking } = await create(request, replacement, { service: newService });
  assert.equal(booking.package.id, newService.packageId);
  assert.equal(booking.date, saturday);
  assert.deepEqual(booking.items, replacement.items);
  assert.deepEqual(
    booking.extras.map((extra) => extra.id),
    preference.extraIds,
  );
});

test('R2 ordinary chat and a costume-only change preserve the accepted proposal', async (t) => {
  const { request } = await startTv3Test(t);
  await sendPreference(request);
  const proposal = await propose(request, agreedItems);
  await accept(request, proposal);

  const chat = await request('linh', 'POST', `${thread}/messages`, 201, {
    text: 'Nếu có dịp khác mình hỏi chụp 16:00 được không?',
  });
  assert.equal(chat.message.type, 'text');
  assert.equal(chat.conversation.status, 'scheduled');
  const afterChat = await request('thao', 'GET', thread, 200);
  assert.equal(afterChat.conversation.acceptedProposalId, proposal.id);

  const costume = await sendPreference(request, { extraIds: ['ex-makeup', 'ex-costume'] });
  assert.equal(costume.conversation.status, 'scheduled');
  const { conversation } = await request('thao', 'GET', thread, 200);
  assert.equal(conversation.acceptedProposalId, proposal.id);
  const { booking } = await create(request, proposal, { extraIds: ['ex-costume', 'ex-makeup'] });
  assert.deepEqual(booking.extras, [
    { id: 'ex-makeup', name: 'Makeup' },
    { id: 'ex-costume', name: 'Thuê áo cử nhân' },
  ]);
  assert.deepEqual(booking.items, proposal.items);
  assert.equal(booking.price, 1800000);
});

test('R2 either kind of makeup requirement needs an accepted makeup slot', async (t) => {
  const { request } = await startTv3Test(t);
  await sendPreference(request, { service: cv, extraIds: [] });
  const shootOnly = await propose(request, [shoot('14:00', '15:30')]);
  await accept(request, shootOnly);

  const included = expectError(await create(request, shootOnly, { status: 409 }), 'CONFLICT');
  assert.match(included.message, /makeup.*đề xuất mới/iu);
  const extra = expectError(
    await create(request, shootOnly, {
      status: 409,
      service: cv,
      extraIds: ['ex-makeup'],
    }),
    'CONFLICT',
  );
  assert.match(extra.message, /makeup.*đề xuất mới/iu);

  const addedMakeup = await sendPreference(request, { service: cv, extraIds: ['ex-makeup'] });
  assert.equal(addedMakeup.conversation.status, 'consulting');
  expectError(await create(request, shootOnly, { status: 409, service: cv }), 'CONFLICT');
  const replacement = await propose(request, [makeup('13:00', '14:00'), shoot('14:00', '15:30')]);
  await accept(request, replacement);
  const { booking } = await create(request, replacement, { service: cv });
  assert.equal(booking.code, 'GS-1024');
  assert.equal(booking.package.id, 'pkg-cv');
  assert.deepEqual(booking.items, replacement.items);
  assert.deepEqual(
    booking.extras.map((item) => item.id),
    ['ex-makeup'],
  );
});

test('R3 price is read at booking creation and remains a server snapshot', async (t) => {
  const { db, request } = await startTv3Test(t);
  const proposal = await seedAcceptedPremiumProposal(db);

  await db.query('UPDATE packages SET price = $1 WHERE id = $2', [1800005, premium.packageId]);
  const { booking } = await create(request, proposal);
  assert.deepEqual([booking.price, booking.deposit, booking.remaining], [1800005, 540002, 1260003]);

  await db.query('UPDATE packages SET price = $1, name = $2 WHERE id = $3', [
    1900000,
    'Gói Premium sau cập nhật',
    premium.packageId,
  ]);
  const saved = await request('linh', 'GET', `/api/bookings/${booking.code}`, 200);
  assert.deepEqual(saved.booking.package, booking.package);
  assert.deepEqual([saved.booking.price, saved.booking.deposit, saved.booking.remaining], [1800005, 540002, 1260003]);
});

test('S4 customer2 can read their own conversation and gets 404 for Linh’s', async (t) => {
  const { request } = await startTv3Test(t);
  const own = await request('customer2', 'GET', '/api/conversations/c-han', 200);
  assert.equal(own.conversation.id, 'c-han');
  const allowed = await request('linh', 'GET', thread, 200);
  assert.equal(allowed.conversation.id, 'c-linh');
  expectError(await request('customer2', 'GET', thread, 404), 'NOT_FOUND');
});

test('S4 GS-1024 is visible to its owner and assigned staff, with controls for both refusals', async (t) => {
  const { db, request } = await startTv3Test(t);
  await seedBooking(db, {
    code: 'GS-1024',
    conversationId: 'c-linh',
    customerId: 'u-linh',
    date: saturday,
    items: agreedItems,
    booked: true,
  });

  const path = '/api/bookings/GS-1024';
  const owner = await request('linh', 'GET', path, 200);
  assert.equal(owner.booking.customer.id, 'u-linh');
  const assigned = await request('tuan', 'GET', path, 200);
  assert.equal(assigned.booking.code, 'GS-1024');
  assert.equal(Object.hasOwn(assigned, 'lateCaptures'), false);
  const otherCustomer = await request('customer2', 'GET', '/api/bookings/GS-1023', 200);
  assert.equal(otherCustomer.booking.code, 'GS-1023');
  const otherStaff = await request('staff3', 'GET', '/api/bookings/GS-1021', 200);
  assert.equal(otherStaff.booking.code, 'GS-1021');

  expectError(await request('customer2', 'GET', path, 404), 'NOT_FOUND');
  expectError(await request('staff3', 'GET', path, 404), 'NOT_FOUND');
});
