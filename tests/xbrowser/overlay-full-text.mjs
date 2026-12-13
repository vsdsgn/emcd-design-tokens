import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { ROOT, serve } from '../q6/serve.mjs';

const { parse, compileScript } = createRequire(new URL('../code/package.json', import.meta.url))('@vue/compiler-sfc');
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const vueModules = new Map();
const title = 'Подтвердите вывод с площадки NordicLane2026ExtendedIdentifier, если реквизиты и выбранная сеть совпадают с инструкцией получателя';
const description = 'Средства поступят только в выбранную сеть. Сверьте её с получателем и сохраните реквизиты операции перед подтверждением.';

function fixture(framework, dir, kind, tall) {
  const content = `
    const props = (open, onClose) => ({ open, onClose, wrapText: true, title,
      ...(kind === 'sheet' ? { fullHeight: ${tall} } : { header: kind, description }) });
    const openButton = onClick => h('button', { type: 'button', onClick }, 'Открыть подтверждение');
    const body = () => [h('button', { type: 'button', 'data-autofocus': true }, 'Проверить реквизиты'),
      h('div', { style: { minHeight: '420px' } }, 'Детали операции')];
    const footer = onClick => h('button', { type: 'button', onClick }, 'Подтвердить');`;
  const loader = framework === 'react' ? `
    <script src="/demo/mining/vendor/react.production.min.js"></script>
    <script src="/demo/mining/vendor/react-dom.production.min.js"></script>
    <script type="importmap">{"imports":{"react":"/tests/q6/react-shim.js"}}</script>
    <script type="module">
      import { Modal, Sheet } from '/packages/react/src/index.js';
      const h = React.createElement;
      ${content}
      function Fixture() {
        const [open, setOpen] = React.useState(false);
        const close = () => setOpen(false);
        const actions = kind === 'sheet' ? { footer: footer(close) } : { actions: footer(close) };
        return h(React.Fragment, null, openButton(() => setOpen(true)),
          h(kind === 'sheet' ? Sheet : Modal, { ...props(open, close), ...actions }, ...body()));
      }
      ReactDOM.createRoot(document.querySelector('main')).render(h(Fixture));
    </script>` : `
    <script type="importmap">{"imports":{"vue":"/tests/code/node_modules/vue/dist/vue.esm-browser.prod.js"}}</script>
    <script type="module">
      import { createApp, h, ref } from 'vue';
      import Modal from '/packages/vue/src/DsModal.vue';
      import Sheet from '/packages/vue/src/DsSheet.vue';
      ${content}
      const open = ref(false);
      const close = () => { open.value = false; };
      createApp({ render: () => [openButton(() => { open.value = true; }),
        h(kind === 'sheet' ? Sheet : Modal, props(open.value, close), { default: body, footer: () => footer(close) })] }).mount('main');
    </script>`;
  return `<!doctype html><html class="emcd-fit" dir="${dir}" lang="ru"><meta charset="utf-8"><link rel="icon" href="data:,">
    <link rel="stylesheet" href="/build/css/ds.min.css"><link rel="stylesheet" href="/packages/styles/components.css">
    <main></main><script>const kind = ${JSON.stringify(kind)}; const title = ${JSON.stringify(tall ? Array(5).fill(title).join(' ') : title)};
    const description = ${JSON.stringify(description)};</script>${loader}</html>`;
}

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const framework of ['react', 'vue']) for (const dir of ['ltr', 'rtl']) {
    for (const [kind, tall] of [['coin', false], ['illustration', false], ['sheet', false], ['sheet', true]]) {
      const touch = kind === 'sheet';
      const width = touch ? 320 : 480;
      const page = await browser.newPage({ viewport: { width, height: touch ? 500 : 600 }, hasTouch: touch, reducedMotion: 'reduce' });
      page.setDefaultTimeout(4500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/overlay-full-text.html', route => route.fulfill({ contentType: 'text/html', body: fixture(framework, dir, kind, tall) }));
      await page.route('**/packages/vue/src/*.vue', route => {
        const path = new URL(route.request().url()).pathname;
        if (!vueModules.has(path)) {
          const { descriptor, errors } = parse(readFileSync(ROOT + path, 'utf8'), { filename: path });
          assert.deepEqual(errors, []);
          vueModules.set(path, compileScript(descriptor, { id: path, inlineTemplate: true, isProd: true }).content);
        }
        return route.fulfill({ contentType: 'text/javascript', body: vueModules.get(path) });
      });
      await page.goto(`${base}/overlay-full-text.html`);
      const trigger = page.getByRole('button', { name: 'Открыть подтверждение' });
      await trigger.press('Enter');
      const dialog = page.getByRole('dialog', { name: tall ? Array(5).fill(title).join(' ') : title, exact: true });
      await dialog.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const heading = dialog.getByRole('heading', { level: 2 });
      for (const node of touch ? [heading] : [heading, dialog.getByText(description, { exact: true })]) {
        assert.ok(await node.evaluate(el => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth &&
          el.clientHeight > parseFloat(getComputedStyle(el).lineHeight)), 'The full heading and description wrap within the dialog');
      }
      const initial = tall ? dialog : dialog.getByRole('button', { name: 'Проверить реквизиты' });
      assert.equal(await initial.evaluate(node => node === document.activeElement), true);
      assert.equal(await dialog.evaluate(node => node.scrollTop), 0);
      if (tall) {
        const box = await heading.boundingBox();
        const x = Math.round(box.x + box.width / 2);
        const y = Math.round(box.y + 160);
        const input = await page.context().newCDPSession(page);
        await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        for (let shift = 20; shift <= 140; shift += 20) {
          await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - shift }] });
        }
        await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForFunction(() => document.querySelector('[role="dialog"]').scrollTop > 0);
        await input.detach();
      }
      await dialog.evaluate(node => { node.scrollTop = node.scrollHeight; });
      assert.ok(await dialog.evaluate(node => node.scrollTop > 0));
      const confirm = dialog.getByRole('button', { name: 'Подтвердить' });
      assert.ok(await confirm.evaluate(node => {
        const button = node.getBoundingClientRect();
        return button.top >= 0 && button.bottom <= innerHeight + 1;
      }));
      if (touch) await confirm.tap();
      else await confirm.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.ok(await trigger.evaluate(node => node === document.activeElement));
      if (touch && !tall) {
        await trigger.tap();
        await dialog.waitFor();
        const grip = await dialog.locator('.emcd-sheet__grabber').boundingBox();
        const x = grip.x + grip.width / 2;
        const y = grip.y + grip.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y + 130, { steps: 5 });
        await page.mouse.up();
        await dialog.waitFor({ state: 'hidden' });
      }
      assert.deepEqual(errors, []);
      console.log(framework, dir, kind, tall ? 'длинная шапка' : 'обычная высота', '— OK');
      await page.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
