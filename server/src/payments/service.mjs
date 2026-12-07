import { randomBytes, randomUUID } from 'node:crypto';

import { formatIsoPlus07, getServerNow } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import { createJobsForBooking } from '../jobs/service.mjs';
import { enqueueReminderForBooking } from '../reminders/service.mjs';
import {
  buildVnpayRedirectUrl,
  formatVnpDate,
  parseVnpPayDate,
  RECONCILIATION_LABELS,
  RECONCILIATION_STATUS_BY_LABEL,
  verifyVnpaySignature,
} from './vnpay.mjs';

const REQUIRED_VNPAY_FIELDS = [
  'vnp_TmnCode',
  'vnp_TxnRef',
  'vnp_Amount',
  'vnp_ResponseCode',
  'vnp_TransactionStatus',
  'vnp_SecureHash',
];

/**
 * Truncates a Date to whole seconds (.000 ms) so DB, API (+07:00), VNPAY, and locks share the exact deadline.
 */
export function truncateToSecond(value) {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(Math.floor(date.getTime() / 1000) * 1000);
}

/**
 * Formats a resource clash into the canonical `Clash` shape from docs/api/README.md.
 */
export function formatReservationClash({ itemIndex, item, resource, conflict }) {
  const kindLabel = item.kind === 'makeup' ? 'makeup' : 'chụp';
  return {
    itemIndex,
    resource: {
      id: resource.id,
      name: resource.name,
      type: resource.type,
    },
    busyFrom: conflict.start_time,
    busyTo: conflict.end_time,
    reason: `${resource.name} bận ${conflict.start_time}–${conflict.end_time} nên ${kindLabel} ${item.start_time}–${item.end_time} bị trùng`,
  };
}

function formatLateCapture(receipt) {
  if (!receipt) return null;
  const status = RECONCILIATION_STATUS_BY_LABEL[receipt.status_label] || 'received_after_expiry';
  return {
    status,
    label: receipt.status_label,
    amount: Number(receipt.amount),
    gatewayTransactionNo: receipt.gateway_tx_id,
    gatewayPayDate: receipt.gateway_paid_at ? formatVnpDate(receipt.gateway_paid_at) : null,
    receivedAt: formatIsoPlus07(receipt.received_at),
  };
}

function formatPayment(row, { includeLateCapture = false, receipt = null } = {}) {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    kind: row.kind,
    amount: Number(row.amount),
    status: row.status,
    provider: row.provider,
    gatewayRef: row.gateway_ref,
    failureReason: row.failure_reason ?? null,
    reservationFailure: row.reservation_failure ?? null,
    lateCapture: includeLateCapture ? formatLateCapture(receipt) : null,
    createdAt: formatIsoPlus07(row.created_at),
    expiresAt: formatIsoPlus07(row.expires_at),
    receivedAt: row.confirmed_at ? formatIsoPlus07(row.confirmed_at) : null,
  };
}

function formatBookingSummary(row) {
  return {
    code: row.code,
    status: row.status,
    paymentStatus: row.payment_status,
  };
}

function normalizeVnpayParams(rawParams) {
  if (!rawParams || typeof rawParams !== 'object' || Array.isArray(rawParams)) {
    throw validationError(
      { params: 'Thiếu dữ liệu phản hồi từ cổng thanh toán' },
      'Chữ ký hoặc dữ liệu thanh toán không hợp lệ',
    );
  }

  const normalized = {};
  for (const [key, value] of Object.entries(rawParams)) {
    if (typeof value !== 'string') {
      throw validationError(
        { params: 'Tham số phản hồi từ cổng thanh toán không hợp lệ' },
        'Chữ ký hoặc dữ liệu thanh toán không hợp lệ',
      );
    }
    normalized[key] = value;
  }

  for (const field of REQUIRED_VNPAY_FIELDS) {
    if (!normalized[field] || normalized[field].trim() === '') {
      throw validationError(
        { params: `Thiếu tham số bắt buộc ${field}` },
        'Chữ ký hoặc dữ liệu thanh toán không hợp lệ',
      );
    }
  }

  return normalized;
}

