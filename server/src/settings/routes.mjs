import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { AppError, validationError } from '../errors.mjs';
import { asPlainObject } from '../validation.mjs';

const HH_MM_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function formatSettings(row) {
  return {
    openingHours: {
      weekday: { open: row.weekday_open, close: row.weekday_close },
      weekend: { open: row.weekend_open, close: row.weekend_close },
    },
    reminderHoursBefore: row.reminder_hours_before,
  };
}

function validateDayHours(rawDay, prefix, fields) {
  const day = rawDay && typeof rawDay === 'object' && !Array.isArray(rawDay) ? rawDay : {};
  const open = typeof day.open === 'string' ? day.open.trim() : '';
  const close = typeof day.close === 'string' ? day.close.trim() : '';

  const openValid = HH_MM_PATTERN.test(open);
  const closeValid = HH_MM_PATTERN.test(close);

  if (!openValid) {
    fields[`openingHours.${prefix}.open`] = 'Giờ mở cửa phải theo định dạng HH:mm';
  }
  if (!closeValid) {
    fields[`openingHours.${prefix}.close`] = 'Giờ đóng cửa phải theo định dạng HH:mm';
  } else if (openValid && close <= open) {
    fields[`openingHours.${prefix}.close`] = 'Giờ đóng cửa phải sau giờ mở cửa';
  }
  return { open, close };
}

function validateSettingsBody(body) {
  const fields = {};
  const payload = asPlainObject(body);
  const hours = asPlainObject(payload.openingHours);

  const weekday = validateDayHours(hours.weekday, 'weekday', fields);
  const weekend = validateDayHours(hours.weekend, 'weekend', fields);

  const reminderHoursBefore = payload.reminderHoursBefore;
  if (!Number.isInteger(reminderHoursBefore) || reminderHoursBefore < 1 || reminderHoursBefore > 168) {
    fields.reminderHoursBefore = 'Chọn từ 1 đến 168 giờ';
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields);
  }

  return { weekday, weekend, reminderHoursBefore };
}

export async function loadSettings(db) {
  const { rows } = await db.query(
    `SELECT weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before
     FROM settings WHERE id = 1`,
  );
  if (rows.length === 0) {
    throw new AppError(500, 'SERVER_ERROR', 'Máy chủ đang gặp sự cố, vui lòng thử lại.');
  }
  return formatSettings(rows[0]);
}

export function createSettingsRouter(pool, config) {
  const router = express.Router();
  router.use(requireAuth(pool, config), requireRole('superadmin'));

  router.get('/', async (_req, res) => {
    const settings = await loadSettings(pool);
    res.status(200).json({ settings });
  });

  router.put('/', async (req, res) => {
    const { weekday, weekend, reminderHoursBefore } = validateSettingsBody(req.body);
    const { rows } = await pool.query(
      `UPDATE settings
       SET weekday_open = $1,
           weekday_close = $2,
           weekend_open = $3,
           weekend_close = $4,
           reminder_hours_before = $5,
           updated_at = NOW()
       WHERE id = 1
       RETURNING weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before`,
      [weekday.open, weekday.close, weekend.open, weekend.close, reminderHoursBefore],
    );
    res.status(200).json({ settings: formatSettings(rows[0]) });
  });

  return router;
}
