import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const field = (page, name) => page.getByRole('combobox', { name: new RegExp('^' + name + '(?: |$)') });

async function visible(locator) {
  await locator.waitFor({ state: 'visible', timeout: 5000 });
}

async function focusedHeading(page, name) {
  const heading = page.getByRole('heading', { name, exact: true, level: 1 });
  await visible(heading);
  assert.equal(await heading.evaluate(node => node === document.activeElement), true);
}

async function choose(page, label, option) {
  await field(page, label).press('Enter');
  await page.getByRole('option', { name: option, exact: true }).click();
}

async function chooseSecondWithKeyboard(page, label) {
  await page.mouse.move(0, 0);
  await field(page, label).press('Enter');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
}

async function checkExit(page, url, compact, width) {
  await page.goto(url);
  const start = button(page, 'Пройти верификацию');
  const exit = button(page, compact ? 'Назад' : 'Закрыть мастер');
  const dialog = page.getByRole('dialog', { name: 'Прервать верификацию?', exact: true });
  const stay = button(dialog, 'Остаться');
  const discard = button(dialog, 'Прервать');

  await start.press('Enter');
  await exit.press('Enter');
  await focusedHeading(page, 'Профиль');
  assert.equal(await dialog.count(), 0);

  await start.press('Enter');
  await choose(page, 'Имя', 'Алексей Иванов');
  await button(page, 'Продолжить').press('Enter');
  await page.reload();
  await button(page, 'Продолжить верификацию · шаг 2 из 4').press('Enter');
  await focusedHeading(page, 'Адрес');
  await button(page, 'Сохранить и выйти').press('Enter');
  await visible(page.getByText('В черновике есть введённые данные.', { exact: true }));
  await page.reload();
  await button(page, 'Продолжить верификацию · шаг 2 из 4').press('Enter');
  await focusedHeading(page, 'Адрес');
  if (compact) {
    await exit.press('Enter');
    await focusedHeading(page, 'Личные данные');
  } else {
    await choose(page, 'Адрес проживания', 'Новосибирск, ул. Лесная, 12');
  }
  const currentHeading = compact ? 'Личные данные' : 'Адрес';
  const currentField = compact ? 'Имя' : 'Адрес проживания';
  const currentValue = compact ? 'Алексей Иванов' : 'Новосибирск, ул. Лесная, 12';

  await exit.press('Enter');
  await visible(dialog.getByText('Текущий черновик будет удалён.'));
  assert.equal(await stay.evaluate(node => node === document.activeElement), true);
  const bounds = await dialog.evaluate(node => {
    const panel = node.getBoundingClientRect();
    return { left: panel.left, right: panel.right };
  });
  assert.ok(bounds.left >= 0 && bounds.right <= width);
  await stay.press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await exit.evaluate(node => node === document.activeElement), true);
  assert.match(await field(page, currentField).innerText(), new RegExp(currentValue));
  await visible(page.getByRole('heading', { name: currentHeading, exact: true }));

  await exit.press('Enter');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await exit.evaluate(node => node === document.activeElement), true);
  if (width === 320) {
    await page.evaluate(() => {
      const original = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function () {
        Storage.prototype.removeItem = original;
        throw new DOMException('Storage unavailable', 'SecurityError');
      };
    });
    await exit.press('Enter');
    await discard.press('Enter');
    await visible(dialog.getByRole('alert').getByText('Не удалось удалить черновик. Попробуй ещё раз.'));
    assert.match(await field(page, currentField).innerText(), new RegExp(currentValue));
  } else {
    await exit.press('Enter');
  }
  await discard.press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  await focusedHeading(page, 'Профиль');
  await page.reload();
  await start.press('Enter');
  await focusedHeading(page, 'Личные данные');
  assert.ok(await button(page, 'Продолжить').isDisabled());
  await exit.press('Enter');
  await focusedHeading(page, 'Профиль');
}

async function checkDraft(page, url) {
  await page.goto(url);
  await button(page, 'Пройти верификацию').press('Enter');
  await focusedHeading(page, 'Личные данные');
  assert.equal(await button(page, 'Продолжить').isDisabled(), true);
  await choose(page, 'Имя', 'Алексей Иванов');
  await button(page, 'Продолжить').press('Enter');
  await focusedHeading(page, 'Адрес');
  await choose(page, 'Адрес проживания', 'Новосибирск, ул. Лесная, 12');
  await button(page, 'Сохранить и выйти').click();
  await focusedHeading(page, 'Профиль');
  await page.reload();
  await button(page, 'Продолжить верификацию · шаг 2 из 4').click();
  await focusedHeading(page, 'Адрес');
  assert.match(await field(page, 'Адрес проживания').innerText(), /Лесная, 12/);
  await button(page, 'Продолжить').click();
  await choose(page, 'Документ', 'document.pdf');
  await button(page, 'Продолжить').click();
  await focusedHeading(page, 'Проверь данные');

  await button(page, 'Изменить: Адрес проживания').click();
  await chooseSecondWithKeyboard(page, 'Адрес проживания');
  await button(page, 'Продолжить').click();
  await focusedHeading(page, 'Проверь данные');
  for (const value of ['Новосибирск, ул. Лесная, 18', 'Алексей Иванов', 'document.pdf']) {
    await visible(page.getByText(value, { exact: true }));
  }
  await button(page, 'Отправить на проверку').press('Enter');
  await focusedHeading(page, 'Профиль');
  await page.reload();
  await visible(page.getByText('Проверим документы до 16 декабря.'));
}

async function checkCorrection(page, url, width) {
  await page.goto(url + '&review=clarify');
  await button(page, 'Уточнить данные').press('Enter');
  await focusedHeading(page, 'Уточни данные');
  assert.equal(await page.getByRole('combobox').count(), 1);
  await visible(page.getByText(/В отправленном адресе нет номера дома/));
  assert.equal(await button(page, 'Отправить уточнение').isDisabled(), true);
  await chooseSecondWithKeyboard(page, 'Адрес проживания');
  assert.match(await field(page, 'Адрес проживания').innerText(), /Лесная, 12/);
  assert.equal(await button(page, 'Отправить уточнение').isEnabled(), true);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width);
  await button(page, 'Отправить уточнение').press('Enter');
  await focusedHeading(page, 'Профиль');
  await visible(page.getByText('Проверим документы до 16 декабря.'));
}

const server = await serve();
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [1440, 1024, 375, 320]) {
    const compact = width < 400;
    const route = compact ? 'mw-settings-notify' : 'web-settings';
    const url = `http://127.0.0.1:${server.address().port}/demo/mining/${route}.html?kyc=1`;
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height: compact ? 568 : 900 }, colorScheme: theme });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.dataset.theme = theme;
      }), theme);
      await checkExit(page, url, compact, width);
      await checkDraft(page, url);
      await checkCorrection(page, url, width);
      assert.deepEqual(errors, []);
      console.log(width, theme, 'подтверждение выхода, черновик, возврат в сводку и уточнение — OK');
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
