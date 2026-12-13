import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const accounts = [
  { zone: 'Europe/Moscow', day: '20.12.2025', appDay: '16.02.2026', periodDay: '20.10.2026', time: '04:38' },
  { zone: 'America/New_York', day: '19.12.2025', appDay: '15.02.2026', periodDay: '19.10.2026', time: '20:38', periodTime: '21:38' }
];
const routes = [
  { path: 'mw-history', trigger: 'PPLNS начисление', instant: '2025-12-20T01:38:00Z', date: 'day', ticker: 'ETC' },
  { path: 'mw-history', period: true, trigger: 'PPLNS начисление', instant: '2026-10-20T01:38:00Z', date: 'periodDay', ticker: 'ETC' },
  { path: 'app-history', trigger: 'PPLNS начисление', instant: '2026-02-16T01:38:00Z', date: 'appDay', ticker: 'LTC' },
  { path: 'mw-payouts', trigger: 'Кошелёк EMCD', instant: '2025-12-20T01:38:00Z', date: 'day', ticker: 'ETC', payout: true },
  { path: 'app-payouts', trigger: 'Кошелёк EMCD', instant: '2025-12-20T01:38:00Z', date: 'day', ticker: 'ETC', payout: true }
];

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [width, dir] of [[320, 'rtl'], [375, 'ltr']]) {
    const page = await browser.newPage({ timezoneId: 'Asia/Tokyo', viewport: { width, height: 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4000);
    await page.addInitScript(dir => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dir = dir;
    }), dir);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const account of accounts) for (const route of routes) {
      const url = new URL(`${base}/${route.path}.html`);
      url.searchParams.set('accountZone', account.zone);
      if (route.path.startsWith('app-')) url.searchParams.set('recent', '1');
      if (route.period) {
        url.searchParams.set('period', 'pilot');
        url.searchParams.set('from', '2026-10-18');
        url.searchParams.set('to', '2026-10-20');
      }
      await page.goto(url.href);
      const list = page.locator('.demo-compact-history');
      const row = list.locator('.emcd-list-item').filter({ has: page.locator(`time[datetime="${route.instant}"]`) });
      const name = new RegExp(route.trigger);
      const trigger = row.and(page.getByRole('button', { name })).or(row.getByRole('button', { name }));
      const dialog = page.getByRole('dialog', { name: route.payout ? 'Детали выплаты' : 'Детали начисления' });
      if (route.payout) {
        await trigger.focus();
        await page.keyboard.press('Tab');
        const explorer = row.getByRole('button', { name: 'В Explorer' });
        assert.equal(await explorer.evaluate(node => node === document.activeElement), true);
        await page.keyboard.press('Enter');
        assert.equal(await dialog.count(), 0);
      }
      await trigger.press('Enter');
      await dialog.waitFor();
      const time = dialog.locator('time');
      const clock = (route.period && account.periodTime) || account.time;
      assert.equal(await time.getAttribute('datetime'), route.instant);
      assert.equal(await time.textContent(), `${account[route.date]}, ${clock}`);
      assert.equal(await row.locator('time').textContent(), clock);
      assert.equal(await dialog.getByRole('definition').filter({ hasText: account.zone }).count(), 1);
      assert.ok(await dialog.getByRole('definition').filter({ hasText: route.ticker }).count());
      assert.ok(await dialog.locator('bdi').filter({ hasText: account.zone }).evaluate(node => {
        const bounds = node.getBoundingClientRect();
        return getComputedStyle(node).direction === 'ltr' && bounds.left >= 0 && bounds.right <= innerWidth;
      }));
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
      if (route.path === 'mw-payouts') {
        const coinhold = list.getByRole('button', { name: /На Coinhold/ });
        await coinhold.click();
        await dialog.waitFor();
        assert.equal(await dialog.locator('time').getAttribute('datetime'), '2025-12-18T08:38:00Z');
        await dialog.getByRole('button', { name: 'Закрыть' }).click();
        await dialog.waitFor({ state: 'hidden' });
        assert.equal(await coinhold.evaluate(node => node === document.activeElement), true);
      }
      assert.equal(page.url(), url.href);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.deepEqual(errors, []);
      console.log(route.path, route.period ? 'period' : 'list', width, dir, account.zone, '— OK');
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
