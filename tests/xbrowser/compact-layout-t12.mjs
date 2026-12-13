import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;

async function checkPadding(page, route, selector, count) {
  await page.goto(`${base}/${route}.html`);
  await page.locator(selector).first().waitFor();
  const cards = await page.locator(selector).evaluateAll(nodes => nodes.map(node => {
    const style = getComputedStyle(node);
    return { large: node.classList.contains('emcd-card--padding-l'),
      start: style.paddingInlineStart, end: style.paddingInlineEnd, top: style.paddingBlockStart };
  }));
  assert.deepEqual(cards, Array.from({ length: count }, () => ({ large: true, start: '16px', end: '16px', top: '16px' })), route);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function checkHistory(page, route) {
  await page.goto(`${base}/${route}.html`);
  const filter = page.getByRole('button', { name: 'Фильтры', exact: true });
  const exportButton = page.getByRole('button', { name: 'Выгрузить', exact: true });
  await filter.waitFor();
  await exportButton.waitFor();
  assert.equal(await filter.count(), 1);
  assert.equal(await exportButton.count(), 1);
  const position = await filter.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const bar = document.querySelector('.demo-app__tabbar').getBoundingClientRect();
    return { fab: node.classList.contains('emcd-fab'), gap: bar.top - rect.bottom, inside: rect.left >= 0 && rect.right <= innerWidth };
  });
  assert.deepEqual(position, { fab: true, gap: 16, inside: true });
  assert.ok(await exportButton.evaluate(node => node.closest('.demo-app-history__header') !== null));
  const list = page.getByRole('region', { name: 'Операции', exact: true });
  const rows = list.locator('.emcd-list-item');
  assert.equal(await rows.count(), 4);
  assert.ok(await rows.last().evaluate(node => {
    const scrollport = node.closest('.demo-app__sheet');
    scrollport.scrollTop = scrollport.scrollHeight;
    return node.getBoundingClientRect().bottom <= document.querySelector('.demo-app-history__filter').getBoundingClientRect().top;
  }), 'The last row scrolls above Filters');
  assert.ok(await exportButton.evaluate(node => {
    const action = node.getBoundingClientRect();
    const scrollport = node.closest('.demo-app__sheet').getBoundingClientRect();
    return action.top >= scrollport.top && action.bottom <= scrollport.bottom;
  }), 'Export remains in the visible header');
  await filter.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Фильтры', exact: true });
  const recent = dialog.getByRole('checkbox', { name: 'Последние две операции' });
  await recent.press('Space');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await filter.evaluate(node => node === document.activeElement), true);
  assert.equal(await rows.count(), 4);
  await filter.press('Enter');
  assert.equal(await recent.isChecked(), false);
  await recent.press('Space');
  await dialog.getByRole('button', { name: 'Применить', exact: true }).press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await rows.count(), 2);
  await exportButton.press('Enter');
  await page.waitForURL(/app-export\.html\?from=/);
  await page.getByText('Выгрузить историю', { exact: true }).waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.getByRole('button', { name: 'Назад', exact: true }).press('Enter');
  await page.waitForURL(url => url.pathname.endsWith('/' + route + '.html') && url.searchParams.get('recent') === '1');
  await rows.first().waitFor();
  assert.equal(await rows.count(), 2);
}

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
    for (const route of ['mw-settings-notify', 'mw-settings-withdraw']) await checkPadding(page, route, '.demo-settings-card', 1);
    for (const route of ['app-settings-notify', 'app-settings-withdraw']) await checkPadding(page, route, '.demo-app__sheet', 1);
    for (const route of ['mw-calculator', 'app-calculator']) {
      await checkPadding(page, route, '.demo-calc__form--mw, .demo-coinhold--mw, .demo-income--mw', 3);
    }
    for (const route of ['app-history', 'app-payouts']) await checkHistory(page, route);
    assert.deepEqual(errors, []);
    console.log(width, theme, 'Padding L, история, фильтры и переход к выгрузке — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}
