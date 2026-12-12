import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const path = 'packages/vue/src/DsTooltip.vue';
const { descriptor, errors } = parse(readFileSync(`${ROOT}/${path}`, 'utf8'), { filename: path });
assert.deepEqual(errors, []);
const vueTooltip = compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content;
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;

function fixture(framework, dir, placement, arrow, style, text = 'Текущий хешрейт за последние сутки') {
  const props = JSON.stringify({ placement, arrow, text });
  const loader = framework === 'vue' ? `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h } from 'vue';
      import Tooltip from '/packages/vue/src/DsTooltip.vue';
      createApp({ render: () => h(Tooltip, ${props}, {
        default: ({ describedby }) => h('button', { 'aria-describedby': describedby }, 'Данные'),
      }) }).mount('main');
    </script>` : `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Tooltip } from '/packages/react/src/index.js';
      const h = React.createElement;
      ReactDOM.createRoot(document.querySelector('main')).render(h(Tooltip, ${props}, h('button', null, 'Данные')));
    </script>`;
  return `<!doctype html><html class="emcd-fit" dir="${dir}" lang="ru">
    <head><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css"></head>
    <body><main style="position:fixed; ${style}"></main>${loader}</body></html>`;
}

const cases = [
  ['top', 'center', 'top: 10px; left: 10px;', 'bottom'],
  ['bottom', 'center', 'bottom: 10px; right: 10px;', 'top'],
  ['start', 'center', 'top: 125px; left: 10px;', 'right'],
  ['end', 'center', 'bottom: 125px; right: 10px;', 'left'],
  ['top', 'end', 'top: 125px; left: 10px;', 'top'],
  ['bottom', 'start', 'bottom: 125px; right: 10px;', 'bottom'],
];

async function check(page, { framework, dir, placement, arrow, style, side, text }) {
  await page.route('**/tooltip-fixture.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, placement, arrow, style, text) }));
  await page.route('**/packages/vue/src/DsTooltip.vue', route => route.fulfill({ contentType: 'text/javascript', body: vueTooltip }));
  await page.goto(`${base}/tooltip-fixture.html`);
  const trigger = page.getByRole('button', { name: 'Данные' });
  await trigger.waitFor();
  const bubble = page.getByRole('tooltip');
  assert.equal(await bubble.count(), 0);
  await page.keyboard.press('Tab');
  await bubble.waitFor();
  assert.equal(await trigger.getAttribute('aria-describedby'), await bubble.getAttribute('id'));
  const result = await bubble.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const anchor = node.parentElement.querySelector('button').getBoundingClientRect();
    const within = rect.left >= 7 && rect.top >= 7 && rect.right <= innerWidth - 7 && rect.bottom <= innerHeight - 7;
    const side = rect.bottom < anchor.top ? 'top' : rect.top > anchor.bottom ? 'bottom' :
      rect.right < anchor.left ? 'left' : rect.left > anchor.right ? 'right' : 'overlapping';
    const svg = node.querySelector('svg');
    const p = new DOMPoint(13, 7.9).matrixTransform(svg.getScreenCTM());
    const pointsToward = side === 'top' ? p.y >= rect.bottom : side === 'bottom' ? p.y <= rect.top :
      side === 'left' ? p.x >= rect.right : p.x <= rect.left;
    return { within, side, pointsToward, bounds: rect.toJSON() };
  });
  assert.ok(result.within, JSON.stringify(result));
  assert.equal(result.side, side, JSON.stringify(result));
  assert.ok(result.pointsToward, JSON.stringify(result));
  await page.keyboard.press('Escape');
  await bubble.waitFor({ state: 'hidden' });
  assert.ok(await trigger.evaluate(node => document.activeElement === node));
  await page.keyboard.press('Tab');
  await trigger.hover();
  await bubble.waitFor();
  const a = await trigger.boundingBox();
  const b = await bubble.boundingBox();
  const from = [a.x + a.width / 2, a.y + a.height / 2];
  const to = [b.x + b.width / 2, b.y + b.height / 2];
  const axis = side === 'top' || side === 'bottom' ? 1 : 0;
  const gap = { top: (a.y + b.y + b.height) / 2, bottom: (a.y + a.height + b.y) / 2,
    left: (a.x + b.x + b.width) / 2, right: (a.x + a.width + b.x) / 2 }[side];
  const ratio = (gap - from[axis]) / (to[axis] - from[axis]);
  const point = from.map((value, i) => value + (to[i] - value) * ratio);
  await page.mouse.move(...point, { steps: 5 });
  await page.waitForTimeout(200);
  assert.equal(await bubble.isVisible(), true, 'tooltip stays visible across a pause in the gap');
  await page.mouse.move(...to, { steps: 5 });
  assert.ok(await bubble.evaluate(node => {
    const rect = node.getBoundingClientRect();
    return node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  }), 'tooltip itself receives the pointer');
  await page.keyboard.press('Escape');
  await bubble.waitFor({ state: 'hidden' });
  await page.mouse.move(1, 1);
  await trigger.hover();
  await bubble.waitFor();
  if (placement === 'top' && arrow === 'center') {
    await trigger.focus();
    await page.mouse.move(...to, { steps: 5 });
    await page.keyboard.press('Escape');
    await bubble.waitFor({ state: 'hidden' });
    assert.ok(await trigger.evaluate(node => document.activeElement === node));
  }
  await page.mouse.move(1, 1);
  await bubble.waitFor({ state: 'hidden' });
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) {
    const matrix = [...cases, ['start', 'center', 'top: 125px; left: 210px;', dir === 'ltr' ? 'left' : 'right', 'Справка']];
    for (const [placement, arrow, style, side, text] of matrix) {
      const page = await browser.newPage({ viewport: { width: 520, height: 360 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      try {
        await check(page, { framework, dir, placement, arrow, style, side, text });
        assert.deepEqual(errors, []);
        console.log(framework, dir, placement, arrow, side, 'Tooltip — OK');
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
