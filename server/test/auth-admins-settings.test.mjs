import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { test } from 'node:test';

import { accounts, expectError, startTv1Test } from './support/tv1.mjs';

test('S4 login accepts all 7 demo accounts with scrypt hashes and gives uniform 401 for failures', async (t) => {
  const { db, request } = await startTv1Test(t);

  const { rows } = await db.query('SELECT id, password_hash FROM users WHERE id = $1', ['u-linh']);
  assert.match(rows[0].password_hash, /^scrypt:/);

  for (const [alias, account] of Object.entries(accounts)) {
    const res = await request(null, 'POST', '/api/auth/login', 200, {
      email: account.email.toUpperCase(),
      password: account.password,
      role: 'superadmin',
    });
    assert.ok(res.token, `Missing JWT for ${alias}`);
    assert.deepEqual(res.user, { id: account.id, name: account.name, role: account.role });
  }

  const wrongPassword = expectError(
    await request(null, 'POST', '/api/auth/login', 401, {
      email: accounts.linh.email,
      password: 'sai-mat-khau',
    }),
    'INVALID_CREDENTIALS',
  );
  const unknownEmail = expectError(
    await request(null, 'POST', '/api/auth/login', 401, {
      email: 'nobody@gradstudio.test',
      password: 'sai-mat-khau',
    }),
    'INVALID_CREDENTIALS',
  );
  const storyOnly = expectError(
    await request(null, 'POST', '/api/auth/login', 401, {
      email: 'khoa@gradstudio.test',
      password: 'khoa-demo',
    }),
    'INVALID_CREDENTIALS',
  );
  assert.equal(wrongPassword.message, unknownEmail.message);
  assert.equal(storyOnly.message, unknownEmail.message);
});

test('S4 JWT enforces exp <= 24h, rejects tampered or alg:none tokens, and revokes jti on logout', async (t) => {
  const { db, request, jwtSecret } = await startTv1Test(t);

  const { token, user } = await request(null, 'POST', '/api/auth/login', 200, {
    email: accounts.linh.email,
    password: accounts.linh.password,
    role: 'superadmin',
  });
  assert.equal(user.role, 'customer');

  const decoded = jwt.decode(token);
  assert.equal(decoded.sub, 'u-linh');
  assert.equal(decoded.role, 'customer');
  assert.ok(decoded.jti);
  assert.ok(decoded.exp - decoded.iat <= 24 * 60 * 60);

  const me = await request(null, 'GET', '/api/auth/me', 200, undefined, { token });
  assert.deepEqual(me.user, { id: 'u-linh', name: 'Linh', role: 'customer' });
  expectError(await request(null, 'GET', '/api/admins', 403, undefined, { token }), 'FORBIDDEN');

  const unsignedHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const forgedPayload = Buffer.from(
    JSON.stringify({
      sub: 'u-superadmin',
      role: 'superadmin',
      jti: decoded.jti,
      exp: decoded.exp,
    }),
  ).toString('base64url');
  expectError(
    await request(null, 'GET', '/api/auth/me', 401, undefined, { token: `${unsignedHeader}.${forgedPayload}.` }),
    'UNAUTHENTICATED',
  );

  const [h, , s] = token.split('.');
  const tamperedBody = Buffer.from(JSON.stringify({ ...decoded, role: 'superadmin' })).toString('base64url');
  expectError(
    await request(null, 'GET', '/api/auth/me', 401, undefined, { token: `${h}.${tamperedBody}.${s}` }),
    'UNAUTHENTICATED',
  );

  const expired = jwt.sign({ role: 'customer', exp: Math.floor(Date.now() / 1000) - 60 }, jwtSecret, {
    algorithm: 'HS256',
    subject: 'u-linh',
    jwtid: decoded.jti,
  });
  expectError(await request(null, 'GET', '/api/auth/me', 401, undefined, { token: expired }), 'UNAUTHENTICATED');

  await request(null, 'POST', '/api/auth/logout', 204, undefined, { token });
  const { rows: sessions } = await db.query('SELECT revoked_at FROM sessions WHERE jti = $1', [decoded.jti]);
  assert.ok(sessions[0]?.revoked_at);

  expectError(await request(null, 'GET', '/api/auth/me', 401, undefined, { token }), 'UNAUTHENTICATED');
});