async function recordLateReceipt(client, { payment, gatewayTxId, gatewayPaidAt, receivedAt, statusKey }) {
  const statusLabel = RECONCILIATION_LABELS[statusKey];
  const receiptId = `lpr-${randomUUID().slice(0, 12)}`;
  await client.query(
    `INSERT INTO late_payment_receipts (
       id, payment_id, booking_code, kind, amount,
       gateway_tx_id, gateway_paid_at, received_at, expires_at, status_label
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (gateway_tx_id) DO NOTHING`,
    [
      receiptId,
      payment.id,
      payment.booking_code,
      payment.kind,
      Number(payment.amount),
      gatewayTxId,
      gatewayPaidAt,
      receivedAt,
      payment.expires_at,
      statusLabel,
    ],
  );
}

/**
 * Atomically checks and reserves staff/room slots for a booking on deposit confirmation (R4).
 */
async function reserveBookingResources(client, bookingCode, shootDate) {
  const { rows: items } = await client.query(
    `SELECT
       bi.id,
       bi.kind,
       bi.start_time,
       bi.end_time,
       bi.staff_id,
       u.name AS staff_name,
       bi.room_id,
       r.name AS room_name
     FROM booking_items bi
     JOIN users u ON u.id = bi.staff_id
     LEFT JOIN rooms r ON r.id = bi.room_id
     WHERE bi.booking_code = $1
     ORDER BY bi.position ASC, bi.id ASC`,
    [bookingCode],
  );

  // Acquire transaction-scoped advisory locks in deterministic sorted order to serialize slot claims.
  const lockKeys = new Set();
  for (const item of items) {
    lockKeys.add(`staff:${item.staff_id}:${shootDate}`);
    if (item.room_id) {
      lockKeys.add(`room:${item.room_id}:${shootDate}`);
    }
  }
  for (const key of [...lockKeys].sort()) {
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [key]);
  }

  const clashes = [];
  for (let itemIndex = 0; itemIndex < items.length; itemIndex += 1) {
    const item = items[itemIndex];
    const checks = [
      { type: 'staff', id: item.staff_id, name: item.staff_name },
      ...(item.room_id ? [{ type: 'room', id: item.room_id, name: item.room_name }] : []),
    ];

    for (const resource of checks) {
      const { rows: conflicts } = await client.query(
        `SELECT booking_code, start_time, end_time
         FROM resource_reservations
         WHERE resource_type = $1
           AND resource_id = $2
           AND shoot_date = $3
           AND booking_code <> $4
           AND start_time < $6
           AND $5 < end_time
         ORDER BY start_time ASC, booking_code ASC`,
        [resource.type, resource.id, shootDate, bookingCode, item.start_time, item.end_time],
      );

      for (const conflict of conflicts) {
        clashes.push(
          formatReservationClash({
            itemIndex,
            item,
            resource,
            conflict,
          }),
        );
      }
    }
  }

  if (clashes.length > 0) {
    return {
      ok: false,
      reservationFailure: {
        message: 'Khung giờ vừa có người đặt. Studio sẽ liên hệ bạn',
        clashes,
      },
    };
  }

  for (const item of items) {
    await client.query(
      `INSERT INTO resource_reservations (
         id, booking_code, booking_item_id, resource_type, resource_id, shoot_date, start_time, end_time
       )
       VALUES ($1, $2, $3, 'staff', $4, $5, $6, $7)`,
      [
        `res-${randomUUID().slice(0, 12)}`,
        bookingCode,
        item.id,
        item.staff_id,
        shootDate,
        item.start_time,
        item.end_time,
      ],
    );

    if (item.room_id) {
      await client.query(
        `INSERT INTO resource_reservations (
           id, booking_code, booking_item_id, resource_type, resource_id, shoot_date, start_time, end_time
         )
         VALUES ($1, $2, $3, 'room', $4, $5, $6, $7)`,
        [
          `res-${randomUUID().slice(0, 12)}`,
          bookingCode,
          item.id,
          item.room_id,
          shootDate,
          item.start_time,
          item.end_time,
        ],
      );
    }
  }

  return { ok: true, reservationFailure: null };
}

/**
 * Creates a pending payment attempt for a booking and returns its signed VNPAY redirect URL.
 */
