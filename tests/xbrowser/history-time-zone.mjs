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

function description(locator) {
  return locator.evaluate(node => (node.getAttribute('aria-describedby') || '').split(/\s+/)
    .map(id => document.getElementById(id)?.textContent.trim()).filter(Boolean).join(' '));
}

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
      const zoneLabel = `Часовой пояс · ${zone}`;
      assert.equal(await description(period), zoneLabel);
      const filters = page.locator('.demo-filters');
      const caption = filters.getByText(zoneLabel, { exact: true });
      await caption.waitFor();
      assert.equal((await period.locator('..').boundingBox()).y, (await filters.getByRole('button', { name: 'Выгрузить' }).boundingBox()).y);
      await period.press('Enter');
      const calendar = page.getByRole('dialog');
      await calendar.getByText(zoneLabel, { exact: true }).waitFor();
      assert.equal(await description(calendar), zoneLabel);
      assert.equal(await calendar.locator('[data-date="2025-10-12"]').isEnabled(), true);
      assert.equal(await calendar.locator('[data-date="2025-10-13"]').isEnabled(), zone === 'Europe/Moscow');
      assert.equal(await calendar.locator('[data-date="2025-10-14"]').isEnabled(), false);
      const lastDay = zone === 'Europe/Moscow' ? '2025-10-13' : '2025-10-12';
      const today = calendar.locator(`[data-date="${lastDay}"]`);
      assert.equal(await today.getAttribute('aria-current'), 'date');
      await calendar.getByRole('option', { name: 'Сегодня' }).click();
      await calendar.getByRole('button', { name: 'Применить' }).click();
      const selected = zone === 'Europe/Moscow' ? '13.10.25' : '12.10.25';
      assert.equal(await period.inputValue(), `${selected} → ${selected}`);
      assert.equal(await period.evaluate(node => document.activeElement === node), true);
      assert.deepEqual(errors, []);
      console.log(route, query || 'default', zone, '— OK');
    }
    await page.close();
  }
  for (const width of [320, 375]) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ timezoneId: 'Asia/Tokyo', viewport: { width, height: 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    await page.clock.setFixedTime(new Date('2026-12-12T12:00:00Z'));
    await page.addInitScript(dir => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dir = dir;
    }), dir);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const [query, zone, newYork] of [[accounts[0].query, accounts[0].zone, false], [accounts[1].query, accounts[1].zone, true]]) {
      for (const route of ['mw-history', 'mw-payouts', 'app-history', 'app-payouts']) {
        const appAccrual = route === 'app-history';
        const first = appAccrual ? '2026-02-16' : '2025-12-20';
        const previous = appAccrual ? '2026-02-15' : '2025-12-19';
        await page.goto(`${base}/${route}.html${query}`);
        const list = page.locator('.demo-compact-history');
        const caption = list.getByText(`Часовой пояс · ${zone}`, { exact: true });
        await caption.waitFor();
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).direction), dir);
        const rowTime = list.locator(`time[datetime="${first}T01:38:00Z"]`);
        assert.equal(await rowTime.textContent(), newYork ? '20:38' : '04:38');
        const groupDate = newYork ? previous : first;
        const group = list.locator(`[data-history-date="${groupDate}"]`);
        assert.equal(await group.locator('time').count(), newYork && !appAccrual ? 2 : 1);
        assert.ok(await group.locator('time').first().evaluate(node => {
          const rect = node.getBoundingClientRect();
          const title = node.closest('.demo-history-day').querySelector('h2').getBoundingClientRect();
          return rect.left >= 0 && rect.right <= innerWidth && rect.width > 0 && getComputedStyle(node).direction === 'ltr' && title.bottom <= rect.top;
        }));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        assert.deepEqual(errors, []);
      }

      await page.goto(`${base}/mw-history.html?period=pilot&from=2026-10-18&to=2026-10-19${query.replace('?', '&')}`);
      await page.locator('.demo-compact-history time').first().waitFor();
      assert.equal(await page.locator('.demo-compact-history time').count(), newYork ? 3 : 2);
      assert.equal(await page.locator('[data-history-date="2026-10-19"] time').count(), newYork ? 2 : 1);
      const zoneLabel = `Часовой пояс · ${zone}`;
      const period = page.getByRole('textbox', { name: 'Период' });
      assert.equal(await description(period), `До 7 дней · ${zoneLabel}`);
      await period.press('Enter');
      const sheet = page.getByRole('dialog', { name: 'Выбор периода' });
      assert.equal(await description(sheet), zoneLabel);
      const caption = sheet.getByText(zoneLabel, { exact: true });
      await caption.waitFor();
      assert.ok(await caption.evaluate(node => {
        const rect = node.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= innerWidth && node.scrollWidth <= node.clientWidth &&
          getComputedStyle(node.querySelector('bdi')).direction === 'ltr';
      }));
      await page.keyboard.press('Escape');
      await sheet.waitFor({ state: 'hidden' });
      assert.equal(await period.evaluate(node => document.activeElement === node), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.deepEqual(errors, []);
      console.log('Compact', width, dir, zone, '— 4 списка и фильтр периода OK');
    }

    await page.goto(`${base}/app-history.html${accounts[1].query}&recent=1`);
    await page.getByRole('radio', { name: 'Выплаты', exact: true }).click();
    const saved = path => url => url.pathname.endsWith(`/${path}.html`) &&
      url.searchParams.get('accountZone') === accounts[1].zone && url.searchParams.get('recent') === '1';
    await page.waitForURL(saved('app-payouts'));
    await page.getByRole('button', { name: 'Выгрузить', exact: true }).click();
    await page.waitForURL(saved('app-export'));
    await page.getByRole('button', { name: 'Назад', exact: true }).click();
    await page.waitForURL(saved('app-payouts'));
    await page.locator('.demo-compact-history time').first().waitFor();
    assert.equal(await page.locator('.demo-compact-history time').count(), 2);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
