import {
  isResourceId,
  isStudioDate,
  isStudioTime,
  requireFreeSchedule,
  validateSchedule,
} from '../availability/service.mjs';
import { hasCompatibleMakeup, hasMakeupExtra, readExtras, readPackage, validExtraIds } from '../bookings/catalog.mjs';
import { getServerNow } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import { asPlainObject } from '../validation.mjs';
import {
  AGREEMENT_CHANGED,
  AGREEMENT_REQUIRED,
  BOOKING_ALREADY_LINKED,
  conversationSummary,
  latestRequest,
  lockConversation,
  nextId,
  readConversationDetail,
  readConversations,
  readMessage,
  readProposals,
} from './records.mjs';

export const conversationStatuses = ['unanswered', 'consulting', 'scheduled', 'done'];

async function parseMessage(db, value, role) {
  const body = asPlainObject(value);
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const fields = {};
  if (!text || text.length > 1000) fields.text = 'Tin nhắn phải có từ 1 đến 1000 ký tự';

  if (!Object.hasOwn(body, 'request')) {
    if (Object.keys(fields).length) throw validationError(fields);
    return { text, request: null };
  }
  if (role !== 'customer' || !body.request || typeof body.request !== 'object' || Array.isArray(body.request)) {
    fields.request = 'Yêu cầu đặt lịch phải do khách gửi và có đầy đủ thông tin';
    throw validationError(fields);
  }

  const { packageId, preferredDate, preferredTime, extraIds } = body.request;
  const shootType = typeof body.request.shootType === 'string' ? body.request.shootType.trim() : '';
  if (!shootType || shootType.length > 120) fields['request.shootType'] = 'Loại chụp phải có từ 1 đến 120 ký tự';
  if (!isResourceId(packageId)) fields['request.packageId'] = 'Vui lòng chọn gói chụp';
  if (!isStudioDate(preferredDate)) fields['request.preferredDate'] = 'Ngày mong muốn phải là ngày hợp lệ';
  if (!isStudioTime(preferredTime)) fields['request.preferredTime'] = 'Giờ mong muốn phải có dạng HH:mm';
  if (!validExtraIds(extraIds)) fields['request.extraIds'] = 'Chọn tối đa 20 dịch vụ thêm, không trùng mã';
  if (Object.keys(fields).length) throw validationError(fields);

  const selectedPackage = await readPackage(db, packageId);
  if (!selectedPackage) throw validationError({ 'request.packageId': 'Gói chụp không tồn tại' });
  const extras = await readExtras(db, extraIds, 'request.extraIds');
  return {
    text,
    request: {
      shootType,
      packageId,
      packageName: selectedPackage.name,
      preferredDate,
      preferredTime,
      extraIds,
      extraNames: extras.map((extra) => extra.name),
    },
  };
}

async function selectDestination(db, auth, selectedId, request) {
  if (auth.role === 'admin') return lockConversation(db, selectedId);

  // Serialize customer destinations without blocking foreign-key checks in G6.
  await db.query('SELECT id FROM users WHERE id = $1 FOR NO KEY UPDATE', [auth.id]);
  if (selectedId) {
    const selected = await lockConversation(db, selectedId, auth.id);
    if (selected.status !== 'done' && (!request || !selected.booking_code)) return selected;
  }

  const allowLinked = !selectedId && !request;
  for (;;) {
    const {
      rows: [candidate],
    } = await db.query(
      `SELECT c.id
       FROM conversations c LEFT JOIN bookings b ON b.conversation_id = c.id
       WHERE c.customer_id = $1 AND c.status <> 'done' AND ($2::boolean OR b.code IS NULL)
       ORDER BY (b.code IS NOT NULL), c.last_message_at DESC, c.id ASC
       LIMIT 1`,
      [auth.id, allowLinked],
    );
    if (!candidate) return null;
    const destination = await lockConversation(db, candidate.id, auth.id);
    if (destination.status !== 'done' && (allowLinked || !destination.booking_code)) return destination;
  }
}

async function changesAgreement(db, row, request) {
  const last = await latestRequest(db, row.id);
  const [proposal] = await readProposals(db, row.id);
  if (!proposal || !['accepted', 'pending'].includes(proposal.status)) return false;

  const previous = last?.request_payload;
  const offeredShoot = proposal.items.find((item) => item.kind === 'shoot');
  const repeatsPreference =
    previous?.preferredDate === request.preferredDate && previous?.preferredTime === request.preferredTime;
  const repeatsOffer = proposal.date === request.preferredDate && offeredShoot?.start === request.preferredTime;
  if ((!repeatsPreference && !repeatsOffer) || previous?.packageId !== request.packageId) return true;

  const addedMakeup = hasMakeupExtra(request.extraIds) && !hasMakeupExtra(previous?.extraIds ?? []);
  return addedMakeup && !hasCompatibleMakeup(proposal.items);
}

async function supersedeProposals(db, id, reason) {
  await db.query(
    `UPDATE proposals SET status = 'superseded', superseded_reason = $2
     WHERE conversation_id = $1 AND status IN ('pending', 'accepted')`,
    [id, reason],
  );
}

