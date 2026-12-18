import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeSmtpBody, expectError, runReminderDispatch, startMockSmtp, startTv2Test } from './support/tv2.mjs';

test('R9 S4 GET /api/reminders is read-only customer-scoped and dispatch sends due SMTP emails once with location', async (t) => {
  const { db, databaseUrl, request } = await startTv2Test(t);
  const smtp = await startMockSmtp(t);

  // S4 access control on GET /api/reminders.
  expectError(await request(null, 'GET', '/api/reminders', 401), 'UNAUTHENTICATED');
  expectError(await request('thao', 'GET', '/api/reminders', 403), 'FORBIDDEN');

  // Seeded rm-1017 belongs to Linh.
  const initial = await request('linh', 'GET', '/api/reminders', 200);
  assert.ok(initial.reminders.some((r) => r.id === 'rm-1017' && r.emailStatus === 'sent'));

  // Insert two queued reminders matching the two canonical 24/10 milestones (lead 24h, UTC+7):
  // 1) Makeup at 13:00 -> sendAt 2026-10-23T13:00:00+07:00
  // 2) Shoot-only at 14:00 -> sendAt 2026-10-23T14:00:00+07:00
  await db.query(
    `INSERT INTO reminders (
       id, booking_code, customer_id, earliest_kind, earliest_start, send_at,
       message, email_subject, email_location, email_status
     ) VALUES
       ('rm-due-makeup', 'GS-1017', 'u-linh', 'makeup', '2026-10-24T13:00:00+07:00', '2026-10-23T13:00:00+07:00',
        'Nhắc lịch GS-1017 ngày 24/10/2026: makeup 13:00–14:00, chụp 14:00–16:00.',
        '[GradStudio] Nhắc lịch chụp GS-1017 ngày 24/10/2026', 'Phòng B', 'queued'),
       ('rm-due-shoot', 'GS-1018', 'u-linh', 'shoot', '2026-10-24T14:00:00+07:00', '2026-10-23T14:00:00+07:00',
        'Nhắc lịch GS-1018 ngày 24/10/2026: chụp 14:00–15:30.',
        '[GradStudio] Nhắc lịch chụp GS-1018 ngày 24/10/2026', 'Phòng B', 'queued')`,
  );

  // GET /api/reminders must remain read-only (must NOT send email or flip queued -> sent).
  const beforeDispatch = await request('linh', 'GET', '/api/reminders', 200);
  assert.equal(beforeDispatch.reminders.find((r) => r.id === 'rm-due-makeup')?.emailStatus, 'queued');
  assert.equal(smtp.messages.length, 0);

  // Before 13:00 -> 0 emails dispatched.
  const earlyRun = await runReminderDispatch({
    databaseUrl,
    appNow: '2026-10-23T12:59:00+07:00',
    smtpHost: smtp.host,
    smtpPort: smtp.port,
  });
  assert.equal(earlyRun.code, 0, earlyRun.stderr);
  assert.equal(smtp.messages.length, 0);

  // At 13:00 -> only rm-due-makeup is due (1 email sent with booking code, date, time, and location).
  const makeupRun = await runReminderDispatch({
    databaseUrl,
    appNow: '2026-10-23T13:00:00+07:00',
    smtpHost: smtp.host,
    smtpPort: smtp.port,
  });
  assert.equal(makeupRun.code, 0, makeupRun.stderr);
  assert.equal(smtp.messages.length, 1);
  assert.match(smtp.messages[0].to.join(','), /linh@gradstudio\.test/i);
  const decodedEmail = decodeSmtpBody(smtp.messages[0].raw);
  assert.match(decodedEmail, /GS-1017/);
  assert.match(decodedEmail, /13:00/);
  assert.match(decodedEmail, /Phòng B/i);

  // Concurrent and repeated dispatches at 14:00 send rm-due-shoot exactly once (total 2 emails).
  const [c1, c2] = await Promise.all([
    runReminderDispatch({
      databaseUrl,
      appNow: '2026-10-23T14:00:00+07:00',
      smtpHost: smtp.host,
      smtpPort: smtp.port,
    }),
    runReminderDispatch({
      databaseUrl,
      appNow: '2026-10-23T14:00:00+07:00',
      smtpHost: smtp.host,
      smtpPort: smtp.port,
    }),
  ]);
  assert.equal(c1.code, 0, c1.stderr);
  assert.equal(c2.code, 0, c2.stderr);
  assert.equal(smtp.messages.length, 2);

  const afterSent = await request('linh', 'GET', '/api/reminders', 200);
  assert.equal(afterSent.reminders.find((r) => r.id === 'rm-due-makeup')?.emailStatus, 'sent');
  assert.equal(afterSent.reminders.find((r) => r.id === 'rm-due-shoot')?.emailStatus, 'sent');

  // Cancelled reminder is skipped; unreachable SMTP marks queued reminder as failed and keeps it visible.
  await db.query(
    `INSERT INTO reminders (
       id, booking_code, customer_id, earliest_kind, earliest_start, send_at,
       message, email_subject, email_location, email_status, cancelled_at
     ) VALUES
       ('rm-cancelled', 'GS-1017', 'u-linh', 'makeup', '2026-10-24T13:00:00+07:00', '2026-10-23T13:00:00+07:00',
        'Nhắc lịch đã hủy', '[GradStudio] Đã hủy', 'Phòng B', 'queued', NOW())`,
  );
  await db.query(
    `INSERT INTO reminders (
       id, booking_code, customer_id, earliest_kind, earliest_start, send_at,
       message, email_subject, email_location, email_status
     ) VALUES
       ('rm-smtp-fail', 'GS-1017', 'u-linh', 'makeup', '2026-10-24T13:00:00+07:00', '2026-10-23T13:00:00+07:00',
        'Nhắc lịch GS-1017 lỗi SMTP', '[GradStudio] Nhắc lịch GS-1017', 'Phòng B', 'queued')`,
  );

  const failRun = await runReminderDispatch({
    databaseUrl,
    appNow: '2026-10-23T14:00:00+07:00',
    smtpHost: '127.0.0.1',
    smtpPort: 1,
  });
  assert.equal(failRun.code, 0, failRun.stderr);
  const afterFail = await request('linh', 'GET', '/api/reminders', 200);
  assert.equal(afterFail.reminders.find((r) => r.id === 'rm-smtp-fail')?.emailStatus, 'failed');
  assert.equal(
    afterFail.reminders.find((r) => r.id === 'rm-cancelled'),
    undefined,
  );
});