test('S4 superadmin creates, locks, and unlocks Admins while revoking locked Admin JWTs', async (t) => {
  const { request } = await startTv1Test(t);

  const list = await request('superadmin', 'GET', '/api/admins', 200);
  assert.ok(list.admins.some((a) => a.id === 'u-thao'));
  expectError(await request('thao', 'GET', '/api/admins', 403), 'FORBIDDEN');
  expectError(
    await request('linh', 'POST', '/api/admins', 403, {
      name: 'Test Admin',
      email: 'test-admin@gradstudio.test',
      password: 'password-123',
    }),
    'FORBIDDEN',
  );

  const { admin } = await request('superadmin', 'POST', '/api/admins', 201, {
    name: 'Ngô Minh Quân',
    email: 'quan@gradstudio.test',
    password: 'quan-demo-123',
  });
  assert.equal(admin.active, true);

  const dup = expectError(
    await request('superadmin', 'POST', '/api/admins', 409, {
      name: 'Thảo Nguyễn',
      email: 'Thao@GradStudio.test',
      password: 'thao-moi-123',
    }),
    'EMAIL_TAKEN',
  );
  assert.ok(dup.fields.email);

  const loginRes = await request(null, 'POST', '/api/auth/login', 200, {
    email: 'quan@gradstudio.test',
    password: 'quan-demo-123',
  });
  assert.equal(loginRes.user.role, 'admin');

  const locked = await request('superadmin', 'PATCH', `/api/admins/${admin.id}`, 200, { active: false });
  assert.equal(locked.admin.active, false);

  expectError(
    await request(null, 'POST', '/api/auth/login', 403, {
      email: 'quan@gradstudio.test',
      password: 'quan-demo-123',
    }),
    'FORBIDDEN',
  );
  expectError(await request(null, 'GET', '/api/auth/me', 401, undefined, { token: loginRes.token }), 'UNAUTHENTICATED');

  const unlocked = await request('superadmin', 'PATCH', `/api/admins/${admin.id}`, 200, { active: true });
  assert.equal(unlocked.admin.active, true);
  const relogin = await request(null, 'POST', '/api/auth/login', 200, {
    email: 'quan@gradstudio.test',
    password: 'quan-demo-123',
  });
  assert.ok(relogin.token);
});

test('R1 R9 S4 settings validates weekday/weekend hours and reminderHoursBefore 1..168 for superadmin only', async (t) => {
  const { request } = await startTv1Test(t);

  const initial = await request('superadmin', 'GET', '/api/settings', 200);
  assert.equal(initial.settings.reminderHoursBefore, 24);
  expectError(await request('thao', 'GET', '/api/settings', 403), 'FORBIDDEN');
  expectError(await request('mai', 'PUT', '/api/settings', 403, initial.settings), 'FORBIDDEN');

  for (const reminderHoursBefore of [1, 168]) {
    const updated = await request('superadmin', 'PUT', '/api/settings', 200, {
      openingHours: {
        weekday: { open: '07:30', close: '20:30' },
        weekend: { open: '08:00', close: '21:00' },
      },
      reminderHoursBefore,
    });
    assert.equal(updated.settings.reminderHoursBefore, reminderHoursBefore);
    assert.deepEqual(updated.settings.openingHours.weekday, { open: '07:30', close: '20:30' });
  }

  for (const reminderHoursBefore of [0, 169]) {
    const invalid = expectError(
      await request('superadmin', 'PUT', '/api/settings', 400, {
        openingHours: {
          weekday: { open: '08:00', close: '20:00' },
          weekend: { open: '08:00', close: '20:00' },
        },
        reminderHoursBefore,
      }),
      'VALIDATION',
    );
    assert.ok(invalid.fields.reminderHoursBefore);
  }

  const badHours = expectError(
    await request('superadmin', 'PUT', '/api/settings', 400, {
      openingHours: {
        weekday: { open: '20:00', close: '08:00' },
        weekend: { open: '18:00', close: '18:00' },
      },
      reminderHoursBefore: 24,
    }),
    'VALIDATION',
  );
  assert.ok(badHours.fields['openingHours.weekday.close']);
  assert.ok(badHours.fields['openingHours.weekend.close']);
});
