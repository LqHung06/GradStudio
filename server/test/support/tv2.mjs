import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer as createNetServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';

import { readConfig } from '../../src/config.mjs';
import { createPool } from '../../src/db/index.mjs';
import { seedDatabase } from '../../src/seed.mjs';

const serverDirectory = fileURLToPath(new URL('../../', import.meta.url));
const dispatchScriptPath = fileURLToPath(new URL('../../src/reminders/dispatch.mjs', import.meta.url));
const startApp = `
  import { createApp } from './src/app.mjs';
  const server = createApp().listen(0, '127.0.0.1', () => process.send(server.address().port));
`;

export const defaultAppNow = '2026-10-23T14:00:00+07:00';

export const accounts = {
  linh: { id: 'u-linh', role: 'customer', email: 'linh@gradstudio.test' },
  customer2: { id: 'u-han', role: 'customer', email: 'han@gradstudio.test' },
  thao: { id: 'u-thao', role: 'admin', email: 'thao@gradstudio.test' },
  mai: { id: 'u-mai', role: 'staff', email: 'mai@gradstudio.test' },
  tuan: { id: 'u-tuan', role: 'staff', email: 'tuan@gradstudio.test' },
  staff3: { id: 'u-ha', role: 'staff', email: 'ha@gradstudio.test' },
  superadmin: { id: 'u-superadmin', role: 'superadmin', email: 'superadmin@gradstudio.test' },
};

export function expectError(body, code) {
  const { error } = body;
  assert.equal(error?.code, code);
  assert.ok(error.message);
  assert.ok(error.fields && typeof error.fields === 'object' && !Array.isArray(error.fields));
  assert.ok(Object.hasOwn(error, 'details'));
  return error;
}

export function signedVnpayParams(attempt, merchant, secret, overrides = {}) {
  const signed = new URLSearchParams({
    vnp_Amount: String(attempt.amount * 100),
    vnp_BankCode: 'NCB',
    vnp_CardType: 'ATM',
    vnp_OrderInfo: `Coc30-${attempt.gatewayRef}`,
    vnp_PayDate: '20261023141400',
    vnp_ResponseCode: '00',
    vnp_TmnCode: merchant,
    vnp_TransactionNo: overrides.vnp_TransactionNo ?? '91000001',
    vnp_TransactionStatus: '00',
    vnp_TxnRef: attempt.gatewayRef,
    ...overrides,
  });
  signed.sort();
  const vnp_SecureHash = createHmac('sha512', secret).update(signed.toString()).digest('hex');
  return { params: { ...Object.fromEntries(signed), vnp_SecureHash } };
}

export function decodeSmtpBody(raw) {
  const sep = raw.indexOf('\n\n');
  if (sep === -1) return raw;
  const headers = raw.slice(0, sep);
  const body = raw.slice(sep + 2);
  if (/content-transfer-encoding:\s*base64/i.test(headers)) {
    return `${headers}\n\n${Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8')}`;
  }
  if (/content-transfer-encoding:\s*quoted-printable/i.test(headers)) {
    const unfolded = body.replace(/=\r?\n/g, '');
    const decoded = unfolded.replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    return `${headers}\n\n${Buffer.from(decoded, 'latin1').toString('utf8')}`;
  }
  return raw;
}

/**
 * Starts a lightweight local SMTP server on 127.0.0.1:0 to capture real nodemailer messages offline.
 */
export async function startMockSmtp(t) {
  const messages = [];
  const server = createNetServer((socket) => {
    socket.write('220 gradstudio.local ESMTP\r\n');
    let inData = false;
    let current = { from: '', to: [], raw: '' };
    let buffer = '';

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      while (buffer.includes('\r\n')) {
        const idx = buffer.indexOf('\r\n');
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);

        if (inData) {
          if (line === '.') {
            inData = false;
            messages.push({ ...current });
            current = { from: '', to: [], raw: '' };
            socket.write('250 2.0.0 OK queued\r\n');
          } else {
            current.raw += `${line.startsWith('..') ? line.slice(1) : line}\n`;
          }
          continue;
        }

        const upper = line.toUpperCase();
        if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
          socket.write('250-gradstudio.local\r\n250 OK\r\n');
        } else if (upper.startsWith('MAIL FROM:')) {
          current.from = line.slice(10).trim();
          socket.write('250 OK\r\n');
        } else if (upper.startsWith('RCPT TO:')) {
          current.to.push(line.slice(8).trim());
          socket.write('250 OK\r\n');
        } else if (upper === 'DATA') {
          inData = true;
          socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (upper === 'QUIT') {
          socket.write('221 Bye\r\n');
          socket.end();
        } else if (upper === 'RSET' || upper === 'NOOP') {
          socket.write('250 OK\r\n');
        } else {
          socket.write('250 OK\r\n');
        }
      }
    });
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  t.after(async () => {
    server.close();
    await once(server, 'close').catch(() => {});
  });

  return { host: '127.0.0.1', port, messages };
}

/**
 * Runs `server/src/reminders/dispatch.mjs` as a child process against the isolated test DB.
 */
