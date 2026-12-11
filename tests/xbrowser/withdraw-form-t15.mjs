import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const testAddress = '0x' + '12ab34cd'.repeat(5);
const button = (scope, name) => scope.getByRole('button', { name, exact: true });

async function checkForm(page, url) {
  await page.goto(url);
  const network = page.getByRole('combobox', { name: /^Сеть USDT/ });
  const address = page.getByRole('textbox', { name: 'Адрес получателя', exact: true });
  const amount = page.getByRole('textbox', { name: 'Сумма к зачислению', exact: true });
  const review = button(page, 'Проверить вывод');
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.equal(await review.isDisabled(), true);
  assert.match(await network.textContent(), /Выбрать сеть/);
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.ok(await fits());
  await address.fill(testAddress);
  await button(page, 'Макс').press('Enter');
  assert.equal(await amount.inputValue(), '18.75');
  assert.equal(await review.isDisabled(), true);

  await network.press('Enter');
  await page.getByRole('option', { name: 'Tron (TRC-20)', exact: true }).click();
  assert.equal(await address.getAttribute('aria-invalid'), 'true');
  assert.equal(await address.inputValue(), testAddress);
  const networkError = page.getByText('Адрес из другой сети: EVM (ERC20, BEP20), выбрана Tron (TRC-20)', { exact: true });
  await networkError.waitFor();
  const describedBy = (await address.getAttribute('aria-describedby')).split(' ');
  assert.ok(describedBy.includes(await networkError.getAttribute('id')));
  assert.equal(await review.isDisabled(), true);
  assert.ok(await fits());
  await network.press('Enter');
  await page.getByRole('option', { name: 'Ethereum (ERC-20)', exact: true }).click();
  await address.fill('');
  await button(page, 'Подставить тестовый адрес').press('Enter');
  assert.equal(await address.inputValue(), testAddress);
  assert.equal(await address.getAttribute('aria-invalid'), null);
  await amount.fill('1');
  assert.equal(await amount.getAttribute('aria-invalid'), 'true');
  assert.equal(await review.isDisabled(), true);
  await amount.fill('20');
  assert.equal(await amount.getAttribute('aria-invalid'), 'true');
  assert.equal(await review.isDisabled(), true);
  await button(page, 'Макс').press('Enter');

  await review.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Подтверди вывод', exact: true });
  await dialog.waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Реквизиты вывода');
  await dialog.getByText('Ethereum (ERC-20)', { exact: true }).waitFor();
  await dialog.getByText(testAddress, { exact: true }).waitFor();
  assert.deepEqual(await dialog.locator('.emcd-amount__value').allTextContents(), ['1.25', '20', '18.75']);
  assert.deepEqual(await dialog.locator('.emcd-amount__ticker').allTextContents(), ['USDT', 'USDT', 'USDT']);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const code = dialog.getByRole('textbox', { name: /^Код подтверждения/ });
  const submit = button(dialog, 'Подтвердить');
  await code.fill('123');
  assert.equal(await submit.isDisabled(), true);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await review.evaluate(node => node === document.activeElement), true);
  assert.equal(await address.inputValue(), testAddress);
  assert.equal(await amount.inputValue(), '18.75');
  await review.press('Enter');
  assert.equal(await code.inputValue(), '');
  await code.fill('123456');
  await submit.press('Enter');
  await page.getByRole('status').filter({ hasText: 'Демо завершено. Средства не отправлялись.' }).waitFor();
}

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/demo/mining/mw-dashboard.html?withdraw=form`;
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
    await checkForm(page, url);
    assert.deepEqual(errors, []);
    console.log(width, theme, dir, 'форма вывода, сеть, комиссия и подтверждение — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