export async function createBookingPayment(pool, config, { bookingCode, customerId, kind, clientIp }) {
  if (kind !== 'deposit' && kind !== 'remaining') {
    throw validationError({ kind: 'Loại thanh toán phải là deposit hoặc remaining' });
  }

  const now = truncateToSecond(getServerNow(config));
  const ttlMinutes = Number(config.payment.ttlMinutes) || 15;
  const expiresAt = new Date(now.getTime() + ttlMinutes * 60 * 1000);
  const provider = config.payment.provider || 'vnpay';

  const payment = await withTransaction(pool, async (client) => {
    const { rows: bookingRows } = await client.query(
      `SELECT code, customer_id, status, payment_status,
              deposit_amount, remaining_amount, requires_makeup, extras
       FROM bookings
       WHERE code = $1
       FOR UPDATE`,
      [bookingCode],
    );
    const booking = bookingRows[0];
    if (!booking || booking.customer_id !== customerId) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
    }

    if (booking.status === 'cancelled') {
      throw new AppError(409, 'CONFLICT', 'Booking đã hủy, không thể tạo giao dịch thanh toán');
    }
    if (booking.status === 'completed') {
      throw new AppError(409, 'CONFLICT', 'Booking đã hoàn thành, không thể thanh toán thêm');
    }

    if (kind === 'deposit') {
      if (booking.payment_status !== 'unpaid' || booking.status !== 'awaiting_deposit') {
        throw new AppError(409, 'CONFLICT', 'Booking này đã thanh toán cọc hoặc không ở trạng thái chờ cọc');
      }
    } else {
      if (booking.payment_status === 'paid_in_full') {
        throw new AppError(409, 'CONFLICT', 'Booking này đã thanh toán đủ 70% còn lại');
      }
      if (booking.status !== 'booked' || booking.payment_status !== 'deposit_paid') {
        throw new AppError(409, 'CONFLICT', 'Chỉ được thanh toán 70% còn lại khi booking đã xác nhận đặt lịch');
      }

      const { rows: [{ selected_count: selectedCount }] } = await client.query(
        'SELECT COUNT(*)::int AS selected_count FROM photo_selections WHERE booking_code = $1',
        [booking.code],
      );
      if (selectedCount === 0) {
        throw new AppError(409, 'CONFLICT', 'Vui lòng lưu lựa chọn ảnh trước khi thanh toán 70% còn lại');
      }

      const { rows: jobRows } = await client.query(
        'SELECT kind, status FROM jobs WHERE booking_code = $1',
        [booking.code],
      );
      const shootJobs = jobRows.filter((job) => job.kind === 'shoot');
      const makeupJobs = jobRows.filter((job) => job.kind === 'makeup');
      const extras = Array.isArray(booking.extras) ? booking.extras : [];
      const needsMakeup = Boolean(
        booking.requires_makeup ||
        extras.some((extra) => extra?.id === 'ex-makeup') ||
        makeupJobs.length > 0,
      );

      if (shootJobs.length === 0 || shootJobs.some((job) => job.status !== 'done')) {
        throw new AppError(409, 'CONFLICT', 'Chỉ được thanh toán 70% còn lại sau khi buổi chụp đã hoàn thành');
      }
      if (needsMakeup && (makeupJobs.length === 0 || makeupJobs.some((job) => job.status !== 'done'))) {
        throw new AppError(409, 'CONFLICT', 'Chỉ được thanh toán 70% còn lại sau khi make-up đã hoàn thành');
      }
    }

    // Close overdue pending attempts on this booking first, then supersede older pending attempts of same kind.
    await client.query(
      `UPDATE payments
       SET status = 'failed',
           failure_reason = COALESCE(failure_reason, 'Giao dịch đã hết hạn (quá 15 phút)')
       WHERE booking_code = $1 AND status = 'pending' AND expires_at <= $2`,
      [booking.code, now],
    );
    await client.query(
      `UPDATE payments
       SET status = 'failed',
           failure_reason = 'Đã thay thế bởi giao dịch mới'
       WHERE booking_code = $1 AND kind = $2 AND status = 'pending'`,
      [booking.code, kind],
    );

    // Serialize sequential runtime IDs (PAY-1, PAY-2...) without colliding with PAY-1017-* fixtures.
    await client.query(`SELECT pg_advisory_xact_lock(hashtext('gradstudio_payment_id_seq'))`);
    const { rows: [{ max_num: maxNum }] } = await client.query(
      `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM '^PAY-([0-9]+)$') AS INTEGER)), 0)::int AS max_num
       FROM payments
       WHERE id ~ '^PAY-[0-9]+$'`,
    );
    const paymentId = `PAY-${Number(maxNum) + 1}`;
    const amount = kind === 'deposit' ? Number(booking.deposit_amount) : Number(booking.remaining_amount);
    const compactCode = booking.code.replace(/[^A-Z0-9]/gi, '');
    const gatewayRef = `${compactCode}-${paymentId.replace('-', '')}-${randomBytes(4).toString('hex')}`;

    const { rows: inserted } = await client.query(
      `INSERT INTO payments (
         id, booking_code, customer_id, kind, amount, status,
         provider, gateway_ref, expires_at, created_at
       )
       VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, $9)
       RETURNING *`,
      [paymentId, booking.code, customerId, kind, amount, provider, gatewayRef, expiresAt, now],
    );

    return formatPayment(inserted[0], { includeLateCapture: false });
  });

  const redirectUrl = buildVnpayRedirectUrl({ payment, config, clientIp });
  return { payment, redirectUrl };
}

