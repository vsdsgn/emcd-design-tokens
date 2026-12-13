#!/usr/bin/env node
// E-575: mini-chart empty-state geometry across actual React and Vue SSR markup.
// node tests/q6/sparkline.mjs --browser=chromium|firefox|webkit --framework=react|vue
// Vue requires: node tests/q6/sparkline-vue-fixture.mjs. This does not test hydration.
import { chromium, firefox, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serve } from './serve.mjs';

const option = (name, fallback) => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const engine = option('browser', 'chromium');
const engines = { chromium, firefox, webkit };
if (!engines[engine]) throw new Error(`Unknown browser: ${engine}`);
const frameworkArg = option('framework', 'react');
if (!['react', 'vue'].includes(frameworkArg)) throw new Error(`Unknown framework: ${frameworkArg}`);
const framework = frameworkArg === 'vue' ? 'vue-ssr' : 'react';
const hashFile = file => createHash('sha256').update(readFileSync(new URL('../../' + file, import.meta.url))).digest('hex');
const sourceHashes = Object.fromEntries([
  'packages/react/src/index.js', 'packages/styles/components.css',
  'claude-ds/components/Sparkline/style.css', 'tests/q6/sparkline.mjs',
].map(file => [file, hashFile(file)]));
const fixtures = framework === 'vue-ssr' ? JSON.parse(readFileSync(new URL('./out/sparkline-vue-fixtures.json', import.meta.url), 'utf8')) : null;
if (fixtures) {
  if (fixtures.framework !== 'vue-ssr' || fixtures.schemaVersion !== 1 || !fixtures.sourceHashes?.['packages/vue/src/DsSparkline.vue'] || !fixtures.sourceHashes?.['tests/q6/sparkline-vue-fixture.mjs']) throw new Error('Invalid Vue Sparkline fixtures; regenerate sparkline-vue-fixture.mjs');
  for (const [file, hash] of Object.entries(fixtures.sourceHashes)) {
    if (hashFile(file) !== hash) throw new Error(`Stale Vue fixture: ${file}; regenerate sparkline-vue-fixture.mjs`);
    sourceHashes[file] = hash;
  }
}
const types = ['line', 'area', 'bars', 'line-bars', 'multi-line', 'dual-area', 'stacked-bars'];
const rows = {
  empty: [],
  missing: [{ data: [null, '', null] }, { data: [null, null, ''] }],
  zero: [{ data: [0, 0, 0] }, { data: [0, 0, 0] }],
  partial: [{ data: [2, null, -1] }, { data: [1, null, 3] }],
};
const server = await serve();
let browser;
const results = [];
const pageErrors = [];
try {
  browser = await engines[engine].launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  page.on('pageerror', error => pageErrors.push(String(error)));
  await page.goto(`http://127.0.0.1:${server.address().port}/tests/q6/index.html?s=b2c`);
  await page.waitForSelector('[data-q6=ready]');
  await page.evaluate(async () => {
    window.DS = await import('/packages/react/src/index.js');
    const host = document.createElement('div');
    document.body.replaceChildren(host);
    window.testRoot = ReactDOM.createRoot(host);
  });
  for (const theme of ['light', 'dark']) for (const dir of ['ltr', 'rtl']) for (const type of types) for (const [mode, series] of Object.entries(rows)) for (const width of [80, 'fill']) {
    const props = { type, series, width, height: 24, ...(mode === 'missing' ? {} : { label: `Trend ${mode}` }) };
    const key = `${type}/${mode}/${width}`;
    const fixture = fixtures?.fixtures[key];
    if (fixtures && (!fixture || JSON.stringify(fixture.props) !== JSON.stringify(props))) throw new Error(`Mismatched Vue fixture props: ${key}`);
    await page.evaluate(async ({ theme, dir, props, html }) => {
      document.documentElement.dir = dir;
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.brand = 'emcd';
      const style = { width: 160, padding: 0, border: 0, fontSize: 16, lineHeight: 'normal' };
      if (html) document.body.innerHTML = `<div data-sparkline-host style="width:160px;padding:0;border:0;font-size:16px;line-height:normal">${html}</div>`;
      else ReactDOM.flushSync(() => testRoot.render(React.createElement('div', { 'data-sparkline-host': '', style }, React.createElement(DS.Sparkline, props))));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, { theme, dir, props, html: fixture?.html });
    const geometry = await page.evaluate(({ type, mode, width, label }) => {
      const failures = [];
      const root = document.querySelector('.emcd-sparkline');
      const host = document.querySelector('[data-sparkline-host]');
      if (!root) return { failures: ['Missing Sparkline root'] };
      const box = root.getBoundingClientRect();
      const bounds = host.getBoundingClientRect();
      const close = (a, b) => Math.abs(a - b) <= 0.75;
      const empty = mode === 'empty' || mode === 'missing';
      const marker = root.querySelector('.emcd-sparkline__empty');
      const expectedWidth = width === 'fill' ? bounds.width : width;
      if (!close(box.width, expectedWidth)) failures.push(`width ${box.width}, expected ${expectedWidth}`);
      if (box.left < bounds.left - 1 || box.right > bounds.right + 1 || root.scrollWidth > root.clientWidth + 1) failures.push('horizontal overflow');
      if (label ? root.getAttribute('role') !== 'img' || root.getAttribute('aria-label') !== label || root.hasAttribute('aria-hidden') : root.getAttribute('aria-hidden') !== 'true' || root.hasAttribute('role')) failures.push('outer accessible name/visibility changed');
      if (root.matches('[tabindex]') || root.querySelector('[tabindex],button,input,select,textarea,a[href]')) failures.push('mini-chart became focusable');
      // ChartPlot retains hidden axis labels in the DOM; only visible text is a
      // regression here. A hidden string is not visual overflow evidence.
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (!text.textContent.trim()) continue;
        const range = document.createRange(); range.selectNodeContents(text);
        if ([...range.getClientRects()].some(r => r.width > 0 && r.height > 0) && getComputedStyle(text.parentElement).visibility !== 'hidden') failures.push('visible text inside mini-chart');
      }
      let markerGeometry = null;
      if (empty) {
        if (!close(box.height, 24)) failures.push(`empty height ${box.height}, expected 24`);
        if (!marker || marker.getAttribute('aria-hidden') !== 'true') failures.push('missing hidden empty marker');
        if (root.querySelector('.emcd-chart-plot')) failures.push('empty uses full ChartPlot');
        if (marker) {
          const r = marker.getBoundingClientRect();
          const css = getComputedStyle(marker); const dash = getComputedStyle(marker, '::before');
          const probe = document.createElement('span'); probe.style.color = 'var(--icon-tertiary)'; marker.append(probe);
          const tokenColor = getComputedStyle(probe).color; probe.remove();
          const dw = parseFloat(dash.width); const dh = parseFloat(dash.height);
          markerGeometry = { width: r.width, height: r.height, dashWidth: dw, dashHeight: dh, color: dash.backgroundColor, tokenColor, align: css.alignItems, justify: css.justifyContent };
          if (!close(r.width, box.width) || !close(r.height, 24) || !close(r.left, box.left) || !close(r.top, box.top)) failures.push('empty marker does not occupy chart bounds');
          if (css.display !== 'flex' || css.alignItems !== 'center' || css.justifyContent !== 'center') failures.push('dash is not centered');
          if (!close(dw, 12) || !close(dh, 2) || dw > r.width / 2 + 0.75) failures.push('dash size is not compact 12x2');
          if (dash.backgroundColor !== tokenColor || ['transparent', 'rgba(0, 0, 0, 0)'].includes(dash.backgroundColor)) failures.push('dash color differs from icon/tertiary');
        }
      } else {
        if (marker || root.querySelector('.emcd-chart-plot--empty')) failures.push('finite data treated as empty');
        const svg = root.querySelector('svg');
        const actualMarks = svg?.querySelectorAll('.emcd-chart-plot__line, .emcd-chart-plot__area, .emcd-chart-plot__bar, .emcd-chart-plot__dot') ?? [];
        // Existing chartModel omits zero-height stacked segments. Preserve that
        // behavior in E-575; report it explicitly instead of claiming visible zeros.
        const omittedZeroStack = type === 'stacked-bars' && mode === 'zero';
        if (!svg || (!actualMarks.length && !omittedZeroStack)) failures.push('finite data has no SVG marks');
        if (root.querySelector('.emcd-chart-plot--interactive')) failures.push('filled mini-chart became interactive');
        if (mode === 'zero' && ['bars', 'line-bars'].includes(type)) {
          if (!root.querySelector('.emcd-chart-plot__bar--zero')) failures.push('zero bars missing');
        }
        if (mode === 'partial' && !root.querySelector('.emcd-chart-plot__gap')) failures.push('partial missing-data gap disappeared');
      }
      return { failures, width: box.width, height: box.height, marker: markerGeometry };
    }, { type, mode, width, label: props.label });
    results.push({ theme, dir, type, mode, requestedWidth: width, ...geometry });
  }
  const failed = results.filter(result => result.failures.length).length;
  const limitations = ['Existing chartModel omits fully zero stacked-bar marks; tested as finite/non-Empty, not as a visible zero representation.'];
  console.log(JSON.stringify({ engine, framework, version: browser.version(), scope: framework === 'vue-ssr' ? 'Vue SSR browser geometry; not hydration or event acceptance.' : 'React browser render and geometry.', limitations, sourceHashes, checks: results.length, failed, pageErrors, results }, null, 2));
  process.exitCode = failed || pageErrors.length ? 1 : 0;
} finally {
  if (browser) await browser.close();
  server.close();
}
