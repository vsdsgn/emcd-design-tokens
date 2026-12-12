import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const cases = [
  { from: 'payouts', zone: 'America/New_York', recent: '1', width: 320, count: 2,
    first: ['2025-12-20T01:38:00Z', '2025-12-19T20:38:00-05:00'] },
  { from: 'history', zone: 'Europe/Moscow', recent: '0', width: 375, count: 4,
    first: ['2026-02-16T01:38:00Z', '2026-02-16T04:38:00+03:00'] },
  { from: 'history', zone: 'UTC', recent: '1', width: 320, count: 2,
    first: ['2026-02-16T01:38:00Z', '2026-02-16T01:38:00+00:00'] }
];

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ timezoneId: 'Asia/Tokyo', acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(4500);
  for (const { from, zone, recent, width, count, first } of cases) {
    await page.setViewportSize({ width, height: 800 });
    const query = new URLSearchParams({ accountZone: zone, recent });
    const route = from === 'history' ? 'app-history' : 'app-payouts';
    await page.goto(`${base}/${route}.html?${query}`);
    const historyTimes = page.locator('.demo-compact-history time');
    await historyTimes.first().waitFor();
    const displayed = await historyTimes.evaluateAll(nodes => nodes.map(node => node.dateTime));
    assert.equal(displayed.length, count);
    await page.getByRole('button', { name: 'Выгрузить', exact: true }).press('Enter');
    await page.getByText(`Часовой пояс · ${zone}`, { exact: true }).waitFor();
    const [download] = await Promise.all([
      page.waitForEvent('download'), page.getByRole('button', { name: 'Скачать пример CSV', exact: true }).press('Enter')
    ]);
    assert.equal(download.suggestedFilename(), `emcd-history-dates-${from}.csv`);
    const chunks = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    const [header, ...rows] = Buffer.concat(chunks).toString('utf8').trim().split('\r\n').map(line => line.split(','));
    assert.deepEqual(header, ['Дата и время (UTC)', `Дата и время (${zone})`]);
    assert.deepEqual(rows[0], first);
    assert.deepEqual(rows.map(row => row[0]), displayed);
    assert.ok(rows.every(([utc, local]) => Date.parse(utc) === Date.parse(local)));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.goto(`${base}/app-export.html?${query}`);
    await page.getByText(`В 12:00 (${zone}) формируем отчёт и отправляем его автоматически`, { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(from, zone, count, '— файл CSV и подпись автовыгрузки OK');
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