export async function runReminderDispatch({
  databaseUrl,
  appNow,
  smtpHost,
  smtpPort,
  mailFrom = 'studio@gradstudio.test',
}) {
  const child = spawn(process.execPath, [dispatchScriptPath], {
    cwd: serverDirectory,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      APP_NOW: appNow,
      SMTP_HOST: smtpHost,
      SMTP_PORT: String(smtpPort),
      SMTP_USER: '',
      SMTP_PASS: '',
      MAIL_FROM: mailFrom,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  const [code] = await once(child, 'close', { signal: AbortSignal.timeout(10_000) });
  return { code, stdout, stderr };
}

export async function startTv2Test(t, { appNow = defaultAppNow, env = {} } = {}) {
  const { databaseUrl } = readConfig();
  assert.ok(databaseUrl, 'Set DATABASE_URL to a local PostgreSQL 17 test database');

  const schemaName = `tv2_${randomUUID().replaceAll('-', '')}`;
  const adminPool = createPool(databaseUrl);
  let db;
  let dropSchema;
  let uploadDir;
  let child;
  let closed;

  t.after(async () => {
    try {
      if (child) {
        child.kill();
        await closed.catch(() => {});
      }
      await db?.end();
      if (dropSchema) await adminPool.query(dropSchema);
    } finally {
      await adminPool.end();
      if (uploadDir) await rm(uploadDir, { recursive: true, force: true });
    }
  });

  const {
    rows: [ddl],
  } = await adminPool.query(
    `SELECT format('CREATE SCHEMA %I', $1::text) AS create_sql,
            format('DROP SCHEMA %I CASCADE', $1::text) AS drop_sql`,
    [schemaName],
  );
  await adminPool.query(ddl.create_sql);
  dropSchema = ddl.drop_sql;

  const scopedUrl = new URL(databaseUrl);
  const previousOptions = scopedUrl.searchParams.get('options') ?? '';
  scopedUrl.searchParams.set('options', `${previousOptions} -c search_path=${schemaName}`.trim());

  uploadDir = await mkdtemp(join(tmpdir(), 'gradstudio-tv2-'));
  await seedDatabase({ databaseUrl: scopedUrl.href, uploadDir });
  db = createPool(scopedUrl.href);

  const jwtSecret = randomBytes(32).toString('hex');
  const tokens = {};
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  for (const [name, u] of Object.entries(accounts)) {
    const jti = randomUUID();
    tokens[name] = jwt.sign({ role: u.role, exp: Math.floor(expiresAt.getTime() / 1000) }, jwtSecret, {
      algorithm: 'HS256',
      subject: u.id,
      jwtid: jti,
    });
    await db.query('INSERT INTO sessions (jti, user_id, expires_at) VALUES ($1, $2, $3)', [jti, u.id, expiresAt]);
  }

  const merchant = 'TV2TEST1';
  const gatewaySecret = randomBytes(32).toString('hex');
  child = spawn(process.execPath, ['--input-type=module', '--eval', startApp], {
    cwd: serverDirectory,
    env: {
      ...process.env,
      DATABASE_URL: scopedUrl.href,
      JWT_SECRET: jwtSecret,
      APP_NOW: appNow,
      UPLOAD_DIR: uploadDir,
      CORS_ORIGIN: '',
      PAYMENT_PROVIDER: 'vnpay',
      PAYMENT_TTL_MINUTES: '15',
      VNP_TMN_CODE: merchant,
      VNP_HASH_SECRET: gatewaySecret,
      VNP_PAY_URL: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
      VNP_RETURN_URL: 'http://localhost:4173/thanh-toan/ket-qua',
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: '1',
      MAIL_FROM: 'studio@gradstudio.test',
      ...env,
    },
    stdio: ['ignore', 'ignore', 'inherit', 'ipc'],
    windowsHide: true,
  });
  closed = once(child, 'close');
  const [port] = await Promise.race([
    once(child, 'message', { signal: AbortSignal.timeout(10_000) }),
    closed.then(([code]) => {
      throw new Error(`Express stopped before listening (exit ${code})`);
    }),
  ]);

  const baseUrl = `http://127.0.0.1:${port}`;

  async function rawRequest(as, method, path, body) {
    const headers = {};
    if (as) {
      assert.ok(tokens[as], `Missing TV2 test account ${as}`);
      headers.Authorization = `Bearer ${tokens[as]}`;
    }
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const subject = `${method} ${path} as ${as || 'anon'}`;
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
    const raw = await response.text();
    assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/i, `${subject} -> ${raw}`);
    return { status: response.status, body: JSON.parse(raw), raw, subject };
  }

  async function request(as, method, path, expectedStatus, body) {
    const { status, body: parsed, raw, subject } = await rawRequest(as, method, path, body);
    assert.equal(status, expectedStatus, `${subject} -> ${raw}`);
    return parsed;
  }

  return {
    db,
    databaseUrl: scopedUrl.href,
    uploadDir,
    merchant,
    gatewaySecret,
    rawRequest,
    request,
  };
}
