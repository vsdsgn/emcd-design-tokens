import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const address = 'DEMObc1qA' + '9z8x7c6v5b4n3m2k1j0hG'.repeat(5).slice(0, 97);
const longName = 'Основная площадка северного региона с резервной линией подключения 48-A';

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [route, widths, directions] of [['web', [1024, 1440], ['ltr', 'rtl']], ['mw', [320, 375], ['ltr', 'rtl']]]) {
    for (const width of widths) for (const theme of ['light', 'dark']) for (const dir of directions) {
      const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'] });
      page.setDefaultTimeout(4500);
      await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.dataset.theme = theme;
      }), theme);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/${route}-dashboard.html?formats=reference&dir=${dir}`);
      await page.getByRole('heading', { name: 'Форматы данных' }).waitFor();
      assert.equal(await page.locator('html').evaluate(n => getComputedStyle(n).direction), dir);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const figures = await page.locator('.demo-formats__figure').evaluateAll(nodes => nodes.map(node => {
        const text = new Range();
        text.selectNodeContents(node);
        const fragments = [...text.getClientRects()];
        const value = node.closest('.emcd-kv').getBoundingClientRect();
        return {
          text: node.textContent, ltr: getComputedStyle(node).direction === 'ltr',
          inside: fragments.every(r => r.left >= value.left - 1 && r.right <= value.right + 1),
          oneLine: new Set(fragments.map(r => r.top)).size === 1
        };
      }));
      assert.deepEqual(figures, ['1\u00a0234\u00a0567.12345678\u00a0BTC', '−2\u00a0345.60\u00a0USDT', '≈\u00a0$78.90', '535.15', '0.00', '14:06']
        .map(text => ({ text, ltr: true, inside: true, oneLine: true })));
      await page.getByRole('heading', { name: 'Хешрейт, TH/s' }).waitFor();
      const noData = page.locator('.emcd-kv--no-data .emcd-kv__value');
      assert.equal(await noData.locator('[aria-hidden=true]').textContent(), '—');
      assert.equal(await noData.locator('.emcd-sr-only').textContent(), 'Нет данных');
      await page.getByRole('heading', { name: 'История · UTC' }).waitFor();
      assert.equal(await page.locator('time').getAttribute('datetime'), '2026-10-05T14:06:00.000Z');
      assert.equal(await page.getByText('5 октября', { exact: true }).getAttribute('dir'), 'ltr');
      const summary = page.locator('.demo-formats__name');
      assert.equal(await summary.textContent(), longName);
      assert.ok(await summary.evaluate(node => node.scrollWidth > node.clientWidth &&
        getComputedStyle(node).textOverflow === 'ellipsis' && getComputedStyle(node).direction === 'ltr'));
      if (route === 'web') {
        await summary.focus();
        const tip = page.getByRole('tooltip');
        await tip.waitFor();
        assert.equal(await tip.textContent(), longName);
        assert.ok(await tip.evaluate(node => {
          const range = new Range();
          range.selectNodeContents(node.querySelector('.emcd-tooltip__text'));
          const bubble = node.getBoundingClientRect();
          return [...range.getClientRects()].every(r => r.left >= Math.max(0, bubble.left) && r.right <= Math.min(innerWidth, bubble.right));
        }));
        await page.keyboard.press('Escape');
        await tip.waitFor({ state: 'hidden' });
      } else {
        const details = page.getByRole('button', { name: 'Детали площадки' });
        await details.press('Enter');
        assert.equal(await details.getAttribute('aria-expanded'), 'true');
        await page.locator(`[id="${await details.getAttribute('aria-controls')}"]`).getByText(longName, { exact: true }).waitFor();
      }
      assert.equal(await page.locator('.emcd-address:not(.emcd-address--full) [aria-hidden=true]').first().textContent(),
        address.slice(0, 6) + '\u2009•••\u2009' + address.slice(-6));
      const full = await page.locator('.emcd-address--full .emcd-address__value').evaluate(node => {
        const text = new Range();
        text.selectNodeContents(node);
        const box = node.getBoundingClientRect();
        const fragments = [...text.getClientRects()];
        return { text: node.textContent, ltr: getComputedStyle(node).direction === 'ltr',
          inside: fragments.every(r => r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom <= box.bottom + 1) };
      });
      assert.deepEqual(full, { text: address, ltr: true, inside: true });
      for (const name of ['Копировать адрес из списка', 'Копировать адрес при сверке']) {
        await page.evaluate(() => navigator.clipboard.writeText(''));
        const copy = page.getByRole('button', { name, exact: true });
        await copy.press('Enter');
        await page.waitForFunction(async address => await navigator.clipboard.readText() === address, address);
      }
      assert.deepEqual(errors, []);
      console.log(route, width, theme, dir, 'суммы, хешрейт, дата, усечение и адрес — OK');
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
