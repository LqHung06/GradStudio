import assert from 'node:assert/strict';
import { test } from 'node:test';

import { withTransaction } from '../src/db/index.mjs';
import { CLAIM_STAGE_PENDING, dispatchDueReminders } from '../src/reminders/dispatch.mjs';
import { enqueueReminderForBooking } from '../src/reminders/service.mjs';
import { startTv2Test } from './support/tv2.mjs';

const code = 'GS-1017';
const oldId = 'rm-r9-old';
const oldSubject = 'Nhắc lịch cũ 24/10';
const newSubject = '[GradStudio] Nhắc lịch chụp GS-1017 ngày 26/10/2026';
const config = {
  appNow: '2026-10-27T12:00:00+07:00',
  smtp: { from: 'studio@gradstudio.test' },
};

async function seedOldReminder(db, claimStage) {
  await db.query('DELETE FROM reminders WHERE booking_code = $1', [code]);
  await db.query(
    `INSERT INTO reminders (
       id, booking_code, customer_id, earliest_kind, earliest_start, send_at, message,
       email_subject, email_status, claiming_at, last_error, created_at
     ) VALUES ($1, $2, 'u-linh', 'shoot', '2026-10-24T14:00:00+07:00',
               '2026-10-23T14:00:00+07:00', $3, $3, 'queued', $4, $5,
               '2026-10-22T14:00:00+07:00')`,
    [oldId, code, oldSubject, claimStage ? '2026-10-23T14:00:00+07:00' : null, claimStage],
  );
}

function reschedule(db) {
  return withTransaction(db, async (client) => {
    await client.query("UPDATE bookings SET shoot_date = '2026-10-26' WHERE code = $1", [code]);
    return enqueueReminderForBooking(client, code);
  });
}

test('R9 rescheduling supersedes pre-SMTP reminders despite failures and concurrent dispatch', async (t) => {
  const { db, request } = await startTv2Test(t);

  await t.test('a failed replacement never revives the superseded email', async () => {
    await seedOldReminder(db, CLAIM_STAGE_PENDING);
    const replacement = await reschedule(db);
    await db.query("UPDATE reminders SET email_status = 'failed', last_error = 'SMTP unavailable' WHERE id = $1", [
      replacement.id,
    ]);

    const sent = [];
    await dispatchDueReminders({ db, config, transport: { sendMail: async (mail) => sent.push(mail.subject) } });
    assert.deepEqual(sent, []);

    const { reminders } = await request('linh', 'GET', '/api/reminders', 200);
    assert.deepEqual(
      reminders.filter(({ bookingCode }) => bookingCode === code).map(({ id, emailStatus }) => ({ id, emailStatus })),
      [{ id: replacement.id, emailStatus: 'failed' }],
    );
  });

  for (const stage of ['orphan recovery', 'recipient lookup']) {
    await t.test(`rescheduling during ${stage} sends only the new schedule`, async () => {
      const duringRecovery = stage === 'orphan recovery';
      await seedOldReminder(db, duringRecovery ? CLAIM_STAGE_PENDING : null);
      let moved = false;
      const dispatcherDb = {
        async connect() {
          const connection = await db.connect();
          return {
            release: () => connection.release(),
            async query(sql, values) {
              const result = await connection.query(sql, values);
              const isPausePoint = duringRecovery
                ? sql.includes('AS has_newer_queued')
                : sql.startsWith('SELECT email, name FROM users');
              if (!moved && isPausePoint) {
                moved = true;
                await reschedule(db);
              }
              return result;
            },
          };
        },
      };

      const sent = [];
      await dispatchDueReminders({
        db: dispatcherDb,
        config,
        transport: { sendMail: async (mail) => sent.push(mail.subject) },
      });
      assert.ok(moved, 'The reschedule must commit while the dispatcher holds the old reminder');
      assert.deepEqual(sent, [newSubject]);

      const { reminders } = await request('linh', 'GET', '/api/reminders', 200);
      assert.equal(reminders.filter(({ bookingCode }) => bookingCode === code).length, 1);
      assert.ok(!reminders.some(({ id }) => id === oldId));
    });
  }
});
