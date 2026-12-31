// Run only on a disposable, freshly seeded Express demo. This writes a job and a preview.
// Install playwright-core outside the checkout, set NODE_PATH to that node_modules and run
// CHROME_PATH=/path/to/chrome node tools/tv1-recovery-check.cjs --disposable http://127.0.0.1:PORT
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const [, , consent, origin] = process.argv;
assert.equal(consent, '--disposable');
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
const failures = [];

async function signIn(context, name, path) {
  const page = await context.newPage();
  await page.goto(path);
  await page.fill('#email', name + '@gradstudio.test');
  await page.fill('#password', name + '-demo');
  await page.click('.auth-submit');
  await page.waitForURL(origin + path);
  return page;
}

async function check(label, verify) {
  try {
    await verify();
    console.log('PASS', label);
  } catch (error) {
    console.error('FAIL', label, error.message.split('\n')[0]);
    failures.push(label);
  }
}

async function checkLogout(context) {
  const path = '/admin/conversations';
  const first = await signIn(context, 'thao', path);
  const second = await context.newPage();
  await second.goto(path);
  await second.locator('.desk-filters').waitFor();
  await first.route('**/api/auth/logout', (route) => route.abort());
  await first.locator('.sign-out').first().click();
  await first.waitForURL(origin + '/');
  await check('F2-01 local logout in both tabs after a lost request', async () => {
    await second.locator('#signin-heading').waitFor({ timeout: 3000 });
    assert.equal(await second.locator('.desk-filters').count(), 0);
    await first.getByText(/chưa xác nhận.*máy chủ/i).first().waitFor();
  });
}

