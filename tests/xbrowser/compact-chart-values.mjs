import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../q6/serve.mjs';

const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/demo/mining/mw-dashboard.html?chart=values`;

async function check(page) {
  await page.goto(url);
  const plot = page.getByRole('group', { name: 'Отклонение хешрейта по часам', exact: true });
  await plot.waitFor();
  const geometry = await plot.evaluate(node => {
    const zero = Number(node.querySelector('.emcd-chart-plot__zero').getAttribute('y1'));
    const gap = node.querySelector('.emcd-chart-plot__gap');
    const gapX = Number(gap.getAttribute('x'));
    const gapRight = gapX + Number(gap.getAttribute('width'));
    const paths = [...node.querySelectorAll('.emcd-chart-plot__line')].map(path => {
      const points = [...path.getAttribute('d').matchAll(/[ML](-?[\d.]+)\s+(-?[\d.]+)/g)];
      return points.map(([, x, y]) => [Number(x), Number(y)]);
    });
    return { zero, gapX, gapRight, paths };
  });
  const { zero, gapX, gapRight, paths } = geometry;
  assert.deepEqual(paths.map(path => path.length), [2, 2]);
  assert.ok(paths[0][0][1] < zero && paths[0][1][1] > zero);
  assert.ok(paths[0][1][0] < gapX && paths[1][0][0] > gapRight);
  assert.equal(paths[1][0][1], zero);

  const live = plot.getByRole('status');
  await plot.press('Home');
  await plot.press('ArrowRight');
  assert.match(await live.textContent(), /10:00 · GMT\+03:00.*[-−]2\b/u);
  await plot.press('ArrowRight');
  assert.match(await live.textContent(), /11:00 · GMT\+03:00.*нет данных/iu);
  await plot.press('ArrowRight');
  assert.match(await live.textContent(), /12:00 · GMT\+03:00.*\b0\b/u);
  await plot.press('Escape');
  assert.equal(await live.textContent(), '');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const width of [320, 375]) for (const theme of ['light', 'dark']) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ viewport: { width, height: 812 }, hasTouch: true, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ theme, dir }) => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dir = dir;
    }), { theme, dir });
    await check(page);
    assert.deepEqual(errors, []);
    console.log(width, theme, dir, 'отрицательное значение, пропуск и ноль — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
