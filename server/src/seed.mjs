import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';

import { hashScrypt } from './auth/passwords.mjs';
import { readConfig } from './config.mjs';
import { createPool, withTransaction } from './db/index.mjs';

const schemaSqlPromise = readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');

function buildDemoPng() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i += 1) {
      c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 4, 'ascii');
    data.copy(out, 8);
    out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0])),
    chunk('IDAT', deflateSync(Buffer.from([0, 37, 99, 235]))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const DEMO_PNG_BYTES = buildDemoPng();

const DEMO_USERS = [
  ['u-linh', 'Linh', 'linh@gradstudio.test', 'customer', 'linh-demo', '2026-09-01T08:00:00+07:00'],
  ['u-han', 'Lê Ngọc Hân', 'han@gradstudio.test', 'customer', 'han-demo', '2026-09-01T08:00:00+07:00'],
  ['u-thao', 'Thảo', 'thao@gradstudio.test', 'admin', 'thao-demo', '2026-09-01T08:00:00+07:00'],
  ['u-mai', 'Mai', 'mai@gradstudio.test', 'staff', 'mai-demo', '2026-09-01T08:00:00+07:00'],
  ['u-tuan', 'Tuấn', 'tuan@gradstudio.test', 'staff', 'tuan-demo', '2026-09-01T08:00:00+07:00'],
  ['u-ha', 'Hà', 'ha@gradstudio.test', 'staff', 'staff3-demo', '2026-09-01T08:00:00+07:00'],
  [
    'u-superadmin',
    'Superadmin',
    'superadmin@gradstudio.test',
    'superadmin',
    'superadmin-demo',
    '2026-09-01T08:00:00+07:00',
  ],
];

const STORY_CUSTOMERS = [
  ['u-khoa', 'Trần Minh Khoa', 'khoa@gradstudio.test'],
  ['u-bao', 'Hồ Gia Bảo', 'bao@gradstudio.test'],
  ['u-anh', 'Phạm Hoàng Anh', 'anh@gradstudio.test'],
];

async function insertPhotoSeries(
  client,
  uploadDir,
  seedRunKey,
  writtenPaths,
  { bookingCode, count, idPrefix, uploadedBy, uploadedAt },
) {
  for (let i = 1; i <= count; i += 1) {
    const suffix = String(i).padStart(2, '0');
    const photoId = `${idPrefix}${suffix}`;
    const storageKey = `seed-${seedRunKey}-${photoId}.png`;
    const filePath = path.join(uploadDir, storageKey);
    const photoFile = await open(filePath, 'wx');
    try {
      writtenPaths.push(filePath);
      await photoFile.writeFile(DEMO_PNG_BYTES);
    } finally {
      await photoFile.close();
    }
    await client.query(
      `INSERT INTO photos (id, booking_code, storage_key, mime_type, size_bytes, alt, uploaded_by, uploaded_at)
       VALUES ($1, $2, $3, 'image/png', $4, $5, $6, $7)`,
      [
        photoId,
        bookingCode,
        storageKey,
        DEMO_PNG_BYTES.length,
        `Ảnh xem trước số ${i} (minh họa)`,
        uploadedBy,
        uploadedAt,
      ],
    );
  }
}

async function seedBookingBundle(
  client,
  {
    code,
    customerId,
    conversationId,
    packageId,
    shootType,
    extras,
    shootDate,
    status,
    paymentStatus,
    editorId,
    selectionLockedAt = null,
    finalLink = null,
    createdAt,
    items,
    reserveSlots = false,
    jobProgress = {},
  },
) {
  const hasMakeup = items.some((it) => it.kind === 'makeup') || extras.some((ex) => ex.id === 'ex-makeup');
  const { rowCount } = await client.query(
    `INSERT INTO bookings (
       code, customer_id, conversation_id, service_id, service_name, shoot_type,
       package_id, package_name, duration_hours, edited_photos, requires_makeup, extras,
       shoot_date, requested_time, price, deposit_amount, remaining_amount,
       status, payment_status, editor_id, selection_locked_at, final_link, created_at
     )
     SELECT
       $1, $2, $3, s.id, s.name, $4,
       p.id, p.name, p.duration_hours, p.edited_photos, $5, $6::jsonb,
       $7, NULL, p.price, ROUND(p.price * 0.30)::int, (p.price - ROUND(p.price * 0.30))::int,
       $8, $9, $10, $11, $12, $13
     FROM packages p
     JOIN services s ON s.id = p.service_id
     WHERE p.id = $14`,
    [
      code,
      customerId,
      conversationId,
      shootType,
      hasMakeup,
      JSON.stringify(extras),
      shootDate,
      status,
      paymentStatus,
      editorId,
      selectionLockedAt,
      finalLink,
      createdAt,
      packageId,
    ],
  );
  if (rowCount !== 1) {
    throw new Error(`Missing package ${packageId} while seeding ${code}`);
  }

  for (const [index, item] of items.entries()) {
    const itemId = `${code}-item-${index + 1}`;
    await client.query(
      `INSERT INTO booking_items (id, booking_code, position, kind, start_time, end_time, staff_id, room_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [itemId, code, index, item.kind, item.start, item.end, item.staffId, item.roomId],
    );

    if (reserveSlots) {
      await client.query(
        `INSERT INTO resource_reservations
           (id, booking_code, booking_item_id, resource_type, resource_id, shoot_date, start_time, end_time)
         SELECT $1 || '-' || resource_type, $2, $1, resource_type, resource_id, $3, $4, $5
         FROM (VALUES ('staff', $6::text), ('room', $7::text)) AS r(resource_type, resource_id)
         WHERE resource_id IS NOT NULL`,
        [itemId, code, shootDate, item.start, item.end, item.staffId, item.roomId],
      );
    }

    if (jobProgress) {
      await client.query(
        `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          `J-${code}-${item.kind}`,
          code,
          itemId,
          item.kind,
          shootDate,
          item.start,
          item.end,
          item.roomId,
          item.staffId,
          jobProgress[item.kind]?.status ?? 'todo',
          jobProgress[item.kind]?.note ?? '',
        ],
      );
    }
  }

  if (jobProgress) {
    await client.query(
      `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
       VALUES ($1, $2, NULL, 'edit', NULL, NULL, NULL, NULL, $3, $4, $5)`,
      [`J-${code}-edit`, code, editorId, jobProgress.edit?.status ?? 'todo', jobProgress.edit?.note ?? ''],
    );
  }
}

