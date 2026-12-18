import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';

export const saturday = '2026-10-24';
export const sunday = '2026-10-25';
export const paymentNow = '2026-10-23T14:00:00+07:00';
export const paymentDeadline = '2026-10-23T14:15:00+07:00';

export const accounts = {
  linh: { id: 'u-linh', name: 'Linh', role: 'customer' },
  customer2: { id: 'u-han', name: 'Lê Ngọc Hân', role: 'customer' },
  thao: { id: 'u-thao', name: 'Thảo', role: 'admin' },
  mai: { id: 'u-mai', name: 'Mai', role: 'staff' },
  tuan: { id: 'u-tuan', name: 'Tuấn', role: 'staff' },
  staff3: { id: 'u-ha', name: 'Hà', role: 'staff' },
  bao: { id: 'u-bao', name: 'Hồ Gia Bảo', role: 'customer' },
  khoa: { id: 'u-khoa', name: 'Trần Minh Khoa', role: 'customer' },
};

export function makeup(start, end) {
  return { kind: 'makeup', start, end, staffId: 'u-mai', roomId: null };
}

export function shoot(start, end, staffId = 'u-tuan', roomId = 'r-b') {
  return { kind: 'shoot', start, end, staffId, roomId };
}

export const agreedItems = [makeup('13:00', '14:00'), shoot('14:00', '16:00')];

const extras = {
  'ex-makeup': 'Makeup',
  'ex-costume': 'Thuê áo cử nhân',
};

export async function seedTv3Fixtures(db) {
  // These test rows use the IDs in the handoff and leave the shared seed entry alone.
  const salt = randomBytes(16);
  const hash = scryptSync(randomBytes(32), salt, 64);
  const passwordHash = `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
  for (const { id, name, role } of Object.values(accounts)) {
    await db.query('INSERT INTO users (id, name, role, email, password_hash) VALUES ($1, $2, $3, $4, $5)', [
      id,
      name,
      role,
      `${id.slice(2)}@gradstudio.test`,
      passwordHash,
    ]);
  }
  await db.query(
    `INSERT INTO settings (id, weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before)
     VALUES (1, $1, $2, $1, $2, 24)`,
    ['08:00', '20:00'],
  );
  await db.query('INSERT INTO staff_profiles (user_id, skill) VALUES ($1, $2), ($3, $4), ($5, $4)', [
    'u-mai',
    'makeup',
    'u-tuan',
    'photo',
    'u-ha',
  ]);
  await db.query('INSERT INTO rooms (id, name) VALUES ($1, $2), ($3, $4)', ['r-a', 'Phòng A', 'r-b', 'Phòng B']);
  for (const [id, name] of Object.entries(extras)) {
    await db.query('INSERT INTO extras (id, name, note) VALUES ($1, $2, $3)', [id, name, '']);
  }
  for (const [id, name, type, price] of [
    ['sv-tot-nghiep', 'Tốt nghiệp', 'Tốt nghiệp cá nhân', 1800000],
    ['sv-ky-yeu', 'Kỷ yếu lớp', 'Kỷ yếu Lớp 12A3', 4200000],
    ['sv-chan-dung', 'Chân dung/CV', 'Chân dung cá nhân', 690000],
  ]) {
    await db.query(
      `INSERT INTO services (id, name, from_price, description, image_url, shoot_types)
       VALUES ($1, $2, $3, '', '', $4)`,
      [id, name, price, JSON.stringify([type])],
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

  const firstText = 'Mình muốn chụp tốt nghiệp.';
  const replyText = 'Thảo có thể tư vấn lịch cho bạn.';
  await db.query(
    `INSERT INTO conversations (id, customer_id, topic, status, last_message_text, last_message_at, updated_at)
     VALUES ($1, $2, $3, 'consulting', $4, $5, $5)`,
    ['c-linh', 'u-linh', 'Gói Tốt nghiệp', replyText, '2026-10-20T17:01:00+07:00'],
  );
  await db.query(
    `INSERT INTO messages (id, conversation_id, sender_id, sender_role, message_type, text, created_at)
     VALUES ('m-1', 'c-linh', $1, 'customer', 'text', $2, $3),
            ('m-2', 'c-linh', $4, 'studio', 'text', $5, $6)`,
    ['u-linh', firstText, '2026-10-20T17:00:00+07:00', 'u-thao', replyText, '2026-10-20T17:01:00+07:00'],
  );
  await seedBooking(db, {
    code: 'GS-1021',
    conversationId: 'c-bao',
    customerId: 'u-bao',
    date: saturday,
    packageId: 'pkg-ky-yeu',
    shootType: 'Kỷ yếu Lớp 12A3',
    extraIds: ['ex-makeup'],
    items: [makeup('08:00', '12:00'), shoot('08:00', '12:00', 'u-ha', 'r-a')],
    editorId: 'u-ha',
    booked: true,
  });
  await seedBooking(db, {
    code: 'GS-1022',
    conversationId: 'c-khoa',
    customerId: 'u-khoa',
    date: '2026-10-20',
    packageId: 'pkg-cv',
    shootType: 'Chân dung cá nhân',
    items: [shoot('09:00', '10:30')],
    booked: true,
    progress: { shoot: { status: 'done' } },
  });
  await seedBooking(db, {
    code: 'GS-1023',
    conversationId: 'c-han',
    customerId: 'u-han',
    date: sunday,
    extraIds: ['ex-makeup'],
    items: agreedItems,
  });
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
       price, deposit_amount, remaining_amount, status, payment_status, editor_id)
     SELECT $1, $2, $3, s.id, s.name, $4, p.id, p.name, p.duration_hours, p.edited_photos, $5, $6, $7,
       p.price, ROUND(p.price * 0.30), p.price - ROUND(p.price * 0.30), $8, $9, $10
     FROM packages p JOIN services s ON s.id = p.service_id WHERE p.id = $11`,
    [
      code,
      customerId,
      conversationId,
      shootType,
      items.some(({ kind }) => kind === 'makeup'),
      JSON.stringify(extraIds.map((id) => ({ id, name: extras[id] }))),
      date,
      booked ? 'booked' : 'awaiting_deposit',
      booked ? 'deposit_paid' : 'unpaid',
      editorId,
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
         FROM (VALUES ('staff', $6::text), ('room', $7::text)) AS resources(resource_type, resource_id)
         WHERE resource_id IS NOT NULL`,
        [itemId, code, date, start, end, staffId, roomId],
      );
      await seedJob(db, code, kind, progress[kind], { itemId, date, start, end, roomId, staffId });
    }
  }
  if (booked) {
    await seedJob(db, code, 'edit', progress.edit, { staffId: editorId });
  }
}

export async function seedAcceptedPremiumProposal(db) {
  const id = 'p-1';
  const note = 'Makeup 13:00–14:00, chụp 14:00–16:00.';
  await db.query(
    `INSERT INTO proposals (id, conversation_id, status, shoot_date, note, created_at)
     VALUES ($1, 'c-linh', 'accepted', $2, $3, $4)`,
    [id, saturday, note, paymentNow],
  );
  for (const [position, item] of agreedItems.entries()) {
    await db.query(
      `INSERT INTO proposal_items (id, proposal_id, position, kind, start_time, end_time, staff_id, room_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [`${id}-item-${position + 1}`, id, position, item.kind, item.start, item.end, item.staffId, item.roomId],
    );
  }
  await db.query(
    `INSERT INTO messages (id, conversation_id, sender_id, sender_role, message_type, text, proposal_id, created_at)
     VALUES ('m-3', 'c-linh', 'u-thao', 'studio', 'proposal', $1, $2, $3)`,
    [note, id, paymentNow],
  );
  await db.query(
    `UPDATE conversations SET status = 'scheduled', accepted_proposal_id = $1,
       last_message_text = $2, last_message_at = $3, updated_at = $3 WHERE id = 'c-linh'`,
    [id, note, paymentNow],
  );
  return { id };
}

