import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const marchInstant = '2025-03-02T07:16:00Z';
const octoberInstant = '2025-10-12T23:37:00Z';
const accounts = [
  { query: '', zone: 'Europe/Moscow', october: ['13.10.2025', '02:37'], march: ['02.03.2025', '10:16'] },
  { query: '?accountZone=America%2FNew_York', zone: 'America/New_York', october: ['12.10.2025', '19:37'], march: ['02.03.2025', '02:16'] },
  { query: '?accountZone=America%2FPhoenix', zone: 'America/Phoenix', october: ['12.10.2025', '16:37'], march: ['02.03.2025', '00:16'] },
  { query: '?accountZone=invalid', zone: 'Europe/Moscow', october: ['13.10.2025', '02:37'], march: ['02.03.2025', '10:16'] }
];

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const route of ['web-history', 'web-payouts']) {
    const page = await browser.newPage({ timezoneId: 'Asia/Tokyo', viewport: { width: 1024, height: 800 } });
    page.setDefaultTimeout(4500);
    await page.clock.setFixedTime(new Date('2025-10-12T23:50:00Z'));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const { query, zone, october, march } of accounts) {
      await page.goto(`${base}/${route}.html${query}`);
      const heading = page.getByRole('columnheader', { name: `Дата и время · ${zone}` });
      assert.ok(await heading.locator('.emcd-th__label').evaluate(label =>
        label.scrollWidth <= label.clientWidth && label.scrollHeight <= label.clientHeight));
      const rows = page.locator('.demo-history__table time');
      assert.equal(await rows.count(), 5);
      const read = instant => rows.and(page.locator(`time[datetime="${instant}"]`)).locator('span').allTextContents();
      assert.deepEqual(await read(octoberInstant), october);
      assert.deepEqual(await read(marchInstant), march);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1024);
      const period = page.getByRole('textbox', { name: 'Период' });
      await period.press('Enter');
      const calendar = page.getByRole('dialog');
      assert.equal(await calendar.locator('[data-date="2025-10-12"]').isEnabled(), true);
      assert.equal(await calendar.locator('[data-date="2025-10-13"]').isEnabled(), zone === 'Europe/Moscow');
      assert.equal(await calendar.locator('[data-date="2025-10-14"]').isEnabled(), false);
      assert.deepEqual(errors, []);
      console.log(route, query || 'default', zone, '— OK');
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
