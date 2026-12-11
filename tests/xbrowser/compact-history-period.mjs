import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/demo/mining/mw-history.html?period=pilot`;
const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const date = (scope, day) => scope.locator(`[data-date="2026-10-${String(day).padStart(2, '0')}"]`);
const saved = page => {
  const params = new URL(page.url()).searchParams;
  return [params.get('from'), params.get('to')];
};

async function checkPeriod(page) {
  await page.goto(url);
  const field = page.getByRole('textbox', { name: 'Период', exact: true });
  const sheet = page.getByRole('dialog', { name: 'Выбор периода', exact: true });
  const rows = page.locator('[data-history-date]');
  const count = page.getByRole('status').filter({ hasText: /^Записей:/ });
  const close = async () => {
    await page.keyboard.press('Escape');
    await sheet.waitFor({ state: 'hidden' });
    assert.ok(await field.evaluate(node => node === document.activeElement));
  };
  await field.press('Enter');
  await sheet.waitFor();
  assert.equal(await page.getByRole('dialog').count(), 1);
  assert.equal(await sheet.getByRole('grid').count(), 1);
  assert.equal(await date(sheet, 21).isDisabled(), true);
  assert.equal(await date(sheet, 4).isDisabled(), true);
  assert.equal(await date(sheet, 20).getAttribute('aria-current'), 'date');
  assert.ok(await sheet.locator('.emcd-date-panel').evaluate(node => {
    const sheetBounds = node.closest('[role=dialog]').getBoundingClientRect();
    return [node, node.querySelector('[role=grid]'), ...node.querySelectorAll('.emcd-date-panel__footer button')].every(part => {
      const rect = part.getBoundingClientRect();
      return rect.left >= sheetBounds.left - 1 && rect.right <= sheetBounds.right + 1 && rect.width > 0;
    });
  }));

  await date(sheet, 5).press('Enter');
  assert.deepEqual(saved(page), [null, null]);
  await date(sheet, 20).press('Enter');
  await sheet.getByRole('alert').filter({ hasText: /7/ }).waitFor();
  assert.equal(await button(sheet, 'Применить').isDisabled(), true);
  assert.equal(await rows.count(), 7);
  await close();

  await field.press('ArrowDown');
  await date(sheet, 20).press('Enter');
  await date(sheet, 14).press('Enter');
  await sheet.waitFor({ state: 'hidden' });
  assert.ok(await field.evaluate(node => node === document.activeElement));
  assert.deepEqual(saved(page), ['2026-10-14', '2026-10-20']);
  assert.equal(await field.inputValue(), '14.10.26 → 20.10.26');
  assert.equal(await rows.count(), 5);
  await count.getByText('Записей: 5', { exact: true }).waitFor();
  await page.reload();
  await rows.first().waitFor();
  assert.equal(await rows.count(), 5);

  await field.press('Enter');
  await date(sheet, 5).press('Enter');
  await close();
  assert.equal(await rows.count(), 5);
  assert.deepEqual(saved(page), ['2026-10-14', '2026-10-20']);

  await field.press('Enter');
  await date(sheet, 5).press('Enter');
  await date(sheet, 6).press('Enter');
  await sheet.waitFor({ state: 'hidden' });
  await page.getByText('За выбранный период нет начислений', { exact: true }).waitFor();
  await field.press('Enter');
  await button(sheet, 'Сбросить').press('Enter');
  await sheet.waitFor({ state: 'hidden' });
  assert.deepEqual(saved(page), [null, null]);
  assert.equal(await rows.count(), 7);

  await page.goto(`${url}&from=2026-10-20&to=2026-10-14`);
  await rows.first().waitFor();
  assert.equal(await rows.count(), 7);
  assert.equal(await field.inputValue(), '');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [320, 375]) for (const theme of ['light', 'dark']) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ theme, dir }) => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dir = dir;
    }), { theme, dir });
    await checkPeriod(page);
    assert.deepEqual(errors, []);
    console.log(width, theme, dir, 'период, ограничения, возврат и фильтрация — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
