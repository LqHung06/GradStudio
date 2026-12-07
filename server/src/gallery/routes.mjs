import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { formatIsoPlus07, getServerNow } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import { asPlainObject } from '../validation.mjs';

async function loadFullBooking(db, bookingCode) {
  const { rows: bookingRows } = await db.query(
    `SELECT
       b.code,
       b.customer_id,
       c.name AS customer_name,
       b.conversation_id,
       b.service_name,
       b.shoot_type,
       b.package_id,
       b.package_name,
       b.duration_hours,
       b.edited_photos,
       b.extras,
       TO_CHAR(b.shoot_date, 'YYYY-MM-DD') AS shoot_date,
       b.requested_time,
       b.price,
       b.deposit_amount,
       b.remaining_amount,
       b.status,
       b.payment_status,
       b.final_link,
       b.created_at,
       (SELECT COUNT(*)::int FROM photo_selections ps WHERE ps.booking_code = b.code) AS selected_count
     FROM bookings b
     JOIN users c ON c.id = b.customer_id
     WHERE b.code = $1`,
    [bookingCode],
  );
  const row = bookingRows[0];
  if (!row) return null;

  const { rows: itemRows } = await db.query(
    `SELECT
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
      editedPhotos: Number(row.edited_photos),
    },
    extras: Array.isArray(row.extras) ? row.extras : [],
    date: row.shoot_date,
    requestedTime: row.requested_time ?? null,
    items: itemRows.map((item) => ({
      kind: item.kind,
      start: item.start_time,
      end: item.end_time,
      staff: { id: item.staff_id, name: item.staff_name },
      room: item.room_id ? { id: item.room_id, name: item.room_name } : null,
    })),
    price: Number(row.price),
    deposit: Number(row.deposit_amount),
    remaining: Number(row.remaining_amount),
    status: row.status,
    paymentStatus: row.payment_status,
    selection: {
      limit: Number(row.edited_photos),
      selectedCount: Number(row.selected_count),
    },
    finalLink: row.final_link ?? null,
    createdAt: formatIsoPlus07(row.created_at),
  };
}

export function createGalleryRouter(pool, config) {
  const router = express.Router({ mergeParams: true });
  const authGuard = requireAuth(pool, config);

  router.get(
    '/:code/photos',
    authGuard,
    requireRole('customer', 'admin', 'staff'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');
      const { rows: bookingRows } = await pool.query(
        'SELECT code, customer_id, edited_photos FROM bookings WHERE code = $1',
        [bookingCode],
      );
      const booking = bookingRows[0];
      if (!booking) {
        throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
      }

      if (req.auth.role === 'customer' && booking.customer_id !== req.auth.id) {
        throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
      }
      if (req.auth.role === 'staff') {
        const { rowCount } = await pool.query(
          'SELECT 1 FROM jobs WHERE booking_code = $1 AND staff_id = $2 LIMIT 1',
          [bookingCode, req.auth.id],
        );
        if (rowCount === 0) {
          throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
        }
      }

      const { rows: photoRows } = await pool.query(
        `SELECT p.id, p.booking_code, p.alt, p.uploaded_by, u.name AS uploaded_by_name, p.uploaded_at
         FROM photos p
         JOIN users u ON u.id = p.uploaded_by
         WHERE p.booking_code = $1
         ORDER BY p.uploaded_at ASC, p.id ASC`,
        [bookingCode],
      );

      const { rows: selectionRows } = await pool.query(
        `SELECT photo_id
         FROM photo_selections
         WHERE booking_code = $1
         ORDER BY position ASC, photo_id ASC`,
        [bookingCode],
      );

      res.status(200).json({
        bookingCode: booking.code,
        limit: Number(booking.edited_photos),
        selectedIds: selectionRows.map((row) => row.photo_id),
        photos: photoRows.map((row) => ({
          id: row.id,
          bookingCode: row.booking_code,
          url: `/api/bookings/${row.booking_code}/previews/${row.id}`,
          alt: row.alt,
          uploadedBy: { id: row.uploaded_by, name: row.uploaded_by_name },
          uploadedAt: formatIsoPlus07(row.uploaded_at),
        })),
      });
    },
  );

  router.put(
    '/:code/selection',
    authGuard,
    requireRole('customer'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');
      const payload = asPlainObject(req.body);
      const rawPhotoIds = payload.photoIds;

      const result = await withTransaction(pool, async (client) => {
        const { rows: bookingRows } = await client.query(
          `SELECT code, customer_id, package_name, edited_photos, status, payment_status, selection_locked_at
           FROM bookings
           WHERE code = $1
           FOR UPDATE`,
          [bookingCode],
        );
        const booking = bookingRows[0];
        if (!booking || booking.customer_id !== req.auth.id) {
          throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
        }

        if (booking.payment_status === 'paid_in_full' || booking.selection_locked_at !== null) {
          throw new AppError(
            409,
            'CONFLICT',
            'Không thể thay đổi lựa chọn ảnh sau khi đã thanh toán 70% còn lại',
          );
        }
        if (booking.status !== 'booked') {
          throw new AppError(409, 'CONFLICT', 'Chỉ được chọn ảnh khi booking đã xác nhận đặt lịch');
        }

        if (!Array.isArray(rawPhotoIds) || rawPhotoIds.length === 0) {
          throw validationError({ photoIds: 'Vui lòng chọn ít nhất 1 ảnh' });
        }

        const photoIds = [];
        for (const item of rawPhotoIds) {
          if (typeof item !== 'string' || item.trim() === '') {
            throw validationError({ photoIds: 'Danh sách mã ảnh không hợp lệ' });
          }
          photoIds.push(item);
        }

        if (new Set(photoIds).size !== photoIds.length) {
          throw validationError({ photoIds: 'Danh sách ảnh có mã bị trùng lặp' });
        }

        const limit = Number(booking.edited_photos);
        if (photoIds.length > limit) {
          throw validationError({
            photoIds: `${booking.package_name} cho chọn tối đa ${limit} ảnh`,
          });
        }

        const { rows: ownedRows } = await client.query(
          `SELECT id
           FROM photos
           WHERE booking_code = $1 AND id = ANY($2::text[])`,
          [booking.code, photoIds],
        );
        const ownedSet = new Set(ownedRows.map((row) => row.id));
        const foreignId = photoIds.find((id) => !ownedSet.has(id));
        if (foreignId) {
          throw validationError({
            photoIds: `Ảnh ${foreignId} không thuộc booking ${booking.code}`,
          });
        }

        await client.query('DELETE FROM photo_selections WHERE booking_code = $1', [booking.code]);
        for (let i = 0; i < photoIds.length; i += 1) {
          await client.query(
            `INSERT INTO photo_selections (booking_code, photo_id, position)
             VALUES ($1, $2, $3)`,
            [booking.code, photoIds[i], i + 1],
          );
        }

        return {
          bookingCode: booking.code,
          limit,
          selectedIds: photoIds,
        };
      });

      res.status(200).json(result);
    },
  );

  router.post(
    '/:code/receive',
    authGuard,
    requireRole('customer'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');
      const now = getServerNow(config);

      const booking = await withTransaction(pool, async (client) => {
        const { rows: bookingRows } = await client.query(
          `SELECT code, customer_id, conversation_id, status, payment_status, final_link
           FROM bookings
           WHERE code = $1
           FOR UPDATE`,
          [bookingCode],
        );
        const current = bookingRows[0];
        if (!current || current.customer_id !== req.auth.id) {
          throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking');
        }

        if (current.status === 'completed') {
          throw new AppError(409, 'CONFLICT', 'Booking này đã hoàn thành nhận ảnh');
        }
        if (current.status === 'cancelled') {
          throw new AppError(409, 'CONFLICT', 'Booking đã hủy, không thể xác nhận nhận ảnh');
        }
        if (current.payment_status !== 'paid_in_full') {
          throw new AppError(409, 'CONFLICT', 'Vui lòng thanh toán đủ 70% còn lại trước khi nhận ảnh');
        }
        if (!current.final_link) {
          throw new AppError(409, 'CONFLICT', 'Studio chưa gửi link ảnh hoàn chỉnh cho booking này');
        }

        await client.query(
          `UPDATE bookings
           SET status = 'completed'
           WHERE code = $1`,
          [bookingCode],
        );
        await client.query(
          `UPDATE conversations
           SET status = 'done', updated_at = $2
           WHERE id = $1`,
          [current.conversation_id, now],
        );

        return loadFullBooking(client, bookingCode);
      });

      res.status(200).json({ booking });
    },
  );

  return router;
}
