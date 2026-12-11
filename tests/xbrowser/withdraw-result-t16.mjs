import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const heading = (scope, name) => scope.getByRole('heading', { name, exact: true });
const amount = page => page.getByRole('textbox', { name: 'Сумма к зачислению', exact: true });
const address = page => page.getByRole('textbox', { name: 'Адрес получателя', exact: true });

async function openForm(page, url, compact) {
  await page.goto(url);
  if (!compact) await button(page, 'Вывести').press('Enter');
  await page.getByRole('combobox', { name: /^Сеть USDT/ }).press('Enter');
  await page.getByRole('option', { name: 'Ethereum (ERC-20)', exact: true }).click();
  await button(page, 'Подставить тестовый адрес').press('Enter');
  await amount(page).fill('4.123456');
  return compact ? null : page.getByRole('dialog', { name: 'Вывод на внешний адрес' }).evaluate(node => node.getBoundingClientRect().width);
}

async function submit(page) {
  await button(page, 'Проверить вывод').press('Enter');
  const review = page.getByRole('dialog', { name: 'Подтверди вывод', exact: true });
  const code = review.getByRole('textbox', { name: /^Код подтверждения/ });
  assert.equal(await code.inputValue(), '');
  await code.fill('123456');
  await button(review, 'Подтвердить').press('Enter');
  await review.waitFor({ state: 'hidden' });
}

async function result(page, title, compact, formWidth) {
  const scope = compact ? page : page.getByRole('dialog', { name: title, exact: true });
  await heading(scope, title).waitFor();
  await page.waitForFunction(title => document.activeElement?.textContent.trim() === title, title);
  if (compact) assert.equal(await page.getByRole('dialog').count(), 0);
  else {
    assert.equal(await page.getByRole('dialog').count(), 1);
    assert.equal(await scope.evaluate(node => node.getBoundingClientRect().width), formWidth);
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  return scope;
}

async function checkPending(page, scope, compact) {
  await scope.getByText('Заявка принята. Статус обновится в истории после подтверждения сети.', { exact: true }).waitFor();
  assert.equal(await button(scope, 'Повторить').count(), 0);
  assert.equal(await button(scope, 'Проверить вывод').count(), 0);
  assert.equal(await scope.locator('.emcd-amount__value').textContent(), '4.123456');
  await button(scope, 'Посмотреть в истории').press('Enter');
  await heading(page, 'История выводов').waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'История выводов');
  await page.getByText('В обработке', { exact: true }).waitFor();
  assert.equal(await page.locator('.emcd-amount__value').textContent(), '4.123456');
  await page.getByText('Ethereum (ERC-20)', { exact: true }).waitFor();
  await button(page, 'Назад').press('Enter');
  await heading(page, 'Вывод в обработке').waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Вывод в обработке');
  if (!compact) {
    await button(scope, 'Закрыть').press('Enter');
    await scope.waitFor({ state: 'hidden' });
    assert.equal(await button(page, 'Вывести').count(), 0);
    await button(page, 'Посмотреть в истории').press('Enter');
    await heading(page, 'История выводов').waitFor();
  }
}

async function checkResult(page, url, compact) {
  const pendingWidth = await openForm(page, url + '&result=pending', compact);
  await submit(page);
  await checkPending(page, await result(page, 'Вывод в обработке', compact, pendingWidth), compact);

  const errorWidth = await openForm(page, url + '&result=error', compact);
  const originalAddress = await address(page).inputValue();
  await submit(page);
  const failure = await result(page, 'Не удалось вывести средства', compact, errorWidth);
  await failure.getByText('Сеть временно недоступна. Заявка отклонена, средства остались на балансе.', { exact: true }).waitFor();
  assert.equal(await button(failure, 'Посмотреть в истории').count(), 0);
  await button(failure, 'В поддержку').press('Enter');
  const note = failure.getByText(/Если ошибка повторится/);
  await note.waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent.startsWith('Если ошибка повторится'));
  await button(failure, 'Повторить').press('Enter');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Адрес получателя');
  assert.equal(await page.getByRole('dialog', { name: 'Подтверди вывод' }).count(), 0);
  assert.equal(await address(page).inputValue(), originalAddress);
  assert.equal(await amount(page).inputValue(), '4.123456');
  await submit(page);
  await checkPending(page, await result(page, 'Вывод в обработке', compact, errorWidth), compact);
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [route, width] of [['mw', 320], ['mw', 375], ['web', 1024], ['web', 1440]]) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
    }), theme);
    await checkResult(page, `${base}/${route}-dashboard.html?withdraw=result`, route === 'mw');
    assert.deepEqual(errors, []);
    console.log(route, width, theme, 'результат, история и повтор с сохранёнными реквизитами — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
