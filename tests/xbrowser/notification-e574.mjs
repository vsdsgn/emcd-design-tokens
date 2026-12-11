import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const require = createRequire(new URL('../code/package.json', import.meta.url));
const { parse, compileScript } = require('@vue/compiler-sfc');
const source = path => readFileSync(`${ROOT}/${path}`, 'utf8');
const react = source('packages/react/src/index.js').replace("import * as React from 'react';", 'const React = window.React;');
const vueModules = new Map();
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;

function fixture(framework) {
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="module">
      import { Notification, Icon } from '/notification-react.mjs';
      const root = ReactDOM.createRoot(document.querySelector('main'));
      function Demo() {
        const [status, setStatus] = React.useState('unread');
        return React.createElement(Notification, props(status, setStatus, React.createElement(Icon, { name:'bell' })));
      }
      root.render(React.createElement(Demo));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import Notification from '/packages/vue/src/DsNotification.vue';
      import Icon from '/packages/vue/src/DsIcon.vue';
      const status = ref('unread');
      createApp({ render: () => h(Notification, props(status.value, value => { status.value = value; }),
        { leading: () => h(Icon, { name:'bell' }) }) }).mount('main');
    </script>`;
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8">
    <link rel="stylesheet" href="/build/css/index.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>body { background: var(--surface-level-0); } main { inline-size: var(--test-width); margin-block: 24px; }</style></head>
    <body><button id="start">Начало</button><main></main><button id="end">Конец</button><div id="detail" hidden></div>
    <script>
      const events = window.events = [];
      function props(status, setStatus, leading) { return {
        label: 'Выплата отправлена', description: '0.00500000 BTC зачислены на баланс', time: '5 окт, 09:25',
        actions: 'both', status, leading, href: location.search.includes('button') ? undefined : '#detail',
        onOpen: event => { events.push('open'); if (window.cancelOpen) event.preventDefault(); },
        onRead: () => { events.push('read'); setStatus('read'); }, onAction: () => events.push('action'), onDismiss: () => events.push('dismiss'),
      }; }
    </script>${loader}</body></html>`;
}

async function installRoutes(page, framework) {
  await page.route('**/notification-fixture.html*', route => route.fulfill({ contentType: 'text/html', body: fixture(framework) }));
  await page.route('**/notification-react.mjs', route => route.fulfill({ contentType: 'text/javascript', body: react }));
  await page.route('**/packages/vue/src/*.vue', route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!vueModules.has(path)) {
      const { descriptor, errors } = parse(source(path), { filename: path });
      assert.deepEqual(errors, []);
      vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
    }
    return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
  });
}

async function check(page, { width, theme, dir, button, scale }) {
  await page.addInitScript(({ width, theme, dir, scale }) => document.addEventListener('DOMContentLoaded', () => {
    Object.assign(document.documentElement.dataset, { theme, brand: 'emcd', platform: 'web', style: 'base' });
    document.documentElement.dir = dir;
    document.documentElement.style.setProperty('--test-width', `${width}px`);
    document.documentElement.style.fontSize = `${scale}%`;
  }), { width, theme, dir, scale });
  await page.goto(`${base}/notification-fixture.html${button ? '?button' : ''}`);
  const role = button ? 'button' : 'link';
  const unread = page.getByRole(role, { name: 'Выплата отправлена Непрочитано', exact: true });
  const entry = page.locator('.emcd-notification');
  const action = page.getByRole('button', { name: 'Открыть', exact: true });
  const dismiss = page.getByRole('button', { name: 'Скрыть уведомление', exact: true });
  const state = () => page.evaluate(() => ({ events: window.events, hash: location.hash }));
  await unread.waitFor();
  assert.ok(await entry.evaluate(root => {
    const rect = root.getBoundingClientRect();
    const title = root.querySelector('.emcd-notification__label').getBoundingClientRect();
    const actions = root.querySelector('.emcd-notification__actions').getBoundingClientRect();
    const meta = root.querySelector('.emcd-notification__meta').getBoundingClientRect();
    return rect.width <= 400 && title.width > 0 && actions.top < meta.top && actions.left >= rect.left && actions.right <= rect.right &&
      (getComputedStyle(root).direction === 'rtl' ? actions.right <= title.left : title.right <= actions.left);
  }));
  await page.locator('#start').focus();
  for (const target of [unread, action, dismiss, page.locator('#end')]) {
    await page.keyboard.press('Tab');
    assert.ok(await target.evaluate(node => node === document.activeElement));
  }
  await action.press('Enter');
  await dismiss.press('Space');
  await action.click();
  await dismiss.click();
  assert.deepEqual(await state(), { events: ['action', 'dismiss', 'action', 'dismiss'], hash: '' });
  await page.evaluate(() => { window.cancelOpen = true; });
  await unread.press('Enter');
  assert.deepEqual(await state(), { events: ['action', 'dismiss', 'action', 'dismiss', 'open'], hash: '' });
  await unread.waitFor();
  await page.evaluate(() => { window.cancelOpen = false; });
  const hit = await entry.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.bottom - 4;
    return { x, y, mainTarget: !!document.elementFromPoint(x, y)?.closest('.emcd-notification__main') };
  });
  assert.ok(hit.mainTarget, 'the padded card area belongs to the primary target');
  await page.mouse.click(hit.x, hit.y);
  const read = page.getByRole(role, { name: 'Выплата отправлена', exact: true });
  await read.waitFor();
  assert.equal(await entry.locator('.emcd-notification__dot').count(), 0);
  await read.press(button ? 'Space' : 'Enter');
  assert.deepEqual(await state(), { events: ['action', 'dismiss', 'action', 'dismiss', 'open', 'open', 'read', 'open'], hash: button ? '' : '#detail' });
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const cases = [280, 400].flatMap(width => ['light', 'dark'].flatMap(theme =>
    ['ltr', 'rtl'].map(dir => ({ width, theme, dir, scale: 100 }))));
  cases.push({ width: 400, theme: 'dark', dir: 'rtl', scale: 200 });
  for (const framework of ['react', 'vue']) for (const { width, theme, dir, scale } of cases) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await installRoutes(page, framework);
    await check(page, { width, theme, dir, button: dir === 'rtl', scale });
    assert.deepEqual(errors, []);
    console.log(framework, width, theme, dir, `${scale}%`, 'Notification — OK');
    await page.close();
  }
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}
