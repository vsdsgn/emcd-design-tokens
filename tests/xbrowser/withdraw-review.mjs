import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const address = 'DEMObc1qA' + '9z8x7c6v5b4n3m2k1j0hG'.repeat(5).slice(0, 97);
const totals = ['0.00001234', '1 234 567.12346912', '1 234 567.12345678'];
const name = 'Подтверди вывод';
const openName = 'Проверить вывод';

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [route, widths, directions] of [['web', [1024, 1440], ['rtl']], ['mw', [320, 375], ['ltr', 'rtl']]]) {
    for (const width of widths) for (const theme of ['light', 'dark']) for (const dir of directions) {
      const compact = route === 'mw';
      const page = await browser.newPage({ viewport: { width, height: 620 }, reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'] });
      page.setDefaultTimeout(4500);
      await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.dataset.theme = theme;
      }), theme);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/${route}-dashboard.html?withdraw=review&dir=${dir}`);
      if (!compact) await page.getByRole('button', { name: 'Вывести', exact: true }).press('Enter');
      const open = page.getByRole('button', { name: openName, exact: true });
      await open.press('Enter');
      const dialog = page.getByRole('dialog', { name, exact: true });
      await dialog.waitFor();
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Реквизиты вывода');
      assert.equal(await dialog.getByText('Bitcoin', { exact: true }).getAttribute('dir'), 'ltr');
      assert.equal(await dialog.evaluate(node => getComputedStyle(node).direction), dir);
      const value = dialog.locator('.emcd-address__value');
      assert.equal(await value.textContent(), address);
      assert.equal(address.length, 106);
      const layout = await value.evaluate(node => {
        const row = node.closest('.emcd-address__row').getBoundingClientRect();
        const text = node.getBoundingClientRect();
        const copy = node.parentElement.querySelector('button').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(node);
        const lines = [...range.getClientRects()];
        return {
          ltr: getComputedStyle(node).direction === 'ltr',
          side: copy.left >= text.right - 1 ? 'ltr' : 'rtl',
          lines: new Set(lines.map(r => Math.round(r.top))).size,
          inside: lines.every(r => r.top >= row.top - 1 && r.bottom <= row.bottom + 1 &&
            r.left >= text.left - 1 && r.right <= text.right + 1),
          unclipped: node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1
        };
      });
      assert.ok(layout.ltr && layout.lines >= 3 && layout.inside && layout.unclipped);
      assert.equal(layout.side, dir);
      assert.equal(await dialog.getByRole('button', { name: 'Показать QR-код' }).count(), 0);
      await dialog.getByRole('button', { name: 'Копировать адрес' }).press('Enter');
      await dialog.getByText('Адрес скопирован', { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), address);
      const amounts = await dialog.locator('.emcd-amount__row').evaluateAll(rows => rows.map(row => {
        const value = row.querySelector('.emcd-amount__value');
        const number = value.getBoundingClientRect();
        const ticker = row.querySelector('.emcd-amount__ticker').getBoundingClientRect();
        const boundary = row.closest('.emcd-kv').getBoundingClientRect();
        return {
          value: value.textContent.replace(/[\u00a0\u202f]/g, ' '),
          intact: number.right <= ticker.left && Math.abs(number.top - ticker.top) < 3 &&
            number.left >= boundary.left - 1 && ticker.right <= boundary.right + 1 && getComputedStyle(row).direction === 'ltr'
        };
      }));
      assert.deepEqual(amounts, totals.map(value => ({ value, intact: true })));
      const input = dialog.getByRole('textbox', { name: 'Код подтверждения' });
      const confirm = dialog.getByRole('button', { name: 'Подтвердить', exact: true });
      assert.ok(await confirm.isDisabled());
      await input.fill('123');
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.textContent === 'Проверить вывод');
      await open.press('Enter');
      assert.equal(await input.inputValue(), '');
      await input.fill('123456');
      assert.ok(await confirm.isEnabled());
      await confirm.press('Enter');
      await dialog.waitFor({ state: 'hidden' });
      await page.getByText('Демо завершено. Средства не отправлялись.', { exact: true }).waitFor();
      assert.deepEqual(errors, []);
      console.log(route, width, theme, dir, 'полный адрес, копирование, точность сумм и локальное подтверждение — OK');
      await page.close();
    }
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}
