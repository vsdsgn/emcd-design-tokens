import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const route of ['mw-settings-notify', 'app-settings-notify']) {
    for (const width of [320, 375]) for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height: 568 }, reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'] });
      page.setDefaultTimeout(4500);
      await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.dataset.theme = theme;
      }), theme);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/${route}.html?twofa=pilot`);
      const button = name => page.getByRole('button', { name, exact: true });
      const code = page.getByRole('textbox', { name: 'Шестизначный код' });
      const status = page.getByRole('status');
      async function current(name) {
        const heading = page.getByRole('heading', { name, level: 1, exact: true });
        await heading.waitFor();
        assert.equal(await heading.evaluate(node => node === document.activeElement), true);
        assert.equal(await page.getByRole('dialog').count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      }
      await status.getByText('Не включена', { exact: true }).waitFor();
      await button('Настроить 2FA').press('Enter');
      await current('Выбери способ защиты');
      await button('Назад').press('Enter');
      await current('Защита и безопасность');
      await button('Настроить 2FA').press('Enter');
      await button('Выбрать приложение').press('Enter');
      await current('Подтверди почту');
      await page.getByText(/В демо письмо не отправляется/).waitFor();
      await button('Подтвердить в демо').press('Enter');
      await current('Введи код из приложения');
      await code.fill('00000');
      assert.equal(await page.getByRole('alert').count(), 0);
      await code.press('0');
      await page.getByRole('alert').getByText(/Код не совпадает/).waitFor();
      assert.equal(await code.getAttribute('aria-invalid'), 'true');
      await code.fill('');
      await button('Назад').press('Enter');
      await current('Подтверди почту');
      await button('Подтвердить в демо').press('Enter');
      assert.equal(await code.inputValue(), '');
      if (width === 320 && theme === 'dark') {
        await page.evaluate(() => Object.defineProperty(navigator.clipboard, 'readText', {
          configurable: true, value: () => new Promise(resolve => { window.finishDemoRead = resolve; })
        }));
        await button('Вставить код').press('Enter');
        await page.waitForFunction(() => typeof window.finishDemoRead === 'function');
        await button('Назад').press('Enter');
        await button('Подтвердить в демо').press('Enter');
        await page.evaluate(() => {
          delete navigator.clipboard.readText;
          window.finishDemoRead('246810');
        });
        await current('Введи код из приложения');
        assert.equal(await code.inputValue(), '');
      }
      if (width === 320) {
        await page.evaluate(() => navigator.clipboard.writeText('тест'));
        await button('Вставить код').press('Enter');
        await status.getByText('Введи шесть цифр вручную.', { exact: true }).waitFor();
        await page.evaluate(() => navigator.clipboard.writeText('246810'));
        await button('Вставить код').press('Enter');
      } else {
        await code.fill('246810');
      }
      await current('Защита и безопасность');
      await status.getByText('2FA включена в демо', { exact: true }).waitFor();
      await page.reload();
      await status.getByText('Не включена', { exact: true }).waitFor();
      assert.deepEqual(errors, []);
      console.log(route, width, theme, 'экранный флоу, возврат, ошибка и локальная проверка — OK');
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