/**
 * Fetches authoritative payment status; exposes lateCapture only to admin callers.
 */
export async function getPaymentById(pool, { paymentId, user }) {
  const { rows } = await pool.query(
    `SELECT
       p.*,
       b.status AS booking_status,
       b.payment_status AS booking_payment_status
     FROM payments p
     JOIN bookings b ON b.code = p.booking_code
     WHERE p.id = $1`,
    [paymentId],
  );
  const row = rows[0];
  if (!row) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy giao dịch thanh toán');
  }
  if (user.role === 'customer' && row.customer_id !== user.id) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy giao dịch thanh toán');
  }

  let receipt = null;
  if (user.role === 'admin') {
    const { rows: receiptRows } = await pool.query(
      `SELECT *
       FROM late_payment_receipts
       WHERE payment_id = $1
       ORDER BY received_at DESC, created_at DESC
       LIMIT 1`,
      [row.id],
    );
    receipt = receiptRows[0] ?? null;
  }

  return {
    payment: formatPayment(row, { includeLateCapture: user.role === 'admin', receipt }),
    booking: {
      code: row.booking_code,
      status: row.booking_status,
      paymentStatus: row.booking_payment_status,
    },
  };
}

/**
 * Verifies VNPAY return parameters and applies payment outcome at most once in a transaction (R4, R6, R8).
 */
