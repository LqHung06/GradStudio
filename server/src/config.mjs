// Centralized environment configuration reader and startup runtime helpers.
import { existsSync } from 'node:fs';
import path from 'node:path';

export function readConfig(env = process.env) {
  if (env === process.env && typeof process.loadEnvFile === 'function') {
    const envPath = path.resolve(process.cwd(), '.env');
    if (existsSync(envPath)) {
      process.loadEnvFile(envPath);
    }
  }

  const port = Number(env.PORT || 3001);
  return {
    port,
    databaseUrl: (env.DATABASE_URL || '').trim(),
    jwtSecret: (env.JWT_SECRET || '').trim(),
    appNow: (env.APP_NOW || '').trim(),
    uploadDir: path.resolve(process.cwd(), env.UPLOAD_DIR || './uploads'),
    corsOrigin: (env.CORS_ORIGIN || '').trim(),
    smtp: {
      host: env.SMTP_HOST || '',
      port: Number(env.SMTP_PORT || 1025),
      user: env.SMTP_USER || '',
      pass: env.SMTP_PASS || '',
      from: env.MAIL_FROM || '',
    },
    payment: {
      provider: env.PAYMENT_PROVIDER || '',
      ttlMinutes: Number(env.PAYMENT_TTL_MINUTES || 15),
      tmnCode: env.VNP_TMN_CODE || '',
      hashSecret: env.VNP_HASH_SECRET || '',
      payUrl: env.VNP_PAY_URL || '',
      returnUrl: env.VNP_RETURN_URL || '',
    },
  };
}

/**
 * Ensures critical security environment settings are present before listening.
 */
export function assertValidStartupConfig(config) {
  if (!config.jwtSecret) {
    throw new Error('Missing required JWT_SECRET environment variable.');
  }
  if (!config.databaseUrl) {
    throw new Error('Missing required DATABASE_URL environment variable.');
  }
}

/**
 * Returns the business clock instant (`APP_NOW` if configured, otherwise wall clock).
 */
export function getServerNow(config) {
  if (config?.appNow) {
    const parsed = new Date(config.appNow);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

/**
 * Formats a Date or ISO timestamp in Asia/Ho_Chi_Minh (+07:00) ISO 8601 format.
 */
export function formatIsoPlus07(value) {
  const date = value instanceof Date ? value : new Date(value);
  const offsetMs = 7 * 60 * 60 * 1000;
  const shifted = new Date(date.getTime() + offsetMs);
  return `${shifted.toISOString().slice(0, 19)}+07:00`;
}
