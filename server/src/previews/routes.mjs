import { randomUUID } from 'node:crypto';
import express from 'express';
import multer from 'multer';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { formatIsoPlus07 } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import {
  deleteFileQuiet,
  detectImageType,
  MAX_PREVIEW_BYTES,
  readPreviewFile,
  savePreviewFile,
} from './storage.mjs';

const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PREVIEW_BYTES,
    files: 1,
  },
}).single('file');

function parseSingleUpload(req, res) {
  return new Promise((resolve, reject) => {
    uploadSingle(req, res, (err) => {
      if (!err) {
        resolve();
        return;
      }
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        reject(validationError({ file: 'Ảnh tối đa 5 MiB' }));
        return;
      }
      if (err instanceof multer.MulterError) {
        reject(validationError({ file: 'Tệp tải lên không hợp lệ' }));
        return;
      }
      reject(validationError({ file: 'Tệp tải lên không hợp lệ' }));
    });
  });
}

async function authorizePreviewDownload(pool, user, bookingCode, photoId) {
  const { rows } = await pool.query(
    `SELECT p.id, p.booking_code, p.storage_key, p.mime_type, b.customer_id
     FROM photos p
     JOIN bookings b ON b.code = p.booking_code
     WHERE p.booking_code = $1 AND p.id = $2`,
    [bookingCode, photoId],
  );
  const photo = rows[0];
  if (!photo) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy ảnh này');
  }

  if (user.role === 'admin') {
    return photo;
  }
  if (user.role === 'customer') {
    if (photo.customer_id !== user.id) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy ảnh này');
    }
    return photo;
  }
  if (user.role === 'staff') {
    const { rowCount } = await pool.query(
      'SELECT 1 FROM jobs WHERE booking_code = $1 AND staff_id = $2 LIMIT 1',
      [bookingCode, user.id],
    );
    if (rowCount === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy ảnh này');
    }
    return photo;
  }

  throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền truy cập chức năng này');
}

export function createPreviewsRouter(pool, config) {
  const router = express.Router({ mergeParams: true });
  const authGuard = requireAuth(pool, config);

  router.post(
    '/:code/previews',
    authGuard,
    requireRole('staff'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');

      const { rows: bookingRows } = await pool.query(
        'SELECT code, status FROM bookings WHERE code = $1',
        [bookingCode],
      );
      const booking = bookingRows[0];

      const { rows: staffJobs } = booking
        ? await pool.query('SELECT kind FROM jobs WHERE booking_code = $1 AND staff_id = $2', [bookingCode, req.auth.id])
        : { rows: [] };

      if (!booking || staffJobs.length === 0) {
        throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking này');
      }

      const canUpload = staffJobs.some((job) => job.kind === 'shoot' || job.kind === 'edit');
      if (!canUpload) {
        throw new AppError(403, 'FORBIDDEN', 'Chỉ thợ chụp hoặc chỉnh ảnh của booking này được đăng ảnh xem trước');
      }

      if (booking.status === 'cancelled') {
        throw new AppError(409, 'CONFLICT', 'Booking đã hủy, không thể đăng ảnh xem trước');
      }

      await parseSingleUpload(req, res);

      const file = req.file;
      if (!file || !Buffer.isBuffer(file.buffer)) {
        throw validationError({ file: 'Vui lòng chọn ảnh' });
      }
      if (file.buffer.length > MAX_PREVIEW_BYTES) {
        throw validationError({ file: 'Ảnh tối đa 5 MiB' });
      }

      const verified = detectImageType(file.buffer);
      if (!verified) {
        throw validationError({ file: 'Chỉ nhận ảnh JPEG hoặc PNG' });
      }

      let writtenFile = null;
      try {
        writtenFile = await savePreviewFile(config.uploadDir, file.buffer, verified.ext);
        const result = await withTransaction(pool, async (client) => {
          const { rows: lockedBooking } = await client.query(
            'SELECT status FROM bookings WHERE code = $1 FOR UPDATE',
            [bookingCode],
          );
          if (lockedBooking.length === 0) {
            throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking này');
          }

          const { rows: lockedJobs } = await client.query(
            'SELECT kind FROM jobs WHERE booking_code = $1 AND staff_id = $2 FOR UPDATE',
            [bookingCode, req.auth.id],
          );
          if (lockedJobs.length === 0) {
            throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking này');
          }
          if (!lockedJobs.some((job) => job.kind === 'shoot' || job.kind === 'edit')) {
            throw new AppError(403, 'FORBIDDEN', 'Chỉ thợ chụp hoặc chỉnh ảnh của booking này được đăng ảnh xem trước');
          }

          if (lockedBooking[0].status === 'cancelled') {
            throw new AppError(409, 'CONFLICT', 'Booking đã hủy, không thể đăng ảnh xem trước');
          }

          const { rows: [{ count_before: countBefore }] } = await client.query(
            'SELECT COUNT(*)::int AS count_before FROM photos WHERE booking_code = $1',
            [bookingCode],
          );
          const photoId = `ph-${randomUUID().slice(0, 12)}`;
          const alt = `Ảnh xem trước số ${countBefore + 1} (minh họa)`;

          const { rows: insertedRows } = await client.query(
            `INSERT INTO photos (id, booking_code, storage_key, mime_type, size_bytes, alt, uploaded_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, booking_code, alt, uploaded_at`,
            [photoId, bookingCode, writtenFile.storageKey, verified.mimeType, file.buffer.length, alt, req.auth.id],
          );
          const { rows: [{ total_photos: totalPhotos }] } = await client.query(
            'SELECT COUNT(*)::int AS total_photos FROM photos WHERE booking_code = $1',
            [bookingCode],
          );
          return { row: insertedRows[0], totalPhotos };
        });

        res.status(201).json({
          photo: {
            id: result.row.id,
            bookingCode: result.row.booking_code,
            url: `/api/bookings/${bookingCode}/previews/${result.row.id}`,
            alt: result.row.alt,
            uploadedBy: { id: req.auth.id, name: req.auth.name },
            uploadedAt: formatIsoPlus07(result.row.uploaded_at),
          },
          totalPhotos: result.totalPhotos,
        });
      } catch (error) {
        await deleteFileQuiet(writtenFile?.targetPath);
        throw error;
      }
    },
  );

  router.get(
    '/:code/previews/:photoId',
    authGuard,
    requireRole('customer', 'admin', 'staff'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');
      const photoId = String(req.params.photoId || '');
      const photo = await authorizePreviewDownload(pool, req.auth, bookingCode, photoId);

      const bytes = await readPreviewFile(config.uploadDir, photo.storage_key);
      res
        .status(200)
        .set({
          'Content-Type': photo.mime_type,
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
        })
        .send(bytes);
    },
  );

  return router;
}
