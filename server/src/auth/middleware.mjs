import jwt from 'jsonwebtoken';
import { AppError } from '../errors.mjs';

function unauthenticated(message = 'Vui lòng đăng nhập để tiếp tục') {
  return new AppError(401, 'UNAUTHENTICATED', message);
}

/**
 * Verifies HS256 JWT signature, checks non-revoked session in DB, and enforces active user status.
 */
export function requireAuth(pool, config) {
  return async (req, _res, next) => {
    const authHeader = req.get('authorization') || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    if (!match) {
      return next(unauthenticated());
    }

    const token = match[1].trim();
    if (!token) {
      return next(unauthenticated());
    }

    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return next(unauthenticated());
    }

    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return next(unauthenticated());
    }

    const { rows } = await pool.query(
      `SELECT s.jti, s.revoked_at, s.expires_at, u.id, u.name, u.role, u.active
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.jti = $1 AND u.id = $2`,
      [payload.jti, payload.sub],
    );

    const row = rows[0];
    if (!row || row.revoked_at !== null || new Date(row.expires_at).getTime() <= Date.now()) {
      return next(unauthenticated('Tài khoản đã bị khóa hoặc phiên không còn hợp lệ'));
    }
    if (!row.active || row.role !== payload.role) {
      return next(unauthenticated('Tài khoản đã bị khóa hoặc phiên không còn hợp lệ'));
    }

    req.auth = {
      id: row.id,
      name: row.name,
      role: row.role,
      jti: row.jti,
    };
    return next();
  };
}

/**
 * Restricts access to one of the specified authenticated roles.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.auth) {
      return next(unauthenticated());
    }
    if (!allowedRoles.includes(req.auth.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'Bạn không có quyền truy cập chức năng này'));
    }
    return next();
  };
}
