import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const fixtures = [
  { id: 'single', label: 'Доля', min: 0.1, max: 1, step: 0.2 },
  { id: 'range', label: 'Диапазон', type: 'range', min: 0, max: 100, step: 5 },
  { id: 'disabled', label: 'Недоступно', disabled: true },
  { id: 'compact', label: 'Компактная шкала', size: 's', steps: 5 }
];

function fixture(framework, dir) {
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Slider } from '/packages/react/src/index.js';
      function Case({item, initial}) {
        const [value, set] = React.useState(initial);
        return React.createElement(Slider, { ...item, value, onChange: next => { events[item.id].push(next); set(next); } });
      }
      ReactDOM.createRoot(document.querySelector('main')).render(items.map((item, i) => React.createElement(Case, { key: item.id, item, initial: values[i] })));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import Slider from '/packages/vue/src/DsSlider.vue';
      const model = ref(values);
      createApp({ render: () => items.map((item, i) => h(Slider, { ...item, modelValue: model.value[i],
        'onUpdate:modelValue': next => { events[item.id].push(next); model.value[i] = next; } })) }).mount('main');
    </script>`;
  return `<!doctype html><html dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>main { width: 280px; display: grid; gap: 24px; margin: 20px; }</style><main></main>
    <script>const items = ${JSON.stringify(fixtures)}; const values = [0.1, [20, 70], 0, 0];
    const events = window.events = { single: [], range: [], disabled: [], compact: [] };</script>${loader}</html>`;
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const path = '/packages/vue/src/DsSlider.vue';
  const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
  assert.deepEqual(errors, []);
  const vue = compileScript(descriptor, { id: 'slider', inlineTemplate: true, isProd: true }).content;
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) for (const hasTouch of [false, true]) {
    const page = await browser.newPage({ hasTouch, viewport: { width: 320, height: 568 } });
    page.setDefaultTimeout(4500);
    await page.route('**/slider-track.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir) }));
    await page.route(`**${path}`, route => route.fulfill({ contentType: 'text/javascript', body: vue }));
    await page.goto(`${base}/slider-track.html`);
    const point = async (id, position, radius = 9) => {
      const track = page.locator(`#${id} .emcd-slider__track`);
      const bounds = await track.boundingBox();
      return [bounds.x + radius + (bounds.width - 2 * radius) * (dir === 'rtl' ? 1 - position : position),
        bounds.y + bounds.height / 2];
    };
    const tap = async (id, position, radius) => {
      const [x, y] = await point(id, position, radius);
      await (hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    };
    const single = page.getByRole('slider', { name: 'Доля', exact: true });
    await single.waitFor();
    await tap('single', 0.7);
    assert.equal(await single.inputValue(), '0.7');
    assert.equal(await single.evaluate(node => node === document.activeElement), true);
    assert.ok(await page.locator('#single .emcd-slider__fill').evaluate(node => {
      const fill = node.getBoundingClientRect();
      const track = node.parentElement.getBoundingClientRect();
      const rtl = getComputedStyle(node).direction === 'rtl';
      return Math.abs(rtl ? fill.right - track.right : fill.left - track.left) < 1;
    }));
    await single.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
    assert.equal(await single.inputValue(), '0.9');
    await tap('single', 0.98);
    const low = page.getByRole('slider', { name: 'Диапазон: От' });
    const high = page.getByRole('slider', { name: 'Диапазон: До' });
    await tap('range', 0.4);
    assert.equal(await low.inputValue(), '40');
    assert.equal(await low.evaluate(node => node === document.activeElement), true);
    await tap('range', 0.9);
    assert.equal(await high.inputValue(), '90');
    assert.equal(await high.evaluate(node => node === document.activeElement), true);
    await tap('disabled', 0.6);
    const compact = page.getByRole('slider', { name: 'Компактная шкала' });
    await tap('compact', 0.75, 6);
    assert.equal(await compact.inputValue(), '75');
    assert.deepEqual(await page.evaluate(() => window.events), { single: [0.7, 0.9], range: [[40, 70], [40, 90]], disabled: [], compact: [75] });
    if (!hasTouch) {
      await page.mouse.move(...await point('range', 0.4));
      await page.mouse.down();
      await page.mouse.move(...await point('range', 0.6));
      await page.mouse.up();
      assert.equal(await low.inputValue(), '60');
      assert.equal(await high.inputValue(), '90');
      assert.deepEqual(await page.evaluate(() => window.events.range), [[40, 70], [40, 90], [60, 90]]);
    }
    console.log(framework, dir, hasTouch ? 'touch' : 'mouse', '— OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
