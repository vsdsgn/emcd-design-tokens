import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const visible = locator => locator.waitFor({ state: 'visible', timeout: 5000 });
const count = value => Number(value.replace(/[^0-9]/g, ''));
const title = page => page.getByRole('region', { name: 'Сводка парка' });

async function checkSum(page, expected) {
  const sum = title(page);
  const metric = sum.getByRole('group', { name: /^Всего устройств/ });
  await visible(metric);
  assert.equal(count(await metric.innerText()), expected);
  for (const area of ['Сегменты статусов', 'Легенда статусов']) {
    const links = sum.getByLabel(area, { exact: true }).getByRole('link');
    const counts = await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')));
    assert.equal(counts.length, 5);
    assert.equal(counts.reduce((total, value) => total + count(value), 0), expected);
  }
}

async function checkFilter(page) {
  const summary = title(page);
  const segments = summary.getByRole('group', { name: 'Сегменты статусов' });
  const legend = summary.getByRole('list', { name: 'Легенда статусов' });
  const segment = segments.getByRole('link', { name: /^Риск:/ });
  const link = legend.getByRole('link', { name: /^Риск:/ });
  assert.equal(await segment.getAttribute('href'), await link.getAttribute('href'));

  await segment.press('Enter');
  await visible(page.getByText(/Фильтр: Риск/));
  assert.equal(new URL(page.url()).searchParams.get('status'), 'risk');
  const heading = page.getByRole('heading', { name: 'Устройства', exact: true });
  assert.equal(await heading.evaluate(node => node === document.activeElement), true);
  const table = page.getByRole('table', { name: 'Устройства парка' });
  const riskRows = table.locator('tbody tr');
  assert.equal(await riskRows.count(), 8);
  for (const row of await riskRows.all()) await visible(row.getByText('Риск', { exact: true }));

  const first = await riskRows.first().innerText();
  await page.getByRole('link', { name: 'Следующая страница' }).press('Enter');
  await visible(page.getByText(/^Страница 2 из/));
  assert.notEqual(await riskRows.first().innerText(), first);
  await page.reload();
  await visible(page.getByText(/^Страница 2 из/));
  await page.getByRole('link', { name: 'Сбросить фильтр' }).press('Enter');
  await visible(page.getByText(/^Всего: 30/));
  assert.equal(new URL(page.url()).searchParams.has('status'), false);
  assert.equal(new URL(page.url()).searchParams.has('page'), false);

  await legend.getByRole('link', { name: /^Сбой:/ }).press('Enter');
  await visible(page.getByText(/Фильтр: Сбой/));
  for (const row of await table.locator('tbody tr').all()) await visible(row.getByText('Сбой', { exact: true }));
}

async function checkStates(page, url) {
  await page.goto(url + '&state=partial');
  await visible(page.getByText('Ответили 3 из 5 площадок. Сводка без 2 площадок.'));
  await checkSum(page, 26853);
  await title(page).getByRole('list', { name: 'Легенда статусов' }).getByRole('link', { name: /^Выключено:/ }).click();
  await visible(page.getByText(/Фильтр: Выключено/));
  assert.equal(new URL(page.url()).searchParams.get('state'), 'partial');
  assert.equal(count(await page.getByText(/Фильтр: Выключено/).innerText()), 53);

  await page.goto(url + '&state=offline');
  await visible(page.getByText('Нет связи с площадкой «Кодинск» с 14:02 UTC'));
  assert.equal(await title(page).locator('time').getAttribute('datetime'), '2026-12-11T14:02:00Z');
  await checkSum(page, 12325);
  const rows = page.getByRole('table', { name: 'Устройства парка' }).locator('tbody tr');
  for (const row of await rows.all()) await visible(row.getByText('Кодинск', { exact: true }));

  await page.goto(url + '&state=overload');
  const power = page.getByRole('group', { name: 'Мощность парка' });
  await visible(power.getByText(/Перегрузка\s+112\s*%/));
  await visible(power.getByRole('img', { name: /превышение \+14/ }));
  await checkSum(page, 30561);

  await page.goto(url + '&state=unavailable');
  await visible(page.getByText('Не удалось загрузить сводку'));
  await visible(title(page).getByText('—', { exact: true }));
  assert.equal(await title(page).getByRole('link').count(), 0);

  await page.goto(url + '&state=empty');
  await visible(page.getByText('Устройств пока нет'));
  assert.equal(await title(page).getByRole('link').count(), 0);
}