async function seedJob(
  db,
  code,
  kind,
  { status = 'todo', note = '' } = {},
  { itemId = null, date = null, start = null, end = null, roomId = null, staffId },
) {
  await db.query(
    `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time,
       room_id, staff_id, status, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [`J-${code}-${kind}`, code, itemId, kind, date, start, end, roomId, staffId, status, note],
  );
}

export async function seedPayment(
  db,
  {
    id,
    code,
    kind = 'deposit',
    amount = 540000,
    status = 'pending',
    createdAt = paymentNow,
    expiresAt = paymentDeadline,
  },
) {
  const gatewayRef = `fixture-${id}`;
  const { rowCount } = await db.query(
    `INSERT INTO payments (id, booking_code, customer_id, kind, amount, status, provider,
       gateway_ref, created_at, expires_at)
     SELECT $1, b.code, b.customer_id, $2, $3, $4, 'vnpay', $5, $6, $7
     FROM bookings b WHERE b.code = $8`,
    [id, kind, amount, status, gatewayRef, createdAt, expiresAt, code],
  );
  assert.equal(rowCount, 1, `Missing fixture booking ${code}`);
  return { id, amount, gatewayRef, expiresAt };
}

export async function readJobs(db, code) {
  const { rows } = await db.query(
    `SELECT id, kind, shoot_date::text AS date, start_time AS start, end_time AS "end",
       staff_id AS "staffId", room_id AS "roomId", status, note FROM jobs WHERE booking_code = $1 ORDER BY kind`,
    [code],
  );
  return rows;
}

export async function readReminders(db, code) {
  const { rows } = await db.query(
    `SELECT id, earliest_kind AS kind, email_status AS status, send_at AS "sendAt"
     FROM reminders WHERE booking_code = $1 AND cancelled_at IS NULL ORDER BY id`,
    [code],
  );
  return rows;
}
