import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const modules = new Map();
const title = 'Выгрузка для площадки NordicLane2026ExtendedIdentifier готова, откройте историю, чтобы скачать файл';

function fixture(framework, dir) {
  const content = `
    const props = { layout: 'snack', title };
    const nodes = [h('button', { id: 'outside', type: 'button' }, 'Открыть историю'),
      h(Toast, { ...props, tone: 'warning', id: 'timed', wrapText: true, duration: 1200, actions: true,
        actionLabel: 'Открыть', onAction: () => { document.getElementById('outside').dataset.activated = 'true'; } }),
      h(Toast, { ...props, id: 'legacy', duration: 0 })];`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Toast } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${content}
      ReactDOM.createRoot(document.querySelector('main')).render(h(React.Fragment, null, ...nodes));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h } from 'vue';
      import Toast from '/packages/vue/src/DsToast.vue';
      ${content}
      createApp({ render: () => nodes }).mount('main');
    </script>`;
  return `<!doctype html><html class="emcd-fit" dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <main></main><script>const title = ${JSON.stringify(title)};</script>${loader}</html>`;
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) for (const touch of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 }, hasTouch: touch, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install({ time: new Date('2026-12-12T12:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-12T12:00:00.100Z'));
    await page.route('**/toast-full-text.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir) }));
    await page.route('**/packages/vue/src/*.vue', route => {
      const path = new URL(route.request().url()).pathname;
      if (!modules.has(path)) {
        const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
        assert.deepEqual(errors, []);
        modules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
      }
      return route.fulfill({ contentType: 'text/javascript', body: modules.get(path) });
    });
    await page.goto(`${base}/toast-full-text.html`);
    const snack = page.getByRole('alert');
    const text = snack.getByText(title, { exact: true });
    const action = snack.getByRole('button', { name: 'Открыть', exact: true });
    const outside = page.locator('#outside');
    await text.waitFor();
    assert.equal(await snack.getAttribute('aria-live'), 'assertive');
    assert.ok(await text.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight + 1 &&
      node.clientHeight > parseFloat(getComputedStyle(node).lineHeight)), 'Long Snack text wraps fully');
    const ts = await text.boundingBox();
    const as = await action.boundingBox();
    assert.ok(dir === 'rtl' ? as.x + as.width <= ts.x : ts.x + ts.width <= as.x);
    const legacy = page.getByRole('status');
    assert.equal(await legacy.getAttribute('aria-live'), 'polite');
    assert.ok(await legacy.locator('.emcd-toast__title').evaluate(node => node.scrollWidth > node.clientWidth));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

    if (touch) {
      await action.tap();
      await outside.focus();
    } else {
      await outside.focus();
      await page.clock.runFor(300);
      await page.keyboard.press('Tab');
      assert.ok(await action.evaluate(node => node === document.activeElement));
      await text.hover();
      await page.mouse.move(0, 0);
      await page.clock.runFor(1300);
      assert.ok(await snack.isVisible(), 'Pointer leaving must not end a focus pause');
      await action.press('Enter');
      await text.hover();
      await outside.focus();
      await page.clock.runFor(1300);
      assert.ok(await snack.isVisible(), 'Focus leaving must not end a hover pause');
      await page.mouse.move(0, 0);
      await page.clock.runFor(800);
      assert.ok(await snack.isVisible(), 'Remaining time is preserved after both pauses');
    }
    assert.equal(await outside.getAttribute('data-activated'), 'true');
    await page.clock.runFor(1300);
    await snack.waitFor({ state: 'hidden' });
    assert.ok(await legacy.isVisible());
    assert.deepEqual(errors, []);
    console.log(framework, dir, touch ? 'касание' : 'клавиатура и указатель', '— OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
