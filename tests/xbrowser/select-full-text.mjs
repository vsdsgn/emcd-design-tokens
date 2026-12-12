import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const modules = new Map();
const prefix = 'Основная площадка NordicLane2026ExtendedIdentifier с резервным подключением';
const options = [
  { value: 'a', label: `${prefix} — Север`, description: 'Вариант подключения для северной группы' },
  { value: 'off', label: `${prefix} — Недоступно`, disabled: true },
  { value: 'b', label: `${prefix} — Юг`, description: 'Вариант подключения для южной группы' }
];

function fixture(framework, dir, compact) {
  const component = compact ? 'SelectCompact' : 'Select';
  const content = `
    const items = ${JSON.stringify(options)};
    const props = { label: 'Площадка', options: items };
    const fields = selected => [h('div', { id: 'legacy' }, h(${component}, { ...props, ...selected })),
      h('div', { id: 'full' }, h(${component}, { ...props, ...selected, wrapText: true }))];`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { ${component} } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${content}
      ReactDOM.createRoot(document.querySelector('main')).render(h(React.Fragment, null, ...fields({ defaultValue: 'a' })));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h } from 'vue';
      import ${component} from '/packages/vue/src/Ds${component}.vue';
      ${content}
      createApp({ render: () => fields({ modelValue: 'a' }) }).mount('main');
    </script>`;
  return `<!doctype html><html class="emcd-fit" dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <style>main { width: 200px; margin: 90px auto 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; } #legacy, #full { min-width: 0; }</style>
    <main></main>${loader}</html>`;
}

function fits(locator) {
  return locator.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight + 1);
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) {
    for (const compact of [false, true]) for (const touch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 320, height: 430 }, hasTouch: touch, reducedMotion: 'reduce' });
      page.setDefaultTimeout(4500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/select-full-text.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, compact) }));
      await page.route('**/packages/vue/src/*.vue', route => {
        const path = new URL(route.request().url()).pathname;
        if (!modules.has(path)) {
          const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
          assert.deepEqual(errors, []);
          modules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
        }
        return route.fulfill({ contentType: 'text/javascript', body: modules.get(path) });
      });
      await page.goto(`${base}/select-full-text.html`);
      const valueClass = compact ? '.emcd-select-compact__text' : '.emcd-select__value';
      const trigger = page.locator('#full').getByRole(compact ? 'button' : 'combobox');
      const shown = trigger.locator(valueClass);
      await trigger.waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await shown.textContent(), options[0].label);
      assert.ok(await fits(shown), 'Selected text fits the closed control');
      assert.equal(await fits(page.locator(`#legacy ${valueClass}`)), false);
      if (touch) await trigger.tap();
      else await trigger.press('Enter');
      const list = page.getByRole('listbox', { name: 'Площадка' });
      const first = list.getByRole('option', { name: new RegExp(options[0].label) });
      const last = list.getByRole('option', { name: new RegExp(options[2].label) });
      assert.equal(await first.getAttribute('aria-selected'), 'true');
      for (const option of [first, last]) {
        assert.ok(await fits(option.locator('.emcd-menu-item__label')));
        assert.ok(await fits(option.locator('.emcd-menu-item__desc')));
      }
      assert.ok(await list.evaluate(node => {
        const bounds = node.closest('.emcd-menu').getBoundingClientRect();
        return bounds.left >= 0 && bounds.right <= innerWidth + 1 && bounds.top >= 0 && bounds.bottom <= innerHeight + 1;
      }));
      if (touch) await last.tap();
      else {
        await trigger.press('ArrowDown');
        assert.equal(await trigger.getAttribute('aria-activedescendant'), await last.getAttribute('id'));
        assert.ok(await last.evaluate(node => {
          const bounds = node.getBoundingClientRect();
          const listBounds = node.closest('[role="listbox"]').getBoundingClientRect();
          return bounds.top >= listBounds.top - 1 && bounds.bottom <= listBounds.bottom + 1;
        }));
        await trigger.press('Enter');
      }
      await list.waitFor({ state: 'hidden' });
      assert.equal(await shown.textContent(), options[2].label);
      assert.equal(await page.locator('#full').getByRole(compact ? 'button' : 'combobox', { name: new RegExp(options[2].label + '$') }).count(), 1);
      assert.ok(await fits(shown));
      assert.ok(await trigger.evaluate(node => node === document.activeElement));
      const overflow = await page.evaluate(() => ({ width: document.documentElement.scrollWidth,
        outside: [...document.querySelectorAll('main *')].map(node => [node.className, node.getBoundingClientRect().right])
          .filter(([, right]) => right > innerWidth + 1).slice(0, 10) }));
      assert.equal(overflow.width, 320, JSON.stringify(overflow.outside));
      assert.deepEqual(errors, []);
      console.log(framework, dir, compact ? 'SelectCompact' : 'Select', touch ? 'касание' : 'клавиатура', '— OK');
      await page.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
