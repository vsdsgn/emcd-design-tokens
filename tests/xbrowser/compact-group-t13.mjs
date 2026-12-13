import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });

async function checkAbove(control, labelText) {
  assert.ok(await control.evaluate((node, text) => {
    const field = node.closest('.emcd-field');
    const label = field?.querySelector('.emcd-field__label');
    return label?.textContent.trim() === text &&
      label.getBoundingClientRect().bottom <= node.getBoundingClientRect().top;
  }, labelText), `Label sits above the control: ${labelText}`);
}

async function checkGroup(page, url) {
  await page.goto(url);
  const create = button(page, 'Создать группу');
  const back = button(page, 'Назад');
  const add = button(page, 'Добавить воркеры');
  const name = page.getByRole('textbox', { name: 'Название группы', exact: true });
  const worker = page.getByRole('checkbox', { name: 'worker-1', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Выйти без сохранения?', exact: true });

  await create.press('Enter');
  const heading = page.getByRole('heading', { name: 'Новая группа', exact: true });
  assert.ok(await heading.evaluate(node => node.contains(document.activeElement)));
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.equal(await create.isDisabled(), true);
  await checkAbove(name, 'Название группы');
  await back.press('Enter');
  assert.ok(await create.evaluate(node => node === document.activeElement));

  await create.press('Enter');
  await name.fill('  ');
  assert.equal(await create.isDisabled(), true);
  await name.fill('  Медведково  ');
  await add.press('Enter');
  await worker.press('Space');
  await back.press('Enter');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await back.evaluate(node => node === document.activeElement));
  assert.equal(await name.inputValue(), '  Медведково  ');
  assert.ok(await worker.isChecked());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await create.press('Enter');
  await page.getByRole('status').filter({ hasText: 'Группа «Медведково» создана' }).waitFor();
  const groups = page.getByRole('region', { name: 'Созданные группы' });
  await groups.getByRole('heading', { name: 'Медведково' }).waitFor();
  await groups.getByText('worker-1', { exact: true }).waitFor();
  assert.ok(await create.evaluate(node => node === document.activeElement));

  await create.press('Enter');
  await add.press('Enter');
  assert.equal(await worker.count(), 0);
  await page.getByRole('checkbox', { name: 'worker-2', exact: true }).press('Space');
  await back.press('Enter');
  await button(dialog, 'Выйти').press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await groups.getByRole('heading').count(), 1);
  await create.press('Enter');
  await add.press('Enter');
  assert.equal(await name.inputValue(), '');
  assert.equal(await page.getByRole('checkbox', { name: 'worker-2', exact: true }).isChecked(), false);
}

async function checkKyc(page, url) {
  await page.goto(url);
  await button(page, 'Пройти верификацию').press('Enter');
  const name = page.getByRole('combobox', { name: /^Имя(?: |$)/ });
  await checkAbove(name, 'Имя');
  await name.press('Enter');
  await page.getByRole('option', { name: 'Алексей Иванов', exact: true }).click();
  await button(page, 'Продолжить').press('Enter');
  await checkAbove(page.getByRole('combobox', { name: /^Адрес проживания(?: |$)/ }), 'Адрес проживания');
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [320, 375]) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
    }), theme);
    for (const route of ['mw-workers', 'app-workers']) await checkGroup(page, `${base}/${route}.html`);
    await checkKyc(page, `${base}/mw-settings-notify.html?kyc=1`);
    assert.deepEqual(errors, []);
    console.log(width, theme, 'группы App и Mobile web, KYC Above — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
