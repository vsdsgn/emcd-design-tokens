import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, firefox, webkit } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const source = (path) => readFileSync(`${ROOT}/${path}`, 'utf8');
const vueModules = new Map();
const engine = process.argv.find(arg => arg.startsWith('--browser='))?.slice(10) ?? 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
if (!browserType) throw new Error(`Unknown browser: ${engine}`);
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;

function fixture(framework, dir, inModal) {
  const loader = framework === 'vue' ? `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import Modal from '/packages/vue/src/DsModal.vue';
      import Select from '/packages/vue/src/DsSelect.vue';
      const open = ref(false);
      createApp({ render: () => ${inModal ? `[
        h('button', { onClick: () => { open.value = true; } }, 'Настройки'),
        h(Modal, { open: open.value, title: 'Параметры', onClose: () => { open.value = false; } }, {
          default: () => [spacer(h, 184), h(Select, { label: 'Монета', options }), spacer(h, 126)],
          footer: () => h('button', 'Сохранить'),
        }),
      ]` : "h(Select, { label: 'Монета', options })"} }).mount('main');
    </script>` : `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Modal, Select } from '/packages/react/src/index.js';
      const h = React.createElement;
      function Fixture() {
        const [open, setOpen] = React.useState(false);
        return ${inModal ? `h(React.Fragment, null,
          h('button', { onClick: () => setOpen(true) }, 'Настройки'),
          h(Modal, { open, title: 'Параметры', onClose: () => setOpen(false), actions: h('button', null, 'Сохранить') },
            spacer(h, 184), h(Select, { label: 'Монета', options }), spacer(h, 126)))` : "h(Select, { label: 'Монета', options })"};
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>`;
  return `<!doctype html><html class="emcd-fit" dir="${dir}" lang="ru">
    <head><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css"></head>
    <body><main${inModal ? '' : ' style="position:fixed;right:4px;bottom:4px;width:240px"'}></main>
    <script>
      const options = Array.from({length: 8}, (_, i) => ({value: i + 1, label: 'Монета ' + (i + 1)}));
      const spacer = (h, height) => h('div', { style: { height: height + 'px', flex: 'none' } });
    </script>${loader}</body></html>`;
}

async function load(page, framework, dir, inModal) {
  await page.route('**/select-modal-fixture.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, inModal) }));
  await page.route('**/packages/vue/src/*.vue', route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!vueModules.has(path)) {
      const { descriptor, errors } = parse(source(path), { filename: path });
      assert.deepEqual(errors, []);
      vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
    }
    return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
  });
  await page.goto(`${base}/select-modal-fixture.html`);
}

async function check(page, framework, dir) {
  await load(page, framework, dir, true);
  const opener = page.getByRole('button', { name: 'Настройки' });
  const dialog = page.getByRole('dialog');
  const select = dialog.getByRole('combobox');
  const list = dialog.getByRole('listbox');
  const menu = dialog.locator('.emcd-select__menu');
  const focused = (locator) => locator.evaluate(node => document.activeElement === node);
  await opener.press('Enter');
  await select.press('Enter');
  assert.equal(await list.count(), 1);
  assert.equal(await select.getAttribute('aria-controls'), await list.getAttribute('id'));
  const hit = await list.getByRole('option').first().evaluate(node => {
    const rect = node.getBoundingClientRect();
    const target = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return target != null && node.contains(target);
  });
  assert.ok(hit, 'the top option is reachable outside the clipped body');
  await list.getByRole('option', { name: 'Монета 2' }).click();
  assert.match(await select.innerText(), /Монета 2/);
  assert.ok(await focused(select));

  await select.press('Enter');
  const original = await select.boundingBox();
  await dialog.locator('.emcd-modal__body').evaluate(node => { node.scrollTop += 46; });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const anchor = await select.boundingBox();
  const shifted = await menu.boundingBox();
  assert.ok(original && anchor && shifted && Math.abs(original.y - anchor.y) > 10, 'the scroll container moves the anchor');
  const gap = Math.max(anchor.y - shifted.y - shifted.height, shifted.y - anchor.y - anchor.height);
  assert.ok(gap >= 3 && gap <= 5, `list follows the anchor when the dialog scrolls (gap: ${gap})`);
  assert.ok(shifted.x >= 7 && shifted.x + shifted.width <= 613 && shifted.y >= 7 && shifted.y + shifted.height <= 473,
    'list stays in the viewport while following the select');
  await select.press('End');
  assert.equal(await select.getAttribute('aria-activedescendant'), await list.getByRole('option').last().getAttribute('id'));
  assert.ok(await list.evaluate(node => node.scrollTop > 0), 'keyboard navigation reveals the active option');
  await select.press('Enter');
  assert.match(await select.innerText(), /Монета 8/);
  assert.ok(await focused(select));

  await select.press('Enter');
  await select.press('Escape');
  assert.equal(await list.count(), 0);
  assert.equal(await dialog.count(), 1);
  assert.ok(await focused(select));
  await select.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await focused(opener));
}

async function checkOnPage(page, framework, dir) {
  await load(page, framework, dir, false);
  const field = page.getByRole('combobox');
  const list = page.getByRole('listbox');
  const menu = page.locator('.emcd-select__menu');
  await field.press('Enter');
  const anchor = await field.boundingBox();
  const bounds = await menu.boundingBox();
  assert.ok(anchor && bounds && bounds.x >= 7 && bounds.x + bounds.width <= 613 &&
    bounds.y >= 7 && bounds.y + bounds.height < anchor.y, `list at the lower edge: ${JSON.stringify(bounds)}`);
  await list.getByRole('option', { name: 'Монета 2' }).click();
  assert.match(await field.innerText(), /Монета 2/);
  assert.ok(await field.evaluate(node => node === document.activeElement));
  await field.press('Enter');
  await page.setViewportSize({ width: 420, height: 300 });
  await field.press('End');
  assert.ok(await list.evaluate(node => node.scrollTop > 0));
  await field.press('Enter');
  assert.match(await field.innerText(), /Монета 8/);
  await field.press('Enter');
  await field.press('Escape');
  await list.waitFor({ state: 'hidden' });
  assert.ok(await field.evaluate(node => node === document.activeElement));
}

let browser;
try {
  browser = await browserType.launch(engine === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ viewport: { width: 620, height: 480 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await check(page, framework, dir);
      assert.deepEqual(errors, []);
      console.log(engine, framework, dir, 'Select внутри Modal — OK');
    } finally {
      await page.close();
    }
    const standalone = await browser.newPage({ viewport: { width: 620, height: 480 }, reducedMotion: 'reduce' });
    standalone.setDefaultTimeout(5000);
    try {
      await checkOnPage(standalone, framework, dir);
      console.log(engine, framework, dir, 'Select у края страницы — OK');
    } finally {
      await standalone.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
