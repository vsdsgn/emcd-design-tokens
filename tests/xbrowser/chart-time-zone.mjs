import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const accounts = [
  { query: '', zone: 'Europe/Moscow', date: '20.09.2025', clock: '00:00', offset: 'GMT+03:00', endDate: '20.09.2025' },
  { query: '?accountZone=America%2FNew_York', zone: 'America/New_York', date: '19.09.2025', clock: '17:00', offset: 'GMT-04:00', endDate: '20.09.2025' },
  { query: '?accountZone=Australia%2FAdelaide', zone: 'Australia/Adelaide', date: '20.09.2025', clock: '06:30', offset: 'GMT+09:30', endDate: '21.09.2025' },
  { query: '?accountZone=UTC', zone: 'UTC', date: '19.09.2025', clock: '21:00', offset: 'UTC', endDate: '20.09.2025' }
];

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [route, width, dir] of [['web', 1024, 'ltr'], ['mw', 320, 'rtl'], ['app', 375, 'ltr']]) {
    const page = await browser.newPage({ timezoneId: 'Asia/Tokyo', viewport: { width, height: 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    await page.addInitScript(dir => document.addEventListener('DOMContentLoaded', () => { document.documentElement.dir = dir; }), dir);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const { query, zone, date, clock, offset, endDate } of accounts) {
      await page.goto(`${base}/${route}-dashboard.html${query}`);
      const plot = page.getByRole('group', { name: 'Хешрейт и реджекты за 1 день', exact: true });
      await plot.scrollIntoViewIfNeeded();
      await plot.press('Home');
      const tooltip = plot.locator('.emcd-chart-tooltip__header');
      assert.equal(await tooltip.locator('.emcd-chart-tooltip__date').textContent(), date);
      assert.equal(await tooltip.locator('.emcd-chart-tooltip__time').textContent(), `${clock} · ${offset}`);
      const live = plot.getByRole('status');
      assert.ok((await live.textContent()).startsWith(`${date}, ${clock} · ${offset}, `));
      await page.locator('.demo-chart__time-zone').getByText(zone, { exact: true }).waitFor();
      assert.equal(await plot.locator('.emcd-chart-plot__x').first().textContent(), clock);
      assert.deepEqual(await tooltip.evaluate(node => {
        const fields = [...node.children];
        return fields.map(field => [getComputedStyle(field).direction, field.scrollWidth <= field.clientWidth]);
      }), [['ltr', true], ['ltr', true]]);
      await plot.press('End');
      assert.equal(await tooltip.locator('.emcd-chart-tooltip__date').textContent(), endDate);
      assert.ok((await tooltip.locator('.emcd-chart-tooltip__time').textContent()).endsWith(offset));
      assert.ok(await tooltip.evaluate(node => {
        const box = node.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth;
      }));
      await plot.press('Escape');
      assert.equal(await live.textContent(), '');
      const area = plot.locator('.emcd-chart-plot__area-box');
      await area.hover({ position: { x: 1, y: 30 } });
      assert.equal(await tooltip.locator('.emcd-chart-tooltip__time').textContent(), `${clock} · ${offset}`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.deepEqual(errors, []);
      console.log(route, width, dir, zone, '— OK');
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
