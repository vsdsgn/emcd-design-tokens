// GOAL-7 Q2 ит. 2 (08.12, E-543 / E-544): состояние данных не меняет высоту — в настоящем браузере (jsdom стили не считает).
// Проверяется на Web и на реальных Compact-вьюпортах 320/375 с полями 16 px (E-545):
//   высота No data / Stale / Overload = высоте Default; отметка давности Stat strip — одна, в первой строке, у дальнего края, с подписью не пересекается (и при длинной подписи).
// Запуск (один Chromium на VPS): flock /tmp/emcd-chromium.lock node tests/xbrowser/state-heights.mjs [--root <копия репо>] [--shot <каталог>] — снимки Light и Dark.
import { chromium } from 'playwright';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ROOT = arg('--root') ? resolve(arg('--root')) : join(HERE, '../..');
const TOKENS = join(ROOT, 'build/css/index.css');
const css = (f) => readFileSync(f, 'utf8');
const tokenDir = dirname(TOKENS);
const tokens = css(TOKENS).replace(/@import\s+(?:url\()?["']([^"')]+)["']\)?[^;]*;/g, (m, f) => (existsSync(join(tokenDir, f)) ? css(join(tokenDir, f)) : ''));
const UMD = join(HERE, '../code/node_modules');
const reactSource = css(join(ROOT, 'packages/react/src/index.js')).replace("import * as React from 'react';", 'const React = window.React;');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${tokens}</style><style>${css(join(ROOT, 'packages/styles/components.css'))}</style></head>
<body class="emcd" style="margin:0;padding:16px;background:var(--surface-level-0)"><div id="app" style="display:flex;flex-direction:column;gap:16px;align-items:flex-start"></div></body></html>`;

const fails = []; const check = (name, ok, extra = '') => { console.log(`${ok ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) fails.push(name); };
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
async function measure(page, compact, theme) {
  await page.setContent(html);
  await page.evaluate(({ compact, theme }) => {
    Object.assign(document.documentElement.dataset, { platform: compact ? 'mobile-web' : 'web', brand: 'emcd', theme });
  }, { compact, theme });
  await page.addScriptTag({ path: join(UMD, 'react/umd/react.production.min.js') });
  await page.addScriptTag({ path: join(UMD, 'react-dom/umd/react-dom.production.min.js') });
  await page.addScriptTag({ type: 'module', content: `${reactSource}\nwindow.EMCD = components;` });
  await page.waitForFunction(() => window.EMCD?.FleetSummary);
  return page.evaluate((compact) => {
    const { React, ReactDOM, EMCD } = window; const h = React.createElement;
    const items = [];
    const add = (id, width, el) => {
      const shared = /^(gauge|kv|tip|status)-/.test(id);
      if (shared || /-(stack|hero)-|-long$/.test(id) === compact) {
        items.push(h('div', { key: id, id, style: { width: compact ? Math.min(width, innerWidth - 32) : width } }, el));
      }
    };
    const LONG = 'Начислим за сегодня по всем подключённым субаккаунтам';
    const stats = (first) => [{ label: first ?? 'Время начислений', value: '10:00–12:00', caption: 'приходят ежедневно' }, { label: 'Уже добыто', value: '0.0624 ETC', caption: '≈ $291.23' }, { label: 'Начислим за сегодня', value: '0.0624 ETC', caption: '≈ $291.23' }, { label: 'Сумма к выплате', value: '42.59K ETC', caption: '≈ $191.23' }];
    for (const [lay, w] of [['row', 1096], ['stack', 343], ['hero', 343]]) for (const st of ['default', 'no-data', 'stale']) {
      add(`strip-${lay}-${st}`, w, h(EMCD.StatStrip, { layout: lay, state: st, updated: '5 мин назад', stats: stats().slice(lay === 'row' ? 0 : 1), label: 'Доход' })); // как в Figma: Row — 4, Stack — 3, Hero — главное + 2
    }
    for (const lay of ['row', 'stack', 'hero']) add(`strip-${lay}-long`, 343, h(EMCD.StatStrip, { layout: lay, state: 'stale', updated: '5 мин назад', stats: stats(LONG).slice(lay === 'row' ? 0 : 1).map((x, i) => (i === 0 ? { ...x, label: LONG } : x)), label: 'Доход' }));
    const seg4 = [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61, value: '61' }];
    const seg3 = [{ tone: 'success', label: 'Активные', count: 12271, value: '12 271' }, { tone: 'warning', label: 'Нестабильные', count: 571, value: '571' }, { tone: 'danger', label: 'Отключенные', count: 65, value: '65' }];
    add('status-monochrome', 343, h('div', {
      style: { '--status-danger-solid': 'var(--text-primary)', '--status-success-solid': 'var(--text-primary)' }
    },
    h('div', { style: { display: 'flex', gap: 12, paddingBlock: 12 } },
      h(EMCD.Status, { tone: 'danger', label: 'Сбой', showLabel: false }),
      h(EMCD.Status, { tone: 'success', label: 'Норма', showLabel: false })),
    h(EMCD.StatusBar, { caption: 'Парк', segments: [
      { tone: 'danger', label: 'Сбой', count: 2 }, { tone: 'success', label: 'Норма', count: 8 },
    ] })));
    const m3 = [{ label: 'Общая', value: '115', unit: 'kW' }, { label: 'Используемая', value: '69', unit: 'kW' }, { label: 'Остаток', value: '46', unit: 'kW' }];
    for (const [lay, w] of [['row', 540], ['stack', 343]]) for (const type of ['statuses', 'capacity', 'hashrate']) for (const st of type === 'capacity' ? ['default', 'no-data', 'stale', 'overload'] : ['default', 'no-data', 'stale']) {
      add(`fleet-${type}-${lay}-${st}`, w, h(EMCD.FleetSummary, { type, layout: lay, state: st === 'overload' ? 'default' : st, updated: '5 мин назад', title: type === 'hashrate' ? 'Хешрейт' : undefined, metrics: m3,
        caption: type === 'hashrate' ? 'Воркеры' : 'Статусы устройств', segments: type === 'hashrate' ? seg3 : seg4, capacity: { used: st === 'overload' ? 129 : 69, total: 115, unit: 'kW' } }));
    }
    for (const st of ['default', 'empty', 'overload']) add(`gauge-${st}`, 306, h(EMCD.ChartGauge, { state: st, percent: st === 'overload' ? 112 : 0, value: '20 561', caption: 'Всего устройств', segments: seg4 }));
    for (const em of ['default', 'total', 'muted']) for (const leader of [false, true]) for (const st of ['default', 'no-data', 'stale']) {
      add(`kv-${em}-${leader ? 'leader' : 'plain'}-${st}`, 360, h('dl', { className: 'emcd-kv-list' }, h(EMCD.KeyValueRow, { emphasis: em, leader, state: st, label: 'Комиссия сети', value: '0.00050000 BTC' })));
    }
    // Chart tooltip: Data=No data у Rows 1–4 — высота = Data=Value
    const tipRow = (i, noData) => ({ label: 'Серия ' + (i + 1), value: '24.14 TH/s', unit: 'TH/s', fiat: '≈ $12.4', series: i + 1, noData });
    for (const n of [1, 2, 3, 4]) for (const nd of [false, true]) add(`tip-${n}-${nd ? 'no-data' : 'value'}`, 320, h(EMCD.ChartTooltip, { rows: Array.from({ length: n }, (_, i) => tipRow(i, nd)), date: '25.08', time: '12:00' }));
    const root = ReactDOM.createRoot(document.getElementById('app'));
    ReactDOM.flushSync(() => root.render(items));
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const out = {};
    for (const el of document.querySelectorAll('#app > div')) {
      const c = el.firstElementChild; const o = { h: Math.round(c.getBoundingClientRect().height * 100) / 100, sw: el.scrollWidth, cw: el.clientWidth };
      const ages = [...el.querySelectorAll('.emcd-stat-strip .emcd-data-age')];
      if (el.id.startsWith('strip-')) {
        o.ages = ages.length;
        if (ages.length) {
          const a = box(ages[0]); const card = box(c); const pad = parseFloat(getComputedStyle(c).paddingRight);
          const first = el.querySelector('.emcd-stat-strip__hero-label') || el.querySelector('.emcd-stat-strip__label');
          const range = document.createRange(); range.selectNodeContents(first); const rects = [...range.getClientRects()]; const lb = box(first);
          o.edge = Math.round((card.r - pad - a.r) * 10) / 10; // от дальнего края поля карточки
          o.sameLine = a.y < lb.b && a.b > lb.y; // в строке подписи
          o.overlap = rects.some((t) => t.left < a.r && t.right > a.x && t.top < a.b && t.bottom > a.y) && lb.r > a.x + 0.5; // текст подписи заходит под отметку
          o.labelRight = Math.round(lb.r * 10) / 10; o.ageLeft = Math.round(a.x * 10) / 10;
          o.valueColor = getComputedStyle(el.querySelector('.emcd-stat-strip__hero-value') || el.querySelector('.emcd-stat-strip__value')).color;
          o.secondary = getComputedStyle(el.querySelector('.emcd-stat-strip__label')).color;
        }
      }
      if (el.id === 'gauge-overload') { const t = el.querySelector('.emcd-gauge__total'); const d = document.createElement('span'); d.style.color = 'var(--text-danger)'; el.appendChild(d); o.danger = getComputedStyle(t).color === getComputedStyle(d).color; d.remove(); o.badge = (el.querySelector('.emcd-gauge__center .emcd-badge') || {}).textContent || null;
        const cb = box(el.querySelector('.emcd-gauge__center')); const ab = box(el.querySelector('.emcd-gauge__arc')); o.centerInside = cb.y >= ab.y && cb.b <= ab.b + 0.5; }
      if (el.id === 'status-monochrome') {
        const [danger, success] = [...el.querySelectorAll('.emcd-status__dot')].map(n => getComputedStyle(n));
        const segment = ['danger', 'success'].map(tone => getComputedStyle(el.querySelector('.emcd-status-bar__segment--' + tone)));
        const swatch = getComputedStyle(el.querySelector('.emcd-legend-swatch--danger .emcd-legend-swatch__dot'));
        o.sameColor = danger.backgroundColor === success.backgroundColor && segment[0].backgroundColor === segment[1].backgroundColor;
        o.shapes = danger.clipPath.startsWith('polygon(') && success.clipPath === 'none' && danger.width === success.width;
        o.hatch = segment[0].backgroundImage.startsWith('repeating-linear-gradient(') &&
          segment[0].backgroundImage === swatch.backgroundImage && segment[1].backgroundImage === 'none';
        o.label = el.querySelector('.emcd-status-bar__track').getAttribute('aria-label');
      }
      out[el.id] = o;
    }
    return out;
  }, compact);
}

