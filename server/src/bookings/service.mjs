import { isResourceId, validateSchedule } from '../availability/service.mjs';
import { getServerNow } from '../config.mjs';
import {
  AGREEMENT_REQUIRED,
  BOOKING_ALREADY_LINKED,
  createBlockedReason,
  latestRequest,
  lockConversation,
  readProposals,
} from '../conversations/records.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import { asPlainObject } from '../validation.mjs';
import { hasCompatibleMakeup, hasMakeupExtra, readExtras, readPackage, validExtraIds } from './catalog.mjs';
import { readBooking } from './records.mjs';

function parseCreate(value) {
  const { conversationId, proposalId, shootType: rawShootType, packageId, extraIds, editorId } = asPlainObject(value);
  const fields = {};
  for (const [name, id] of Object.entries({ conversationId, proposalId, packageId, editorId })) {
    if (!isResourceId(id)) fields[name] = 'Vui lòng chọn mã hợp lệ';
  }
  const shootType = typeof rawShootType === 'string' ? rawShootType.trim() : '';
  if (!shootType || shootType.length > 120) fields.shootType = 'Loại chụp phải có từ 1 đến 120 ký tự';
  if (!validExtraIds(extraIds)) fields.extraIds = 'Chọn tối đa 20 dịch vụ thêm, không trùng mã';
  if (Object.keys(fields).length) throw validationError(fields);
  return { conversationId, proposalId, shootType, packageId, extraIds, editorId };
}

function finalSchedule(proposal, needsMakeup) {
  const items = proposal.items.map((item) => ({
    kind: item.kind,
    start: item.start,
    end: item.end,
    staffId: item.staff.id,
    roomId: item.room?.id ?? null,
  }));
  const shoot = items.filter((item) => item.kind === 'shoot');
  if (needsMakeup && !hasCompatibleMakeup(items)) {
    throw new AppError(
      409,
      'CONFLICT',
      'Dịch vụ đã chọn cần có ca makeup và thợ makeup. Hãy gửi đề xuất mới để khách đồng ý.',
    );
  }
  if (shoot.length !== 1 || items.length !== (needsMakeup ? 2 : 1)) {
    throw new AppError(409, 'CONFLICT', 'Lịch đã đồng ý không phù hợp dịch vụ. Hãy gửi đề xuất mới để khách đồng ý.');
  }
  return { date: proposal.date, items };
}

async function nextBookingCode(db) {
  await db.query("SELECT pg_advisory_xact_lock(hashtext('gradstudio_booking_id'))");
  const {
    rows: [row],
  } = await db.query("SELECT MAX(SUBSTRING(code FROM '^GS-([0-9]+)$')::bigint) AS max FROM bookings");
  return `GS-${BigInt(row.max ?? 1023) + 1n}`;
}

export async function createBooking(pool, config, value) {
  const input = parseCreate(value);
  return withTransaction(pool, async (db) => {
    const conversation = await lockConversation(db, input.conversationId);
    if (conversation.booking_code || conversation.status === 'done') {
      throw new AppError(409, 'CONFLICT', BOOKING_ALREADY_LINKED);
    }
    const [proposal] = await readProposals(db, conversation.id, input.proposalId);
    if (!proposal) {
      const { rowCount } = await db.query('SELECT id FROM proposals WHERE id = $1', [input.proposalId]);
      if (rowCount) throw new AppError(409, 'CONFLICT', 'Đề xuất không thuộc hội thoại này');
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy đề xuất');
    }
    if (proposal.status !== 'accepted' || conversation.accepted_proposal_id !== proposal.id) {
      throw new AppError(409, 'CONFLICT', createBlockedReason(conversation) ?? AGREEMENT_REQUIRED);
    }

    const pkg = await readPackage(db, input.packageId);
    const last = await latestRequest(db, conversation.id);
    const { rowCount: editors } = await db.query(
      `SELECT u.id FROM users u JOIN staff_profiles sp ON sp.user_id = u.id
       WHERE u.id = $1 AND u.role = 'staff' AND u.active AND sp.skill = 'photo'`,
      [input.editorId],
    );
    if (!pkg) throw validationError({ packageId: 'Gói chụp không tồn tại' });
    if (!editors) throw validationError({ editorId: 'Vui lòng chọn người chỉnh ảnh có kỹ năng ảnh' });

    const preference = last?.request_payload;
    const extraIds = [...new Set([...(preference?.extraIds ?? []), ...input.extraIds])];
    const extras = await readExtras(db, extraIds, 'extraIds');
    const needsMakeup = pkg.includes_makeup || hasMakeupExtra(extraIds);
    const { date, items } = await validateSchedule(db, finalSchedule(proposal, needsMakeup));
    const shootStart = items.find((item) => item.kind === 'shoot').start;
    let requestedTime = null;
    if (preference && (preference.preferredDate !== date || preference.preferredTime !== shootStart)) {
      requestedTime = { start: preference.preferredTime, note: proposal.note };
    }

    const code = await nextBookingCode(db);
    const now = getServerNow(config);
    const deposit = Math.round(pkg.price * 0.3);
    await db.query(
      `INSERT INTO bookings (code, customer_id, conversation_id, service_id, service_name, shoot_type, package_id,
        package_name, duration_hours, edited_photos, requires_makeup, extras, shoot_date, requested_time,
        price, deposit_amount, remaining_amount, status, payment_status, editor_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13, $14,
               $15, $16, $17, 'awaiting_deposit', 'unpaid', $18, $19)`,
      [
        code,
        conversation.customer_id,
        conversation.id,
        pkg.service_id,
        pkg.service_name,
        input.shootType,
        pkg.id,
        pkg.name,
        pkg.duration_hours,
        pkg.edited_photos,
        needsMakeup,
        JSON.stringify(extras),
        date,
        requestedTime,
        pkg.price,
        deposit,
        pkg.price - deposit,
        input.editorId,
        now,
      ],
    );
    for (const [index, item] of items.entries()) {
      await db.query(
        `INSERT INTO booking_items (id, booking_code, position, kind, start_time, end_time, staff_id, room_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [`I-${code}-${item.kind}`, code, index, item.kind, item.start, item.end, item.staffId, item.roomId],
      );
    }
    await db.query('UPDATE conversations SET updated_at = $2 WHERE id = $1', [conversation.id, now]);
    const { booking } = await readBooking(db, code);
    return { booking };
  });
}