async function checkCompact(page, url, width, direction) {
  await page.goto(url);
  await checkSum(page, 30561);
  const overview = title(page);
  const tracks = overview.getByRole('group', { name: 'Сегменты статусов' });
  const legend = overview.getByRole('list', { name: 'Легенда статусов' });
  const items = legend.getByRole('link');
  assert.ok((await items.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().height))).every(height => height >= 44));
  assert.ok(await items.evaluateAll(nodes => nodes.every(node => {
    const label = node.querySelector('.emcd-legend-item__label');
    return label.scrollWidth <= label.clientWidth + 1;
  })));
  const first = await tracks.getByRole('link').first().boundingBox();
  const last = await tracks.getByRole('link').last().boundingBox();
  assert.equal(first.x > last.x, direction === 'rtl');
  await page.getByRole('group', { name: 'Период графика' }).getByRole('button', { name: '7 дней' }).press('Enter');
  await visible(page.getByLabel('Хешрейт площадок, 7 дней', { exact: true }));
  await checkSum(page, 30561);

  await page.goto(url + '?state=partial');
  await visible(page.getByText('Ответили 3 из 5 площадок. Сводка без 2 площадок.'));
  await checkSum(page, 26853);
  await tracks.getByRole('link', { name: /^Выключено:/ }).press('Enter');
  await visible(page.getByText(/Фильтр: Выключено/));
  assert.equal(new URL(page.url()).searchParams.get('state'), 'partial');
  const heading = page.getByRole('heading', { name: 'Устройства', exact: true, level: 1 });
  assert.equal(await heading.evaluate(node => node === document.activeElement), true);
  assert.equal(await title(page).count(), 0);
  const rows = page.getByRole('list', { name: 'Устройства парка' }).getByRole('listitem');
  assert.equal(await rows.count(), 8);
  for (const row of await rows.all()) await visible(row.getByText('Выключено', { exact: true }));
  const firstRow = await rows.first().innerText();
  await page.getByRole('link', { name: 'Следующая страница' }).press('Enter');
  assert.notEqual(await rows.first().innerText(), firstRow);
  await page.reload();
  await visible(page.getByText(/^Страница 2 из/));
  await page.getByRole('button', { name: 'К сводке парка' }).press('Enter');
  await checkSum(page, 26853);
  assert.equal(await legend.getByRole('link', { name: /^Выключено:/ }).evaluate(node => node === document.activeElement), true);

  await page.goto(url + '?state=offline');
  await visible(page.getByText('Нет связи с Кодинском'));
  assert.equal(await title(page).locator('time').innerText(), '14:02 UTC');
  await checkSum(page, 12325);

  await page.goto(url + '?state=overload');
  const power = page.getByRole('group', { name: 'Мощность парка' });
  await visible(power.getByText(/Перегрузка\s+112\s*%/));
  await visible(power.getByRole('img', { name: /превышение \+14/ }));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width);
  const powerBox = await power.boundingBox();
  const cardBox = await overview.getByRole('group', { name: /^Всего устройств/ }).boundingBox();
  assert.ok(cardBox.y + cardBox.height < powerBox.y);

  await page.goto(url + '?state=unavailable#fleet-devices');
  await visible(page.getByText('Не удалось загрузить сводку'));
  await visible(title(page).getByText('—', { exact: true }));
  assert.equal(await title(page).getByRole('link').count(), 0);

  await page.goto(url + '?state=empty');
  await visible(page.getByText('Устройств пока нет'));
  assert.equal(await title(page).getByRole('link').count(), 0);
}

