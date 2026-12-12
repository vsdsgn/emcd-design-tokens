import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining/b2c-statistics.html`;
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [320, 375]) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ timezoneId: 'Asia/Tokyo', viewport: { width, height: 812 } });
    page.setDefaultTimeout(4000);
    await page.addInitScript(dir => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dir = dir;
    }), dir);
    for (const query of ['', '?accountZone=America%2FNew_York']) {
      await page.goto(base + query);
      await page.evaluate(() => document.fonts.ready);
      const row = page.locator('.emcd-list-item').filter({ hasText: 'Время начислений' });
      const window = row.getByText('10:00–12:00', { exact: true });
      assert.equal(await window.evaluate(node => getComputedStyle(node).direction), 'ltr');
      assert.deepEqual(await window.locator('time').evaluateAll(nodes => nodes.map(node => node.dateTime)), ['10:00', '12:00']);
      const zone = row.getByText('GMT+3', { exact: true });
      assert.equal(await zone.evaluate(node => getComputedStyle(node).direction), 'ltr');
      for (const label of [window, zone, row.getByText('Время начислений', { exact: true }), row.getByText('приходят ежедневно', { exact: true })]) {
        assert.ok(await label.evaluate(node => {
          const rect = node.getBoundingClientRect();
          const boundary = node.closest('.emcd-list-item').getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.left >= boundary.left && rect.right <= boundary.right &&
            node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight;
        }));
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      console.log(width, dir, query || 'default', '10:00–12:00 GMT+3 — OK');
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
