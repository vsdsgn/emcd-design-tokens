import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/demo/mining/mw-workers.html?actions=pilot`;
const button = (scope, name) => scope.getByRole('button', { name, exact: true });

async function check(page) {
  await page.goto(url);
  const list = page.getByRole('list', { name: 'Воркеры', exact: true });
  const first = list.getByRole('listitem').first();
  const select = first.getByRole('checkbox', { name: 'Выбрать worker-1', exact: true });
  const details = button(first, 'Открыть детали worker-1');
  const menu = button(first, 'Действия worker-1');
  const actionsSheet = page.getByRole('dialog', { name: 'Действия воркера', exact: true });
  const detailsSheet = page.getByRole('dialog', { name: 'Детали воркера', exact: true });
  const count = page.getByRole('status').filter({ hasText: 'Выбрано: 1' });

  await list.waitFor();
  assert.equal(await list.locator('button button, button input, a button, a input').count(), 0);
  const hit = await first.evaluate(node => {
    const bounds = child => child.getBoundingClientRect();
    const touch = [bounds(node.querySelector('label')), bounds(node.querySelector('.demo-worker-actions__more'))];
    const label = bounds(node.querySelector('.demo-worker-actions__details'));
    return { size: touch.every(rect => rect.width >= 44 && rect.height >= 44),
      separate: touch.every(rect => rect.right <= label.left || rect.left >= label.right) };
  });
  assert.deepEqual(hit, { size: true, separate: true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await select.tap();
  assert.ok(await select.isChecked());
  await count.waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await select.focus();
  await page.keyboard.press('Tab');
  assert.ok(await details.evaluate(node => node === document.activeElement));
  await page.keyboard.press('Tab');
  assert.ok(await menu.evaluate(node => node === document.activeElement));

  await menu.tap();
  await actionsSheet.waitFor();
  assert.equal(await detailsSheet.count(), 0);
  await button(actionsSheet, 'Копировать имя').press('Enter');
  await actionsSheet.getByText('Имя скопировано', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'worker-1');
  await page.keyboard.press('Escape');
  await actionsSheet.waitFor({ state: 'hidden' });
  assert.ok(await menu.evaluate(node => node === document.activeElement));
  assert.ok(await select.isChecked());

  const area = await first.evaluate(node => {
    const row = node.getBoundingClientRect();
    const x = row.left + row.width / 2;
    const y = row.bottom - 5;
    return { x, y, hit: !!document.elementFromPoint(x, y)?.closest('.demo-worker-actions__details') };
  });
  assert.ok(area.hit, 'the unused row area opens details');
  await page.touchscreen.tap(area.x, area.y);
  await detailsSheet.getByText('Текущий хешрейт', { exact: true }).waitFor();
  assert.equal(await actionsSheet.count(), 0);
  await page.keyboard.press('Escape');
  await detailsSheet.waitFor({ state: 'hidden' });

  await details.press('Enter');
  await detailsSheet.waitFor();
  await page.keyboard.press('Escape');
  await detailsSheet.waitFor({ state: 'hidden' });
  assert.ok(await details.evaluate(node => node === document.activeElement));
  assert.ok(await select.isChecked());
  await select.press('Space');
  assert.equal(await select.isChecked(), false);
  assert.equal(await count.count(), 0);
  assert.equal(await page.getByRole('dialog').count(), 0);
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [320, 375]) for (const theme of ['light', 'dark']) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 812 }, hasTouch: true,
      permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ theme, dir }) => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dir = dir;
    }), { theme, dir });
    await check(page);
    assert.deepEqual(errors, []);
    console.log(width, theme, dir, 'выбор, детали, отдельное действие и фокус — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
