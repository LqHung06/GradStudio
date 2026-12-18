import { formatIsoPlus07 } from '../config.mjs';
import { AppError } from '../errors.mjs';

export const bookingStatuses = ['awaiting_deposit', 'booked', 'completed', 'cancelled'];

function formatBooking(row) {
  return {
    code: row.code,
    customer: { id: row.customer_id, name: row.customer_name },
    conversationId: row.conversation_id,
    serviceName: row.service_name,
    shootType: row.shoot_type,
    package: {
      id: row.package_id,
      name: row.package_name,
      durationHours: Number(row.duration_hours),
      editedPhotos: row.edited_photos,
    },
    extras: row.extras,
    date: row.date,
    requestedTime: row.requested_time,
    items: row.items,
    price: row.price,
    deposit: row.deposit_amount,
    remaining: row.remaining_amount,
    status: row.status,
    paymentStatus: row.payment_status,
    selection: { limit: row.edited_photos, selectedCount: row.selected_count },
    finalLink: row.final_link,
    createdAt: formatIsoPlus07(row.created_at),
  };
}

export async function selectBookings(db, { code = null, customerId = null, staffId = null, status = null } = {}) {
  const { rows } = await db.query(
    `SELECT b.*, TO_CHAR(b.shoot_date, 'YYYY-MM-DD') AS date, c.name AS customer_name, e.name AS editor_name,
            COALESCE(schedule.items, '[]'::jsonb) AS items,
            (SELECT COUNT(*)::int FROM photo_selections ps WHERE ps.booking_code = b.code) AS selected_count
     FROM bookings b JOIN users c ON c.id = b.customer_id
     LEFT JOIN users e ON e.id = b.editor_id
     LEFT JOIN LATERAL (
       SELECT JSONB_AGG(JSONB_BUILD_OBJECT(
         'kind', bi.kind, 'start', bi.start_time, 'end', bi.end_time,
         'staff', JSONB_BUILD_OBJECT('id', u.id, 'name', u.name),
         'room', CASE WHEN r.id IS NULL THEN NULL ELSE JSONB_BUILD_OBJECT('id', r.id, 'name', r.name) END
       ) ORDER BY bi.position) AS items
       FROM booking_items bi JOIN users u ON u.id = bi.staff_id LEFT JOIN rooms r ON r.id = bi.room_id
       WHERE bi.booking_code = b.code
     ) schedule ON TRUE
     WHERE ($1::text IS NULL OR b.code = $1)
       AND ($2::text IS NULL OR b.customer_id = $2)
       AND ($3::text IS NULL OR EXISTS (SELECT 1 FROM jobs j WHERE j.booking_code = b.code AND j.staff_id = $3))
       AND ($4::text IS NULL OR b.status = $4)
     ORDER BY b.created_at DESC, b.code DESC`,
    [code, customerId, staffId, status],
  );
  return rows;
}

export async function listBookings(db, auth, status) {
  const rows = await selectBookings(db, { customerId: auth.role === 'customer' ? auth.id : null, status });
  return rows.map(formatBooking);
}

export function missingBooking() {
  return new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking này');
}

export async function lockBooking(db, code) {
  const {
    rows: [row],
  } = await db.query(
    `SELECT b.*, TO_CHAR(shoot_date, 'YYYY-MM-DD') AS date
     FROM bookings b WHERE code = $1 FOR UPDATE`,
    [code],
  );
  if (!row) throw missingBooking();
  return row;
}

export async function readBookingSlots(db, code) {
  const { rows } = await db.query(
    `SELECT id, kind, start_time AS start, end_time AS end, staff_id AS "staffId", room_id AS "roomId"
     FROM booking_items WHERE booking_code = $1 ORDER BY position`,
    [code],
  );
  return rows;
}

export async function readBooking(db, code, auth = null) {
  const [row] = await selectBookings(db, {
    code,
    customerId: auth?.role === 'customer' ? auth.id : null,
    staffId: auth?.role === 'staff' ? auth.id : null,
  });
  if (!row) throw missingBooking();
  return { row, booking: formatBooking(row) };
}

