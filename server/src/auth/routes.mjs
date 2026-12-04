import { randomUUID } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';

import { AppError, validationError } from '../errors.mjs';
import { asPlainObject, validateEmailField } from '../validation.mjs';
import { requireAuth } from './middleware.mjs';
import { verifyScrypt } from './passwords.mjs';

const SESSION_TTL_SECONDS = 24 * 60 * 60;

function validateLoginBody(body) {
  const fields = {};
  const payload = asPlainObject(body);
  const email = validateEmailField(payload.email, fields);

  const password = typeof payload.password === 'string' ? payload.password : '';
  if (!password) {
    fields.password = 'Vui lòng nhập mật khẩu';
  } else if (password.length > 100) {
    fields.password = 'Mật khẩu tối đa 100 ký tự';
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields);
  }

  return { email, password };
}

export function createAuthRouter(pool, config) {
  const router = express.Router();
  const authGuard = requireAuth(pool, config);

  router.post('/login', async (req, res) => {
    const { email, password } = validateLoginBody(req.body);

    const { rows } = await pool.query(
      'SELECT id, name, role, password_hash, active FROM users WHERE LOWER(email) = LOWER($1)',
      [email],
    );
    const user = rows[0];

    if (!user || !verifyScrypt(password, user.password_hash)) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng');
    }
    if (!user.active) {
      throw new AppError(403, 'FORBIDDEN', 'Tài khoản đã bị khóa');
    }

    const jti = randomUUID();
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
    await pool.query(
      'INSERT INTO sessions (jti, user_id, expires_at) VALUES ($1, $2, $3)',
      [jti, user.id, expiresAt],
    );

    const token = jwt.sign({ role: user.role }, config.jwtSecret, {
      algorithm: 'HS256',
      subject: user.id,
      jwtid: jti,
      expiresIn: SESSION_TTL_SECONDS,
    });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    });
  });

  router.get('/me', authGuard, (req, res) => {
    res.status(200).json({
      user: {
        id: req.auth.id,
        name: req.auth.name,
        role: req.auth.role,
      },
    });
  });

  router.post('/logout', authGuard, async (req, res) => {
    await pool.query(
      'UPDATE sessions SET revoked_at = COALESCE(revoked_at, NOW()) WHERE jti = $1',
      [req.auth.jti],
    );
    res.status(204).end();
  });

  return router;
}
