import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const vueModules = new Map();

function fixture(framework, dir, edge) {
  const items = ['Пул', ...Array.from({ length: 8 }, (_, i) => `Уровень ${i + 1} · Настройки майнинга`), 'Ферма', 'История']
    .map((label, i) => ({ label, href: `#level-${i}` }));
  items[1].disabled = true;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Breadcrumbs } from '/packages/react/src/index.js';
      ReactDOM.createRoot(document.querySelector('main')).render(React.createElement(Breadcrumbs, { items }));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h } from 'vue';
      import Breadcrumbs from '/packages/vue/src/DsBreadcrumbs.vue';
      createApp({ render: () => h(Breadcrumbs, { items }) }).mount('main');
    </script>`;
  const oppositeEdge = edge === 'left' ? 'left: 5px' : 'right: 5px';
  return `<!doctype html><html dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>body { min-height: 1400px; } main { position: absolute; top: calc(100vh - 32px); ${oppositeEdge}; width: 140px; }
    </style><main></main><script>const items = ${JSON.stringify(items)};</script>${loader}</html>`;
}

async function checkMenu(page) {
  const trigger = page.getByRole('button', { name: 'Показать скрытые уровни' });
  await trigger.press('Enter');
  const menu = page.getByRole('menu');
  const options = menu.getByRole('menuitem');
  const geometry = () => menu.evaluate(list => {
    const panel = list.parentElement.getBoundingClientRect();
    const trigger = document.querySelector('[aria-haspopup=menu]').getBoundingClientRect();
    return {
      left: panel.left, right: panel.right, top: panel.top, bottom: panel.bottom, anchorTop: trigger.top, anchorBottom: trigger.bottom,
      width: document.documentElement.clientWidth, height: document.documentElement.clientHeight,
      scrolls: list.scrollHeight > list.clientHeight, listHeight: list.clientHeight
    };
  });
  const fits = bounds => bounds.left >= 7 && bounds.top >= 7 && bounds.right <= bounds.width - 7 && bounds.bottom <= bounds.height - 7;
  let bounds = await geometry();
  assert.ok(fits(bounds) && bounds.bottom < bounds.anchorTop && bounds.scrolls, JSON.stringify(bounds));
  assert.equal(await options.nth(1).evaluate(node => document.activeElement === node), true);
  await page.keyboard.press('End');
  assert.equal(await options.last().evaluate(node => document.activeElement === node), true);
  assert.ok(await options.last().evaluate(node => node.getBoundingClientRect().bottom <= node.parentElement.getBoundingClientRect().bottom + 1));
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(node => document.activeElement === node), true);
  await trigger.press('ArrowDown');
  await menu.waitFor();
  await page.evaluate(() => window.scrollBy(0, 178));
  await page.waitForFunction(() => document.querySelector('[role=menu]').getBoundingClientRect().top > document.querySelector('[aria-haspopup=menu]').getBoundingClientRect().bottom);
  bounds = await geometry();
  assert.ok(fits(bounds) && bounds.top > bounds.anchorBottom && bounds.listHeight > 0, JSON.stringify(bounds));
  await page.evaluate(() => window.scrollBy(0, 170));
  await menu.waitFor({ state: 'hidden' });
  await page.evaluate(() => window.scrollBy(0, -170));
  await menu.waitFor();
  assert.ok(fits(await geometry()));
  await options.nth(1).click();
  await page.waitForURL(/#level-2$/);
  await menu.waitFor({ state: 'hidden' });
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) for (const edge of ['left', 'right']) {
    const page = await browser.newPage({ viewport: { width: 260, height: 224 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/breadcrumbs-menu.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, edge) }));
    await page.route('**/packages/vue/src/*.vue', route => {
      const path = new URL(route.request().url()).pathname;
      if (!vueModules.has(path)) {
        const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
        assert.deepEqual(errors, []);
        vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
      }
      return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
    });
    await page.goto(`${base}/breadcrumbs-menu.html`);
    await checkMenu(page);
    assert.deepEqual(errors, []);
    console.log(framework, dir, edge, '— OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
