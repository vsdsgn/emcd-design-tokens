import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/demo/mining`;
const filterQuery = 'filters=1&site=north&data=known&q=worker-1&order=descending';

async function checkDetails(page, width) {
  await page.goto(`${base}/web-workers.html?${filterQuery}`);
  await page.getByRole('link', { name: 'worker-1', exact: true }).press('Enter');
  await page.waitForURL(url => url.searchParams.get('worker') === 'worker-1');
  const main = page.getByRole('main');
  const heading = main.getByRole('heading', { name: 'worker-1', level: 1, exact: true });
  await heading.waitFor();
  const crumbs = main.getByRole('navigation', { name: 'Хлебные крошки' });
  assert.deepEqual(await crumbs.getByRole('link').allTextContents(), ['Майнинг', 'Воркеры']);
  assert.equal(await crumbs.locator('[aria-current=page]').textContent(), 'worker-1');
  assert.equal(await crumbs.getByRole('link', { name: 'worker-1' }).count(), 0);
  assert.match(await crumbs.getByRole('link', { name: 'Майнинг' }).getAttribute('href'), /web-dashboard\.html$/);
  assert.equal(await main.getByRole('tablist').count(), 1);
  assert.equal(await page.getByRole('dialog').count(), 0);

  const tabs = main.getByRole('tablist', { name: 'Разделы воркера' });
  const overview = tabs.getByRole('tab', { name: 'Обзор' });
  const rejects = tabs.getByRole('tab', { name: 'Реджекты' });
  const summary = main.getByRole('heading', { name: 'Сводка', exact: true });
  assert.ok(await summary.evaluate(node => node.getBoundingClientRect().bottom <
    document.querySelector('[aria-label="Разделы воркера"]').getBoundingClientRect().top));
  const sidebar = page.locator('.demo-web__sidebar');
  assert.equal(await sidebar.evaluate(node => node.getBoundingClientRect().width), width < 840 ? 72 : 252);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

  await overview.press('End');
  const panel = main.getByRole('tabpanel', { name: 'Реджекты' });
  await panel.waitFor();
  assert.equal(await rejects.getAttribute('aria-selected'), 'true');
  assert.equal(await rejects.evaluate(node => node === document.activeElement), true);
  assert.equal(await rejects.getAttribute('aria-controls'), await panel.getAttribute('id'));
  await panel.getByText('1.25', { exact: true }).waitFor();
  await page.reload();
  await panel.waitFor();
  await rejects.press('Home');
  await main.getByRole('tabpanel', { name: 'Обзор' }).waitFor();
  await rejects.press('Enter');
  await panel.waitFor();

  await crumbs.getByRole('link', { name: 'Воркеры', exact: true }).press('Enter');
  await page.waitForURL(url => !url.searchParams.has('worker'));
  assert.deepEqual([...new URL(page.url()).searchParams], [...new URLSearchParams(filterQuery)]);
  await page.getByRole('table', { name: 'Воркеры' }).waitFor();
  await page.goBack();
  await panel.waitFor();

  await page.goto(`${base}/web-workers.html?filters=1&worker=worker-4&detailTab=rejects`);
  await main.locator('.emcd-status').getByText('Нет данных', { exact: true }).waitFor();
  await main.getByRole('tabpanel', { name: 'Реджекты' }).getByText('—', { exact: true }).waitFor();
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [768, 1024, 1440]) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(theme => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
    }), theme);
    await checkDetails(page, width);
    assert.deepEqual(errors, []);
    console.log(width, theme, 'детали, Breadcrumbs и вкладки — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
