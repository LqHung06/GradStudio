import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';

import { readConfig } from '../../src/config.mjs';
import { createPool } from '../../src/db/index.mjs';
import { accounts, paymentNow, seedTv3Fixtures } from './tv3-fixtures.mjs';

const serverDirectory = fileURLToPath(new URL('../../', import.meta.url));
const schemaSql = await readFile(new URL('../../db/schema.sql', import.meta.url), 'utf8');
const startApp = `
  import { createApp } from './src/app.mjs';
  const server = createApp().listen(0, '127.0.0.1', () => process.send(server.address().port));
`;

export async function startTv3Test(t) {
  const { databaseUrl } = readConfig();
  assert.ok(databaseUrl, 'Set DATABASE_URL to a local PostgreSQL 17 test database');

  // Each case starts with the real schema in a private namespace, even when test files run in parallel.
  const schemaName = `tv3_${randomUUID().replaceAll('-', '')}`;
  const database = createPool(databaseUrl);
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
      if (dropSchema) await database.query(dropSchema);
    } finally {
      await database.end();
      if (uploadDir) await rmdir(uploadDir);
    }
  });

  const {
    rows: [ddl],
  } = await database.query(
    `SELECT format('CREATE SCHEMA %I', $1::text) AS create_sql,
            format('DROP SCHEMA %I CASCADE', $1::text) AS drop_sql`,
    [schemaName],
  );
  await database.query(ddl.create_sql);
  dropSchema = ddl.drop_sql;

  const scopedUrl = new URL(databaseUrl);
  const previousOptions = scopedUrl.searchParams.get('options') ?? '';
  scopedUrl.searchParams.set('options', `${previousOptions} -c search_path=${schemaName}`.trim());
  db = createPool(scopedUrl.href);
  await db.query(schemaSql);
  await seedTv3Fixtures(db);

  // Use a verified JWT shape and session rows so that G4/G5/G6/G10 tests reach their routes
  // while the login route and shared seed are still under development.
  const jwtSecret = randomBytes(32).toString('hex');
  const tokens = {};
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  for (const [name, { id, role }] of Object.entries(accounts)) {
    const jti = randomUUID();
    tokens[name] = jwt.sign({ role, exp: Math.floor(expiresAt.getTime() / 1000) }, jwtSecret, {
      algorithm: 'HS256',
      subject: id,
      jwtid: jti,
    });
    await db.query('INSERT INTO sessions (jti, user_id, expires_at) VALUES ($1, $2, $3)', [jti, id, expiresAt]);
  }

  const merchant = 'TV3TEST1';
  const gatewaySecret = randomBytes(32).toString('hex');
  uploadDir = await mkdtemp(join(tmpdir(), 'gradstudio-tv3-'));
  child = spawn(process.execPath, ['--input-type=module', '--eval', startApp], {
    cwd: serverDirectory,
    env: {
      ...process.env,
      DATABASE_URL: scopedUrl.href,
      JWT_SECRET: jwtSecret,
      APP_NOW: paymentNow,
      UPLOAD_DIR: uploadDir,
      PAYMENT_PROVIDER: 'vnpay',
      PAYMENT_TTL_MINUTES: '15',
      VNP_TMN_CODE: merchant,
      VNP_HASH_SECRET: gatewaySecret,
      VNP_PAY_URL: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
      VNP_RETURN_URL: 'http://localhost:4173/thanh-toan/ket-qua',
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: '1',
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

  async function request(as, method, path, expectedStatus, body) {
    assert.ok(tokens[as], `Missing TV3 test account ${as}`);
    const subject = `${method} ${path} as ${as}`;
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${tokens[as]}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
    const raw = await response.text();
    assert.equal(response.status, expectedStatus, subject);
    assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/i, subject);
    return JSON.parse(raw);
  }

  return { db, request, merchant, gatewaySecret };
}

export function expectError(body, code) {
  const { error } = body;
  assert.equal(error?.code, code);
  assert.ok(error.message);
  assert.ok(error.fields && typeof error.fields === 'object' && !Array.isArray(error.fields));
  assert.ok(Object.hasOwn(error, 'details'));
  return error;
}
