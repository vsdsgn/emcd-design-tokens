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
  const content = `
    const title = 'Данные обновлены';
    const card = (tone, state) => h(StatCard, { key: tone, id: 'stat-' + tone, label: 'Хешрейт', value: '42', tone, state, info: false });
    const palette = state => [
      ...['neutral', 'success', 'warning', 'danger'].map(tone => card(tone, state)),
      h(ChartMetric, { id: 'chart-default', label: 'Текущий хешрейт', value: '42', tone: 'default', icon: true }),
      h(ChartMetric, { id: 'chart-neutral', label: 'Текущий хешрейт', value: '42', tone: 'neutral', icon: true }),
      h(Status, { id: 'info-status', tone: 'info', label: title }),
      h(Toast, { id: 'info-toast', tone: 'info', title, duration: 0, close: false }),
      h(Badge, { id: 'accent-badge', tone: 'accent', label: title }),
      h(Suggest, { id: 'accent-suggest', tone: 'accent', title, close: false, primaryAction: false })
    ];`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { StatCard, ChartMetric, Status, Toast, Badge, Suggest } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${content}
      function Fixture() {
        const [state, setState] = React.useState('skeleton');
        return h(React.Fragment, null, h('button', { onClick: () => setState('default') }, 'Загрузить показатели'), ...palette(state));
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import StatCard from '/packages/vue/src/DsStatCard.vue';
      import ChartMetric from '/packages/vue/src/DsChartMetric.vue';
      import Status from '/packages/vue/src/DsStatus.vue';
      import Toast from '/packages/vue/src/DsToast.vue';
      import Badge from '/packages/vue/src/DsBadge.vue';
      import Suggest from '/packages/vue/src/DsSuggest.vue';
      ${content}
      const state = ref('skeleton');
      createApp({ render: () => [h('button', { onClick: () => { state.value = 'default'; } }, 'Загрузить показатели'), ...palette(state.value)] }).mount('main');
    </script>`;
  return `<!doctype html><html lang="ru" data-brand="emcd" data-theme="light">
    <meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/index.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <main></main>${loader}</html>`;
}

async function palette(page) {
  return page.evaluate(() => {
    const color = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
    const chip = document.createElement('span');
    document.body.append(chip);
    const token = name => { chip.style.color = `var(--${name})`; return getComputedStyle(chip).color; };
    const brand = token('brand-accent-solid');
    const primary = token('text-primary');
    const checked = {
      stats: Object.fromEntries(['success', 'warning', 'danger'].map(tone => {
        return [tone, { background: color(`#stat-${tone}`, 'backgroundColor'), expected: token(`status-${tone}-subtle`) }];
      })),
      neutral: color('#stat-neutral', 'backgroundColor'),
      aliases: [color('#chart-default .emcd-chart-metric__value', 'color'), color('#chart-neutral .emcd-chart-metric__value', 'color'), primary],
      info: [color('#info-status .emcd-status__dot', 'backgroundColor'), color('#info-toast circle', 'fill'), brand],
      badge: [color('#accent-badge', 'backgroundColor'), token('accent-subtle')],
      suggest: [color('#accent-suggest .emcd-suggest__leading', 'color'), token('icon-info'), token('icon-accent')]
    };
    chip.remove();
    return checked;
  });
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/semantic-tones.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework) }));
    await page.route('**/packages/vue/src/*.vue', route => {
      const path = new URL(route.request().url()).pathname;
      if (!vueModules.has(path)) {
        const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
        assert.deepEqual(errors, []);
        vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
      }
      return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
    });
    for (const brand of ['emcd', 'geometria', 'wl-default']) for (const theme of ['light', 'dark']) {
      await page.goto(`${base}/semantic-tones.html`);
      await page.locator('#stat-neutral').waitFor();
      await page.locator('html').evaluate((node, { brand, theme }) => Object.assign(node.dataset, { brand, theme }), { brand, theme });
      const before = await palette(page);
      assert.ok(Object.values(before.stats).every(({ background }) => background === before.neutral));
      assert.ok(before.aliases.every(color => color === before.aliases[0]));
      assert.ok(before.info.every(color => color === before.info[0]));
      assert.equal(before.badge[0], before.badge[1]);
      assert.ok(before.suggest.every(color => color === before.suggest[0]));
      await page.getByRole('button', { name: 'Загрузить показатели' }).press('Enter');
      await page.locator('#stat-warning .emcd-stat__value').waitFor();
      const after = await palette(page);
      assert.ok(Object.values(after.stats).every(({ background, expected }) => background === expected && background !== after.neutral));
      assert.deepEqual(errors, []);
      console.log(framework, brand, theme, '— OK');
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
