import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const modules = new Map();
const title = 'Детали площадки и воркера NordicLane2026ExtendedIdentifier на северном участке';

function fixture(framework, dir, platform) {
  const content = `
    const mark = id => { document.getElementById(id).dataset.activated = 'true'; };
    const actionProps = { type: 'link', size: 'm', label: 'Настройки', onClick: () => mark('action') };
    const action = () => ${framework === 'react'
      ? "h(IconButton, { ...actionProps, icon: h(Icon, { name: 'settings' }) })"
      : "h(IconButton, actionProps, { default: () => h(Icon, { name: 'settings' }) })"};
    const props = { level: 'inner', platform, title, onBack: () => mark('back') };
    const bars = [h('div', { id: 'full' }, ${framework === 'react'
      ? "h(TopBar, { ...props, wrapText: true, action: action() })"
      : "h(TopBar, { ...props, wrapText: true }, { action })"}),
      h('div', { id: 'legacy' }, h(TopBar, props))];`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { TopBar, IconButton, Icon } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${content}
      ReactDOM.createRoot(document.querySelector('main')).render(h(React.Fragment, null, ...bars));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h } from 'vue';
      import TopBar from '/packages/vue/src/DsTopBar.vue';
      import IconButton from '/packages/vue/src/DsIconButton.vue';
      import Icon from '/packages/vue/src/DsIcon.vue';
      ${content}
      createApp({ render: () => bars }).mount('main');
    </script>`;
  return `<!doctype html><html class="emcd-fit" dir="${dir}" lang="ru" data-platform="${platform === 'app' ? 'ios' : 'mobile-web'}">
    <meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <main></main><span id="back" hidden></span><span id="action" hidden></span>
    <script>const title = ${JSON.stringify(title)}; const platform = ${JSON.stringify(platform)};</script>${loader}</html>`;
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) {
    for (const platform of ['mobile-web', 'app']) for (const touch of [false, true]) {
      const width = touch ? 320 : 375;
      const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: touch, reducedMotion: 'reduce' });
      page.setDefaultTimeout(4500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/top-bar-full-title.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, platform) }));
      await page.route('**/packages/vue/src/*.vue', route => {
        const path = new URL(route.request().url()).pathname;
        if (!modules.has(path)) {
          const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
          assert.deepEqual(errors, []);
          modules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
        }
        return route.fulfill({ contentType: 'text/javascript', body: modules.get(path) });
      });
      await page.goto(`${base}/top-bar-full-title.html`);
      const full = page.locator('#full');
      const heading = full.getByRole('heading', { name: title, exact: true, level: 1 });
      await heading.waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await heading.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight + 1 &&
        node.clientHeight > parseFloat(getComputedStyle(node).lineHeight)), 'Full title wraps inside TopBar');
      const back = full.getByRole('button', { name: 'Назад', exact: true });
      const action = full.getByRole('button', { name: 'Настройки', exact: true });
      const bounds = await heading.boundingBox();
      const left = await (dir === 'ltr' ? back : action).boundingBox();
      const right = await (dir === 'ltr' ? action : back).boundingBox();
      assert.ok(left.x + left.width <= bounds.x && bounds.x + bounds.width <= right.x);
      assert.ok(left.x >= 0 && right.x + right.width <= width && left.width >= 32 && right.width >= 32);
      assert.ok(await page.locator('#legacy h1').evaluate(node => node.scrollWidth > node.clientWidth));
      if (touch) {
        await back.tap();
        await action.tap();
      } else {
        await page.keyboard.press('Tab');
        assert.ok(await back.evaluate(node => node === document.activeElement));
        await back.press('Enter');
        await page.keyboard.press('Tab');
        assert.ok(await action.evaluate(node => node === document.activeElement));
        await action.press('Space');
      }
      assert.equal(await page.locator('#back').getAttribute('data-activated'), 'true');
      assert.equal(await page.locator('#action').getAttribute('data-activated'), 'true');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.deepEqual(errors, []);
      console.log(framework, platform, dir, width, touch ? 'касание' : 'клавиатура', '— OK');
      await page.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
