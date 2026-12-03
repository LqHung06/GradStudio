// Centralized environment configuration reader for the Express server.
// Security rule S2 validation will be added after its red test is committed.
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
    databaseUrl: env.DATABASE_URL || '',
    jwtSecret: env.JWT_SECRET || '',
    appNow: env.APP_NOW || '',
    uploadDir: env.UPLOAD_DIR || './uploads',
    corsOrigin: env.CORS_ORIGIN || '',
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