export const PAYMENT_BLOCKED = 'Khách đang thanh toán. Vui lòng thử lại sau khi giao dịch hết hạn.';
const SHOOT_BLOCKED = 'Việc chụp ảnh đã bắt đầu hoặc đã hoàn thành.';
const CLOSED_BOOKING = 'Booking đã hủy hoặc đã hoàn thành.';

export async function readBookingGuards(db, row, now) {
  const {
    rows: [{ expires_at: deadline }],
  } = await db.query(
    `SELECT MAX(expires_at) AS expires_at FROM payments
     WHERE booking_code = $1 AND status = 'pending' AND expires_at > $2`,
    [row.code, now],
  );
  const { rows: jobs } = await db.query(
    "SELECT kind, status FROM jobs WHERE booking_code = $1 AND kind IN ('shoot', 'edit')",
    [row.code],
  );

  const open = row.status === 'booked' || row.status === 'awaiting_deposit';
  const shootStarted = jobs.some((job) => job.kind === 'shoot' && job.status !== 'todo');
  const editJobs = jobs.filter((job) => job.kind === 'edit');
  const edited = editJobs.length > 0 && editJobs.every((job) => job.status === 'done');
  const paymentRetryAt = deadline ? formatIsoPlus07(deadline) : null;
  const paymentBlockedReason = paymentRetryAt ? PAYMENT_BLOCKED : null;

  let rescheduleBlockedReason = paymentBlockedReason;
  if (!open) rescheduleBlockedReason = CLOSED_BOOKING;
  else if (row.payment_status === 'paid_in_full') rescheduleBlockedReason = 'Booking đã thanh toán đủ.';
  else if (shootStarted) rescheduleBlockedReason = SHOOT_BLOCKED;

  let finalLinkBlockedReason = null;
  if (row.status !== 'booked') finalLinkBlockedReason = 'Chỉ gửi link ảnh cho booking đã đặt lịch.';
  else if (row.payment_status !== 'paid_in_full') finalLinkBlockedReason = 'Khách chưa thanh toán đủ.';
  else if (!edited) finalLinkBlockedReason = 'Việc chỉnh ảnh chưa hoàn thành.';

  return {
    rescheduleBlockedReason,
    cancelBlockedReason: open ? paymentBlockedReason : CLOSED_BOOKING,
    finalLinkBlockedReason,
    paymentRetryAt,
  };
}

const receiptStatuses = new Map([
  ['Nhận sau hạn', 'received_after_expiry'],
  ['Nhận sau khi hủy', 'received_after_cancel'],
  ['Thực thu lượt cũ đã bị thay thế', 'received_for_superseded_attempt'],
]);

async function readLateCaptures(db, code) {
  const { rows } = await db.query(
    `SELECT r.*, p.expires_at AS attempt_expires_at FROM late_payment_receipts r
     JOIN payments p ON p.id = r.payment_id
     WHERE r.booking_code = $1 ORDER BY r.received_at DESC, r.id`,
    [code],
  );
  return rows.map((row) => ({
    paymentId: row.payment_id,
    kind: row.kind,
    expiresAt: formatIsoPlus07(row.attempt_expires_at),
    lateCapture: {
      status: receiptStatuses.get(row.status_label) ?? 'received_after_expiry',
      label: row.status_label,
      amount: row.amount,
      gatewayTransactionNo: row.gateway_tx_id,
      gatewayPayDate: row.gateway_paid_at
        ? formatIsoPlus07(row.gateway_paid_at).slice(0, 19).replace(/[-:T]/g, '')
        : null,
      receivedAt: formatIsoPlus07(row.received_at),
    },
  }));
}

export async function readBookingDetail(db, code, auth, now) {
  const { row, booking } = await readBooking(db, code, auth);
  if (auth.role !== 'admin') return { booking };
  const guards = await readBookingGuards(db, row, now);
  const lateCaptures = await readLateCaptures(db, code);
  return {
    booking,
    adminActions: { ...guards, editor: row.editor_id ? { id: row.editor_id, name: row.editor_name } : null },
    lateCaptures,
  };
}