function verify(r, mobile, scene) {
  const same = (group, base, others) => { const b = r[base]; const bad = others.filter((id) => !r[id] || Math.abs(r[id].h - b.h) > 0.5); check(`${group}: высота состояний = Default (${b.h})`, !bad.length, bad.map((id) => `${id} ${r[id] && r[id].h}`).join(', ')); };
  const stripLayouts = mobile ? ['stack', 'hero'] : ['row'];
  for (const lay of stripLayouts) same(`Stat strip ${lay}`, `strip-${lay}-default`, [`strip-${lay}-no-data`, `strip-${lay}-stale`]);
  for (const lay of stripLayouts) { const s = r[`strip-${lay}-stale`];
    check(`Stat strip ${lay} Stale: одна отметка давности, в строке подписи, у дальнего края, с подписью не пересекается`, s.ages === 1 && s.sameLine && Math.abs(s.edge) <= 1 && !s.overlap, JSON.stringify(s)); }
  if (mobile) for (const lay of ['row', 'stack', 'hero']) { const s = r[`strip-${lay}-long`];
    check(`Stat strip ${lay} Stale, длинная подпись на ${s.cw}: отметка на месте, подпись под неё не заходит, блок не шире контейнера`, s.ages === 1 && s.sameLine && !s.overlap && s.labelRight <= s.ageLeft + 0.5 && s.sw <= s.cw, JSON.stringify(s)); }
  const layout = mobile ? 'stack' : 'row';
  for (const type of ['statuses', 'capacity', 'hashrate']) same(`Fleet summary ${type} ${layout}`, `fleet-${type}-${layout}-default`, [`fleet-${type}-${layout}-no-data`, `fleet-${type}-${layout}-stale`].concat(type === 'capacity' ? [`fleet-${type}-${layout}-overload`] : []));
  const status = r['status-monochrome'];
  check('Status и Status bar: при одном цвете видны форма и фактура, имя полосы сохранено',
    status.sameColor && status.shapes && status.hatch && status.label === 'Парк: Сбой 2, Норма 8', JSON.stringify(status));
  same('Chart gauge Segments', 'gauge-default', ['gauge-empty', 'gauge-overload']);
  check('Chart gauge Segments Overload: итог text/danger, Badge «Перегрузка 112 %» в центре, центр внутри дуги', r['gauge-overload'].danger === true && /Перегрузка 112\s%/.test(r['gauge-overload'].badge || '') && r['gauge-overload'].centerInside, JSON.stringify(r['gauge-overload']));
  for (const em of ['default', 'total', 'muted']) for (const l of ['plain', 'leader']) same(`Key-value row ${em} ${l}`, `kv-${em}-${l}-default`, [`kv-${em}-${l}-no-data`, `kv-${em}-${l}-stale`]);
  for (const n of [1, 2, 3, 4]) same(`Chart tooltip Rows=${n}`, `tip-${n}-value`, [`tip-${n}-no-data`]);
  if (mobile) {
    const overflowing = Object.entries(r).filter(([, metric]) => metric.sw > metric.cw + 1).map(([id]) => id);
    check(`${scene}: все образцы помещаются по ширине`, overflowing.length === 0, overflowing.join(', '));
  }
}

