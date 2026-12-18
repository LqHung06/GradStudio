import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac, randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import jwt from 'jsonwebtoken';

import { readConfig } from '../../src/config.mjs';
import { createPool } from '../../src/db/index.mjs';

const serverDirectory = fileURLToPath(new URL('../../', import.meta.url));
const schemaSql = await readFile(new URL('../../db/schema.sql', import.meta.url), 'utf8');
const startApp = `
  import { createApp } from './src/app.mjs';
  const server = createApp().listen(0, '127.0.0.1', () => process.send(server.address().port));
`;

export const paymentNow = '2026-10-23T14:00:00+07:00';
export const paymentDeadline = '2026-10-23T14:15:00+07:00';

export const accounts = {
  linh: { id: 'u-linh', name: 'Linh', role: 'customer', email: 'linh@gradstudio.test', password: 'linh-demo' },
  customer2: { id: 'u-han', name: 'Lê Ngọc Hân', role: 'customer', email: 'han@gradstudio.test', password: 'han-demo' },
  thao: { id: 'u-thao', name: 'Thảo', role: 'admin', email: 'thao@gradstudio.test', password: 'thao-demo' },
  mai: { id: 'u-mai', name: 'Mai', role: 'staff', email: 'mai@gradstudio.test', password: 'mai-demo' },
  tuan: { id: 'u-tuan', name: 'Tuấn', role: 'staff', email: 'tuan@gradstudio.test', password: 'tuan-demo' },
  staff3: { id: 'u-ha', name: 'Hà', role: 'staff', email: 'ha@gradstudio.test', password: 'staff3-demo' },
  superadmin: {
    id: 'u-superadmin',
    name: 'Superadmin',
    role: 'superadmin',
    email: 'superadmin@gradstudio.test',
    password: 'superadmin-demo',
  },
};

const storyCustomers = [
  { id: 'u-khoa', name: 'Trần Minh Khoa', email: 'khoa@gradstudio.test' },
  { id: 'u-bao', name: 'Hồ Gia Bảo', email: 'bao@gradstudio.test' },
  { id: 'u-anh', name: 'Phạm Hoàng Anh', email: 'anh@gradstudio.test' },
];

const extrasMap = {
  'ex-makeup': 'Makeup',
  'ex-costume': 'Thuê áo cử nhân',
};