async function checkStaff(context) {
  const id = 'J-GS-1017-shoot';
  const page = await signIn(context, 'tuan', '/staff/jobs/' + id);
  const cards = page.locator('.staff-photo-card');
  await cards.nth(35).waitFor();
  assert.equal(await cards.count(), 36, 'Expected a fresh GS-1017');
  const status = page.locator('form:has(#status)');
  const upload = page.locator('form:has(#file)');
  const submit = (form) => form.locator('[type=submit]');

  // Pass the first real write to Express, then discard its response. Block a second write.
  async function dropResponse(path, method, form, expected) {
    let writes = 0;
    await page.route(origin + path, async (route) => {
      if (route.request().method() !== method) return route.continue();
      if (++writes === 1) {
        const response = await route.fetch({ maxRetries: 0 });
        assert.equal(response.status(), expected);
      }
      await route.abort();
    });
    const failed = page.waitForEvent('requestfailed', (req) => req.url() === origin + path && req.method() === method);
    await submit(form).click();
    await failed;
    return async () => {
      await page.unroute(origin + path);
      assert.equal(writes, 1);
    };
  }

  await page.selectOption('#status', 'in_progress');
  await page.fill('#note', 'staff-recovery-test');
  const oncePatch = await dropResponse('/api/jobs/' + id, 'PATCH', status, 200);
  await check('F8-02 reconcile status and note after lost 200', async () => {
    await status.getByText(/đã xác minh/i).waitFor({ timeout: 3500 });
    assert.equal(await page.inputValue('#status'), 'in_progress');
    assert.equal(await page.inputValue('#note'), 'staff-recovery-test');
  });
  const sample = await context.newPage();
  await sample.setViewportSize({ width: 128, height: 96 });
  const buffer = await sample.screenshot({ type: 'png' });
  await sample.close();
  await page.setInputFiles('#file', { name: 'fixture.png', mimeType: 'image/png', buffer });
  const oncePost = await dropResponse('/api/bookings/GS-1017/previews', 'POST', upload, 201);
  await check('F8-01 refresh gallery and block blind retry after lost 201', async () => {
    await cards.nth(36).waitFor({ timeout: 3500 });
    assert.equal(await cards.count(), 37);
    assert.equal(await submit(upload).isDisabled(), true);
  });
  await check('F8-01 an incomplete booking cannot unlock the next upload', async () => {
    const booking = origin + '/api/bookings/GS-1017';
    const retry = upload.getByRole('button', { name: 'Kiểm tra lại' });
    const acknowledge = upload.getByRole('button', { name: /đã đối chiếu/i });
    await acknowledge.waitFor();
    await page.route(booking, (r) => r.fulfill({ json: { booking: { code: 'GS-1017' } } }), { times: 1 });
    const read = page.waitForResponse(booking);
    await retry.click();
    await read;
    await retry.waitFor();
    assert.equal(await acknowledge.count(), 0, 'Cannot confirm without the booking lock fields');
    assert.equal(await submit(upload).isDisabled(), true);
    await retry.click();
    await acknowledge.waitFor();
    await acknowledge.click();
    assert.equal(await page.locator('#file').evaluate((el) => el.files.length), 0);
  });
  await oncePatch();
  await oncePost();

  const other = await context.newPage();
  await other.goto('/staff/jobs/' + id);
  await other.locator('#status').waitFor();

  async function saveInOtherTab(nextStatus, nextNote) {
    await other.selectOption('#status', nextStatus);
    await other.fill('#note', nextNote);
    await other.locator('form:has(#status) [type=submit]').click();
    await other.locator('form:has(#status)').getByText('Đã cập nhật công việc').waitFor({ timeout: 3500 });
  }

  await saveInOtherTab('todo', 'tab-b-clean-sync');
  await page.setInputFiles('#file', { name: 'fixture-2.png', mimeType: 'image/png', buffer });
  const oncePostClean = await dropResponse('/api/bookings/GS-1017/previews', 'POST', upload, 201);
  await check('F8-01 sync clean status form from GET after lost 201 when another tab edited job', async () => {
    await cards.nth(37).waitFor({ timeout: 3500 });
    assert.equal(await cards.count(), 38);
    assert.equal(await page.inputValue('#status'), 'todo');
    assert.equal(await page.inputValue('#note'), 'tab-b-clean-sync');
    assert.equal(await status.getByText(/máy chủ đã thay đổi/i).count(), 0);
    const acknowledge = upload.getByRole('button', { name: /đã đối chiếu/i });
    await acknowledge.waitFor();
    await acknowledge.click();
  });
  await oncePostClean();

  await page.selectOption('#status', 'done');
  await page.fill('#note', 'tab-a-unsaved-draft');
  await saveInOtherTab('in_progress', 'tab-b-newer-note');
  await page.setInputFiles('#file', { name: 'fixture-3.png', mimeType: 'image/png', buffer });
  const oncePostDraft = await dropResponse('/api/bookings/GS-1017/previews', 'POST', upload, 201);
  await check('F8-01 preserve draft and warn on server change after lost 201', async () => {
    await cards.nth(38).waitFor({ timeout: 3500 });
    assert.equal(await cards.count(), 39);
    assert.equal(await page.inputValue('#status'), 'done');
    assert.equal(await page.inputValue('#note'), 'tab-a-unsaved-draft');
    await status.getByText(/máy chủ đã thay đổi/i).waitFor();
    await status.getByText(/tab-b-newer-note/).waitFor();
    const acknowledge = upload.getByRole('button', { name: /đã đối chiếu/i });
    await acknowledge.waitFor();
    await acknowledge.click();
    await status.getByText(/máy chủ đã thay đổi/i).waitFor();
    await status.getByRole('button', { name: 'Dùng dữ liệu máy chủ' }).click();
    assert.equal(await page.inputValue('#status'), 'in_progress');
    assert.equal(await page.inputValue('#note'), 'tab-b-newer-note');
    assert.equal(await status.getByText(/máy chủ đã thay đổi/i).count(), 0);
  });
  await oncePostDraft();

  for (const field of ['note', 'status']) {
    const noteOnly = field === 'note';
    if (noteOnly) await page.fill('#note', 'draft-note-only');
    else await page.selectOption('#status', 'in_progress');
    await saveInOtherTab('todo', 'other-' + field);
    await page.setInputFiles('#file', { name: field + '.png', mimeType: 'image/png', buffer });
    const once = await dropResponse('/api/bookings/GS-1017/previews', 'POST', upload, 201);
    await check('F8-01 preserve the untouched field after editing only ' + field, async () => {
      await upload.getByRole('button', { name: /đã đối chiếu/i }).click();
      const expectedStatus = noteOnly ? 'todo' : 'in_progress';
      const expectedNote = noteOnly ? 'draft-note-only' : 'other-status';
      assert.equal(await page.inputValue('#status'), expectedStatus);
      assert.equal(await page.inputValue('#note'), expectedNote);
      const saved = page.waitForResponse((r) => r.url() === origin + '/api/jobs/' + id && r.request().method() === 'PATCH');
      await submit(status).click();
      const response = await saved;
      assert.equal(response.status(), 200);
      const body = response.request().postDataJSON();
      assert.equal(body.status, expectedStatus);
      assert.equal(body.note, expectedNote);
      await page.reload();
      await page.locator('#status:enabled').waitFor();
      assert.equal(await page.inputValue('#status'), expectedStatus);
      assert.equal(await page.inputValue('#note'), expectedNote);
    });
    await once();
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const test of [checkLogout, checkStaff]) {
      const context = await browser.newContext({ baseURL: origin, reducedMotion: 'reduce' });
      context.setDefaultTimeout(10000);
      await context.route('**/*', (r) => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
      try {
        await test(context);
      } finally {
        await context.close();
      }
    }
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message.split('\n')[0]);
  process.exitCode = 1;
});