/**
 * Idempotently initializes schema.sql and seeds baseline PA#4 data on PostgreSQL 17.
 */
export async function seedDatabase(options = {}) {
  const config = readConfig();
  const databaseUrl = options.databaseUrl || config.databaseUrl;
  const uploadDir = options.uploadDir || config.uploadDir;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to seed the database.');
  }

  const schemaSql = await schemaSqlPromise;
  const pool = createPool(databaseUrl);

  try {
    await pool.query(schemaSql);
    await mkdir(uploadDir, { recursive: true });

    const { rows: existingPhotos } = await pool.query('SELECT storage_key FROM photos');
    const staleKeys = existingPhotos.map((row) => path.basename(row.storage_key));
    const seedRunKey = randomUUID().slice(0, 8);
    const writtenPaths = [];

    try {
      await withTransaction(pool, async (client) => {
        await client.query(
          `TRUNCATE TABLE
           reminders, late_payment_receipts, payments, photo_selections, photos,
           jobs, resource_reservations, booking_items, bookings,
           messages, proposal_items, proposals, conversations,
           portfolio, reviews, packages, services, extras, rooms,
           staff_profiles, sessions, settings, users
         RESTART IDENTITY CASCADE`,
        );

        for (const [id, name, email, role, password, createdAt] of DEMO_USERS) {
          await client.query(
            `INSERT INTO users (id, name, email, role, password_hash, active, created_at)
           VALUES ($1, $2, $3, $4, $5, TRUE, $6)`,
            [id, name, email, role, hashScrypt(password), createdAt],
          );
        }
        for (const [id, name, email] of STORY_CUSTOMERS) {
          await client.query(
            `INSERT INTO users (id, name, email, role, password_hash, active, created_at)
           VALUES ($1, $2, $3, 'customer', $4, TRUE, '2026-09-01T08:00:00+07:00')`,
            [id, name, email, hashScrypt(randomBytes(32).toString('hex'))],
          );
        }

        await client.query(
          `INSERT INTO settings (id, weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before)
         VALUES (1, '08:00', '20:00', '08:00', '20:00', 24)`,
        );

        await client.query(
          `INSERT INTO staff_profiles (user_id, skill) VALUES
           ('u-mai', 'makeup'), ('u-tuan', 'photo'), ('u-ha', 'photo')`,
        );

        await client.query(`INSERT INTO rooms (id, name) VALUES ('r-a', 'Phòng A'), ('r-b', 'Phòng B')`);

        await client.query(
          `INSERT INTO extras (id, name, note) VALUES
           ('ex-makeup', 'Makeup', 'Phục vụ cùng buổi chụp, không tính phụ thu'),
           ('ex-costume', 'Thuê áo cử nhân', 'Miễn phí theo gói')`,
        );

        await client.query(
          `INSERT INTO services (id, name, from_price, price_unit, description, image_url, shoot_types, sort_order) VALUES
           ('sv-ky-yeu', 'Kỷ yếu lớp', 4200000, NULL, 'Chụp tập thể lớp tại trường và ngoại cảnh, hỗ trợ concept theo yêu cầu.', '/art/graduation-group.png', '["Kỷ yếu lớp", "Kỷ yếu nhóm"]', 1),
           ('sv-tot-nghiep', 'Tốt nghiệp', 1800000, NULL, 'Chụp cá nhân hoặc nhóm bạn ngày lễ tốt nghiệp, hỗ trợ make-up và áo cử nhân.', '/art/graduation-portrait.png', '["Tốt nghiệp cá nhân", "Tốt nghiệp nhóm bạn"]', 2),
           ('sv-chan-dung', 'Chân dung/CV', 690000, NULL, 'Chụp chân dung cá nhân, ảnh hồ sơ CV và ảnh doanh nhân tại studio.', '/art/portrait-window.png', '["Chân dung cá nhân", "Ảnh CV / Profile"]', 3)`,
        );

        await client.query(
          `INSERT INTO packages (id, service_id, name, duration_hours, edited_photos, price, includes_makeup, includes, sort_order) VALUES
           ('pkg-ky-yeu', 'sv-ky-yeu', 'Gói Kỷ yếu lớp', 4.0, 30, 4200000, FALSE,
            '["4 giờ chụp toàn lớp tại trường và ngoại cảnh", "Hỗ trợ thợ chụp và đạo cụ", "30 ảnh chỉnh sửa màu sắc và ánh sáng"]', 1),
           ('pkg-tn-premium', 'sv-tot-nghiep', 'Gói Tốt nghiệp Premium', 2.0, 30, 1800000, TRUE,
            '["Make-up và làm tóc 60 phút trước giờ chụp", "2 giờ chụp cùng thợ chính tại studio hoặc ngoại cảnh", "30 ảnh chỉnh sửa chi tiết"]', 2),
           ('pkg-cv', 'sv-chan-dung', 'Gói Chân dung CV', 1.5, 12, 690000, FALSE,
            '["1.5 giờ chụp tại phòng studio ánh sáng tự nhiên", "12 ảnh chân dung chỉnh sửa chi tiết", "Giao file độ phân giải cao dùng cho hồ sơ"]', 3)`,
        );

        await client.query(
          `INSERT INTO portfolio (id, title, service_id, image_url, alt, sort_order) VALUES
           ('pf-01', 'Tốt nghiệp · sân trường', 'sv-tot-nghiep', '/art/graduation-diploma.png', 'Minh họa: sinh viên tốt nghiệp cầm bằng trước sân trường', 1),
           ('pf-02', 'Kỷ yếu lớp · tập thể', 'sv-ky-yeu', '/art/graduation-group.png', 'Minh họa: nhóm bạn mặc áo cử nhân chụp ảnh kỷ yếu', 2),
           ('pf-03', 'Tốt nghiệp · chân dung', 'sv-tot-nghiep', '/art/graduation-portrait.png', 'Minh họa: chân dung tân cử nhân trong áo tốt nghiệp', 3),
           ('pf-04', 'Chân dung · ánh sáng cửa sổ', 'sv-chan-dung', '/art/portrait-window.png', 'Minh họa: ảnh chân dung bên khung cửa sổ studio', 4),
           ('pf-05', 'Kỷ niệm · sân vườn', 'sv-tot-nghiep', '/art/couple-garden.png', 'Minh họa: chụp ảnh kỷ niệm ngoài sân vườn', 5),
           ('pf-06', 'Gia đình · buổi chiều', 'sv-chan-dung', '/art/family-afternoon.png', 'Minh họa: ảnh kỷ niệm gia đình trong ánh nắng chiều', 6)`,
        );

        await client.query(
          `INSERT INTO reviews (id, author_name, initials, rating, text, service_id, review_date) VALUES
           ('rv-01', 'Hồ Gia Bảo', 'HB', 5, 'Studio sắp xếp lịch make-up và chụp rất rõ ràng, không phải chờ đợi.', 'sv-ky-yeu', '2026-06-20'),
           ('rv-02', 'Phạm Hoàng Anh', 'PA', 5, 'Chọn ảnh ngay trên tài khoản rất tiện, nhận file đúng hẹn.', 'sv-tot-nghiep', '2026-08-15'),
           ('rv-03', 'Trần Minh Khoa', 'MK', 5, 'Thợ chụp hướng dẫn tạo dáng tự nhiên, ảnh CV lên ánh sáng rất đẹp.', 'sv-chan-dung', '2026-10-21'),
           ('rv-04', 'Lê Ngọc Hân', 'NH', 5, 'Tư vấn minh bạch giá từ đầu, có nhắc lịch tự động trước buổi chụp.', 'sv-tot-nghiep', '2026-10-22')`,
        );

        await client.query(
          `INSERT INTO conversations (id, customer_id, topic, status, last_message_text, last_message_at, updated_at) VALUES
           ('c-linh', 'u-linh', 'Gói Tốt nghiệp', 'consulting', 'Để mình kiểm tra lịch cho bạn nhé', '2026-10-20T17:25:00+07:00', '2026-10-20T17:25:00+07:00'),
           ('c-khoa', 'u-khoa', 'Gói Chân dung CV', 'unanswered', 'Chụp chân dung CV mất bao lâu ạ?', '2026-10-20T17:25:00+07:00', '2026-10-20T17:25:00+07:00'),
           ('c-han', 'u-han', 'Gói Tốt nghiệp', 'scheduled', 'Dạ mình đồng ý ngày 25/10 nhé.', '2026-10-20T17:25:00+07:00', '2026-10-20T17:25:00+07:00'),
           ('c-bao', 'u-bao', 'Kỷ yếu Lớp 12A3', 'scheduled', 'Lớp đã đặt lịch makeup và chụp từ 08:00 đến 12:00 ngày 24/10 tại Phòng A.', '2026-10-20T17:25:00+07:00', '2026-10-20T17:25:00+07:00'),
           ('c-anh', 'u-anh', 'Tốt nghiệp cá nhân', 'done', 'Cảm ơn studio đã giao ảnh đúng hẹn.', '2026-10-18T18:00:00+07:00', '2026-10-18T18:00:00+07:00'),
           ('c-linh-1017', 'u-linh', 'Tốt nghiệp cá nhân', 'scheduled', 'Đã chốt lịch chụp ngày 17/10.', '2026-10-15T12:00:00+07:00', '2026-10-15T12:00:00+07:00'),
           ('c-linh-1018', 'u-linh', 'Tốt nghiệp cá nhân', 'scheduled', 'Đã chốt lịch chụp ngày 16/10.', '2026-10-14T12:00:00+07:00', '2026-10-14T12:00:00+07:00'),
           ('c-linh-1019', 'u-linh', 'Tốt nghiệp cá nhân', 'done', 'Đã nhận đủ ảnh hoàn chỉnh.', '2026-10-17T18:00:00+07:00', '2026-10-17T18:00:00+07:00')`,
        );

        await client.query(
          `INSERT INTO proposals (id, conversation_id, status, shoot_date, note) VALUES
           ('p-han-1', 'c-han', 'accepted', '2026-10-25', 'Lịch thống nhất ngày 25/10 cho Hân.')`,
        );
        await client.query(
          `INSERT INTO proposal_items (id, proposal_id, position, kind, start_time, end_time, staff_id, room_id) VALUES
           ('p-han-1-1', 'p-han-1', 0, 'makeup', '13:00', '14:00', 'u-mai', NULL),
           ('p-han-1-2', 'p-han-1', 1, 'shoot', '14:00', '16:00', 'u-tuan', 'r-b')`,
        );
        await client.query(`UPDATE conversations SET accepted_proposal_id = 'p-han-1' WHERE id = 'c-han'`);

        await client.query(
          `INSERT INTO messages (id, conversation_id, sender_id, sender_role, message_type, text, created_at) VALUES
           ('m-1', 'c-linh', 'u-linh', 'customer', 'text', 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?', '2026-10-20T17:25:00+07:00'),
           ('m-2', 'c-linh', 'u-thao', 'studio', 'text', 'Để mình kiểm tra lịch cho bạn nhé', '2026-10-20T17:25:00+07:00'),
           ('m-khoa-1', 'c-khoa', 'u-khoa', 'customer', 'text', 'Chụp chân dung CV mất bao lâu ạ?', '2026-10-20T17:25:00+07:00'),
           ('m-han-1', 'c-han', 'u-han', 'customer', 'text', 'Mình muốn chụp tốt nghiệp ngày 25/10.', '2026-10-20T17:25:00+07:00'),
           ('m-han-2', 'c-han', 'u-thao', 'studio', 'text', 'Mình thống nhất ngày 25/10. Lịch chỉ được giữ sau khi cọc thành công và kiểm tra lại tài nguyên.', '2026-10-20T17:25:00+07:00'),
           ('m-han-3', 'c-han', 'u-han', 'customer', 'text', 'Dạ mình đồng ý ngày 25/10 nhé.', '2026-10-20T17:25:00+07:00'),
           ('m-bao-1', 'c-bao', 'u-bao', 'customer', 'text', 'Lớp mình đặt lịch 24/10 buổi sáng tại Phòng A nhé.', '2026-10-20T17:25:00+07:00')`,
        );

        await seedBookingBundle(client, {
          code: 'GS-1017',
          customerId: 'u-linh',
          conversationId: 'c-linh-1017',
          packageId: 'pkg-tn-premium',
          shootType: 'Tốt nghiệp cá nhân',
          extras: [{ id: 'ex-makeup', name: 'Makeup' }],
          shootDate: '2026-10-17',
          status: 'booked',
          paymentStatus: 'deposit_paid',
          editorId: 'u-tuan',
          createdAt: '2026-10-15T12:30:00+07:00',
          items: [
            { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
            { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
          ],
          reserveSlots: true,
          jobProgress: { makeup: { status: 'done' }, shoot: { status: 'done' }, edit: { status: 'todo' } },
        });

        await seedBookingBundle(client, {
          code: 'GS-1018',
          customerId: 'u-linh',
          conversationId: 'c-linh-1018',
          packageId: 'pkg-tn-premium',
          shootType: 'Tốt nghiệp cá nhân',
          extras: [{ id: 'ex-makeup', name: 'Makeup' }],
          shootDate: '2026-10-16',
          status: 'booked',
          paymentStatus: 'paid_in_full',
          editorId: 'u-tuan',
          selectionLockedAt: '2026-10-16T17:05:00+07:00',
          finalLink: null,
          createdAt: '2026-10-14T12:30:00+07:00',
          items: [
            { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
            { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
          ],
          reserveSlots: true,
          jobProgress: { makeup: { status: 'done' }, shoot: { status: 'done' }, edit: { status: 'done' } },
        });

        await seedBookingBundle(client, {
          code: 'GS-1019',
          customerId: 'u-linh',
          conversationId: 'c-linh-1019',
          packageId: 'pkg-tn-premium',
          shootType: 'Tốt nghiệp cá nhân',
          extras: [{ id: 'ex-makeup', name: 'Makeup' }],
          shootDate: '2026-10-15',
          status: 'booked',
          paymentStatus: 'paid_in_full',
          editorId: 'u-tuan',
          selectionLockedAt: '2026-10-15T17:05:00+07:00',
          finalLink: 'https://drive.example.com/gs-1019',
          createdAt: '2026-10-13T12:30:00+07:00',
          items: [
            { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
            { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
          ],
          reserveSlots: true,
          jobProgress: { makeup: { status: 'done' }, shoot: { status: 'done' }, edit: { status: 'done' } },
        });

        await seedBookingBundle(client, {
          code: 'GS-1020',
          customerId: 'u-anh',
          conversationId: 'c-anh',
          packageId: 'pkg-tn-premium',
          shootType: 'Tốt nghiệp cá nhân',
          extras: [{ id: 'ex-makeup', name: 'Makeup' }],
          shootDate: '2026-10-18',
          status: 'completed',
          paymentStatus: 'paid_in_full',
          editorId: 'u-tuan',
          selectionLockedAt: '2026-10-18T17:05:00+07:00',
          finalLink: 'https://drive.example.com/gs-1020',
          createdAt: '2026-10-15T16:00:00+07:00',
          items: [
            { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
            { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
          ],
          reserveSlots: true,
          jobProgress: { makeup: { status: 'done' }, shoot: { status: 'done' }, edit: { status: 'done' } },
        });

        await seedBookingBundle(client, {
          code: 'GS-1021',
          customerId: 'u-bao',
          conversationId: 'c-bao',
          packageId: 'pkg-ky-yeu',
          shootType: 'Kỷ yếu Lớp 12A3',
          extras: [{ id: 'ex-makeup', name: 'Makeup' }],
          shootDate: '2026-10-24',
          status: 'booked',
          paymentStatus: 'deposit_paid',
          editorId: 'u-ha',
          createdAt: '2026-10-20T16:00:00+07:00',
          items: [
            { kind: 'makeup', start: '08:00', end: '12:00', staffId: 'u-mai', roomId: null },
            { kind: 'shoot', start: '08:00', end: '12:00', staffId: 'u-ha', roomId: 'r-a' },
          ],
          reserveSlots: true,
          jobProgress: {
            makeup: { status: 'todo', note: 'Makeup cho 12 bạn lớp 12A3' },
            shoot: { status: 'todo' },
            edit: { status: 'todo' },
          },
        });

        await seedBookingBundle(client, {
          code: 'GS-1022',
          customerId: 'u-khoa',
          conversationId: 'c-khoa',
          packageId: 'pkg-cv',
          shootType: 'Chân dung cá nhân',
          extras: [],
          shootDate: '2026-10-20',
          status: 'booked',
          paymentStatus: 'deposit_paid',
          editorId: 'u-tuan',
          createdAt: '2026-10-18T10:00:00+07:00',
          items: [{ kind: 'shoot', start: '09:00', end: '10:30', staffId: 'u-tuan', roomId: 'r-b' }],
          reserveSlots: true,
          jobProgress: {
            shoot: { status: 'done' },
            edit: { status: 'todo', note: 'Chờ khách chọn ảnh' },
          },
        });

        await seedBookingBundle(client, {
          code: 'GS-1023',
          customerId: 'u-han',
          conversationId: 'c-han',
          packageId: 'pkg-tn-premium',
          shootType: 'Tốt nghiệp cá nhân',
          extras: [{ id: 'ex-makeup', name: 'Makeup' }],
          shootDate: '2026-10-25',
          status: 'awaiting_deposit',
          paymentStatus: 'unpaid',
          editorId: 'u-tuan',
          createdAt: '2026-10-20T17:30:00+07:00',
          items: [
            { kind: 'makeup', start: '13:00', end: '14:00', staffId: 'u-mai', roomId: null },
            { kind: 'shoot', start: '14:00', end: '16:00', staffId: 'u-tuan', roomId: 'r-b' },
          ],
          reserveSlots: false,
          jobProgress: null,
        });

        await insertPhotoSeries(client, uploadDir, seedRunKey, writtenPaths, {
          bookingCode: 'GS-1017',
          count: 36,
          idPrefix: 'ph-1017-',
          uploadedBy: 'u-tuan',
          uploadedAt: '2026-10-17T16:30:00+07:00',
        });
        await insertPhotoSeries(client, uploadDir, seedRunKey, writtenPaths, {
          bookingCode: 'GS-1018',
          count: 36,
          idPrefix: 'ph-1018-',
          uploadedBy: 'u-tuan',
          uploadedAt: '2026-10-16T16:30:00+07:00',
        });
        await insertPhotoSeries(client, uploadDir, seedRunKey, writtenPaths, {
          bookingCode: 'GS-1019',
          count: 36,
          idPrefix: 'ph-1019-',
          uploadedBy: 'u-tuan',
          uploadedAt: '2026-10-15T16:30:00+07:00',
        });
        await insertPhotoSeries(client, uploadDir, seedRunKey, writtenPaths, {
          bookingCode: 'GS-1022',
          count: 36,
          idPrefix: 'ph-1',
          uploadedBy: 'u-tuan',
          uploadedAt: '2026-10-20T11:30:00+07:00',
        });

        for (const code of ['GS-1018', 'GS-1019']) {
          const prefix = code === 'GS-1018' ? 'ph-1018-' : 'ph-1019-';
          for (let i = 1; i <= 30; i += 1) {
            const photoId = `${prefix}${String(i).padStart(2, '0')}`;
            await client.query(
              `INSERT INTO photo_selections (booking_code, photo_id, position, locked_at)
             VALUES ($1, $2, $3, '2026-10-16T17:05:00+07:00')`,
              [code, photoId, i - 1],
            );
          }
        }

        await client.query(
          `INSERT INTO payments (id, booking_code, customer_id, kind, amount, status, provider, gateway_ref, gateway_tx_id, expires_at, confirmed_at, created_at) VALUES
           ('PAY-1017-1', 'GS-1017', 'u-linh', 'deposit', 540000, 'succeeded', 'vnpay', 'fixture-PAY-1017-1', '10170001', '2026-10-15T13:15:00+07:00', '2026-10-15T13:01:00+07:00', '2026-10-15T13:00:00+07:00'),
           ('PAY-1018-1', 'GS-1018', 'u-linh', 'deposit', 540000, 'succeeded', 'vnpay', 'fixture-PAY-1018-1', '10180001', '2026-10-14T13:15:00+07:00', '2026-10-14T13:01:00+07:00', '2026-10-14T13:00:00+07:00'),
           ('PAY-1018-2', 'GS-1018', 'u-linh', 'remaining', 1260000, 'succeeded', 'vnpay', 'fixture-PAY-1018-2', '10180002', '2026-10-16T17:15:00+07:00', '2026-10-16T17:02:00+07:00', '2026-10-16T17:00:00+07:00'),
           ('PAY-1019-1', 'GS-1019', 'u-linh', 'deposit', 540000, 'succeeded', 'vnpay', 'fixture-PAY-1019-1', '10190001', '2026-10-13T13:15:00+07:00', '2026-10-13T13:01:00+07:00', '2026-10-13T13:00:00+07:00'),
           ('PAY-1019-2', 'GS-1019', 'u-linh', 'remaining', 1260000, 'succeeded', 'vnpay', 'fixture-PAY-1019-2', '10190002', '2026-10-15T17:15:00+07:00', '2026-10-15T17:02:00+07:00', '2026-10-15T17:00:00+07:00')`,
        );

        await client.query(
          `INSERT INTO reminders (
           id, booking_code, customer_id, earliest_kind, earliest_start, send_at,
           message, email_subject, email_location, email_status, sent_at
         ) VALUES (
           'rm-1017', 'GS-1017', 'u-linh', 'makeup', '2026-10-17T13:00:00+07:00', '2026-10-16T13:00:00+07:00',
           'Nhắc lịch make-up 13:00 ngày 17/10/2026 cho booking GS-1017',
           '[GradStudio] Nhắc lịch chụp GS-1017 ngày 2026-10-17',
           'Phòng B', 'sent', '2026-10-16T13:00:05+07:00'
         )`,
        );
      });
    } catch (error) {
      for (const filePath of writtenPaths) {
        await rm(filePath, { force: true }).catch(() => {});
      }
      throw error;
    }

    for (const key of staleKeys) {
      await rm(path.join(uploadDir, key), { force: true }).catch(() => {});
    }
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDatabase()
    .then(() => {
      console.log('Seeded GradStudio PostgreSQL 17 database cleanly.');
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