async function checkLongValues(page, baseUrl, width, direction, compact) {
  const url = new URL(baseUrl);
  url.searchParams.set('state', 'long');
  if (direction === 'rtl') url.searchParams.set('dir', 'rtl');
  await page.goto(url.href);
  await checkSum(page, 1234567);
  assert.equal(await page.locator('html').evaluate(node => getComputedStyle(node).direction), direction);
  assert.equal(await page.getByLabel('Хешрейт площадок, 1 час', { exact: true }).getAttribute('dir'), 'ltr');
  const period = page.getByRole('group', { name: 'Период графика' }).getByRole('button', { name: '1 час' });
  assert.equal(await period.locator('bdi').getAttribute('dir'), 'ltr');
  const legend = title(page).getByRole('list', { name: 'Легенда статусов' });
  assert.equal(await legend.locator('bdi[dir="ltr"]').count(), 5);

  const power = page.getByRole('group', { name: 'Мощность парка' });
  const values = power.locator('.emcd-fleet__value');
  assert.deepEqual((await values.allTextContents()).map(count), [12345678901, 9876543210, 2469135691]);
  assert.ok(await values.evaluateAll(nodes => nodes.every(node => {
    const unit = node.querySelector('.emcd-fleet__unit');
    const box = node.getBoundingClientRect();
    const card = node.closest('.emcd-fleet').getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(node.firstChild);
    const number = range.getBoundingClientRect();
    const suffix = unit.getBoundingClientRect();
    return number.left >= card.left && suffix.right <= card.right &&
      number.right <= suffix.left && box.left >= card.left && box.right <= card.right &&
      getComputedStyle(node).direction === 'ltr';
  })));

  await legend.getByRole('link', { name: /^Норма:/ }).press('Enter');
  assert.equal(new URL(page.url()).searchParams.get('state'), 'long');
  const results = compact ? page.getByRole('list', { name: 'Устройства парка' }) : page.getByRole('table', { name: 'Устройства парка' });
  const id = results.locator('.demo-fleet__device-id').first();
  const site = results.locator('.demo-fleet__site-name').first();
  await visible(results);
  assert.equal(await id.innerText(), 'north-processing-campus-48a-high-density-compute-sector-12-normal-1');
  assert.equal(await id.getAttribute('dir'), 'ltr');
  assert.match(await site.innerText(), /North Processing Campus 48-A$/);
  assert.equal(await site.getAttribute('lang'), 'ar');
  for (const field of [id, site]) {
    assert.ok(await field.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const host = node.parentElement.getBoundingClientRect();
      return [...range.getClientRects()].every(line => line.left >= host.left - 1 && line.right <= host.right + 1);
    }));
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width);
}

const server = await serve();
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const base = `http://127.0.0.1:${server.address().port}/demo/mining/`;
  const url = base + 'mon-main.html?fleet=1';
  const existing = await browser.newPage();
  for (const route of ['mon-main.html', 'mon-sites.html']) {
    await existing.goto(base + route);
    const metric = existing.getByRole('group', { name: /^Всего устройств/ }).first();
    await visible(metric);
    assert.equal(count(await metric.innerText()), 30561);
  }
  await existing.close();

  for (const width of [1024, 1440]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(theme => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.dataset.theme = theme; }); }, theme);
      await page.goto(url);
      await checkSum(page, 30561);
      assert.equal(await title(page).locator('time').getAttribute('datetime'), '2026-12-11T14:06:00Z');
      assert.equal(await title(page).getByRole('button', { name: '24 часа' }).count(), 0);
      await page.getByRole('group', { name: 'Период графика' }).getByRole('button', { name: '24 часа' }).press('Enter');
      await visible(page.getByLabel('Хешрейт площадок, 24 часа', { exact: true }));
      await checkSum(page, 30561);
      await checkFilter(page);
      await checkStates(page, url);
      await checkLongValues(page, url, width, 'rtl', false);
      await page.goto(url);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width);
      assert.deepEqual(errors, []);
      console.log(width, theme, 'итоги, период графика, фильтры, частичный ответ, потеря связи и перегрузка — OK');
      await page.close();
    }
  }

  for (const width of [320, 375]) {
    for (const theme of ['light', 'dark']) {
      for (const direction of ['ltr', 'rtl']) {
        const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 812 }, colorScheme: theme });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.addInitScript(({ theme, direction }) => {
          document.addEventListener('DOMContentLoaded', () => {
            document.documentElement.dataset.theme = theme;
            document.documentElement.dir = direction;
          });
        }, { theme, direction });
        await checkCompact(page, base + 'mw-monitoring.html', width, direction);
        await checkLongValues(page, base + 'mw-monitoring.html', width, direction, true);
        assert.deepEqual(errors, []);
        console.log(width, theme, direction, 'сводка Compact, легенда, список и возврат фокуса — OK');
        await page.close();
      }
    }
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}
