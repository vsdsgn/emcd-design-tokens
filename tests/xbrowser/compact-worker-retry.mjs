import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port + '/demo/mining/mw-workers.html?retry=';
const active = locator => locator.evaluate(node => document.activeElement === node);

async function check(page) {
  const region = page.getByRole('region', { name: 'Список воркеров', exact: true });
  const list = region.getByRole('list', { name: 'Воркеры', exact: true });
  const tab = page.getByRole('tab', { name: 'История', exact: true });
  const layout = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

  await page.goto(base + 'row');
  const rows = list.getByRole('listitem');
  const worker = rows.filter({ hasText: 'worker-2' });
  const affected = worker.getByRole('status');
  const unaffected = rows.filter({ hasText: 'worker-1' });
  await worker.getByText('Не удалось загрузить хешрейт', { exact: true }).waitFor();
  await unaffected.evaluate(node => { node.dataset.preserved = 'true'; });
  assert.equal(await rows.count(), 3);
  assert.ok(await layout());
  const retryRow = worker.getByRole('button', { name: 'Повторить загрузку хешрейта worker-2', exact: true });
  assert.ok((await retryRow.boundingBox()).height >= 44);
  await retryRow.tap();
  assert.ok(await active(worker));
  assert.equal(await worker.getAttribute('aria-busy'), 'true');
  await affected.getByText('8.00 TH/s', { exact: true }).waitFor();
  assert.ok(await active(worker));
  assert.equal(await unaffected.getAttribute('data-preserved'), 'true');
  assert.equal(await retryRow.count(), 0);
  assert.ok(await layout());

  await page.goto(base + 'page');
  const message = region.getByRole('alert').filter({ hasText: 'Не удалось загрузить список воркеров' });
  const retryPage = message.getByRole('button', { name: 'Повторить', exact: true });
  await message.waitFor();
  assert.equal(await list.count(), 0);
  await tab.focus();
  assert.ok(await active(tab));
  assert.ok(await layout());
  await retryPage.press('Enter');
  assert.ok(await active(region));
  assert.equal(await region.getAttribute('aria-busy'), 'true');
  await list.waitFor();
  assert.equal(await rows.count(), 3);
  assert.equal(await message.count(), 0);
  assert.ok(await active(region));
  assert.ok(await layout());
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [320, 375]) for (const theme of ['light', 'dark']) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ viewport: { width, height: 812 }, hasTouch: true, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ theme, dir }) => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dir = dir;
    }), { theme, dir });
    await check(page);
    assert.deepEqual(errors, []);
    console.log(width, theme, dir, 'повтор строки и страницы, навигация и фокус — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