export function hashScrypt(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString('hex')}:${derived.toString('hex')}`;
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const chunk = Buffer.alloc(12 + data.length);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(chunk.subarray(4, 8 + data.length)), 8 + data.length);
  return chunk;
}

const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngIhdr = pngChunk('IHDR', Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]));
const pngIdat = pngChunk('IDAT', deflateSync(Buffer.from([0, 37, 99, 235])));
const pngIend = pngChunk('IEND', Buffer.alloc(0));

export function validPng(totalBytes = 256) {
  const base = Buffer.concat([pngSig, pngIhdr, pngIdat, pngIend]);
  const textPrefix = Buffer.from('Comment\0', 'ascii');
  const minWithText = base.length + 12 + textPrefix.length;
  if (totalBytes <= base.length) return base;
  if (totalBytes < minWithText) {
    const pad = Buffer.alloc(totalBytes - base.length, 0);
    return Buffer.concat([base, pad]);
  }
  const textPayload = Buffer.alloc(totalBytes - base.length - 12, 0x41);
  textPrefix.copy(textPayload, 0);
  const textChunk = pngChunk('tEXt', textPayload);
  return Buffer.concat([pngSig, pngIhdr, pngIdat, textChunk, pngIend]);
}

const baseJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/wAALCAABAAEBAREA/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oACAEBAAA/ACv/2Q==',
  'base64',
);

export function validJpeg(totalBytes = 512) {
  if (totalBytes < baseJpeg.length + 4) return Buffer.from(baseJpeg);
  const segments = [baseJpeg.subarray(0, 20)];
  let left = totalBytes - baseJpeg.length;
  while (left > 0) {
    let payloadLen = Math.min(left - 4, 65533);
    if (left - (payloadLen + 4) > 0 && left - (payloadLen + 4) < 4) {
      payloadLen -= 4;
    }
    const seg = Buffer.alloc(payloadLen + 4, 0x41);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg.writeUInt16BE(payloadLen + 2, 2);
    segments.push(seg);
    left -= payloadLen + 4;
  }
  segments.push(baseJpeg.subarray(20));
  return Buffer.concat(segments);
}

export function signedVnpayParams(attempt, merchant, secret, overrides = {}) {
  const signed = new URLSearchParams({
    vnp_Amount: String(attempt.amount * 100),
    vnp_BankCode: 'NCB',
    vnp_CardType: 'ATM',
    vnp_OrderInfo: `ThanhToan-${attempt.gatewayRef}`,
    vnp_PayDate: '20261023140000',
    vnp_ResponseCode: '00',
    vnp_TmnCode: merchant,
    vnp_TransactionNo: overrides.vnp_TransactionNo ?? '82000100',
    vnp_TransactionStatus: '00',
    vnp_TxnRef: attempt.gatewayRef,
    ...overrides,
  });
  signed.sort();
  const vnp_SecureHash = createHmac('sha512', secret).update(signed.toString()).digest('hex');
  return { params: { ...Object.fromEntries(signed), vnp_SecureHash } };
}

export function expectError(body, code) {
  const { error } = body;
  assert.equal(error?.code, code);
  assert.ok(error.message);
  assert.ok(error.fields && typeof error.fields === 'object' && !Array.isArray(error.fields));
  assert.ok(Object.hasOwn(error, 'details'));
  return error;
}

export async function seedBooking(
  db,
  {
    code,
    conversationId,
    customerId,
    date,
    items,
    packageId = 'pkg-tn-premium',
    shootType = 'Tốt nghiệp cá nhân',
    extraIds = [],
    editorId = 'u-tuan',
    booked = false,
    paymentStatus = booked ? 'deposit_paid' : 'unpaid',
    finalLink = null,
    progress = {},
  },
) {
  await db.query(
    `INSERT INTO conversations (id, customer_id, topic, status, last_message_at, updated_at)
     VALUES ($1, $2, $3, 'scheduled', $4, $4)
     ON CONFLICT (id) DO UPDATE SET status = 'scheduled'`,
    [conversationId, customerId, shootType, paymentNow],
  );
  const { rowCount } = await db.query(
    `INSERT INTO bookings (code, customer_id, conversation_id, service_id, service_name, shoot_type,
       package_id, package_name, duration_hours, edited_photos, requires_makeup, extras, shoot_date,
       price, deposit_amount, remaining_amount, status, payment_status, editor_id, final_link)
     SELECT $1, $2, $3, s.id, s.name, $4, p.id, p.name, p.duration_hours, p.edited_photos, $5, $6, $7,
       p.price, ROUND(p.price * 0.30), p.price - ROUND(p.price * 0.30), $8, $9, $10, $11
     FROM packages p JOIN services s ON s.id = p.service_id WHERE p.id = $12`,
    [
      code,
      customerId,
      conversationId,
      shootType,
      items.some(({ kind }) => kind === 'makeup') || extraIds.includes('ex-makeup'),
      JSON.stringify(extraIds.map((id) => ({ id, name: extrasMap[id] }))),
      date,
      booked ? 'booked' : 'awaiting_deposit',
      paymentStatus,
      editorId,
      finalLink,
      packageId,
    ],
  );
  assert.equal(rowCount, 1, `Missing fixture package ${packageId}`);

  for (const [index, item] of items.entries()) {
    const { kind, start, end, staffId, roomId } = item;
    const itemId = `${code}-item-${index + 1}`;
    await db.query(
      `INSERT INTO booking_items (id, booking_code, position, kind, start_time, end_time, staff_id, room_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [itemId, code, index, kind, start, end, staffId, roomId],
    );
    if (booked) {
      await db.query(
        `INSERT INTO resource_reservations
           (id, booking_code, booking_item_id, resource_type, resource_id, shoot_date, start_time, end_time)
         SELECT $1 || '-' || resource_type, $2, $1, resource_type, resource_id, $3, $4, $5
         FROM (VALUES ('staff', $6::text), ('room', $7::text)) AS r(resource_type, resource_id)
         WHERE resource_id IS NOT NULL`,
        [itemId, code, date, start, end, staffId, roomId],
      );
      await db.query(
        `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          `J-${code}-${kind}`,
          code,
          itemId,
          kind,
          date,
          start,
          end,
          roomId,
          staffId,
          progress[kind]?.status ?? 'todo',
          progress[kind]?.note ?? '',
        ],
      );
    }
  }
  if (booked) {
    await db.query(
      `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
       VALUES ($1, $2, NULL, 'edit', NULL, NULL, NULL, NULL, $3, $4, $5)`,
      [`J-${code}-edit`, code, editorId, progress.edit?.status ?? 'todo', progress.edit?.note ?? ''],
    );
  }
}

export async function seedPayment(
  db,
  {
    id,
    code,
    kind = 'deposit',
    amount = kind === 'deposit' ? 540000 : 1260000,
    status = 'pending',
    createdAt = paymentNow,
    expiresAt = paymentDeadline,
  },
) {
  const gatewayRef = `fixture-${id}`;
  const { rowCount } = await db.query(
    `INSERT INTO payments (id, booking_code, customer_id, kind, amount, status, provider, gateway_ref, created_at, expires_at)
     SELECT $1, b.code, b.customer_id, $2, $3, $4, 'vnpay', $5, $6, $7
     FROM bookings b WHERE b.code = $8`,
    [id, kind, amount, status, gatewayRef, createdAt, expiresAt, code],
  );
  assert.equal(rowCount, 1, `Missing fixture booking ${code}`);
  return { id, amount, gatewayRef, expiresAt };
}

export async function seedPhoto(
  db,
  uploadDir,
  {
    id,
    bookingCode,
    uploadedBy = 'u-tuan',
    mimeType = 'image/png',
    bytes = validPng(256),
    alt = `Ảnh xem trước ${id}`,
  },
) {
  const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
  const storageKey = `${randomUUID()}.${ext}`;
  await writeFile(join(uploadDir, storageKey), bytes);
  await db.query(
    `INSERT INTO photos (id, booking_code, storage_key, mime_type, size_bytes, alt, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [id, bookingCode, storageKey, mimeType, bytes.length, alt, uploadedBy],
  );
  return { id, storageKey, bytes };
}

async function seedTv1Fixtures(db, uploadDir) {
  for (const u of Object.values(accounts)) {
    await db.query('INSERT INTO users (id, name, role, email, password_hash) VALUES ($1, $2, $3, $4, $5)', [
      u.id,
      u.name,
      u.role,
      u.email,
      hashScrypt(u.password),
    ]);
  }
  for (const c of storyCustomers) {
    await db.query('INSERT INTO users (id, name, role, email, password_hash) VALUES ($1, $2, $3, $4, $5)', [
      c.id,
      c.name,
      'customer',
      c.email,
      hashScrypt(randomBytes(32).toString('hex')),
    ]);
  }
  await db.query(
    `INSERT INTO settings (id, weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before)
     VALUES (1, '08:00', '20:00', '08:00', '20:00', 24)`,
  );
  await db.query(
    "INSERT INTO staff_profiles (user_id, skill) VALUES ('u-mai', 'makeup'), ('u-tuan', 'photo'), ('u-ha', 'photo')",
  );
  await db.query("INSERT INTO rooms (id, name) VALUES ('r-a', 'Phòng A'), ('r-b', 'Phòng B')");
  for (const [id, name] of Object.entries(extrasMap)) {
    await db.query('INSERT INTO extras (id, name, note) VALUES ($1, $2, $3)', [id, name, '']);
  }
  for (const [id, name, type, price] of [
    ['sv-tot-nghiep', 'Tốt nghiệp', 'Tốt nghiệp cá nhân', 1800000],
    ['sv-ky-yeu', 'Kỷ yếu lớp', 'Kỷ yếu Lớp 12A3', 4200000],
    ['sv-chan-dung', 'Chân dung/CV', 'Chân dung cá nhân', 690000],
  ]) {
    await db.query(
      'INSERT INTO services (id, name, from_price, description, image_url, shoot_types) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, name, price, '', '', JSON.stringify([type])],
    );
  }
  for (const pkg of [
    ['pkg-tn-premium', 'sv-tot-nghiep', 'Gói Tốt nghiệp Premium', 2, 30, 1800000, true],
    ['pkg-ky-yeu', 'sv-ky-yeu', 'Gói Kỷ yếu lớp', 4, 30, 4200000, false],
    ['pkg-cv', 'sv-chan-dung', 'Gói Chân dung CV', 1.5, 12, 690000, false],
  ]) {
    await db.query(
      `INSERT INTO packages (id, service_id, name, duration_hours, edited_photos, price, includes_makeup)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      pkg,
    );
  }

  await db.query(
    `INSERT INTO conversations (id, customer_id, topic, status, last_message_text, last_message_at, updated_at)
     VALUES ('c-linh', 'u-linh', 'Gói Tốt nghiệp', 'consulting', 'Thảo có thể tư vấn lịch cho bạn.', '2026-10-20T17:01:00+07:00', '2026-10-20T17:01:00+07:00')`,
  );

  // GS-1017: Linh's booked deposit_paid fixture (makeup & shoot done, 2 previews seeded, 0 selected)
  await seedBooking(db, {
    code: 'GS-1017',
    conversationId: 'c-linh-1017',
    customerId: 'u-linh',
    date: '2026-10-17',
    extraIds: ['ex-makeup'],
    items: [
      { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
      { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
    ],
    booked: true,
    progress: { makeup: { status: 'done' }, shoot: { status: 'done' } },
  });
  await seedPayment(db, {
    id: 'PAY-1017-1',
    code: 'GS-1017',
    status: 'succeeded',
    createdAt: '2026-10-15T13:00:00+07:00',
    expiresAt: '2026-10-15T13:15:00+07:00',
  });
  const p1017 = await seedPhoto(db, uploadDir, { id: 'ph-1017-01', bookingCode: 'GS-1017' });

  // GS-1018: Linh's booked paid_in_full fixture (all 3 jobs done, finalLink null)
  await seedBooking(db, {
    code: 'GS-1018',
    conversationId: 'c-linh-1018',
    customerId: 'u-linh',
    date: '2026-10-16',
    extraIds: ['ex-makeup'],
    items: [
      { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
      { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
    ],
    booked: true,
    paymentStatus: 'paid_in_full',
    progress: { makeup: { status: 'done' }, shoot: { status: 'done' }, edit: { status: 'done' } },
  });
  await seedPayment(db, {
    id: 'PAY-1018-1',
    code: 'GS-1018',
    kind: 'deposit',
    status: 'succeeded',
    createdAt: '2026-10-14T13:00:00+07:00',
    expiresAt: '2026-10-14T13:15:00+07:00',
  });
  await seedPayment(db, {
    id: 'PAY-1018-2',
    code: 'GS-1018',
    kind: 'remaining',
    status: 'succeeded',
    createdAt: '2026-10-16T17:00:00+07:00',
    expiresAt: '2026-10-16T17:15:00+07:00',
  });
  await seedPhoto(db, uploadDir, { id: 'ph-1018-01', bookingCode: 'GS-1018' });
  await db.query('INSERT INTO photo_selections (booking_code, photo_id, position) VALUES ($1, $2, 0)', [
    'GS-1018',
    'ph-1018-01',
  ]);

  // GS-1021: Bảo's booked Saturday fixture (staff3 Hà shoot + edit, Mai makeup)
  await seedBooking(db, {
    code: 'GS-1021',
    conversationId: 'c-bao',
    customerId: 'u-bao',
    date: '2026-10-24',
    packageId: 'pkg-ky-yeu',
    shootType: 'Kỷ yếu Lớp 12A3',
    extraIds: ['ex-makeup'],
    items: [
      { kind: 'makeup', start: '08:00', end: '12:00', staffId: 'u-mai', roomId: null },
      { kind: 'shoot', start: '08:00', end: '12:00', staffId: 'u-ha', roomId: 'r-a' },
    ],
    editorId: 'u-ha',
    booked: true,
  });

  // GS-1022: Khoa's booked fixture (Tuấn shoot done + edit todo, 1 preview ph-101 seeded on disk)
  await seedBooking(db, {
    code: 'GS-1022',
    conversationId: 'c-khoa',
    customerId: 'u-khoa',
    date: '2026-10-20',
    packageId: 'pkg-cv',
    shootType: 'Chân dung cá nhân',
    items: [{ kind: 'shoot', start: '09:00', end: '10:30', staffId: 'u-tuan', roomId: 'r-b' }],
    booked: true,
    progress: { shoot: { status: 'done' } },
  });
  await seedPhoto(db, uploadDir, { id: 'ph-101', bookingCode: 'GS-1022' });

  // GS-1023: Hân (customer2) awaiting_deposit fixture
  await seedBooking(db, {
    code: 'GS-1023',
    conversationId: 'c-han',
    customerId: 'u-han',
    date: '2026-10-25',
    extraIds: ['ex-makeup'],
    items: [
      { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
      { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
    ],
  });

  return { p1017 };
}

export async function startTv1Test(t, { env = {} } = {}) {
  const { databaseUrl } = readConfig();
  assert.ok(databaseUrl, 'Set DATABASE_URL to a local PostgreSQL 17 test database');

  const schemaName = `tv1_${randomUUID().replaceAll('-', '')}`;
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
  db = createPool(scopedUrl.href);
  await db.query(schemaSql);

  uploadDir = await mkdtemp(join(tmpdir(), 'gradstudio-tv1-'));
  const fixtures = await seedTv1Fixtures(db, uploadDir);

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

  const merchant = 'TV1TEST1';
  const gatewaySecret = randomBytes(32).toString('hex');
  child = spawn(process.execPath, ['--input-type=module', '--eval', startApp], {
    cwd: serverDirectory,
    env: {
      ...process.env,
      DATABASE_URL: scopedUrl.href,
      JWT_SECRET: jwtSecret,
      APP_NOW: paymentNow,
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

  async function rawRequest(method, path, { as, headers = {}, body, token } = {}) {
    const reqHeaders = { ...headers };
    if (token !== undefined) reqHeaders.Authorization = `Bearer ${token}`;
    else if (as) {
      assert.ok(tokens[as], `Missing TV1 test account ${as}`);
      reqHeaders.Authorization = `Bearer ${tokens[as]}`;
    }
    return fetch(`${baseUrl}${path}`, {
      method,
      headers: reqHeaders,
      body,
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
  }

  async function request(as, method, path, expectedStatus, body, { token } = {}) {
    const subject = `${method} ${path} as ${as || 'anon'}`;
    const response = await rawRequest(method, path, {
      as,
      token,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const raw = await response.text();
    assert.equal(response.status, expectedStatus, `${subject} -> ${raw}`);
    if (expectedStatus === 204) {
      assert.equal(raw, '', subject);
      return null;
    }
    assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/i, subject);
    return JSON.parse(raw);
  }

  return {
    db,
    port,
    baseUrl,
    databaseUrl,
    uploadDir,
    jwtSecret,
    tokens,
    merchant,
    gatewaySecret,
    fixtures,
    rawRequest,
    request,
    serverDirectory,
  };
}