export async function confirmVnpayPayment(pool, config, { params: rawParams, customerId, receivedAt }) {
  // HTTP callers capture this before auth DB queries; direct service callers use the current server time.
  const now = receivedAt ?? getServerNow(config);

  // 1. Schema, merchant & HMAC-SHA512 signature (400 VALIDATION).
  const params = normalizeVnpayParams(rawParams);
  if (!config.payment.tmnCode || params.vnp_TmnCode !== config.payment.tmnCode) {
    throw validationError(
      { params: 'Mã đối tác thanh toán không hợp lệ' },
      'Chữ ký hoặc dữ liệu thanh toán không hợp lệ',
    );
  }
  if (!verifyVnpaySignature(params, config.payment.hashSecret)) {
    throw validationError(
      { params: 'Không thể xác minh chữ ký từ cổng thanh toán' },
      'Chữ ký hoặc dữ liệu thanh toán không hợp lệ',
    );
  }

  // 2. Ownership lookup by vnp_TxnRef (404 NOT_FOUND).
  const { rows: lookupRows } = await pool.query(
    'SELECT id, booking_code, customer_id, amount FROM payments WHERE gateway_ref = $1',
    [params.vnp_TxnRef],
  );
  const found = lookupRows[0];
  if (!found || found.customer_id !== customerId) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy giao dịch thanh toán');
  }

  // 3. Amount match check (400 VALIDATION).
  if (!/^\d+$/.test(params.vnp_Amount) || Number(params.vnp_Amount) !== Number(found.amount) * 100) {
    throw validationError(
      { params: 'Số tiền thanh toán không khớp với giao dịch' },
      'Chữ ký hoặc dữ liệu thanh toán không hợp lệ',
    );
  }

  const isGatewayCaptured =
    params.vnp_ResponseCode === '00' && params.vnp_TransactionStatus === '00';
  const gatewayTxId = (params.vnp_TransactionNo || '').trim() || `${params.vnp_TxnRef}-${params.vnp_ResponseCode}`;
  const gatewayPaidAt = parseVnpPayDate(params.vnp_PayDate);

  // 4. Transaction locking booking -> payment (consistent lock order).
  return withTransaction(pool, async (client) => {
    const { rows: bookingRows } = await client.query(
      `SELECT code, customer_id, status, payment_status,
              TO_CHAR(shoot_date, 'YYYY-MM-DD') AS shoot_date
       FROM bookings
       WHERE code = $1
       FOR UPDATE`,
      [found.booking_code],
    );
    const booking = bookingRows[0];
    if (!booking || booking.customer_id !== customerId) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy giao dịch thanh toán');
    }

    const { rows: paymentRows } = await client.query(
      'SELECT * FROM payments WHERE id = $1 FOR UPDATE',
      [found.id],
    );
    const payment = paymentRows[0];
    if (!payment) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy giao dịch thanh toán');
    }

    // 4a. Same-ID idempotent replay for already-succeeded on-time payment.
    if (payment.status === 'succeeded') {
      if (!isGatewayCaptured) {
        throw new AppError(409, 'CONFLICT', 'Giao dịch này đã được xác nhận thành công trước đó');
      }
      return {
        payment: formatPayment(payment, { includeLateCapture: false }),
        booking: formatBookingSummary(booking),
      };
    }

    // 4b. Same-ID idempotent replay for already-recorded reconciliation receipt.
    if (isGatewayCaptured) {
      const { rows: existingReceipt } = await client.query(
        'SELECT payment_id FROM late_payment_receipts WHERE gateway_tx_id = $1',
        [gatewayTxId],
      );
      if (existingReceipt.length > 0 && existingReceipt[0].payment_id === payment.id) {
        return {
          payment: formatPayment(payment, { includeLateCapture: false }),
          booking: formatBookingSummary(booking),
        };
      }
    }

    // 5. Gateway decline / customer cancel (!= 00).
    if (!isGatewayCaptured) {
      let updatedPayment = payment;
      if (payment.status === 'pending') {
        const failureReason = params.vnp_ResponseCode === '24'
          ? 'Khách hàng đã hủy giao dịch tại cổng thanh toán'
          : `Cổng thanh toán từ chối giao dịch (mã ${params.vnp_ResponseCode})`;
        const { rows: updated } = await client.query(
          `UPDATE payments
           SET status = 'failed',
               confirmed_at = $2,
               failure_reason = $3
           WHERE id = $1
           RETURNING *`,
          [payment.id, now, failureReason],
        );
        updatedPayment = updated[0];
      }
      return {
        payment: formatPayment(updatedPayment, { includeLateCapture: false }),
        booking: formatBookingSummary(booking),
      };
    }

    // 6. Late verified capture — checked BEFORE cancel/superseded (PO 03/12/2026 rule #2).
    if (now.getTime() >= new Date(payment.expires_at).getTime()) {
      let updatedPayment = payment;
      if (payment.status === 'pending' || !payment.confirmed_at) {
        const { rows: updated } = await client.query(
          `UPDATE payments
           SET status = 'failed',
               confirmed_at = COALESCE(confirmed_at, $2),
               failure_reason = COALESCE(failure_reason, 'Giao dịch đã hết hạn (quá 15 phút)')
           WHERE id = $1
           RETURNING *`,
          [payment.id, now],
        );
        updatedPayment = updated[0];
      }
      await recordLateReceipt(client, {
        payment: updatedPayment,
        gatewayTxId,
        gatewayPaidAt,
        receivedAt: now,
        statusKey: 'received_after_expiry',
      });
      return {
        payment: formatPayment(updatedPayment, { includeLateCapture: false }),
        booking: formatBookingSummary(booking),
      };
    }

    // 7a. Before-expiry capture on cancelled booking.
    if (booking.status === 'cancelled') {
      let updatedPayment = payment;
      if (payment.status === 'pending' || !payment.confirmed_at) {
        const { rows: updated } = await client.query(
          `UPDATE payments
           SET status = 'failed',
               confirmed_at = COALESCE(confirmed_at, $2),
               failure_reason = COALESCE(failure_reason, 'Booking đã hủy trước khi nhận kết quả thanh toán')
           WHERE id = $1
           RETURNING *`,
          [payment.id, now],
        );
        updatedPayment = updated[0];
      }
      await recordLateReceipt(client, {
        payment: updatedPayment,
        gatewayTxId,
        gatewayPaidAt,
        receivedAt: now,
        statusKey: 'received_after_cancel',
      });
      return {
        payment: formatPayment(updatedPayment, { includeLateCapture: false }),
        booking: formatBookingSummary(booking),
      };
    }

    // 7b. Before-expiry capture on superseded or already-settled attempt.
    const alreadySettled =
      (payment.kind === 'deposit' && booking.payment_status !== 'unpaid') ||
      (payment.kind === 'remaining' && booking.payment_status === 'paid_in_full');
    if (payment.status !== 'pending' || alreadySettled) {
      let updatedPayment = payment;
      if (payment.status === 'pending' || !payment.confirmed_at) {
        const { rows: updated } = await client.query(
          `UPDATE payments
           SET status = 'failed',
               confirmed_at = COALESCE(confirmed_at, $2),
               failure_reason = COALESCE(failure_reason, 'Đã thay thế bởi giao dịch mới')
           WHERE id = $1
           RETURNING *`,
          [payment.id, now],
        );
        updatedPayment = updated[0];
      }
      await recordLateReceipt(client, {
        payment: updatedPayment,
        gatewayTxId,
        gatewayPaidAt,
        receivedAt: now,
        statusKey: 'received_for_superseded_attempt',
      });
      return {
        payment: formatPayment(updatedPayment, { includeLateCapture: false }),
        booking: formatBookingSummary(booking),
      };
    }

    // 8. On-time verified success on active pending attempt.
    if (payment.kind === 'deposit') {
      const reservation = await reserveBookingResources(client, booking.code, booking.shoot_date);
      if (!reservation.ok) {
        const { rows: updatedPay } = await client.query(
          `UPDATE payments
           SET status = 'succeeded',
               gateway_tx_id = $2,
               confirmed_at = $3,
               reservation_failure = $4::jsonb
           WHERE id = $1
           RETURNING *`,
          [payment.id, gatewayTxId, now, JSON.stringify(reservation.reservationFailure)],
        );
        const { rows: updatedBooking } = await client.query(
          `UPDATE bookings
           SET payment_status = 'deposit_paid',
               reservation_failure = $2
           WHERE code = $1
           RETURNING code, status, payment_status`,
          [booking.code, reservation.reservationFailure.message],
        );
        return {
          payment: formatPayment(updatedPay[0], { includeLateCapture: false }),
          booking: formatBookingSummary(updatedBooking[0]),
        };
      }

      const { rows: updatedPay } = await client.query(
        `UPDATE payments
         SET status = 'succeeded',
             gateway_tx_id = $2,
             confirmed_at = $3,
             reservation_failure = NULL
         WHERE id = $1
         RETURNING *`,
        [payment.id, gatewayTxId, now],
      );
      const { rows: updatedBooking } = await client.query(
        `UPDATE bookings
         SET status = 'booked',
             payment_status = 'deposit_paid',
             reservation_failure = NULL
         WHERE code = $1
         RETURNING code, status, payment_status`,
        [booking.code],
      );

      await createJobsForBooking(client, booking.code);
      await enqueueReminderForBooking(client, booking.code);

      return {
        payment: formatPayment(updatedPay[0], { includeLateCapture: false }),
        booking: formatBookingSummary(updatedBooking[0]),
      };
    }

    // kind === 'remaining' (70%): mark paid_in_full and lock latest saved photo selection.
    const { rows: updatedPay } = await client.query(
      `UPDATE payments
       SET status = 'succeeded',
           gateway_tx_id = $2,
           confirmed_at = $3
       WHERE id = $1
       RETURNING *`,
      [payment.id, gatewayTxId, now],
    );
    const { rows: updatedBooking } = await client.query(
      `UPDATE bookings
       SET payment_status = 'paid_in_full',
           selection_locked_at = $2
       WHERE code = $1
       RETURNING code, status, payment_status`,
      [booking.code, now],
    );
    await client.query(
      `UPDATE photo_selections
       SET locked_at = $2
       WHERE booking_code = $1`,
      [booking.code, now],
    );

    return {
      payment: formatPayment(updatedPay[0], { includeLateCapture: false }),
      booking: formatBookingSummary(updatedBooking[0]),
    };
  });
}
