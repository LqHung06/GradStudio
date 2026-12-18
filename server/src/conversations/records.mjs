import { formatIsoPlus07 } from '../config.mjs';
import { AppError } from '../errors.mjs';

const identifiers = {
  conversation: {
    prefix: 'c',
    max: "SELECT MAX(SUBSTRING(id FROM '^c-([0-9]+)$')::bigint) AS max FROM conversations",
  },
  message: {
    prefix: 'm',
    max: "SELECT MAX(SUBSTRING(id FROM '^m-([0-9]+)$')::bigint) AS max FROM messages",
  },
  proposal: {
    prefix: 'p',
    max: "SELECT MAX(SUBSTRING(id FROM '^p-([0-9]+)$')::bigint) AS max FROM proposals",
  },
};

export const BOOKING_ALREADY_LINKED = 'Hội thoại này đã có booking hoặc đã hoàn thành. Cần yêu cầu đặt lịch mới.';
export const AGREEMENT_CHANGED = 'Khách đã gửi yêu cầu đổi giờ';
export const AGREEMENT_REQUIRED = 'Khách chưa đồng ý giờ đề xuất này';

export async function nextId(db, kind) {
  const { prefix, max } = identifiers[kind];
  await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`gradstudio_${kind}_id`]);
  const {
    rows: [row],
  } = await db.query(max);
  return `${prefix}-${BigInt(row.max ?? 0) + 1n}`;
}

function missingConversation() {
  return new AppError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại');
}

export function conversationSummary(row) {
  return {
    id: row.id,
    customer: { id: row.customer_id, name: row.customer_name },
    topic: row.topic,
    status: row.status,
    lastMessage: { text: row.last_message_text, at: formatIsoPlus07(row.last_message_at) },
    bookingCode: row.booking_code ?? null,
    updatedAt: formatIsoPlus07(row.updated_at),
  };
}

export async function readConversations(db, { customerId = null, status = null, id = null } = {}) {
  const { rows } = await db.query(
    `SELECT c.*, u.name AS customer_name, b.code AS booking_code
     FROM conversations c JOIN users u ON u.id = c.customer_id
     LEFT JOIN bookings b ON b.conversation_id = c.id
     WHERE ($1::text IS NULL OR c.customer_id = $1)
       AND ($2::text IS NULL OR c.status = $2)
       AND ($3::text IS NULL OR c.id = $3)
     ORDER BY c.last_message_at DESC, c.id`,
    [customerId, status, id],
  );
  return rows;
}

export async function lockConversation(db, id, customerId = null) {
  const { rowCount } = await db.query(
    'SELECT id FROM conversations WHERE id = $1 AND ($2::text IS NULL OR customer_id = $2) FOR UPDATE',
    [id, customerId],
  );
  if (!rowCount) throw missingConversation();
  // Use a new statement after the lock so a booking created by the previous holder is visible.
  const [row] = await readConversations(db, { id });
  return row;
}

export async function latestRequest(db, conversationId) {
  const { rows } = await db.query(
    `SELECT request_payload, text
     FROM messages
     WHERE conversation_id = $1 AND message_type = 'request'
     ORDER BY created_at DESC, LENGTH(id) DESC, id DESC LIMIT 1`,
    [conversationId],
  );
  return rows[0] ?? null;
}

export async function readProposals(db, conversationId, id = null) {
  const { rows } = await db.query(
    `SELECT p.id, p.status, TO_CHAR(p.shoot_date, 'YYYY-MM-DD') AS date, p.note,
            COALESCE(plan.items, '[]'::jsonb) AS items
     FROM proposals p
     LEFT JOIN LATERAL (
       SELECT JSONB_AGG(JSONB_BUILD_OBJECT(
         'kind', i.kind, 'start', i.start_time, 'end', i.end_time,
         'staff', JSONB_BUILD_OBJECT('id', u.id, 'name', u.name),
         'room', CASE WHEN r.id IS NULL THEN NULL ELSE JSONB_BUILD_OBJECT('id', r.id, 'name', r.name) END
       ) ORDER BY i.position) AS items
       FROM proposal_items i JOIN users u ON u.id = i.staff_id
       LEFT JOIN rooms r ON r.id = i.room_id
       WHERE i.proposal_id = p.id
     ) plan ON TRUE
     WHERE p.conversation_id = $1 AND ($2::text IS NULL OR p.id = $2)
     ORDER BY p.created_at DESC, LENGTH(p.id) DESC, p.id DESC`,
    [conversationId, id],
  );
  return rows;
}

export async function readMessage(db, id, proposal = null) {
  const {
    rows: [row],
  } = await db.query(
    `SELECT m.*, u.name AS sender_name
     FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.id = $1`,
    [id],
  );
  return messageView(row, proposal);
}

function messageView(row, proposal) {
  return {
    id: row.id,
    from: row.sender_role,
    author: { id: row.sender_id, name: row.sender_name },
    type: row.message_type,
    text: row.text,
    request: row.request_payload,
    proposal,
    at: formatIsoPlus07(row.created_at),
  };
}

export function createBlockedReason(row) {
  if (row.booking_code || row.status === 'done') return BOOKING_ALREADY_LINKED;
  if (row.accepted_proposal_id) return null;
  return row.booking_lock_reason ?? AGREEMENT_REQUIRED;
}

export async function readConversationDetail(db, id, auth) {
  const customerId = auth.role === 'customer' ? auth.id : null;
  const [row] = await readConversations(db, { id, customerId });
  if (!row) throw missingConversation();
  const { rows: messages } = await db.query(
    `SELECT m.*, u.name AS sender_name
     FROM messages m JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_id = $1
     ORDER BY m.created_at, LENGTH(m.id), m.id`,
    [id],
  );
  const proposals = await readProposals(db, id);
  const byId = new Map(proposals.map((proposal) => [proposal.id, proposal]));
  const detail = {
    ...conversationSummary(row),
    messages: messages.map((message) => messageView(message, byId.get(message.proposal_id) ?? null)),
    acceptedProposalId: row.accepted_proposal_id,
  };
  if (auth.role === 'admin') detail.createBookingBlockedReason = createBlockedReason(row);
  return detail;
}
