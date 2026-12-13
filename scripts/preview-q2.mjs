#!/usr/bin/env node
// Блок «Q2» в превью Claude DS (08.12, GOAL-7 Q2 ит. 2): состояния данных в claude-ds/components/<Набор>/preview.html — статичная разметка из кода React (серверный рендер),
// чтобы карточка показывала то же, что рисует компонент (как scripts/preview-sparkline.mjs, E-532). Меняется только участок между «<!-- Q2 … -->» и «<!-- /Q2 -->».
// Наборы: Stat strip, Fleet summary, Status bar, Key-value row, Chart gauge, Chart tooltip, Chart plot.
// Запуск: node scripts/preview-q2.mjs [--check] — после правок этих компонентов в packages/react/src/index.js. Высота карточки (@dsCard height) — числом ниже, снята в Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const require = createRequire(path.join(ROOT, 'tests/code/package.json'));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const tmp = path.join(ROOT, `tests/code/.preview-sparkline-q2-${process.pid}.mjs`);
fs.copyFileSync(path.join(ROOT, 'packages/react/src/index.js'), tmp);
const warn = console.warn; console.warn = () => {};
let R; try { R = await import(pathToFileURL(tmp).href); } finally { fs.rmSync(tmp, { force: true }); }
const h = React.createElement;
const cap = (t) => h('p', { style: { margin: 0, font: '500 12px/16px var(--font-sans)', color: 'var(--text-tertiary)' } }, t);
const cell = (title, width, node) => h('div', { style: { width, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 8 } }, cap(title), node);
const wrap = (...kids) => h('div', { style: { display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' } }, ...kids);

const stats = [{ label: 'Время начислений', value: '10:00–12:00', caption: 'приходят ежедневно' }, { label: 'Уже добыто за 25.08', value: '0.0624 ETC', caption: '≈ $291.23' }, { label: 'Начислим за сегодня', value: '0.0624 ETC', caption: '≈ $291.23' }, { label: 'Сумма к выплате', value: '42.59K ETC', caption: '≈ $191.23' }];
const hero = [{ label: 'Текущий хешрейт', value: '71.3 TH/s' }, { label: 'Хешрейт за 1 день', value: '24.47 TH/s' }, { label: 'Реджекты за 1 день', value: '5.05 %' }];
const seg4 = [{ tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' }, { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' }, { tone: 'success', label: 'Норма', count: 16500, value: '16 500' }, { tone: 'neutral', label: 'Выкл', count: 61, value: '61' }];
const seg3 = [{ tone: 'success', label: 'Активные', count: 12271, value: '12 271' }, { tone: 'warning', label: 'Нестабильные', count: 571, value: '571' }, { tone: 'danger', label: 'Отключенные', count: 65, value: '65' }];
const kw = (a, b, c, third = 'Остаток') => [{ label: 'Общая', value: a, unit: 'kW' }, { label: 'Используемая', value: b, unit: 'kW' }, { label: third, value: c, unit: 'kW' }];
const hr = [{ label: 'Средний хешрейт', value: '24.14', unit: 'TH/s' }, { label: 'Текущий хешрейт', value: '14.14', unit: 'TH/s' }, { label: 'Реджекты', value: '12', unit: '%' }];
const fleet = (p) => h(R.FleetSummary, { updated: '5 мин назад', ...p });
const kv = (p) => h(R.KeyValueRow, { label: 'Комиссия сети', value: '0.00050000 BTC', ...p });
const tip = (n) => h(R.ChartTooltip, { live: false, date: '25.08.2025', time: '12:00', rows: Array.from({ length: n }, (_, i) => ({ label: ['Хешрейт', 'Реджекты', 'Доход', 'Воркеры'][i], series: i + 1, noData: true })) });
const plot = (p) => h(R.ChartPlot, { height: 120, interactive: false, labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], ...p });
const PNL = [4, 2, -3, -5, -1, 3, 5]; const GAP = [3, 5, null, null, 6, 9, 8];

const SETS = {
  StatStrip: { height: 1707, body: () => h('div', { style: { display: 'flex', flexDirection: 'column', gap: 16, width: 1000, maxWidth: '100%' } },
    cell('State=No data', 1000, h(R.StatStrip, { state: 'no-data', stats, label: 'Начисления' })),
    cell('State=Stale · Row — отметка давности колонкой у дальнего края', 1000, h(R.StatStrip, { state: 'stale', updated: '5 мин назад', stats, label: 'Начисления' })),
    wrap(cell('Stale · Stack — в строке первой подписи', 343, h(R.StatStrip, { layout: 'stack', state: 'stale', updated: '5 мин назад', stats: stats.slice(1), label: 'Начисления' })),
      cell('Stale · Hero — в строке подписи главного значения', 343, h(R.StatStrip, { layout: 'hero', state: 'stale', updated: '5 мин назад', stats: hero, label: 'Хешрейт' })),
      cell('No data · Hero', 343, h(R.StatStrip, { layout: 'hero', state: 'no-data', stats: hero, label: 'Хешрейт' })))) },
  FleetSummary: { height: 2876, body: () => wrap(
    cell('Capacity · Overload', 540, fleet({ type: 'capacity', label: 'Мощность', metrics: kw('115', '126', '+11', 'Превышение'), capacity: { used: 126, total: 115, unit: 'kW' } })),
    cell('Capacity · Overload · Stack', 343, fleet({ type: 'capacity', layout: 'stack', label: 'Мощность', metrics: kw('115', '126', '+11', 'Превышение'), capacity: { used: 126, total: 115, unit: 'kW' } })),
    cell('Capacity · No data', 540, fleet({ type: 'capacity', state: 'no-data', label: 'Мощность', metrics: kw('115', '69', '46'), capacity: {} })),
    cell('Capacity · No data · Stack', 343, fleet({ type: 'capacity', layout: 'stack', state: 'no-data', label: 'Мощность', metrics: kw('115', '69', '46'), capacity: {} })),
    cell('Capacity · Stale · Stack', 343, fleet({ type: 'capacity', layout: 'stack', state: 'stale', label: 'Мощность', metrics: kw('115', '69', '46'), capacity: { used: 69, total: 115, unit: 'kW' } })),
    cell('Statuses · Stale', 540, fleet({ state: 'stale', label: 'Устройства', metrics: [{ label: 'Всего', value: '30 561' }, { label: 'Активные', value: '20 561' }, { label: 'Выключены', value: '10 000' }], caption: 'Статусы активных устройств', segments: seg4 })),
    cell('Hashrate · No data', 540, fleet({ type: 'hashrate', title: 'Хешрейт', state: 'no-data', metrics: hr, caption: 'Воркеры', segments: seg3 })),
    cell('Hashrate · Stale', 540, fleet({ type: 'hashrate', title: 'Хешрейт', state: 'stale', metrics: hr, caption: 'Воркеры', segments: seg3 })),
    cell('Hashrate · No data · Stack', 343, fleet({ type: 'hashrate', layout: 'stack', title: 'Хешрейт', state: 'no-data', metrics: hr, caption: 'Воркеры', segments: seg3 })),
    cell('Hashrate · Stale · Stack', 343, fleet({ type: 'hashrate', layout: 'stack', title: 'Хешрейт', state: 'stale', metrics: hr, caption: 'Воркеры', segments: seg3 }))) },
  StatusBar: { height: 377, body: () => wrap(
    cell('Ноль — «0», нет значения — «—»', 480, h(R.StatusBar, { caption: 'Воркеры', segments: [{ tone: 'danger', label: 'Сбой', count: 0 }, { tone: 'success', label: 'Норма', count: 7 }, { tone: 'neutral', label: 'Выкл' }] })),
    cell('State=No data — «Нет данных» на месте легенды', 480, h(R.StatusBar, { caption: 'Статусы активных устройств', state: 'no-data', segments: seg4 })),
    cell('State=Stale', 480, h(R.StatusBar, { caption: 'Статусы активных устройств', state: 'stale', updated: '5 мин назад', segments: seg4 }))) },
  KeyValueRow: { height: 409, body: () => wrap(
    cell('State: значение · ноль · No data · Stale', 340, h('dl', { className: 'emcd-kv-list' }, kv({}), kv({ value: '0 BTC' }), kv({ state: 'no-data' }), kv({ state: 'stale' }))),
    cell('Total и Muted × Leader × No data · Stale', 340, h('dl', { className: 'emcd-kv-list' }, kv({ emphasis: 'muted', state: 'no-data' }), kv({ emphasis: 'muted', leader: true, state: 'stale' }), kv({ emphasis: 'total', label: 'Итого', leader: true, state: 'no-data' }), kv({ emphasis: 'total', label: 'Итого', state: 'stale' })))) },
  ChartGauge: { height: 896, body: () => wrap(
    cell('Value · Overload', 306, h(R.ChartGauge, { type: 'value', percent: 112, value: '20 561' })),
    cell('Segments · Overload — итог text/danger, Badge под подписью', 306, h(R.ChartGauge, { state: 'overload', percent: 112, value: '20 561', caption: 'Всего устройств', segments: seg4 })),
    cell('Segments · Empty — легенда «—»', 306, h(R.ChartGauge, { state: 'empty', caption: 'Всего устройств', segments: seg4 }))) },
  ChartTooltip: { height: 555, body: () => wrap(cell('Data=No data · Rows=1', 168, tip(1)), cell('Rows=2', 168, tip(2)), cell('Rows=4', 168, tip(4))) },
  ChartPlot: { height: 1117, body: () => wrap(
    cell('Отрицательные · Line', 300, plot({ type: 'line', series: [{ name: 'PnL', data: PNL }], label: 'PnL за неделю' })),
    cell('Отрицательные · Bars', 300, plot({ type: 'bars', series: [{ name: 'PnL', data: PNL }], label: 'PnL за неделю' })),
    cell('Отрицательные · Line + Bars — ноль обеих осей на одной высоте', 300, plot({ type: 'line-bars', series: [{ name: 'PnL', data: PNL }, { name: 'Баланс', data: [40, 20, -30, -50, -10, 30, 50] }], label: 'PnL и баланс за неделю' })),
    cell('Отрицательные · Dual area', 300, plot({ type: 'dual-area', series: [{ name: 'PnL', data: PNL }, { name: 'Баланс', data: [40, 20, -30, -50, -10, 30, 50] }], label: 'PnL и баланс за неделю' })),
    cell('Пропуски · Area', 300, plot({ type: 'area', series: [{ name: 'Хешрейт', data: GAP }], label: 'Хешрейт' })),
    cell('Пропуски · Bars (ноль — 2 px)', 300, plot({ type: 'bars', series: [{ name: 'Хешрейт', data: [3, 0, null, null, 6, 9, 8] }], label: 'Хешрейт' })),
    cell('Пропуски · Multi-line', 300, plot({ type: 'multi-line', series: [{ name: 'Хешрейт', data: GAP }, { name: 'Средний', data: [4, 4, null, null, 5, 7, 7] }], label: 'Хешрейт' })),
    cell('Пропуски · Stacked bars — столбцов в пропуске нет', 300, plot({ type: 'stacked-bars', series: [{ name: 'Пул 1', data: GAP }, { name: 'Пул 2', data: [2, 1, null, null, 2, 3, 1] }], label: 'Хешрейт по пулам' })),
    cell('State=Error', 300, plot({ type: 'line', state: 'error', series: [{ data: PNL }], label: 'Хешрейт', onRetry: () => {} })),
    cell('State=Error · Stacked bars', 300, plot({ type: 'stacked-bars', state: 'error', series: [{ data: PNL }], label: 'Хешрейт по пулам', onRetry: () => {} })),
    cell('State=Empty · Line + Bars', 300, plot({ type: 'line-bars', state: 'empty', series: [], label: 'Хешрейт и реджекты' }))) },
};
const only = process.argv.find((a) => a.startsWith('--only=')); const CHECK = process.argv.includes('--check');
let bad = 0; const done = [];
for (const [name, set] of Object.entries(SETS)) {
  if (only && only.slice(7) !== name) continue;
  const file = path.join(ROOT, `claude-ds/components/${name}/preview.html`);
  const old = fs.readFileSync(file, 'utf8');
  const re = /(<!-- Q2 [^\n]*-->\n)[\s\S]*?(\n<!-- \/Q2 -->)/;
  if (!re.test(old)) { console.error(`preview-q2: в ${name}/preview.html нет блока «<!-- Q2 … --> … <!-- /Q2 -->»`); bad++; continue; }
  const block = `<div style="margin-top:24px;padding-top:20px;border-top:1px solid var(--border-subtle)">${renderToStaticMarkup(set.body())}</div>`;
  const next = old.replace(re, (m, a, b) => a + block + b).replace(/^(<!-- @dsCard [^>]*height=)\d+/, (m, a) => a + set.height);
  if (next === old) { done.push(name + ' =' ); continue; }
  if (CHECK) { console.error(`preview-q2: claude-ds/components/${name}/preview.html отстаёт от кода — node scripts/preview-q2.mjs`); bad++; } else { fs.writeFileSync(file, next); done.push(name + ' записан'); }
}
console.warn = warn;
if (bad) process.exit(1);
console.log(CHECK ? `preview-q2: превью = код (${Object.keys(SETS).length} наборов)` : `preview-q2: ${done.join(', ')}`);
