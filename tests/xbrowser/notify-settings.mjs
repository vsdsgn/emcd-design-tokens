import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const button = (area, name) => area.getByRole('button', { name, exact: true });
const visible = locator => locator.waitFor({ state: 'visible', timeout: 4000 });

async function checkInstantSetting(page) {
  const setting = page.getByRole('switch', { name: 'Уведомлять об изменении статуса майнинга' });
  const toast = page.getByRole('alert').filter({ hasText: 'Не удалось сохранить настройку' });
  assert.equal(await setting.isChecked(), false);
  await setting.press('Space');
  assert.equal(await setting.isChecked(), true);
  assert.equal(await setting.getAttribute('aria-busy'), 'true');
  await setting.press('Space');
  assert.equal(await setting.isChecked(), true);
  await visible(toast);
  await page.clock.fastForward(9000);
  await visible(toast);
  const messageBox = await toast.boundingBox();
  const switchBox = await setting.locator('..').boundingBox();
  assert.ok(messageBox.y + messageBox.height <= switchBox.y,
    'Toast must leave the rolled-back switch visible');
  assert.equal(await setting.isChecked(), false);
  assert.equal(await setting.getAttribute('aria-busy'), null);
  await button(toast, 'Повторить').press('Enter');
  await visible(page.getByText('Настройка сохранена.'));
  assert.equal(await setting.isChecked(), true);
  assert.equal(await setting.evaluate(node => node === document.activeElement), true);
  assert.equal(await toast.count(), 0);
  await setting.press('Space');
  await visible(page.getByText('Настройка сохранена.'));
  assert.equal(await setting.isChecked(), false);
}

async function checkChannels(page) {
  const matrix = page.getByRole('table', { name: 'Каналы уведомлений' });
  const telegram = matrix.getByRole('checkbox', { name: /Telegram/ });
  const email = matrix.getByRole('checkbox', { name: /Выплаты Эл. почта/ });
  assert.equal(await telegram.count(), 4);
  const reason = await telegram.first().getAttribute('aria-describedby');
  assert.equal(await page.locator('#' + reason).innerText(), 'Канал не подключён');
  for (const cell of await telegram.all()) assert.equal(await cell.isDisabled(), true);
  assert.equal(await email.isEnabled(), true);
  assert.equal(await email.isChecked(), true);
  await email.press('Space');
  assert.equal(await email.isChecked(), false);

  const connect = button(matrix, 'Подключить');
  await connect.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Подключить Telegram?' });
  await visible(dialog);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await connect.evaluate(node => node === document.activeElement), true);
  assert.equal(await telegram.first().isDisabled(), true);
  await connect.press('Enter');
  await button(dialog, 'Подключить в демо').press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await telegram.first().isEnabled(), true);
  assert.equal(await telegram.first().getAttribute('aria-describedby'), null);
  assert.equal(await page.locator(':focus').innerText(), 'Telegram');
  await telegram.first().press('Space');
  assert.equal(await telegram.first().isChecked(), true);
  assert.equal(await email.isChecked(), false);
}

async function checkThreshold(page) {
  const field = page.getByRole('spinbutton', { name: 'Снижение, %' });
  const reset = button(page, 'Сбросить');
  const save = button(page, 'Сохранить');
  await visible(page.getByText('Процент ниже среднего хешрейта за последние 24 ч.'));
  assert.equal(await field.inputValue(), '30');
  assert.equal(await save.isDisabled(), true);
  await field.fill('0');
  assert.equal(await save.isDisabled(), true);
  await field.fill('40');
  await save.press('Enter');
  await visible(page.getByText('Порог сохранён.'));
  await field.fill('45');
  await reset.press('Enter');
  assert.equal(await field.inputValue(), '40');
  assert.equal(await save.isDisabled(), true);
  assert.equal(await reset.isDisabled(), true);
}

const server = await serve();
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const url = `http://127.0.0.1:${server.address().port}/demo/mining/web-settings.html?notify=pilot`;
  for (const width of [1024, 1440]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(theme => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.dataset.theme = theme; }); }, theme);
      await page.clock.install();
      await page.goto(url);
      await checkInstantSetting(page);
      await checkChannels(page);
      await checkThreshold(page);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width);
      assert.deepEqual(errors, []);
      console.log(width, theme, 'откат, повтор, недоступный канал и сохранённый порог — OK');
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
