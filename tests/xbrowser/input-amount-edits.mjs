import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const vueModules = new Map();
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;

function fixture(framework) {
  const loader = framework === 'vue' ? `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import Field from '/packages/vue/src/DsInputAmount.vue';
      const model = ref('12.34');
      createApp({ render: () => [
        h(Field, { label: 'Сумма', modelValue: model.value, 'onUpdate:modelValue': value => { events.push(value); model.value = value; }, rules }),
        h('output', { id: 'model' }, model.value),
        h('button', { onClick: () => { model.value = '20.50'; } }, 'Заменить значение'),
      ] }).mount('main');
    </script>` : `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { InputAmount } from '/packages/react/src/index.js';
      const h = React.createElement;
      function Fixture() {
        const [value, setValue] = React.useState('12.34');
        return h(React.Fragment, null,
          h(InputAmount, { label: 'Сумма', value, onChange: next => { events.push(next); setValue(next); }, rules }),
          h('output', { id: 'model' }, value),
          h('button', { onClick: () => setValue('20.50') }, 'Заменить значение'));
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>`;
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    </head><body><main></main><script>const events = window.events = []; const rules = {decimals: 2};</script>${loader}</body></html>`;
}

async function check(page, framework) {
  await page.route('**/amount-edits.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework) }));
  await page.route('**/packages/vue/src/*.vue', route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!vueModules.has(path)) {
      const { descriptor, errors } = parse(readFileSync(`${ROOT}/${path}`, 'utf8'), { filename: path });
      assert.deepEqual(errors, []);
      vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
    }
    return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
  });
  await page.goto(`${base}/amount-edits.html`);
  const input = page.getByRole('textbox', { name: 'Сумма' });
  const alert = page.getByRole('alert');
  const model = page.locator('#model');
  const assertState = async (value, error, eventCount) => {
    assert.equal(await input.inputValue(), value);
    assert.equal(await model.textContent(), value);
    assert.equal(await page.evaluate(() => window.events.length), eventCount);
    if (error) {
      assert.equal(await alert.textContent(), error);
      assert.equal(await input.getAttribute('aria-invalid'), 'true');
      assert.ok((await input.getAttribute('aria-describedby')).split(' ').includes(await alert.getAttribute('id')));
      assert.ok(await input.evaluate(node => node === document.activeElement));
    } else {
      assert.equal(await alert.count(), 0);
      assert.equal(await input.getAttribute('aria-invalid'), null);
    }
  };
  const replace = async () => { await input.focus(); await input.press('ControlOrMeta+a'); };
  const paste = async (value) => {
    await page.evaluate(next => navigator.clipboard.writeText(next), value);
    await replace();
    await input.press('ControlOrMeta+v');
  };

  await input.press('End');
  await page.keyboard.insertText('5');
  await assertState('12.34', 'Не больше 2 знаков после запятой', 0);
  await replace();
  await page.keyboard.insertText('-12.34');
  await assertState('12.34', 'Сумма — только число', 0);
  await paste('12.34 USDT');
  await assertState('12.34', 'Сумма — только число', 0);
  await paste('0.123');
  await assertState('0.123', 'Не больше 2 знаков после запятой', 1);
  await paste('12,30');
  await assertState('12,30', null, 2);
  await input.press('End');
  await page.keyboard.insertText('0');
  await assertState('12,30', 'Не больше 2 знаков после запятой', 2);
  await page.getByRole('button', { name: 'Заменить значение' }).click();
  await assertState('20.50', null, 2);
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await check(page, framework);
      assert.deepEqual(errors, []);
      console.log(framework, 'набор, вставка, обновление модели и фокус Input amount — OK');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
