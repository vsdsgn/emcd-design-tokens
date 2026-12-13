import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const source = read('packages/react/src/index.js').replace("import * as React from 'react';", 'const React = window.React;');
const tokens = read('build/css/index.css').replace(/@import\s+(?:url\()?["']([^"']+)["']\)?[^;]*;/g, (_, path) => read('build/css/' + path));
const sameColor = '.emcd-chart-plot__series, .emcd-chart-plot__series--4, .emcd-chart-plot__series--6, .emcd-legend-swatch { --c: var(--text-primary) !important; }';
const rootStyle = 'body { background: var(--surface-level-0); color: var(--text-primary); } main { margin: 16px; max-width: 730px; }';
const css = tokens + read('packages/styles/components.css') + sameColor + rootStyle;

async function check(page, width, theme) {
  await page.setContent('<!doctype html><html><meta charset="utf-8"><style>' + css + '</style><body class="emcd"><main></main></body></html>');
  await page.evaluate(({ width, theme }) => Object.assign(document.documentElement.dataset, {
    theme, brand: 'emcd', platform: width < 500 ? 'mobile-web' : 'web',
  }), { width, theme });
  for (const file of ['react.production.min.js', 'react-dom.production.min.js']) {
    await page.addScriptTag({ content: read('demo/mining/vendor/' + file) });
  }
  await page.addScriptTag({ type: 'module', content: source + '\nwindow.EMCD = components;' });
  await page.waitForFunction(() => window.EMCD?.ChartPlot);
  await page.evaluate(() => {
    const { React, ReactDOM, EMCD } = window;
    const h = React.createElement;
    const series = Array.from({ length: 6 }, (_, i) => ({
      name: 'Серия ' + (i + 1), data: [i + 1, i === 3 ? 0 : 7 - i, null, i + 2], marker: 'bar',
    }));
    const card = (title, type, data, colors) => h(EMCD.ChartCard, {
      key: title, title, legend: data.map((s, i) => ({ label: s.name, series: colors?.[i] ?? i + 1, marker: 'bar' })), showBottom: false,
    }, h(EMCD.ChartPlot, { type, series: data, label: title, labels: ['09:00', '10:00', '11:00', '12:00'] }));
    ReactDOM.createRoot(document.querySelector('main')).render(h(React.Fragment, null,
      card('Столбцы', 'bars', series),
      card('Накопление', 'stacked-bars', series),
      card('Области', 'dual-area', [series[0], series[3]], [1, 4])));
  });
  await page.locator('.emcd-chart-plot[aria-label="Области"]').waitFor();
  const result = await page.evaluate(() => {
    const defs = [...document.querySelectorAll('pattern')];
    const fill = node => node.style.fill || node.getAttribute('fill') || '';
    const marks = [...document.querySelectorAll('.emcd-chart-plot__bar, .emcd-chart-plot__area, .emcd-legend-swatch--bar svg > rect')];
    const refs = marks.map(node => [node, /url\(["']?#([^"')]+)["']?\)/.exec(fill(node))?.[1]]).filter(([, id]) => id);
    const path = pattern => pattern.querySelector('path');
    const base = pattern => getComputedStyle(pattern.querySelector('rect')).fill;
    return {
      refs: refs.length,
      local: refs.every(([node, id]) => node.closest('svg').contains(document.getElementById(id))),
      unique: new Set(defs.map(d => d.id)).size === defs.length,
      textures: new Set(defs.map(d => path(d).getAttribute('d'))).size,
      colors: new Set(defs.map(base)).size,
      ink: defs.every(d => getComputedStyle(path(d)).stroke !== base(d)),
      zero: [...document.querySelectorAll('.emcd-chart-plot__bar--zero')].every(n => !n.style.fill),
      fits: document.documentElement.scrollWidth <= innerWidth,
    };
  });
  assert.deepEqual(result, { refs: 16, local: true, unique: true, textures: 2, colors: 1, ink: true, zero: true, fits: true });
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  for (const width of [320, 375, 1440]) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await check(page, width, theme);
    if (process.env.CHART_TEXTURE_SHOTS && width === 375) {
      await page.screenshot({ path: process.env.CHART_TEXTURE_SHOTS + '/' + theme + '.png', fullPage: true });
    }
    await page.close();
    console.log(width, theme, 'фактуры графика и легенды при одинаковом цвете — OK');
  }
} finally {
  await browser.close();
}
