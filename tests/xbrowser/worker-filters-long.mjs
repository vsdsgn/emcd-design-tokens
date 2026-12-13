import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const north = 'مركز عمليات التعدين في المنطقة الشمالية North Processing Campus 48-A';
const west = 'مركز عمليات التعدين في المنطقة الغربية West Processing Campus 72-B';
const workerName = 'Северный вычислительный узел резервной линии 48-A · worker-1';
const siteName = '.demo-worker-filter__site';

async function fits(text, expected) {
  assert.equal(await text.textContent(), expected);
  assert.equal(await text.getAttribute('dir'), 'rtl');
  assert.equal(await text.locator('bdi').getAttribute('dir'), 'ltr');
  const bounds = await text.evaluate(node => {
    const parent = node.closest('.emcd-tooltip, .emcd-menu-item, .emcd-check, .emcd-empty, .emcd-kv, .demo-worker-filter__summary') ||
      node.parentElement;
    const outer = parent.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].map(rect =>
      rect.width > 0 && rect.left >= Math.max(0, outer.left) - 1 &&
      rect.right <= Math.min(innerWidth, outer.right) + 1 && rect.bottom <= outer.bottom + 1);
  });
  assert.ok(bounds.length && bounds.every(Boolean), 'All text fragments fit their container');
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [route, widths, directions] of [
    ['web', [1024, 1440], ['ltr', 'rtl']],
    ['mw', [320, 375], ['ltr', 'rtl']]
  ]) for (const width of widths) for (const theme of ['light', 'dark']) for (const direction of directions) {
    const compact = route === 'mw';
    const page = await browser.newPage({ viewport: { width, height: 880 }, colorScheme: theme, hasTouch: compact });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
    }), theme);
    const query = `filters=1&values=long&dir=${direction}&site=retired&data=known`;
    await page.goto(`${base}/${route}-workers.html?${query}${compact && width === 375 ? '&fab=1' : ''}`);
    assert.equal(await page.locator('html').evaluate(node => getComputedStyle(node).direction), direction);
    await page.getByText('Ничего не найдено', { exact: true }).waitFor();
    await fits(page.locator('.emcd-empty').locator(siteName), west);
    const trigger = page.getByRole('button', { name: 'Фильтры, активных: 2' });
    const combobox = page.getByRole('combobox', { name: /Площадка/ });

    if (compact) {
      assert.equal(await page.locator('.emcd-top-bar__amount').evaluate(node => getComputedStyle(node).direction), 'ltr');
      await trigger.press('Enter');
      const sheet = page.getByRole('dialog', { name: 'Фильтры' });
      const northRadio = sheet.getByRole('radio', { name: north });
      const retiredRadio = sheet.getByRole('radio', { name: /72-B.*Недоступно/ });
      assert.ok(await retiredRadio.isDisabled());
      assert.ok(await retiredRadio.isChecked());
      const northLabel = northRadio.locator('..');
      await fits(northLabel.locator(siteName), north);
      await fits(retiredRadio.locator('..').locator(siteName), west);
      const startControl = await northLabel.evaluate(label => {
        const control = label.querySelector('input').getBoundingClientRect();
        const text = label.querySelector('.emcd-check__text').getBoundingClientRect();
        return control.left >= text.right - 1 ? 'rtl' : 'ltr';
      });
      assert.equal(startControl, direction);
      await northRadio.press('Space');
      await page.keyboard.press('Escape');
      await sheet.waitFor({ state: 'hidden' });
      assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
      assert.equal(new URL(page.url()).searchParams.get('site'), 'retired');
      await trigger.press('Enter');
      assert.ok(await retiredRadio.isChecked(), 'Closing discards the draft');
      await northRadio.press('Space');
      await sheet.getByRole('button', { name: 'Применить' }).press('Enter');
      await sheet.waitFor({ state: 'hidden' });
      await fits(page.locator('.demo-worker-filter__summary').locator(siteName), north);
    } else {
      await combobox.focus();
      const tip = page.getByRole('tooltip');
      await tip.waitFor();
      await fits(tip.locator(siteName), west);
      assert.ok(await tip.evaluate(node => {
        const tip = node.getBoundingClientRect();
        const main = node.closest('main').getBoundingClientRect();
        return tip.left >= main.left && tip.right <= main.right;
      }));
      assert.equal(await combobox.locator('.emcd-select__value').evaluate(node => node.scrollWidth > node.clientWidth), true);
      await combobox.press('Escape');
      await tip.waitFor({ state: 'hidden' });
      await combobox.press('Enter');
      const options = page.getByRole('listbox', { name: 'Площадка' });
      await options.waitFor();
      const disabled = options.locator('[aria-disabled=true]').filter({ hasText: west });
      await fits(disabled.locator(siteName), west);
      await fits(options.locator(siteName).filter({ hasText: north }), north);
      await combobox.press('Home');
      await combobox.press('ArrowDown');
      await combobox.press('Enter');
      await options.waitFor({ state: 'hidden' });
      assert.equal(await combobox.evaluate(node => node === document.activeElement), true);
    }

    assert.equal(new URL(page.url()).searchParams.get('site'), 'north');
    await page.getByText('Показано 5 из 8', { exact: true }).waitFor();
    const worker = page.getByRole('link', { name: workerName, exact: true });
    assert.ok(await worker.evaluate(node => node.scrollWidth > node.clientWidth && getComputedStyle(node).textOverflow === 'ellipsis'));
    if (compact) {
      await worker.tap();
    } else {
      await combobox.focus();
      let reached = false;
      for (let step = 0; step < 12 && !reached; step++) {
        await page.keyboard.press('Tab');
        reached = await worker.evaluate(node => node === document.activeElement);
      }
      assert.ok(reached, 'The worker name is reachable with Tab');
      const tip = page.getByRole('tooltip');
      await tip.waitFor();
      assert.equal(await tip.textContent(), workerName);
      assert.equal(await worker.getAttribute('aria-describedby'), await tip.getAttribute('id'));
      assert.ok(await tip.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node.querySelector('.emcd-tooltip__text'));
        const outer = node.getBoundingClientRect();
        return [...range.getClientRects()].every(rect => rect.left >= Math.max(0, outer.left) - 1 &&
          rect.right <= Math.min(innerWidth, outer.right) + 1 && rect.bottom <= outer.bottom + 1);
      }));
      await page.keyboard.press('Escape');
      await tip.waitFor({ state: 'hidden' });
      assert.ok(await worker.evaluate(node => node === document.activeElement));
      await worker.press('Enter');
    }
    await fits(page.locator('.emcd-kv-list').locator(siteName), north);
    const fullName = page.locator('.emcd-kv__value').getByText(workerName, { exact: true });
    await fullName.waitFor();
    assert.ok(await fullName.evaluate(node => {
      const value = node.closest('.emcd-kv').getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()].every(rect => rect.left >= value.left - 1 && rect.right <= value.right + 1 &&
        rect.bottom <= value.bottom + 1);
    }));
    const returnLink = compact ? page.getByRole('link', { name: 'К списку воркеров' })
      : page.getByRole('navigation', { name: 'Хлебные крошки' }).getByRole('link', { name: 'Воркеры', exact: true });
    await returnLink.press('Enter');
    await page.reload();
    await page.getByText('Показано 5 из 8', { exact: true }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get('site'), 'north');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.getByRole('button', { name: 'Сбросить фильтры', exact: true }).press('Enter');
    await page.getByText('Показано 8 из 8', { exact: true }).waitFor();
    await page.goto(`${base}/${route}-workers.html?${query}${compact && width === 375 ? '&fab=1' : ''}`);
    await page.getByRole('button', { name: 'Снять фильтр', exact: true }).press('Enter');
    await page.getByText('Показано 6 из 8', { exact: true }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get('site'), null);
    assert.equal(new URL(page.url()).searchParams.get('data'), 'known');
    const focusAfterRemoval = compact ? page.getByRole('button', { name: 'Фильтры, активных: 1' }) : page.getByRole('searchbox');
    assert.equal(await focusAfterRemoval.evaluate(node => node === document.activeElement), true);
    assert.deepEqual(errors, []);
    console.log(route, width, theme, direction, 'длинные имена, недоступный фильтр, клавиатура и восстановление — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}
