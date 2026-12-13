import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const configs = [
  ['Адрес #1', 'stratum+tcp://btc-primary.eu-north-2.mining-gateway-operations.example:3333'],
  ['Адрес #2', 'stratum+tcp://btc-backup-a.eu-north-2.mining-gateway-operations.example:443'],
  ['Адрес #3', 'stratum+tcp://btc-backup-b.eu-north-2.mining-gateway-operations.example:8443'],
  ['Имя воркера', 'NorthCampus-MiningAccount.ComputeSector48-HighDensityWorker-0012']
];

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [route, widths, directions] of [['web', [1024, 1440], ['rtl']], ['mw', [320, 375], ['ltr', 'rtl']]]) {
    for (const width of widths) for (const theme of ['light', 'dark']) for (const dir of directions) {
      const compact = route === 'mw';
      const page = await browser.newPage({ viewport: { width, height: 650 }, reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'] });
      page.setDefaultTimeout(4500);
      await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.dataset.theme = theme;
      }), theme);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/${route}-dashboard.html?connect=long&dir=${dir}`);
      const open = page.getByRole('button', { name: 'Подключить', exact: true });
      if (!compact) await open.press('Enter');
      const config = compact ? page.getByRole('main') : page.getByRole('dialog', { name: 'Подключение к пулу' });
      await config.waitFor();
      assert.equal(await config.evaluate(node => getComputedStyle(node).direction), dir);
      assert.equal(await config.getByRole('button', { name: 'Показать QR-код' }).count(), 0);
      for (const [label, expected] of configs) {
        const value = config.getByRole('region', { name: label, exact: true });
        await value.waitFor();
        assert.equal(await value.textContent(), expected);
        const geometry = await value.evaluate(node => {
          const row = node.parentElement.getBoundingClientRect();
          const box = node.getBoundingClientRect();
          const copy = node.nextElementSibling.getBoundingClientRect();
          const style = getComputedStyle(node);
          const range = document.createRange();
          range.selectNodeContents(node);
          return {
            direction: style.direction, needsScroll: node.scrollWidth > node.clientWidth,
            lines: new Set([...range.getClientRects()].map(r => Math.round(r.top))).size,
            initialScroll: node.scrollLeft, side: copy.left >= box.right - 1 ? 'ltr' : 'rtl',
            copyVisible: copy.left >= row.left && copy.right <= row.right
          };
        });
        assert.deepEqual(geometry, { direction: 'ltr', needsScroll: true, lines: 1, initialScroll: 0, side: dir, copyVisible: true });
        await value.press('ArrowRight');
        await page.waitForFunction(label => [...document.querySelectorAll('.demo-pool__config [role="region"]')]
          .some(node => node.getAttribute('aria-label') === label && node.scrollLeft > 0), label);
        assert.ok(await value.evaluate(node => {
          node.scrollLeft = node.scrollWidth;
          const range = document.createRange();
          range.setStart(node.firstChild, node.textContent.length - 4);
          range.setEnd(node.firstChild, node.textContent.length);
          const suffix = range.getBoundingClientRect();
          const viewport = node.getBoundingClientRect();
          return suffix.left >= viewport.left - 1 && suffix.right <= viewport.right + 1;
        }), 'The port or worker suffix is visible at the end of the scroll range');
        const copy = config.getByRole('button', { name: 'Копировать ' + label.toLowerCase(), exact: true });
        await page.keyboard.press('Tab');
        assert.equal(await copy.evaluate(node => node === document.activeElement), true);
        await copy.press('Enter');
        await config.getByText('Скопировано', { exact: true }).first().waitFor();
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
      }

      await page.evaluate(() => Object.defineProperty(navigator.clipboard, 'writeText', {
        configurable: true, value: () => Promise.reject(new DOMException('Denied', 'NotAllowedError'))
      }));
      await config.getByRole('button', { name: 'Копировать адрес #1', exact: true }).press('Enter');
      await config.getByRole('alert').getByText('Скопируй значение вручную', { exact: true }).waitFor();
      assert.equal(await config.getByRole('region', { name: 'Адрес #1', exact: true }).evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        return selection.toString();
      }), configs[0][1]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      if (!compact) {
        await page.keyboard.press('Escape');
        await config.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => document.activeElement?.textContent === 'Подключить');
      }
      assert.deepEqual(errors, []);
      console.log(route, width, theme, dir, 'строки, прокрутка, копирование и отказ буфера — OK');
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
