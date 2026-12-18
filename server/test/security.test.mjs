import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { readConfig } from '../src/config.mjs';
import { expectError, startTv1Test } from './support/tv1.mjs';

const startScriptPath = fileURLToPath(new URL('../src/start.mjs', import.meta.url));

async function reserveEphemeralPort() {
  const srv = createServer();
  srv.listen(0, '127.0.0.1');
  await once(srv, 'listening');
  const { port } = srv.address();
  srv.close();
  await once(srv, 'close');
  return port;
}

async function spawnStart({ databaseUrl, jwtSecret, port }) {
  const isolatedCwd = await mkdtemp(join(tmpdir(), 'gradstudio-s2-'));
  const env = { ...process.env, DATABASE_URL: databaseUrl, PORT: String(port) };
  if (jwtSecret === undefined) delete env.JWT_SECRET;
  else env.JWT_SECRET = jwtSecret;

  const child = spawn(process.execPath, [startScriptPath], {
    cwd: isolatedCwd,
    env,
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

  const closed = once(child, 'close');
  closed.catch(() => {});
  let cleaned = false;

  const cleanup = async () => {
    if (cleaned) return;
    cleaned = true;
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await closed.catch(() => {});
    }
    await rm(isolatedCwd, { recursive: true, force: true });
  };

  return { child, getOutput: () => `${stdout}\n${stderr}`, cleanup };
}

test('S2 server refuses to listen without JWT_SECRET and starts cleanly with a valid secret', async (t) => {
  const { databaseUrl } = readConfig();
  assert.ok(databaseUrl, 'Set DATABASE_URL to a local PostgreSQL 17 test database');

  for (const badSecret of [undefined, '']) {
    const port = await reserveEphemeralPort();
    const proc = await spawnStart({ databaseUrl, jwtSecret: badSecret, port });
    t.after(proc.cleanup);
    let code;
    try {
      [code] = await once(proc.child, 'close', { signal: AbortSignal.timeout(2500) });
    } catch {
      assert.fail('Server stayed running instead of exiting when JWT_SECRET is missing or empty');
    } finally {
      await proc.cleanup();
    }
    assert.notEqual(code, 0, 'Missing or empty JWT_SECRET must fail non-zero');
    assert.match(proc.getOutput(), /JWT_SECRET/i);
    assert.doesNotMatch(proc.getOutput(), /listening/i);
  }

  const goodPort = await reserveEphemeralPort();
  const proc = await spawnStart({
    databaseUrl,
    jwtSecret: randomBytes(32).toString('hex'),
    port: goodPort,
  });
  t.after(proc.cleanup);

  let ready = false;
  for (let i = 0; i < 30; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${goodPort}/api/auth/me`, { signal: AbortSignal.timeout(500) });
      assert.equal(res.status, 401);
      ready = true;
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  assert.ok(ready, `Server with valid JWT_SECRET did not answer on port ${goodPort}: ${proc.getOutput()}`);
});

test('S3 CORS rejects untrusted origins when CORS_ORIGIN is empty while normal API succeeds', async (t) => {
  const { request, rawRequest } = await startTv1Test(t, { env: { CORS_ORIGIN: '' } });

  const me = await request('linh', 'GET', '/api/auth/me', 200);
  assert.equal(me.user.id, 'u-linh');

  const preflight = await rawRequest('OPTIONS', '/api/auth/me', {
    headers: {
      Origin: 'https://evil.example',
      'Access-Control-Request-Method': 'GET',
    },
  });
  assert.equal(preflight.headers.get('access-control-allow-origin'), null);

  const crossOrigin = await rawRequest('GET', '/api/auth/me', {
    as: 'linh',
    headers: { Origin: 'https://evil.example' },
  });
  assert.equal(crossOrigin.headers.get('access-control-allow-origin'), null);
  assert.equal(crossOrigin.headers.get('access-control-allow-credentials'), null);
});

test('S1 SQL injection payloads in query filters, sort, and IDs never return 500 or leak rows', async (t) => {
  const { db, request, rawRequest } = await startTv1Test(t);

  const valid = await request('tuan', 'GET', '/api/jobs?status=done', 200);
  assert.ok(valid.jobs.length >= 1);

  const injectedStatus = await request('tuan', 'GET', "/api/jobs?status=done'%20OR%20'1'='1", 400);
  expectError(injectedStatus, 'VALIDATION');

  const injectedJobId = expectError(
    await request('tuan', 'GET', `/api/jobs/${encodeURIComponent("' OR '1'='1")}`, 404),
    'NOT_FOUND',
  );
  assert.ok(injectedJobId.message);

  const malformedEmailLogin = expectError(
    await request(null, 'POST', '/api/auth/login', 400, {
      email: "linh@gradstudio.test' OR '1'='1",
      password: 'wrong-password',
    }),
    'VALIDATION',
  );
  assert.ok(malformedEmailLogin.fields.email);

  const injectedPasswordLogin = expectError(
    await request(null, 'POST', '/api/auth/login', 401, {
      email: 'linh@gradstudio.test',
      password: "' OR '1'='1",
    }),
    'INVALID_CREDENTIALS',
  );
  assert.ok(injectedPasswordLogin.message);

  const unknownEmailLogin = expectError(
    await request(null, 'POST', '/api/auth/login', 401, {
      email: 'nobody+probe@gradstudio.test',
      password: 'wrong-password',
    }),
    'INVALID_CREDENTIALS',
  );
  assert.ok(unknownEmailLogin.message);

  const sortProbe = await rawRequest('GET', '/api/jobs?sort=id;%20DROP%20TABLE%20jobs;--', { as: 'tuan' });
  assert.ok([200, 400].includes(sortProbe.status), `Unexpected status ${sortProbe.status} on sort probe`);
  assert.notEqual(sortProbe.status, 500);

  const { rows } = await db.query('SELECT COUNT(*)::int AS count FROM jobs');
  assert.ok(rows[0].count >= 4);
});
