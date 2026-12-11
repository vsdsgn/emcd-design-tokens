import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port + '/demo/mining/';

async function check(page, screen) {
  const url = base + screen + '-workers.html?state=';
  const summary = page.getByRole('region', { name: 'Сводка по воркерам', exact: true });
  const failure = page.getByRole('alert').filter({ hasText: 'Не удалось загрузить сводку по воркерам' });
  const retry = page.getByRole('button', { name: 'Повторить', exact: true });
  const layout = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const unavailable = screen === 'web' ? summary.getByRole('group', { name: /: нет данных$/i })
    : summary.getByText('Нет данных', { exact: true });

  await page.goto(url + 'zero');
  await summary.getByText('0.00', { exact: screen === 'web' }).first().waitFor();
  assert.match(await summary.innerText(), /0\.00\s*TH\/s/);
  assert.equal(await failure.count(), 0);
  assert.ok(await layout());

  await page.goto(url + 'no-data');
  await summary.getByText('Показатели ещё не поступили.', { exact: true }).waitFor();
  assert.equal(await unavailable.count(), 3);
  assert.doesNotMatch(await summary.innerText(), /0\.00|535\.15/);
  assert.equal(await retry.count(), 0);
  assert.ok(await layout());

  await page.goto(url + 'stale');
  await summary.getByText('Последние данные на 14:02 UTC.', { exact: true }).waitFor();
  assert.match(await summary.innerText(), /535\.15\s*TH\/s/);
  assert.equal(await retry.count(), 0);
  if (screen === 'mw') assert.equal(await summary.getByRole('img', { name: 'Данные устарели' }).count(), 3);
  assert.ok(await layout());

  await page.goto(url + 'error');
  await failure.waitFor();
  assert.equal(await failure.count(), 1);
  assert.equal(await unavailable.count(), 3);
  assert.ok(await layout());
  await retry.press('Enter');
  assert.ok(await summary.evaluate(node => node === document.activeElement));
  assert.equal(await summary.getAttribute('aria-busy'), 'true');
  await summary.getByText('535.15', { exact: screen === 'web' }).first().waitFor();
  assert.equal(await summary.getAttribute('aria-busy'), 'false');
  assert.equal(await failure.count(), 0);
  assert.ok(await summary.evaluate(node => node === document.activeElement));

  await page.goto(url + 'offline');
  const offline = page.getByRole('alert').filter({ hasText: 'Нет подключения к интернету' });
  await offline.waitFor();
  assert.match(await summary.innerText(), /535\.15\s*TH\/s/);
  if (screen === 'mw') assert.equal(await summary.getByRole('img', { name: 'Данные устарели' }).count(), 3);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await offline.waitFor({ state: 'hidden' });
  await summary.getByText('535.15', { exact: screen === 'web' }).first().waitFor();
  assert.equal(await summary.getByRole('img', { name: 'Данные устарели' }).count(), 0);
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const compact = [320, 375].flatMap(width => ['light', 'dark'].flatMap(theme =>
    ['ltr', 'rtl'].map(dir => ({ screen: 'mw', width, theme, dir }))));
  for (const { screen, width, theme, dir } of [...compact, { screen: 'web', width: 1440, theme: 'light', dir: 'ltr' }]) {
    const page = await browser.newPage({ viewport: { width, height: 812 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ theme, dir }) => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dir = dir;
    }), { theme, dir });
    await check(page, screen);
    assert.deepEqual(errors, []);
    console.log(screen, width, theme, dir, 'ноль, нет данных, давность, повтор и офлайн — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
