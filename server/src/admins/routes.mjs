import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { hashScrypt } from '../auth/passwords.mjs';
import { formatIsoPlus07 } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError, validationError } from '../errors.mjs';
import { asPlainObject, validateEmailField } from '../validation.mjs';

function formatAdmin(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    active: row.active,
    createdAt: formatIsoPlus07(row.created_at),
  };
}

function validateCreateAdmin(body) {
  const fields = {};
  const payload = asPlainObject(body);

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  if (name.length < 2 || name.length > 80) {
    fields.name = 'Tên từ 2 đến 80 ký tự';
  }

  const email = validateEmailField(payload.email, fields);

  const password = typeof payload.password === 'string' ? payload.password : '';
  if (password.length < 8 || password.length > 100) {
    fields.password = 'Mật khẩu ít nhất 8 ký tự';
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields);
  }

  return { name, email, password };
}

function validatePatchAdmin(body) {
  const fields = {};
  const payload = asPlainObject(body);

  for (const key of Object.keys(payload)) {
    if (key !== 'active') {
      fields[key] = 'Chỉ được cập nhật trạng thái hoạt động (active)';
    }
  }
  if (typeof payload.active !== 'boolean') {
    fields.active = 'Trạng thái khóa phải là true hoặc false';
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields);
  }

  return { active: payload.active };
}

export function createAdminsRouter(pool, config) {
  const router = express.Router();
  router.use(requireAuth(pool, config), requireRole('superadmin'));

  router.get('/', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, name, email, active, created_at
       FROM users
       WHERE role = 'admin'
       ORDER BY created_at ASC, id ASC`,
    );
    res.status(200).json({ admins: rows.map(formatAdmin) });
  });

  router.post('/', async (req, res) => {
    const { name, email, password } = validateCreateAdmin(req.body);
    const passwordHash = hashScrypt(password);

    const created = await withTransaction(pool, async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(hashtext('gradstudio_admins_create'))");

      const { rows: existing } = await client.query(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
        [email],
      );
      if (existing.length > 0) {
        throw new AppError(409, 'EMAIL_TAKEN', 'Email này đã được dùng', {
          fields: { email: 'Email này đã được dùng' },
        });
      }

      const { rows: [{ next_num: nextNum }] } = await client.query(
        `SELECT COALESCE(MAX((regexp_match(id, '^u-admin-([0-9]+)$'))[1]::int), 0) + 1 AS next_num
         FROM users
         WHERE id ~ '^u-admin-[0-9]+$'`,
      );
      const id = `u-admin-${nextNum}`;

      try {
        const { rows } = await client.query(
          `INSERT INTO users (id, name, email, role, password_hash, active)
           VALUES ($1, $2, $3, 'admin', $4, TRUE)
           RETURNING id, name, email, active, created_at`,
          [id, name, email, passwordHash],
        );
        return rows[0];
      } catch (error) {
        if (error?.code === '23505' && error?.constraint === 'users_email_key') {
          throw new AppError(409, 'EMAIL_TAKEN', 'Email này đã được dùng', {
            fields: { email: 'Email này đã được dùng' },
          });
        }
        throw error;
      }
    });

    res.status(201).json({ admin: formatAdmin(created) });
  });

  router.patch('/:id', async (req, res) => {
    const { active } = validatePatchAdmin(req.body);
    const adminId = String(req.params.id || '');

    const updated = await withTransaction(pool, async (client) => {
      const { rows } = await client.query(
        `UPDATE users
         SET active = $2
         WHERE id = $1 AND role = 'admin'
         RETURNING id, name, email, active, created_at`,
        [adminId, active],
      );
      if (rows.length === 0) {
        throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản Admin này');
      }
      if (!active) {
        await client.query(
          'UPDATE sessions SET revoked_at = COALESCE(revoked_at, NOW()) WHERE user_id = $1',
          [adminId],
        );
      }
      return rows[0];
    });

    res.status(200).json({ admin: formatAdmin(updated) });
  });

  return router;
}