try {
  for (const [width, compact, theme] of [[1440, false, 'dark'], [320, true, 'light'], [320, true, 'dark'], [375, true, 'light'], [375, true, 'dark']]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const scene = `${compact ? 'Compact' : 'Web'} ${width} ${theme}`;
    console.log(scene);
    verify(await measure(page, compact, theme), compact, scene);
    await page.close();
  }
  if (arg('--shot')) {
    mkdirSync(arg('--shot'), { recursive: true });
    const page = await browser.newPage({ viewport: { width: 375, height: 900 } });
    await measure(page, true, 'light');
    await page.setViewportSize({ width: 1120, height: 900 });
    await page.evaluate(() => { const a = document.getElementById('app'); a.style.cssText = 'display:grid;grid-template-columns:repeat(3,max-content);gap:16px;align-items:start'; for (const el of [...a.children]) if (/-long$/.test(el.id)) el.remove(); });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => { document.documentElement.setAttribute('data-theme', t); }, theme);
      await page.locator('#app').screenshot({ path: join(arg('--shot'), `state-heights-${theme}.png`) });
    }
    await page.close();
  }
} finally { await browser.close(); }
console.log(fails.length ? `ПРОВАЛ (${fails.length})` : 'ОК: состояние данных не меняет высоту; отметка давности Stat strip — в строке подписи у дальнего края');
process.exit(fails.length ? 1 : 0);