async function appendMessage(db, { id, auth, type, text, request = null, proposalId = null, now }) {
  const messageId = await nextId(db, 'message');
  await db.query(
    `INSERT INTO messages (id, conversation_id, sender_id, sender_role, message_type,
                           text, request_payload, proposal_id, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [messageId, id, auth.id, auth.role === 'admin' ? 'studio' : 'customer', type, text, request, proposalId, now],
  );
  return messageId;
}

export async function sendMessage(pool, config, auth, body, selectedId = null) {
  return withTransaction(pool, async (db) => {
    const { text, request } = await parseMessage(db, body, auth.role);
    const row = await selectDestination(db, auth, selectedId, request);
    const id = row?.id ?? (await nextId(db, 'conversation'));
    const now = getServerNow(config);

    if (!row) {
      await db.query(
        `INSERT INTO conversations (id, customer_id, topic, status, last_message_text,
                                    last_message_at, updated_at, created_at)
         VALUES ($1, $2, $3, 'unanswered', $3, $4, $4, $4)`,
        [id, auth.id, text, now],
      );
    } else {
      const invalidated = request && (await changesAgreement(db, row, request));
      if (invalidated) await supersedeProposals(db, id, AGREEMENT_CHANGED);
      const firstStudioReply = row.status === 'unanswered' && auth.role === 'admin';
      await db.query(
        `UPDATE conversations SET status = $2, accepted_proposal_id = $3, booking_lock_reason = $4,
           last_message_text = $5, last_message_at = $6, updated_at = $6 WHERE id = $1`,
        [
          id,
          invalidated || firstStudioReply ? 'consulting' : row.status,
          invalidated ? null : row.accepted_proposal_id,
          invalidated ? AGREEMENT_CHANGED : row.booking_lock_reason,
          text,
          now,
        ],
      );
    }

    const messageId = await appendMessage(db, { id, auth, type: request ? 'request' : 'text', text, request, now });
    if (!selectedId) {
      return { status: row ? 200 : 201, body: { conversation: await readConversationDetail(db, id, auth) } };
    }
    const [updated] = await readConversations(db, { id });
    return {
      status: 201,
      body: { message: await readMessage(db, messageId), conversation: conversationSummary(updated) },
    };
  });
}

export async function proposeSchedule(pool, config, auth, id, body) {
  const input = asPlainObject(body);
  const note = Object.hasOwn(input, 'note') ? input.note : '';
  if (typeof note !== 'string' || note.length > 1000) {
    throw validationError({ note: 'Ghi chú tối đa 1000 ký tự' });
  }
  return withTransaction(pool, async (db) => {
    const row = await lockConversation(db, id);
    if (row.booking_code || row.status === 'done') throw new AppError(409, 'CONFLICT', BOOKING_ALREADY_LINKED);
    const schedule = await validateSchedule(db, input);
    const { date, items } = schedule;
    if (!items.some((item) => item.kind === 'shoot') || new Set(items.map((item) => item.kind)).size !== items.length) {
      throw validationError({ items: 'Lịch cần một ca chụp và tối đa một ca makeup' });
    }
    const last = (await latestRequest(db, id))?.request_payload;
    const selectedPackage = last && (await readPackage(db, last.packageId));
    const needsMakeup = selectedPackage?.includes_makeup || hasMakeupExtra(last?.extraIds ?? []);
    if ((needsMakeup || items.some((item) => item.kind === 'makeup')) && !hasCompatibleMakeup(items)) {
      throw validationError({ items: 'Lịch cần ca makeup bắt đầu không muộn hơn ca chụp' });
    }
    await requireFreeSchedule(db, schedule);

    const now = getServerNow(config);
    const proposalId = await nextId(db, 'proposal');
    await supersedeProposals(db, id, 'Studio đã gửi đề xuất mới');
    await db.query(
      `INSERT INTO proposals (id, conversation_id, status, shoot_date, note, created_at)
       VALUES ($1, $2, 'pending', $3, $4, $5)`,
      [proposalId, id, date, note, now],
    );
    for (const [index, item] of items.entries()) {
      await db.query(
        `INSERT INTO proposal_items (id, proposal_id, position, kind, start_time, end_time, staff_id, room_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [`${proposalId}-${index + 1}`, proposalId, index, item.kind, item.start, item.end, item.staffId, item.roomId],
      );
    }
    const messageId = await appendMessage(db, { id, auth, type: 'proposal', text: note, proposalId, now });
    await db.query(
      `UPDATE conversations SET status = 'consulting', accepted_proposal_id = NULL, booking_lock_reason = $2,
         last_message_text = $3, last_message_at = $4, updated_at = $4 WHERE id = $1`,
      [id, AGREEMENT_REQUIRED, note, now],
    );
    const [proposal] = await readProposals(db, id, proposalId);
    return { proposal, message: await readMessage(db, messageId, proposal) };
  });
}

export async function answerProposal(pool, config, auth, id, proposalId, body) {
  const { decision } = asPlainObject(body);
  if (decision !== 'accepted' && decision !== 'declined') {
    throw validationError({ decision: 'Chọn accepted hoặc declined' });
  }
  return withTransaction(pool, async (db) => {
    const row = await lockConversation(db, id, auth.id);
    const proposals = await readProposals(db, id);
    const proposal = proposals.find((item) => item.id === proposalId);
    if (!proposal) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy đề xuất');
    if (row.booking_code || row.status === 'done') throw new AppError(409, 'CONFLICT', BOOKING_ALREADY_LINKED);
    if (proposal.status !== 'pending' || proposals[0].id !== proposalId) {
      throw new AppError(409, 'CONFLICT', 'Đề xuất đã bị thay thế. Vui lòng xem đề xuất mới nhất.');
    }

    const accepted = decision === 'accepted';
    await db.query('UPDATE proposals SET status = $2 WHERE id = $1', [proposalId, decision]);
    await db.query(
      'UPDATE conversations SET status = $2, accepted_proposal_id = $3, booking_lock_reason = $4, updated_at = $5 WHERE id = $1',
      [
        id,
        accepted ? 'scheduled' : 'consulting',
        accepted ? proposalId : null,
        accepted ? null : AGREEMENT_REQUIRED,
        getServerNow(config),
      ],
    );
    const [updated] = await readConversations(db, { id });
    return { proposal: { ...proposal, status: decision }, conversation: conversationSummary(updated) };
  });
}
