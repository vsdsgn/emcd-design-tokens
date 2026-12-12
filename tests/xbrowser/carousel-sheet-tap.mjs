import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const vueModules = new Map();
const layouts = [
  { name: 'close', showClose: true, scrim: true, fullHeight: false, dismissible: true, tap: 'button', swipe: true },
  { name: 'scrim', showClose: false, scrim: true, fullHeight: false, dismissible: true, tap: 'backdrop', swipe: true },
  { name: 'inline', showClose: false, scrim: false, fullHeight: false, dismissible: true, tap: null, swipe: false },
  { name: 'full', showClose: false, scrim: true, fullHeight: true, dismissible: true, tap: null, swipe: false },
  { name: 'explicit', showClose: true, scrim: false, fullHeight: false, dismissible: false, tap: 'button', swipe: false }
];

function fixture(framework, dir, { showClose, scrim, fullHeight, dismissible }) {
  const content = `
    const cards = [1, 2, 3].map(i => h('div', { key: i, style: { minHeight: '80px' } }, 'Карточка ' + i));
    const trigger = (open) => h('button', { type: 'button', onClick: open }, 'Открыть шторку');
    const body = () => h('p', null, 'Тело шторки');`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { PromoCarousel, Sheet } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${content}
      function Fixture() {
        const [open, setOpen] = React.useState(false);
        return h(React.Fragment, null, trigger(() => setOpen(true)), h(PromoCarousel, { slides: cards }),
          h(Sheet, { ...config, open, title: 'Детали', onClose: () => setOpen(false) }, body()));
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import PromoCarousel from '/packages/vue/src/DsPromoCarousel.vue';
      import Sheet from '/packages/vue/src/DsSheet.vue';
      ${content}
      const open = ref(false);
      createApp({ render: () => [trigger(() => { open.value = true; }), h(PromoCarousel, {}, { default: () => cards }),
        h(Sheet, { ...config, open: open.value, title: 'Детали', onClose: () => { open.value = false; } }, { default: body })] }).mount('main');
    </script>`;
  return `<!doctype html><html dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>main { width: 300px; margin: 8px auto; }</style><main></main>
    <script>const config = ${JSON.stringify({ showClose, scrim, fullHeight, dismissible })};</script>${loader}</html>`;
}

async function checkCarousel(page) {
  const carousel = page.getByRole('region', { name: 'Промо' });
  await carousel.waitFor();
  assert.ok(await carousel.getByRole('button').evaluateAll(buttons => {
    const targets = buttons.map(button => button.getBoundingClientRect()).sort((a, b) => a.left - b.left);
    return targets.length === 3 && targets.every((target, i) => target.width >= 24 && target.height >= 24 &&
      (i === 0 || target.left >= targets[i - 1].right));
  }));
  for (const number of [3, 2, 1]) {
    const dot = carousel.getByRole('button', { name: `Слайд ${number} из 3`, exact: true });
    await dot.tap();
    await page.waitForFunction(number => {
      const track = document.querySelector('.emcd-promo-carousel__track');
      const target = track.children[number - 1];
      const tr = track.getBoundingClientRect();
      const sr = target.getBoundingClientRect();
      return sr.left >= tr.left - 1 && sr.right <= tr.right + 1 &&
        document.querySelectorAll('.emcd-page-dot')[number - 1].getAttribute('aria-current') === 'true';
    }, number);
  }
}

async function checkSheet(page, layout) {
  const open = page.getByRole('button', { name: 'Открыть шторку' });
  const panel = page.getByRole('dialog', { name: 'Детали' });
  if (layout.tap) {
    await open.click();
    await panel.waitFor();
    if (layout.tap === 'button') await panel.getByRole('button', { name: 'Закрыть' }).tap();
    else await page.touchscreen.tap(8, 8);
    await panel.waitFor({ state: 'hidden' });
    if (layout.scrim) assert.equal(await open.evaluate(node => node === document.activeElement), true);
  }
  await open.click();
  await panel.waitFor();
  if (!layout.tap) assert.equal(await panel.locator('.emcd-sheet__grabber').count(), 0);
  const bounds = await panel.getByRole('heading', { name: 'Детали' }).boundingBox();
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 130, { steps: 5 });
  await page.mouse.up();
  if (layout.swipe) await panel.waitFor({ state: 'hidden' });
  else assert.equal(await panel.isVisible(), true, `${layout.name}: swipe must not close without an equivalent pointer action`);
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) {
    const page = await browser.newPage({ hasTouch: true, viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    await page.route('**/packages/vue/src/*.vue', route => {
      const path = new URL(route.request().url()).pathname;
      if (!vueModules.has(path)) {
        const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
        assert.deepEqual(errors, []);
        vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
      }
      return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
    });
    await page.route('**/carousel-sheet.html?*', route => {
      const layout = layouts.find(item => item.name === new URL(route.request().url()).searchParams.get('layout'));
      return route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, layout) });
    });
    for (const layout of layouts) {
      await page.goto(`${base}/carousel-sheet.html?layout=${layout.name}`);
      if (layout.name === 'close') await checkCarousel(page);
      await checkSheet(page, layout);
      console.log(framework, dir, layout.name, '— OK');
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
