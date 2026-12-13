import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const vueModules = new Map();
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;

function fixture(framework, dir, search) {
  const shell = `
    const options = Array.from({ length: 20 }, (_, i) => 'Монета ' + String(i + 1).padStart(2, '0') + ' · Длинное имя актива');
    const items = (query, selected, toggle) => options.filter(label => label.includes(query)).map(label => ({
      key: label, label, selected: selected.includes(label), showSelection: true, onClick: () => toggle(label)
    }));
    const update = (list, label) => list.includes(label) ? list.filter(item => item !== label) : [...list, label];`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Menu, MenuItem } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${shell}
      function Fixture() {
        const anchorRef = React.useRef(null);
        const [open, setOpen] = React.useState(false);
        const [query, setQuery] = React.useState('');
        const [selected, setSelected] = React.useState([]);
        const [anchored, setAnchored] = React.useState(true);
        return h(React.Fragment, null,
          h('button', { id: 'anchor', ref: anchorRef, onClick: () => setOpen(!open) }, 'Выбрать монеты'),
          open && h(Menu, { anchorRef: anchored ? anchorRef : undefined, role: 'listbox', label: 'Монеты', multiple: true, search, onSearch: setQuery },
            items(query, selected, label => setSelected(update(selected, label))).map(option => h(MenuItem, option))),
          open && h('button', { className: 'detach', onClick: () => setAnchored(false) }, 'Убрать якорь'));
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import Menu from '/packages/vue/src/DsMenu.vue';
      import MenuItem from '/packages/vue/src/DsMenuItem.vue';
      ${shell}
      const anchor = ref(null), open = ref(false), query = ref(''), selected = ref([]), anchored = ref(true);
      createApp({ render: () => [h('button', { id: 'anchor', ref: anchor, onClick: () => { open.value = !open.value; } }, 'Выбрать монеты'),
        open.value && h(Menu, { anchor: anchored.value ? anchor.value : undefined, role: 'listbox', label: 'Монеты', multiple: true, search, onSearch: value => { query.value = value; } },
          { default: () => items(query.value, selected.value, label => { selected.value = update(selected.value, label); }).map(option => h(MenuItem, option)) }),
        open.value && h('button', { class: 'detach', onClick: () => { anchored.value = false; } }, 'Убрать якорь')] }).mount('main');
    </script>`;
  return `<!doctype html><html lang="ru" dir="${dir}"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>main { position: fixed; inset-inline-end: 4px; bottom: 4px; } #anchor { block-size: 30px; }
    .detach { position: fixed; inset-inline-start: 4px; bottom: 4px; }
    </style><main></main><script>const search = ${search};</script>${loader}</html>`;
}

async function checkMenu(page, search) {
  const anchor = page.getByRole('button', { name: 'Выбрать монеты' });
  const list = page.getByRole('listbox', { name: 'Монеты' });
  await anchor.click();
  assert.equal(await list.getAttribute('aria-multiselectable'), 'true');
  const geometry = () => list.evaluate(node => {
    const panel = node.parentElement.getBoundingClientRect();
    const anchor = document.querySelector('#anchor').getBoundingClientRect();
    return {
      within: panel.left >= 7 && panel.top >= 7 && panel.right <= document.documentElement.clientWidth - 7 && panel.bottom <= anchor.top - 3,
      scrolls: node.scrollHeight > node.clientHeight, visible: node.clientHeight > 0, outerScroll: node.parentElement.scrollHeight > node.parentElement.clientHeight
    };
  });
  assert.deepEqual(await geometry(), { within: true, scrolls: true, visible: true, outerScroll: false });
  const input = page.getByRole('textbox', { name: 'Поиск' });
  if (search) {
    await input.fill('03');
    assert.equal(await list.getByRole('option').count(), 1);
    await list.getByRole('option').click();
    await input.fill('');
    assert.equal(await list.getByRole('option').count(), 20);
    assert.equal(await list.getByRole('option', { name: /^Монета 03/ }).getAttribute('aria-selected'), 'true');
  } else {
    await list.getByRole('option').nth(1).click();
  }
  await list.getByRole('option').last().click();
  assert.equal(await list.getByRole('option', { selected: true }).count(), 2);
  assert.ok(await list.evaluate(node => node.scrollTop > 0));
  if (search) assert.ok(await input.evaluate(node => node.getBoundingClientRect().top >= 7));
  await page.setViewportSize({ width: 190, height: 94 });
  await page.waitForFunction(() => document.querySelector('.emcd-menu').getBoundingClientRect().right < 184);
  const small = await geometry();
  assert.equal(small.within, true, JSON.stringify(small));
  if (search) assert.equal(small.outerScroll, true, JSON.stringify(small));
  await page.getByRole('button', { name: 'Убрать якорь' }).press('Enter');
  await page.waitForFunction(() => document.querySelector('.emcd-menu').style.position === '');
  assert.equal(await list.evaluate(node => node.style.maxHeight), '');
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) for (const search of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 300, height: 224 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/anchored-menu.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, search) }));
    await page.route('**/packages/vue/src/*.vue', route => {
      const path = new URL(route.request().url()).pathname;
      if (!vueModules.has(path)) {
        const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
        assert.deepEqual(errors, []);
        vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
      }
      return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
    });
    await page.goto(`${base}/anchored-menu.html`);
    await checkMenu(page, search);
    assert.deepEqual(errors, []);
    console.log(framework, dir, search ? 'поиск и выбор' : 'выбор', '— OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
