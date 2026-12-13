#!/usr/bin/env node
// Превью Sparkline для Claude DS (08.12, E-532): claude-ds/components/Sparkline/preview.html — статичная разметка из кода React (серверный рендер),
// чтобы карточка показывала то же, что рисует компонент: типы, отрицательные значения (линия нуля), пропуски (разрыв и полоса), ноль как значение.
// Запуск: node scripts/preview-sparkline.mjs [--check] — после правок Sparkline / Chart plot в packages/react/src/index.js. React берётся из tests/code/node_modules (npm run test:code ставит).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const require = createRequire(path.join(ROOT, 'tests/code/package.json'));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
// исходник React импортирует 'react' по имени пакета — копия кладётся рядом с node_modules тестов
const tmp = path.join(ROOT, `tests/code/.preview-sparkline-${process.pid}.mjs`);
fs.copyFileSync(path.join(ROOT, 'packages/react/src/index.js'), tmp);
const warn = console.warn; console.warn = () => {};
let R; try { R = await import(pathToFileURL(tmp).href); } finally { fs.rmSync(tmp, { force: true }); }
const h = React.createElement;
const cell = (title, node) => h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 96 } }, h('span', { style: { font: '400 12px/16px var(--font-sans)', color: 'var(--text-secondary)' } }, title), node);
const row = (...kids) => h('div', { style: { display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-end' } }, ...kids);
const UP = [3, 5, 4, 7, 6, 9, 8, 11];
const body = h('div', { style: { display: 'flex', flexDirection: 'column', gap: 20 } },
  row(cell('Line', h(R.Sparkline, { type: 'line', data: UP, label: 'Хешрейт за 8 дней: рост' })), cell('Area', h(R.Sparkline, { type: 'area', data: UP })), cell('Bars', h(R.Sparkline, { type: 'bars', data: UP })),
    cell('Stacked bars', h(R.Sparkline, { type: 'stacked-bars', series: [{ data: [1, 2, 3, 2, 4] }, { data: [2, 1, 2, 3, 1] }], width: 96 }))),
  row(cell('Отрицательные — линия нуля', h(R.Sparkline, { type: 'line', data: [4, 2, -3, -5, -1, 3, 6], width: 120, label: 'PnL за неделю: был минус, сейчас плюс' })),
    cell('Отрицательные — столбцы', h(R.Sparkline, { type: 'bars', data: [4, 2, -3, -5, -1, 3, 6], width: 120 })),
    cell('Пропуск — разрыв, не ноль', h(R.Sparkline, { type: 'line', data: [3, 5, null, null, 6, 9, 8], width: 120, label: 'Хешрейт: два дня без данных' })),
    cell('Ноль — значение', h(R.Sparkline, { type: 'line', data: [3, 5, 0, 0, 6, 9, 8], width: 120 }))),
  // ит. 2 (08.12, Figma Sparkline 20 вариантов): Negative и Gaps — у составных типов
  row(cell('Line + Bars — отрицательные', h(R.Sparkline, { type: 'line-bars', series: [{ data: [4, 2, -3, -5, -1, 3, 6] }, { data: [40, 20, -30, -50, -10, 30, 60] }], width: 120 })),
    cell('Dual area — отрицательные', h(R.Sparkline, { type: 'dual-area', series: [{ data: [4, 2, -3, -5, -1, 3, 6] }, { data: [-20, 10, 30, -10, -40, 20, 50] }], width: 120 })),
    cell('Multi-line — пропуск', h(R.Sparkline, { type: 'multi-line', series: [{ data: [3, 5, null, null, 6, 9, 8] }, { data: [4, 4, null, null, 5, 7, 7] }], width: 120 })),
    cell('Stacked bars — пропуск', h(R.Sparkline, { type: 'stacked-bars', series: [{ data: [3, 5, null, null, 6, 9, 8] }, { data: [2, 1, null, null, 2, 3, 1] }], width: 120 }))),
  // E-575: empty / all missing keep 24 px; zero still renders actual data.
  row(cell('Нет данных', h(R.Sparkline, { data: [], label: 'Хешрейт за 7 дней: нет данных' })),
    cell('Все точки пропущены', h(R.Sparkline, { data: [null, null, null], label: 'Доход за 3 дня: нет данных' })),
    cell('Все значения — ноль', h(R.Sparkline, { type: 'bars', data: [0, 0, 0], label: 'Доход за 3 дня: ноль' })),
    cell('Нет данных, Fill', h(R.Sparkline, { width: 'fill', data: [] }))));
console.warn = warn;
const html = `<!-- @dsCard group="🟠 Draft" subtitle="Data · Type; отрицательные значения, пропуски, ноль, нет данных" height=272 -->
<div class="emcd" style="padding:20px;background:var(--surface-level-0);color:var(--text-primary);font-family:var(--font-sans)">
${renderToStaticMarkup(body)}
</div>
`;
const file = path.join(ROOT, 'claude-ds/components/Sparkline/preview.html');
const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
if (process.argv.includes('--check')) { if (old !== html) { console.error('preview-sparkline: claude-ds/components/Sparkline/preview.html отстаёт от кода — node scripts/preview-sparkline.mjs'); process.exit(1); } console.log('preview-sparkline: превью = код'); }
else { if (old !== html) fs.writeFileSync(file, html); console.log(`preview-sparkline: ${old === html ? 'без изменений' : 'записан'} claude-ds/components/Sparkline/preview.html (${html.length} знаков)`); }
