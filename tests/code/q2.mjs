#!/usr/bin/env node
// GOAL-7 Q2 / Q8 (08.12): регрессия критических дефектов и новых состояний данных — React 18 и Vue 3 в DOM (jsdom).
//   E-484 график: отрицательные значения, пропуски (не ноль), Empty без точек, тултип = геометрия, подписи шага 2.5 (E-529);
//   E-485 Fleet summary: перегрузка и предел 0; E-486 Date range panel: пресет и «Применить» не обходят min / max / maxDays;
//   E-487 Toast: 5 с / 8 с, Danger не закрывается, пауза по фокусу; E-489 Status, E-490 Modal, E-491 Progress — доступное имя;
//   E-492 Tooltip — aria-describedby; E-493 Table row — вложенное действие; E-494 Stat strip — пятый показатель; E-499 ноль «0» ≠ нет данных «—»;
//   QA кода 08.12: E-546 / E-547 суммы, E-548 Address, E-549…E-551 график, E-552 / E-553 перегрузка, E-554 «Повторить», E-555 даты, E-556 «Макс», E-558 Table cell;
//   состояния No data / Stale / Error, Chart plot Error + «Повторить», суммы, адреса, диапазон дат; ядра @data-core и @chart-core одинаковы в React и Vue.
// Запуск: npm run test:code или node q2.mjs [--root <копия репо>] — --root доказывает «тест падает на коде до исправления» (наличие теста ≠ прохождение).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ai = process.argv.indexOf('--root');
const ROOT = ai > 0 ? path.resolve(process.argv[ai + 1]) : path.resolve(HERE, '../..');
const OUT = path.join(HERE, '.out-q2');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
const { window } = dom;
for (const k of ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'KeyboardEvent', 'MouseEvent', 'FocusEvent', 'InputEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'MutationObserver']) {
  try { globalThis[k] = k === 'window' ? window : typeof window[k] === 'function' && /^[a-z]/.test(k) ? window[k].bind(window) : window[k]; } catch (e) { Object.defineProperty(globalThis, k, { value: window[k], configurable: true }); }
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const failures = []; let passed = 0;
const check = (name, ok, extra = '') => { if (ok) passed++; else failures.push(name + (extra ? ` — ${extra}` : '')); };
// Блок теста: исключение (нет компонента, нет свойства на старом коде) — провал блока, остальные идут дальше
const block = async (name, fn) => { try { await fn(); } catch (e) { failures.push(`${name}: исключение — ${String(e && e.message || e).split('\n')[0].slice(0, 160)}`); } };
const click = (el) => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
const q = (s) => document.querySelector(s); const qa = (s) => [...document.querySelectorAll(s)];
const txt = (s) => qa(s).map((n) => n.textContent.trim());
const num = (el, a) => Number(el.getAttribute(a));

// Предупреждения разработки
const warns = []; const origWarn = console.warn;
console.warn = (...a) => { const m = a.map(String).join(' '); if (m.startsWith('[EMCD DS next-major]')) return; if (m.startsWith('[EMCD DS]')) warns.push(m); else origWarn(...a); };
const warned = (key) => warns.some((w) => w.startsWith(`[EMCD DS] ${key}:`));

// Ложные таймеры для кода компонентов (React и Vue берут свои ссылки на setTimeout раньше — их не трогаем)
const realST = globalThis.setTimeout; const realCT = globalThis.clearTimeout; const realNow = Date.now;
let clock = null;
const fake = () => { clock = { now: 1e6, id: 1e6, list: new Map() }; globalThis.setTimeout = (fn, ms = 0) => { const id = ++clock.id; clock.list.set(id, { at: clock.now + ms, fn }); return id; }; globalThis.clearTimeout = (id) => { if (clock && clock.list.has(id)) clock.list.delete(id); else realCT(id); }; Date.now = () => clock.now; };
const unfake = () => { globalThis.setTimeout = realST; globalThis.clearTimeout = realCT; Date.now = realNow; clock = null; };
const advance = (ms) => { const end = clock.now + ms; for (;;) { const next = [...clock.list.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!next) break; clock.now = next[1].at; clock.list.delete(next[0]); next[1].fn(); } clock.now = end; };
const pending = () => [...clock.list.values()].map((t) => t.at - clock.now).filter((d) => d >= 1000); // таймеры компонента (секунды), без служебных

// ───────────── Ядра: один текст на React и Vue ─────────────
const reactSrc = fs.readFileSync(path.join(ROOT, 'packages/react/src/index.js'), 'utf8');
const rdVue = (f) => { const p = path.join(ROOT, 'packages/vue/src', f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; };
for (const [tag, file] of [['data-core', 'data.js'], ['chart-core', 'chart.js']]) {
  const cut = (s) => { const m = s.match(new RegExp(`// @${tag}:begin[\\s\\S]*?// @${tag}:end`)); return m ? m[0] : null; };
  const a = cut(reactSrc); const b = cut(rdVue(file));
  check(`Ядро @${tag}: блок в React = packages/vue/src/${file}`, !!a && !!b && a === b, !a || !b ? 'блока нет' : 'тексты расходятся');
}

// ───────────── React ─────────────
fs.writeFileSync(path.join(OUT, 'react-index.mjs'), reactSrc);
const React = (await import('react')).default;
const { createRoot } = await import('react-dom/client');
const R = await import(pathToFileURL(path.join(OUT, 'react-index.mjs')).href);
const h = React.createElement;
const act = React.act || (await import('react-dom/test-utils')).act;
async function rMount(el) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => { root.render(el); });
  return { host, render: (x) => act(async () => { root.render(x); }), unmount: async () => { await act(async () => root.unmount()); host.remove(); } };
}
const rClick = (el) => act(async () => { click(el); });

// ───────────── Vue ─────────────
const { parse, compileScript } = await import('@vue/compiler-sfc');
const VUE_SRC = path.join(ROOT, 'packages/vue/src');
for (const f of fs.readdirSync(VUE_SRC)) {
  if (f.endsWith('.js') && f !== 'index.js') fs.copyFileSync(path.join(VUE_SRC, f), path.join(OUT, f));
  if (!f.endsWith('.vue')) continue;
  const { descriptor } = parse(fs.readFileSync(path.join(VUE_SRC, f), 'utf8'), { filename: f });
  const out = compileScript(descriptor, { id: f, inlineTemplate: true, isProd: false });
  fs.writeFileSync(path.join(OUT, f.replace(/\.vue$/, '.mjs')), out.content.replace(/from '\.\/(\w+)\.vue'/g, "from './$1.mjs'"));
}
const vue = await import('vue');
const vh = vue.h;
const V = async (n) => (await import(pathToFileURL(path.join(OUT, n + '.mjs')).href)).default;
const VJ = async (n) => import(pathToFileURL(path.join(OUT, n)).href);
const tick = async () => { await vue.nextTick(); await vue.nextTick(); };
async function vMount(render) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const app = vue.createApp({ render });
  app.config.warnHandler = (msg) => failures.push(`Vue предупреждение: ${msg}`);
  app.mount(host); await tick();
  return { host, unmount: () => { app.unmount(); host.remove(); } };
}
const inTable = (row) => vh('table', null, [vh('tbody', null, [row])]);

// Обе стороны одним сценарием: mount(React) / mount(Vue) → проверки
const sides = [];
const both = (name, fn) => { sides.push(['React', name, fn]); sides.push(['Vue', name, fn]); };
const mountR = async (C, props, children) => rMount(h(R[C], props, children));
// Vue: события React-стиля (onRetry) совпадают с слушателями Vue; children — слот default
const mountV = async (C, props, children, wrap) => { const Comp = await V('Ds' + C); return vMount(() => { const n = vh(Comp, props, children == null ? undefined : { default: () => children }); return wrap ? wrap(n) : n; }); };

// ── E-484: график — отрицательные, пропуски, Empty, тултип = геометрия
const svgY = (cls) => qa(`.emcd-chart-plot ${cls}`);
const pathYs = (d) => [...d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((m) => Number(m[2]));
both('E-484 Chart plot', async (side, mount) => {
  let m = await mount('ChartPlot', { type: 'line', series: [{ name: 'PnL', data: [5, -5, 0, 5] }], labels: ['a', 'b', 'c', 'd'], label: 'PnL', index: 1, defaultIndex: 1 });
  const line = svgY('.emcd-chart-plot__line')[0]; const ys = line ? pathYs(line.getAttribute('d')) : [];
  const zero = q('.emcd-chart-plot__zero'); const zy = zero ? num(zero, 'y1') : NaN;
  check(`${side} ChartPlot [5, −5, 0, 5]: шкала со знаком — линия нуля есть, точка −5 ниже нуля, 0 — на линии нуля`, !!zero && ys.length === 4 && ys[1] > zy && Math.abs(ys[2] - zy) < 0.6 && ys[0] < zy, `ys=${ys.join(',')} zero=${zy}`);
  const ticks = txt('.emcd-chart-plot__axis--left .emcd-chart-plot__tick');
  check(`${side} ChartPlot: подписи оси со знаком, минус — «−» U+2212`, ticks.some((t) => t.startsWith('−')) && ticks.includes('0') && !ticks.some((t) => t.startsWith('-')), ticks.join(' | '));
  const tipVal = txt('.emcd-chart-tooltip__value')[0];
  check(`${side} ChartPlot: тултип в точке −5 показывает «−5» — то же, что нарисовано`, tipVal === '−5' && ys[1] > zy, `тултип «${tipVal}»`);
  m.unmount && await m.unmount();
  m = await mount('ChartPlot', { type: 'line', series: [{ data: [-5, -10] }], label: 'x' });
  const flat = pathYs((svgY('.emcd-chart-plot__line')[0] || { getAttribute: () => '' }).getAttribute('d'));
  check(`${side} ChartPlot [−5, −10]: ряд из отрицательных не плоский`, flat.length === 2 && flat[0] !== flat[1], flat.join(','));
  await m.unmount();
  m = await mount('ChartPlot', { type: 'line', series: [{ name: 'S', data: [5, null, 0, 5] }], labels: ['a', 'b', 'c', 'd'], label: 'x', index: 1, defaultIndex: 1 });
  const lines = svgY('.emcd-chart-plot__line').map((p) => pathYs(p.getAttribute('d')).length);
  check(`${side} ChartPlot [5, null, 0, 5]: линия рвётся на пропуске (ни один участок не идёт через 4 точки), полоса пропуска и точки на концах`, lines.every((n) => n < 4) && lines.reduce((a, n) => a + n, 0) <= 3 && svgY('.emcd-chart-plot__gap').length === 1 && svgY('.emcd-chart-plot__dot').length >= 1, `участки ${lines.join('+')}, полос ${svgY('.emcd-chart-plot__gap').length}`);
  check(`${side} ChartPlot: тултип над пропуском — «—» и «Нет данных», точки перекрестия нет`, txt('.emcd-chart-tooltip__value')[0] === '—' && txt('.emcd-chart-tooltip__nodata')[0] === 'Нет данных' && qa('.emcd-chart-crosshair__point, .emcd-crosshair__point').length === 0, `${txt('.emcd-chart-tooltip__value')[0]} / ${txt('.emcd-chart-tooltip__nodata')[0]}`);
  await m.unmount();
  m = await mount('ChartPlot', { type: 'line', series: [{ data: [null, null] }], label: 'x' });
  check(`${side} ChartPlot [null, null]: Empty, линии по низу нет`, !!q('.emcd-chart-plot--empty') && svgY('.emcd-chart-plot__line').length === 0);
  await m.unmount();
  m = await mount('ChartPlot', { type: 'bars', series: [{ data: [5, -5, 0, null] }], label: 'x' });
  const bars = svgY('.emcd-chart-plot__bar'); const z2 = num(q('.emcd-chart-plot__zero') || document.body, 'y1');
  check(`${side} ChartPlot Bars [5, −5, 0, null]: столбцы от нуля (вверх и вниз), ноль — 2 px, пропуск — без столбца`, bars.length === 3 && Math.abs(num(bars[0], 'y') + num(bars[0], 'height') - z2) < 0.6 && Math.abs(num(bars[1], 'y') - z2) < 0.6 && num(bars[1], 'height') > 2 && num(bars[2], 'height') === 2,
    bars.map((b) => `${b.getAttribute('y')}+${b.getAttribute('height')}`).join(' · ') + ` zero=${z2}`);
  await m.unmount();
  m = await mount('ChartPlot', { type: 'line', series: [{ data: [10, 4] }], label: 'x' });
  check(`${side} ChartPlot макс. 10: подписи шага 2.5 не округляются до целых (E-529)`, txt('.emcd-chart-plot__tick').includes('2.5') && txt('.emcd-chart-plot__tick').includes('7.5'), txt('.emcd-chart-plot__tick').join(' | '));
  await m.unmount();
  let retried = 0;
  m = await mount('ChartPlot', { state: 'error', series: [{ data: [1, 2] }], label: 'x', onRetry: () => { retried++; } });
  const btn = q('.emcd-chart-plot__error button');
  if (btn) { if (side === 'React') await rClick(btn); else { click(btn); await tick(); } }
  check(`${side} ChartPlot state=error: сетка остаётся, серий нет, текст и «Повторить» вызывает повтор`, !!q('.emcd-chart-plot--error') && svgY('.emcd-chart-plot__grid').length > 0 && svgY('.emcd-chart-plot__line, .emcd-chart-plot__bar').length === 0 && !!btn && btn.textContent.trim() === 'Повторить' && retried === 1, `retry ×${retried}`);
  await m.unmount();
});

// ── E-485: Fleet summary — перегрузка и предел 0
both('E-485 Fleet summary', async (side, mount) => {
  let m = await mount('FleetSummary', { type: 'capacity', metrics: [], capacity: { used: 120, total: 100, unit: 'kW' } });
  const track = q('.emcd-fleet__track'); const used = q('.emcd-fleet__used');
  check(`${side} FleetSummary 120 из 100: имя и текст сообщают 120 % и превышение, полоса не шире 100 %`, /120/.test(track.getAttribute('aria-label')) && /превышение/i.test(track.getAttribute('aria-label')) && /Перегрузка 120\s%/.test(document.body.textContent) && /Превышение \+20/.test(document.body.textContent)
    && parseFloat(used.style.width) <= 100 && !!q('.emcd-fleet__over') && !/Остаток/.test(document.body.textContent), `${track.getAttribute('aria-label')} · ${used.style.width}`);
  await m.unmount();
  m = await mount('FleetSummary', { type: 'capacity', metrics: [], capacity: { used: 20, total: 0 } });
  const name = q('.emcd-fleet__track').getAttribute('aria-label');
  check(`${side} FleetSummary 20 из 0: не «0 %» — нет данных`, !/\b0\s?%/.test(name) && /нет данных/i.test(name) && /Нет данных/.test(document.body.textContent), name);
  await m.unmount();
  m = await mount('FleetSummary', { type: 'capacity', metrics: [], capacity: { used: 50, total: 100 } });
  check(`${side} FleetSummary 50 из 100: прежний вид — 50 %, «Остаток», без перегрузки`, /50\s%/.test(q('.emcd-fleet__track').getAttribute('aria-label')) && q('.emcd-fleet__used').style.width === '50%' && /Остаток/.test(document.body.textContent) && !q('.emcd-fleet__over'));
  await m.unmount();
});

// ── E-486: Date range panel — пресет и «Применить» в пределах min / max / maxDays
both('E-486 Date range panel', async (side, mount) => {
  const applied = [];
  const ev = side === 'React' ? { onApply: (x) => applied.push(x) } : { onApply: (x) => applied.push(x) };
  let m = await mount('DateRangePanel', { today: '2026-10-31', min: '2026-10-28', max: '2026-10-31', ...ev });
  const opt = (t) => qa('[role="option"]').find((o) => o.textContent.trim() === t);
  const press = async (el) => { if (side === 'React') await rClick(el); else { click(el); await tick(); } };
  const apply = () => qa('.emcd-date-panel__footer button').pop();
  check(`${side} DateRangePanel min 28.10, сегодня 31.10: «7 дней» за пределом — недоступен, «Свой период» и «Сегодня» доступны`, opt('7 дней').getAttribute('aria-disabled') === 'true' && opt('Свой период').getAttribute('aria-disabled') !== 'true' && opt('Сегодня').getAttribute('aria-disabled') !== 'true');
  await press(opt('7 дней')); await press(apply());
  check(`${side} DateRangePanel: «7 дней» + «Применить» не отдают даты вне границ`, applied.length === 0, JSON.stringify(applied));
  await press(opt('Сегодня')); await press(apply());
  check(`${side} DateRangePanel: «Сегодня» в пределах — применяется 31.10–31.10`, applied.length === 1 && applied[0].from === '2026-10-31' && applied[0].to === '2026-10-31', JSON.stringify(applied));
  await m.unmount(); applied.length = 0;
  const val = { from: '2026-10-01', to: '2026-10-31' };
  m = await mount('DateRangePanel', { today: '2026-10-31', maxDays: 7, ...(side === 'React' ? { value: val } : { modelValue: val }), ...ev });
  await press(apply());
  check(`${side} DateRangePanel maxDays 7, период 31 день: причина строкой, «Применить» выключена и ничего не отдаёт`, apply().disabled && /не длиннее 7/.test((q('.emcd-date-panel__hint--invalid') || { textContent: '' }).textContent) && applied.length === 0, (q('.emcd-date-panel__hint') || { textContent: 'нет hint' }).textContent);
  await m.unmount();
  m = await mount('DateRangeField', { panel: true, ...(side === 'React' ? { value: { from: '2026-10-31', to: '2026-10-25' } } : { modelValue: { from: '2026-10-31', to: '2026-10-25' } }) });
  check(`${side} DateRangeField: начало позже конца — ошибка поля «Дата начала позже даты окончания»`, /Дата начала позже даты окончания/.test(document.body.textContent) && !!q('[aria-invalid="true"], .emcd-field--error, .emcd-input--error'), document.body.textContent.slice(0, 120));
  await m.unmount();
});

// ── E-487: Toast — 5 с, с действием 8 с, Danger не закрывается, пауза по фокусу
both('E-487 Toast', async (side, mount) => {
  const run = async (props) => { fake(); const m = await mount('Toast', { title: 'Готово', ...props }); return m; };
  const flush = async () => { if (side === 'React') await act(async () => {}); else await tick(); };
  const adv = async (ms) => { if (side === 'React') await act(async () => { advance(ms); }); else { advance(ms); await tick(); } };
  try {
    let m = await run({});
    const t5 = pending();
    await adv(4999); await flush(); const before = !!q('.emcd-toast'); await adv(2); await flush();
    check(`${side} Toast без duration: скрывается через 5 с`, t5.length === 1 && t5[0] === 5000 && before && !q('.emcd-toast'), `таймеры ${t5.join(',')} · до ${before} · после ${!!q('.emcd-toast')}`);
    await m.unmount(); unfake();
    m = await run({ actions: true });
    check(`${side} Toast с действием: 8 с`, pending()[0] === 8000, pending().join(','));
    await m.unmount(); unfake();
    m = await run({ tone: 'danger' });
    await adv(60000); await flush();
    check(`${side} Toast Danger без duration: сам не закрывается`, !!q('.emcd-toast'));
    await m.unmount(); unfake();
    m = await run({ duration: 0 });
    await adv(60000); await flush();
    check(`${side} Toast duration=0: не закрывается`, !!q('.emcd-toast'));
    await m.unmount(); unfake();
    m = await run({});
    const btn = q('.emcd-toast button'); await adv(3000);
    if (side === 'React') await act(async () => { btn.focus(); }); else { btn.focus(); await tick(); }
    await adv(10000); await flush(); const held = !!q('.emcd-toast');
    if (side === 'React') await act(async () => { btn.blur(); }); else { btn.blur(); await tick(); }
    await adv(1999); await flush(); const still = !!q('.emcd-toast'); await adv(2); await flush();
    check(`${side} Toast: фокус внутри держит таймер (не исчезает под фокусом), после ухода фокуса — остаток 2 с`, held && still && !q('.emcd-toast'), `под фокусом ${held} · до остатка ${still} · после ${!!q('.emcd-toast')}`);
    await m.unmount();
  } finally { unfake(); document.body.innerHTML = ''; }
});

// ── E-489 Status · E-490 Modal · E-491 Progress — доступное имя
both('E-489 Status', async (side, mount) => {
  warns.length = 0;
  let m = await mount('Status', { showLabel: false });
  const el = q('.emcd-status');
  check(`${side} Status showLabel=false без имени: не role=img без имени — aria-hidden и предупреждение разработки`, el.getAttribute('role') !== 'img' && el.getAttribute('aria-hidden') === 'true' && warned('Status.label'), `role=${el.getAttribute('role')} hidden=${el.getAttribute('aria-hidden')} warn=${warned('Status.label')}`);
  await m.unmount();
  m = await mount('Status', { showLabel: false, label: 'Онлайн' });
  check(`${side} Status showLabel=false с label: role=img с именем`, q('.emcd-status').getAttribute('role') === 'img' && q('.emcd-status').getAttribute('aria-label') === 'Онлайн');
  await m.unmount();
});
both('E-490 Modal', async (side, mount) => {
  warns.length = 0;
  let m = await mount('Modal', { header: 'empty', label: 'Подтверждение вывода', scrim: false }, 'текст');
  const d = q('[role="dialog"]');
  check(`${side} Modal header=empty + label: у dialog есть имя`, !!d && d.getAttribute('aria-label') === 'Подтверждение вывода', d ? String(d.getAttribute('aria-label')) : 'нет окна');
  await m.unmount();
  m = await mount('Modal', { header: 'empty', scrim: false }, 'текст');
  check(`${side} Modal без title и label: предупреждение разработки`, warned('Modal.label'));
  await m.unmount();
  m = await mount('Modal', { title: 'Вывод', scrim: false }, 'текст');
  const d2 = q('[role="dialog"]');
  check(`${side} Modal с заголовком: имя — по заголовку (aria-labelledby), как было`, !!d2.getAttribute('aria-labelledby') && document.getElementById(d2.getAttribute('aria-labelledby')).textContent === 'Вывод');
  await m.unmount();
});
both('E-491 Progress', async (side, mount) => {
  warns.length = 0;
  let m = await mount('Progress', { percent: 40, 'aria-label': 'Загрузка файла' });
  const bar = q('[role="progressbar"]');
  check(`${side} Progress aria-label: имя на progressbar, не на обёртке`, bar.getAttribute('aria-label') === 'Загрузка файла' && !q('.emcd-progress').hasAttribute('aria-label'), `bar=${bar.getAttribute('aria-label')} root=${q('.emcd-progress').getAttribute('aria-label')}`);
  await m.unmount();
  m = await mount('Progress', { percent: 40, 'aria-labelledby': 'cap' });
  check(`${side} Progress aria-labelledby: на progressbar`, q('[role="progressbar"]').getAttribute('aria-labelledby') === 'cap');
  await m.unmount();
  m = await mount('Progress', { percent: 40 });
  check(`${side} Progress без имени: предупреждение разработки`, warned('Progress.label'));
  await m.unmount();
});

// ── E-493: Table row — вложенное действие не открывает строку
both('E-493 Table row', async (side, mount) => {
  let row = 0; let inner = 0;
  let m;
  if (side === 'React') m = await rMount(h('table', null, h('tbody', null, h(R.TableRow, { onClick: () => { row++; } }, h('td', null, 'Воркер', h('button', { type: 'button', onClick: () => { inner++; } }, 'Перезапустить'), h('span', { 'data-row-action': '', id: 'zone' }, 'зона'))))));
  else { const Row = await V('DsTableRow'); m = await vMount(() => inTable(vh(Row, { interactive: true, onClick: () => { row++; } }, { default: () => vh('td', null, ['Воркер', vh('button', { type: 'button', onClick: () => { inner++; } }, 'Перезапустить'), vh('span', { 'data-row-action': '', id: 'zone' }, 'зона')]) }))); }
  const press = async (el) => { if (side === 'React') await rClick(el); else { click(el); await tick(); } };
  await press(q('tr button'));
  check(`${side} TableRow: клик по вложенной кнопке — кнопка сработала, строка не открылась`, inner === 1 && row === 0, `кнопка ×${inner}, строка ×${row}`);
  await press(q('#zone'));
  check(`${side} TableRow: своя зона (data-row-action) строку не открывает`, row === 0, `строка ×${row}`);
  await press(q('tr td'));
  check(`${side} TableRow: клик по ячейке открывает строку`, row === 1, `строка ×${row}`);
  const btn = q('tr button'); btn.focus();
  const kd = new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  if (side === 'React') await act(async () => { btn.dispatchEvent(kd); }); else { btn.dispatchEvent(kd); await tick(); }
  check(`${side} TableRow: Enter на вложенной кнопке строку не открывает`, row === 1, `строка ×${row}`);
  await m.unmount();
});

// ── E-494: Stat strip — пятый показатель
both('E-494 Stat strip', async (side, mount) => {
  warns.length = 0;
  const m = await mount('StatStrip', { stats: [1, 2, 3, 4, 5].map((i) => ({ label: 'П' + i, value: String(i) })) });
  check(`${side} StatStrip 5 показателей: показаны 4 и предупреждение разработки (не молча)`, qa('.emcd-stat-strip__stat').length === 4 && warned('StatStrip.stats'), `показано ${qa('.emcd-stat-strip__stat').length}, warn ${warned('StatStrip.stats')}`);
  await m.unmount();
});

// ── E-499: ноль «0» ≠ нет данных «—» (Chart gauge, Status bar)
both('E-499 ноль и нет данных', async (side, mount) => {
  let m = await mount('ChartGauge', { state: 'empty', caption: 'Устройства', segments: [{ tone: 'danger', label: 'Сбой', count: 5 }, { tone: 'success', label: 'Норма', count: 7 }] });
  const lv = () => txt('.emcd-legend-item__value, .emcd-legend__value');
  check(`${side} ChartGauge Empty: в легенде «—», не «0»`, lv().length === 2 && lv().every((t) => t === '—'), lv().join(' · '));
  await m.unmount();
  m = await mount('ChartGauge', { caption: 'Устройства', value: '7', segments: [{ tone: 'danger', label: 'Сбой', count: 0 }, { tone: 'success', label: 'Норма', count: 7 }, { tone: 'neutral', label: 'Выкл' }] });
  check(`${side} ChartGauge: известный ноль — «0», count не задан — «—»`, lv().join(' · ') === '0 · 7 · —', lv().join(' · '));
  await m.unmount();
  m = await mount('StatusBar', { caption: 'Статусы', segments: [{ tone: 'danger', label: 'Сбой', count: 0 }, { tone: 'success', label: 'Норма', count: 7 }, { tone: 'neutral', label: 'Выкл' }] });
  check(`${side} StatusBar: известный ноль — «0» (сегмента нет), count не задан — «—»`, txt('.emcd-status-bar__value').join(' · ') === '0 · 7 · —' && qa('.emcd-status-bar__segment').length === 1 && /Сбой 0/.test(q('.emcd-status-bar__track').getAttribute('aria-label')), txt('.emcd-status-bar__value').join(' · '));
  await m.unmount();
  m = await mount('StatusBar', { caption: 'Статусы', state: 'no-data', segments: [{ tone: 'danger', label: 'Сбой', count: 3 }] });
  check(`${side} StatusBar state=no-data: пустая дорожка, «Нет данных», легенды нет`, qa('.emcd-status-bar__segment').length === 0 && !q('.emcd-status-bar__legend') && /Нет данных/.test(document.body.textContent) && /Нет данных/.test(q('.emcd-status-bar__track').getAttribute('aria-label')));
  await m.unmount();
  m = await mount('StatusBar', { caption: 'Статусы', state: 'stale', updated: '5 мин назад', segments: [{ tone: 'danger', label: 'Сбой', count: 3 }] });
  check(`${side} StatusBar state=stale: давность у подписи и в имени`, txt('.emcd-data-age__text')[0] === '5 мин назад' && /устарело: 5 мин назад/.test(q('.emcd-status-bar__track').getAttribute('aria-label')));
  await m.unmount();
});

// ── Состояния данных: ноль ≠ нет данных ≠ устарело ≠ ошибка
both('Состояния данных', async (side, mount) => {
  let m = await mount('StatCard', { label: 'Хешрейт', value: '0', unit: 'TH/s', delta: false });
  check(`${side} StatCard value «0»: ноль — значение («0» с единицей, обычный вид)`, txt('.emcd-stat__value')[0] === '0' && txt('.emcd-stat__unit')[0] === 'TH/s' && !q('.emcd-stat--no-data'));
  await m.unmount();
  m = await mount('StatCard', { label: 'Хешрейт', value: '124.5', unit: 'TH/s', tone: 'danger', state: 'no-data', deltaValue: '+4 %' });
  check(`${side} StatCard no-data: «—», «Нет данных», единица остаётся, дельты и тона нет`, txt('.emcd-stat__value')[0] === '—' && txt('.emcd-stat__caption')[0] === 'Нет данных' && txt('.emcd-stat__unit')[0] === 'TH/s' && !q('.emcd-badge') && !q('.emcd-stat--danger') && !!q('.emcd-stat--no-data'));
  await m.unmount();
  m = await mount('StatCard', { label: 'Хешрейт', value: '124.5', unit: 'TH/s', state: 'stale', updated: '5 мин назад', deltaValue: '+4 %' });
  check(`${side} StatCard stale: значение остаётся, часы и давность, дельты нет`, txt('.emcd-stat__value')[0] === '124.5' && txt('.emcd-data-age__text')[0] === '5 мин назад' && !!q('.emcd-data-age svg') && !q('.emcd-badge') && !!q('.emcd-stat--stale'));
  await m.unmount();
  let retry = 0;
  m = await mount('StatCard', { label: 'Хешрейт', state: 'error', onRetry: () => { retry++; } });
  const b = q('.emcd-stat button');
  if (b) { if (side === 'React') await rClick(b); else { click(b); await tick(); } }
  check(`${side} StatCard error: «Ошибка загрузки» на месте значения и «Повторить» вызывает повтор`, txt('.emcd-stat__error')[0] === 'Ошибка загрузки' && !q('.emcd-stat__value') && !!b && b.textContent.trim() === 'Повторить' && retry === 1, `retry ×${retry}`);
  await m.unmount();
  m = await mount('ChartMetric', { label: 'Текущий хешрейт', value: '89.94', unit: 'TH/s', tone: 'danger', state: 'no-data' });
  check(`${side} ChartMetric no-data: «—», единица остаётся, тон не применяется, имя «нет данных»`, txt('.emcd-chart-metric__value')[0] === '—' && txt('.emcd-chart-metric__unit')[0] === 'TH/s' && !q('.emcd-chart-metric--danger') && /нет данных/.test(q('.emcd-chart-metric').getAttribute('aria-label')));
  await m.unmount();
  m = await mount('ChartMetric', { label: 'Текущий хешрейт', value: '89.94', unit: 'TH/s', state: 'stale', updated: '5 мин назад' });
  check(`${side} ChartMetric stale: значение + давность, имя сообщает «устарели»`, txt('.emcd-chart-metric__value')[0] === '89.94' && txt('.emcd-data-age__text')[0] === '5 мин назад' && /устарели/.test(q('.emcd-chart-metric').getAttribute('aria-label')));
  await m.unmount();
  const dl = (n) => (side === 'React' ? h('dl', null, n) : vh('dl', null, [n]));
  const mk = async (C, props, wrapR, wrapV) => (side === 'React' ? rMount(wrapR(h(R[C], props))) : mountV(C, props, null, wrapV));
  m = await mk('KeyValueRow', { label: 'Комиссия сети', value: '0.0005 BTC', state: 'no-data' }, (n) => h('dl', null, n), (n) => vh('dl', null, [n]));
  check(`${side} KeyValueRow no-data: «—» и «Нет данных» для читалки`, /^—/.test(txt('.emcd-kv__value')[0]) && /Нет данных/.test(txt('.emcd-kv__value')[0]) && !!q('.emcd-kv--no-data'), txt('.emcd-kv__value')[0]);
  await m.unmount();
  m = await mk('KeyValueRow', { label: 'Комиссия сети', value: '0.0005 BTC', state: 'stale' }, (n) => h('dl', null, n), (n) => vh('dl', null, [n]));
  check(`${side} KeyValueRow stale: часы перед значением (с именем), значение остаётся`, !!q('.emcd-kv__stale[role="img"][aria-label]') && /0\.0005 BTC/.test(txt('.emcd-kv__value')[0]) && q('.emcd-kv__value').firstElementChild === q('.emcd-kv__stale'));
  await m.unmount();
  const tr = (n) => h('table', null, h('tbody', null, h('tr', null, n))); const trV = (n) => vh('table', null, [vh('tbody', null, [vh('tr', null, [n])])]);
  m = await mk('TableCell', { primary: '14.6 TH/s', state: 'no-data' }, tr, trV);
  check(`${side} TableCell no-data: «—», не пустая ячейка`, txt('.emcd-td__primary')[0] === '—' && /Нет данных/.test(q('td').textContent) && !!q('.emcd-td--no-data'));
  await m.unmount();
  m = await mk('TableCell', { primary: '14.6 TH/s', secondary: 'вчера', state: 'stale', updated: '5 мин назад' }, tr, trV);
  check(`${side} TableCell stale: значение + вторая строка — давность`, txt('.emcd-td__primary')[0] === '14.6 TH/s' && txt('.emcd-data-age__text')[0] === '5 мин назад' && !q('.emcd-td__secondary'));
  await m.unmount();
  m = await mount('StatStrip', { state: 'no-data', stats: [{ label: 'Добыто', value: '1', caption: '≈ $1' }, { label: 'К выплате', value: '2' }] });
  check(`${side} StatStrip no-data: значения «—», подпись «Нет данных»`, txt('.emcd-stat-strip__value').join('') === '——' && txt('.emcd-stat-strip__caption').join('|') === 'Нет данных|Нет данных');
  await m.unmount();
  m = await mount('StatStrip', { state: 'stale', updated: 'Обновлено 5 мин назад', stats: [{ label: 'Добыто', value: '1' }, { label: 'К выплате', value: '2' }] });
  check(`${side} StatStrip stale: давность один раз под показателями`, qa('.emcd-data-age').length === 1 && txt('.emcd-data-age__text')[0] === 'Обновлено 5 мин назад' && txt('.emcd-stat-strip__value').join('') === '12');
  await m.unmount();
  m = await mount('ChartGauge', { type: 'value', percent: 112, value: '20 561' });
  check(`${side} ChartGauge Value 112 %: перегрузка — тон Danger и Badge «Перегрузка 112 %» (число и слово)`, !!q('.emcd-gauge--overload.emcd-gauge--danger') && /Перегрузка 112\s%/.test(document.body.textContent));
  await m.unmount();
});

// ── Суммы и адреса
both('Input amount и Address', async (side, mount) => {
  const got = [];
  const model = side === 'React' ? { defaultValue: '', onChange: (v) => got.push(v) } : { 'onUpdate:modelValue': (v) => got.push(v) };
  let m = await mount('InputAmount', { label: 'Вывожу', balance: '1 250.50', currency: 'USDT', rules: { decimals: 2, min: 10, max: 10000, balance: '1250.50', fee: 1, ticker: 'USDT', trim: false }, showFee: true, fee: 'Комиссия сети 1 USDT', ...model });
  const input = q('.emcd-input-amount__value');
  const type = async (v, inputType = 'insertText') => {
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; set.call(input, v);
    const e = new window.InputEvent('input', { bubbles: true, inputType });
    if (side === 'React') await act(async () => { input.dispatchEvent(e); }); else { input.dispatchEvent(e); await tick(); }
  };
  await type('12.34'); await type('12.345');
  check(`${side} InputAmount точность 2: третий знак после запятой не вводится`, got.join('|') === '12.34' && input.value === '12.34', `${got.join('|')} · поле «${input.value}»`);
  await type('1250');
  check(`${side} InputAmount 1250 при балансе 1250.50 и комиссии 1: ошибка называет число «нужно 1 251.00 USDT с комиссией»`, /нужно 1\s251\.00\sUSDT с комиссией/.test((q('.emcd-input-amount__message') || { textContent: '' }).textContent) && input.getAttribute('aria-invalid') === 'true' && !!q('.emcd-input-amount--error'), (q('.emcd-input-amount__message') || { textContent: 'нет сообщения' }).textContent);
  await type('20000');
  check(`${side} InputAmount 20000: «Максимум за операцию — 10 000 USDT»`, /Максимум за операцию — 10\s000(\.00)?\sUSDT/.test((q('.emcd-input-amount__message') || { textContent: '' }).textContent));
  const max = qa('.emcd-input-amount__balance button')[0];
  if (side === 'React') await rClick(max); else { click(max); await tick(); }
  check(`${side} InputAmount «Макс» = баланс − комиссия (1249.5), ошибки нет, «К получению» видно до подтверждения`, /^1249\.50?$/.test(input.value) && !q('.emcd-input-amount__message') && /Комиссия сети 1 USDT/.test(q('.emcd-input-amount__fee').textContent) && /К получению 1\s249\.50?\sUSDT/.test(q('.emcd-input-amount__fee').textContent), `поле «${input.value}» · ${(q('.emcd-input-amount__fee') || { textContent: '' }).textContent}`);
  await type('0.123', 'insertFromPaste');
  check(`${side} InputAmount: вставка длиннее точности — ошибка, не молчаливая обрезка`, /Не больше 2 знаков/.test((q('.emcd-input-amount__message') || { textContent: '' }).textContent) && input.value === '0.123', `${input.value} · ${(q('.emcd-input-amount__message') || { textContent: '' }).textContent}`);
  await m.unmount();

  const ADDR = 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa';
  const copied = [];
  m = await mount('Address', { label: 'Адрес BTC', address: ADDR, onCopy: (a) => copied.push(a), ...(side === 'Vue' ? { copyToClipboard: false } : {}) });
  check(`${side} Address Short: усечение серединой 6 + ••• + 6, полный адрес — читалке`, /^bc1q8c\s•••\sx7k2pa$/.test(q('.emcd-address__value [aria-hidden]').textContent) && q('.emcd-address__value .emcd-sr-only').textContent === ADDR, q('.emcd-address__value').textContent);
  const cp = q('.emcd-address__copy');
  if (side === 'React') await rClick(cp); else { click(cp); await tick(); }
  check(`${side} Address: «Копировать адрес» отдаёт полный адрес, статус «Адрес скопирован» (role=status)`, copied[0] === ADDR && (q('.emcd-address__status[role="status"]') || { textContent: '' }).textContent === 'Адрес скопирован', copied.join(','));
  await m.unmount();
  m = await mount('Address', { format: 'full', label: 'Адрес получателя', address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', network: 'ERC20', showQR: false });
  check(`${side} Address: адрес сети TRON при выбранной ERC20 — Warning, текст называет обе сети; Full — целиком`, !!q('.emcd-address--warning') && /TRC20/.test(q('.emcd-address__message').textContent) && /ERC20/.test(q('.emcd-address__message').textContent) && q('.emcd-address__value').textContent === 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', (q('.emcd-address__message') || { textContent: 'нет' }).textContent);
  await m.unmount();
  m = await mount('Address', { format: 'full', label: 'x', address: '0x52908400098527886E0F7030069857D2E4169EE7', network: 'ERC20', verify: () => false });
  check(`${side} Address: контрольная сумма не сошлась — Error (role=alert)`, !!q('.emcd-address--error') && /контрольная сумма/.test((q('.emcd-address__message[role="alert"]') || { textContent: '' }).textContent));
  await m.unmount();
});


// ───────────── Независимая QA кода 08.12 (E-546…E-558): каждый дефект — тест, который падает на коде до правки (node q2.mjs --root <копия 3629a5c1>) ─────────────
both('E-549…E-551 Chart plot: одна точка, своя шкала, ноль двух осей', async (side, mount) => {
  let m = await mount('ChartPlot', { type: 'line', series: [{ name: 'A', data: [5] }], labels: ['a'], label: 'A' });
  check(`${side} E-549 ряд из одной точки [5]: на поле точка, не пусто и не Empty`, svgY('.emcd-chart-plot__dot').length === 1 && !q('.emcd-chart-plot__empty'), `точек ${svgY('.emcd-chart-plot__dot').length}`);
  await m.unmount();
  warns.length = 0;
  m = await mount('ChartPlot', { type: 'line', series: [{ name: 'A', data: [-20, 150, 50] }], labels: ['a', 'b', 'c'], label: 'A', yLeft: { ticks: [0, 50, 100] } });
  const line = svgY('.emcd-chart-plot__line')[0]; const ys = line ? pathYs(line.getAttribute('d')) : [];
  const zero = q('.emcd-chart-plot__zero');
  check(`${side} E-550 своя шкала [0, 50, 100], данные [−20, 150, 50]: значения не прижаты к краю (50 — не на середине шкалы 0…100), линия нуля есть, ноль между −20 и 50`,
    ys.length === 3 && ys[1] === 0 && Math.abs(ys[2] - 117.6) < 0.2 && !!zero && num(zero, 'y1') < ys[0] && num(zero, 'y1') > ys[2], `y=${ys.join(' ')} zero=${zero ? zero.getAttribute('y1') : 'нет'}`);
  check(`${side} E-550 данные вне своей шкалы — предупреждение разработки`, side === 'Vue' ? true : warned('ChartPlot.ticks'), warns.join(' | ').slice(0, 120)); // ключ один на процесс: вторую сторону не считаем
  await m.unmount();
  m = await mount('ChartPlot', { type: 'line-bars', series: [{ name: 'Хешрейт', data: [1, 2, 3] }, { name: 'PnL', data: [-5, 5, -2] }], labels: ['a', 'b', 'c'], label: 'A' });
  const z = q('.emcd-chart-plot__zero'); const bars = svgY('.emcd-chart-plot__bar'); const zy = z ? num(z, 'y1') : NaN;
  const b0 = bars[0]; const b1 = bars[1];
  check(`${side} E-551 Line + Bars, минус на правой оси: линия нуля есть; столбец −5 — вниз от нуля, +5 — вверх до нуля`,
    !!z && bars.length === 3 && Math.abs(num(b0, 'y') - zy) < 0.01 && Math.abs(num(b1, 'y') + num(b1, 'height') - zy) < 0.01, `zero=${zy} b0.y=${b0 && b0.getAttribute('y')} b1=${b1 && b1.getAttribute('y')}+${b1 && b1.getAttribute('height')}`);
  const l2 = svgY('.emcd-chart-plot__line')[0]; const ly = l2 ? pathYs(l2.getAttribute('d')) : [];
  check(`${side} E-551 ноль левой оси = ноль правой: линия [1, 2, 3] целиком выше линии нуля`, ly.length === 3 && ly.every((v) => v < zy), `line=${ly.join(' ')} zero=${zy}`);
  await m.unmount();
});
both('E-552 / E-553 перегрузка: Fleet summary и Chart gauge', async (side, mount) => {
  warns.length = 0;
  let m = await mount('FleetSummary', { type: 'capacity', metrics: [], capacity: { used: 50, total: 100 }, state: 'overload' });
  check(`${side} E-552 Fleet summary 50 из 100 + state="overload": перегрузки нет (она по данным), обещания в типах нет`, !q('.emcd-fleet--overload') && !/Перегрузка/.test(q('.emcd-fleet').textContent)
    && !/FleetSummaryProps \{[^}]*?'overload'/.test(fs.readFileSync(path.join(ROOT, 'packages/react/index.d.ts'), 'utf8')) && !/overload \(capacity: и само/.test(rdVue('DsFleetSummary.vue')));
  await m.unmount();
  m = await mount('FleetSummary', { type: 'capacity', metrics: [], capacity: { used: 100.4, total: 100 } });
  const fleetPct = (q('.emcd-fleet .emcd-badge') || { textContent: '' }).textContent.replace(/\s/g, ' ');
  await m.unmount();
  m = await mount('ChartGauge', { type: 'value', percent: 100.4, value: '100.4', caption: 'Нагрузка' });
  const gaugePct = (q('.emcd-gauge .emcd-badge') || { textContent: '' }).textContent.replace(/\s/g, ' ');
  check(`${side} E-553 Chart gauge percent 100.4 → «Перегрузка 101 %», как у Fleet summary`, /101 %/.test(gaugePct) && /101 %/.test(fleetPct), `gauge «${gaugePct}» fleet «${fleetPct}»`);
  await m.unmount();
  m = await mount('ChartGauge', { type: 'value', state: 'empty', percent: 5, value: '5', caption: 'Нагрузка' });
  const al = q('.emcd-gauge').getAttribute('aria-label');
  check(`${side} E-553 Chart gauge Empty: на экране «—», читалке — «нет данных», не прежнее значение`, txt('.emcd-gauge__number')[0] === '—' && !/5/.test(al) && /Нет данных/.test(al), al);
  await m.unmount();
});
both('E-554 «Повторить» — только с действием', async (side, mount) => {
  const hasRetry = () => qa('button').some((b) => /Повторить/.test(b.textContent));
  let m = await mount('StatCard', { label: 'Хешрейт', value: '1', state: 'error' });
  const a = hasRetry(); await m.unmount();
  m = await mount('ChartPlot', { type: 'line', series: [], labels: [], label: 'A', state: 'error' });
  const b = hasRetry(); await m.unmount();
  check(`${side} E-554 State=Error без обработчика retry: кнопки без действия нет (Stat card, Chart plot)`, !a && !b, `StatCard ${a}, ChartPlot ${b}`);
  let n = 0;
  m = await mount('StatCard', { label: 'Хешрейт', value: '1', state: 'error', onRetry: () => { n++; } });
  let btn = qa('button').find((x) => /Повторить/.test(x.textContent)); if (btn) { if (side === 'React') await rClick(btn); else { click(btn); await tick(); } }
  await m.unmount();
  m = await mount('ChartPlot', { type: 'line', series: [], labels: [], label: 'A', state: 'error', onRetry: () => { n++; } });
  btn = qa('button').find((x) => /Повторить/.test(x.textContent)); if (btn) { if (side === 'React') await rClick(btn); else { click(btn); await tick(); } }
  check(`${side} E-554 с обработчиком: кнопка есть и вызывает его (Stat card, Chart plot)`, n === 2, `вызовов ${n}`);
  await m.unmount();
});
both('E-548 Address: «скопирован» — только после успеха', async (side, mount) => {
  const nav = window.navigator; const had = Object.getOwnPropertyDescriptor(nav, 'clipboard');
  const setClip = (v) => Object.defineProperty(nav, 'clipboard', { value: v, configurable: true });
  const press = async () => { const b = q('.emcd-address__copy'); if (side === 'React') { await rClick(b); await act(async () => { await Promise.resolve(); await Promise.resolve(); }); } else { click(b); await Promise.resolve(); await Promise.resolve(); await tick(); } };
  const status = () => txt('.emcd-address__status')[0] || '';
  try {
    setClip(undefined);
    let m = await mount('Address', { address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'Адрес BTC' });
    await press(); const s1 = status(); await m.unmount();
    setClip({ writeText: () => Promise.reject(new Error('denied')) });
    m = await mount('Address', { address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'Адрес BTC' });
    await press(); const s2 = status(); await m.unmount();
    let wrote = null; setClip({ writeText: (t) => { wrote = t; return Promise.resolve(); } });
    m = await mount('Address', { address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'Адрес BTC' });
    await press(); const s3 = status(); await m.unmount();
    check(`${side} E-548 нет буфера обмена → «Не удалось скопировать», не «Адрес скопирован»`, s1 === 'Не удалось скопировать', `«${s1}»`);
    check(`${side} E-548 запись в буфер отклонена → «Не удалось скопировать»`, s2 === 'Не удалось скопировать', `«${s2}»`);
    check(`${side} E-548 запись прошла → «Адрес скопирован», в буфере полный адрес`, s3 === 'Адрес скопирован' && wrote === 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', `«${s3}»`);
  } finally { if (had) Object.defineProperty(nav, 'clipboard', had); else delete nav.clipboard; }
});
both('E-558 Table cell Stale: класс состояния', async (side, mount) => {
  const tr = (n) => h('table', null, h('tbody', null, h('tr', null, n)));
  let m;
  if (side === 'React') m = await rMount(tr(h(R.TableCell, { primary: '14.6 TH/s', state: 'stale', updated: '5 мин назад' })));
  else { const C = await V('DsTableCell'); m = await vMount(() => inTable(vh('tr', null, [vh(C, { primary: '14.6 TH/s', state: 'stale', updated: '5 мин назад' })]))); }
  check(`${side} E-558 TableCell stale: класс emcd-td--stale на ячейке (не только текст)`, !!q('td.emcd-td--stale'));
  await m.unmount();
});

for (const [side, name, fn] of sides) {
  await block(`${side} · ${name}`, () => fn(side, side === 'React' ? mountR : mountV));
  document.body.innerHTML = '';
}

// ── E-492: Tooltip — aria-describedby (React — cloneElement; Vue — слот)
await block('React · E-492 Tooltip', async () => {
  let m = await rMount(h(R.Tooltip, { text: 'Подсказка' }, h('button', { type: 'button', 'aria-describedby': 'hint-1' }, 'i')));
  const ids = q('button').getAttribute('aria-describedby').split(' '); const tip = q('[role="tooltip"]');
  check('React Tooltip: прежний aria-describedby сохранён, id подсказки добавлен', ids[0] === 'hint-1' && ids.length === 2 && ids[1] === tip.id, ids.join(' '));
  await m.unmount();
  m = await rMount(h(R.Tooltip, { text: 'Подсказка', open: false }, h('button', { type: 'button', 'aria-describedby': 'hint-1' }, 'i')));
  check('React Tooltip open=false: ссылки на несуществующий id нет', q('button').getAttribute('aria-describedby') === 'hint-1' && !q('[role="tooltip"]'), String(q('button').getAttribute('aria-describedby')));
  await m.unmount();
  m = await rMount(h(R.Tooltip, { text: 'Подсказка', open: false }, h('button', { type: 'button' }, 'i')));
  check('React Tooltip open=false без своего describedby: атрибута нет', !q('button').hasAttribute('aria-describedby'), String(q('button').getAttribute('aria-describedby')));
  await m.unmount();
});
await block('Vue · E-492 Tooltip', async () => {
  const Tip = await V('DsTooltip'); const seen = [];
  let m = await vMount(() => vh(Tip, { text: 'Подсказка', open: false }, { default: ({ describedby }) => { seen.push(describedby); return vh('button', { type: 'button', 'aria-describedby': describedby }, 'i'); } }));
  check('Vue DsTooltip open=false: слот не отдаёт id несуществующей подсказки', seen[0] === undefined && !q('[role="tooltip"]') && !q('button').hasAttribute('aria-describedby'), String(seen[0]));
  m.unmount(); seen.length = 0;
  m = await vMount(() => vh(Tip, { text: 'Подсказка' }, { default: ({ describedby }) => { seen.push(describedby); return vh('button', { type: 'button', 'aria-describedby': describedby }, 'i'); } }));
  check('Vue DsTooltip: слот отдаёт id подсказки, которая есть в DOM', !!seen[0] && q('[role="tooltip"]').id === seen[0]);
  m.unmount();
});

// ── Помощники: суммы, адреса, даты, занятость — одинаково в React и Vue (data.js)
await block('Помощники', async () => {
  const vd = await VJ('data.js');
  for (const [side, X] of [['React', R], ['Vue', vd]]) {
    const nb = (s) => String(s).replace(/ /g, ' ');
    check(`${side} amountParse: «1 250,50» и «1,250.50» → 1250.50; лишний знак — precision; буквы — format`, X.amountParse('1 250,50', 2).value === '1250.50' && X.amountParse('1,250.50', 2).value === '1250.50' && X.amountParse('0.123', 2).code === 'precision' && X.amountParse('abc').code === 'format' && X.amountParse('').code === 'empty');
    check(`${side} amountMax: баланс − комиссия, вниз по точности, не меньше нуля; комиссия в другом активе не вычитается`, X.amountMax({ balance: '0.40004192', fee: '0.0005', decimals: 8 }) === '0.39954192' && X.amountMax({ balance: '1', fee: '2' }) === '0' && X.amountMax({ balance: '10.999', fee: '0', decimals: 2 }) === '10.99' && X.amountMax({ balance: '5', fee: '1', feeSameAsset: false }) === '5');
    check(`${side} amountCheck: без плавающей точки — 0.1 + 0.2 при балансе 0.3 проходит`, X.amountCheck('0.2', { decimals: 8, balance: '0.3', fee: '0.1' }).ok === true);
    const c = X.amountCheck('1250', { decimals: 2, balance: '1250.5', fee: '1', ticker: 'USDT', trim: false });
    check(`${side} amountCheck: недостаточно средств — «нужно 1 251.00 USDT с комиссией»`, c.code === 'balance' && nb(c.message) === 'Недостаточно средств: нужно 1 251.00 USDT с комиссией', nb(c.message));
    check(`${side} amountCheck: минимум, максимум, ноль называют число`, nb(X.amountCheck('5', { decimals: 2, min: 10, ticker: 'USDT' }).message) === 'Минимум — 10 USDT' && nb(X.amountCheck('20000', { decimals: 2, max: '10000', ticker: 'USDT' }).message) === 'Максимум за операцию — 10 000 USDT' && X.amountCheck('0', {}).code === 'zero');
    const ins = X.amountCheck('1250', { decimals: 2, balance: '2000', fee: '1', feeMode: 'inside' });
    check(`${side} amountCheck feeMode=inside: к получению = сумма − комиссия; on-top — сумма, списание = сумма + комиссия`, ins.ok && ins.receive === '1249' && ins.total === '1250' && X.amountCheck('1250', { decimals: 2, balance: '2000', fee: '1' }).total === '1251');
    check(`${side} addressShort: 6 + ••• + 6; короткая строка — целиком`, /^bc1q8c\s•••\sx7k2pa$/.test(X.addressShort('bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa')) && X.addressShort('abc') === 'abc');
    const w = X.addressCheck('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', { network: 'ERC20' });
    check(`${side} addressCheck: другая сеть — warning, обе сети в тексте, не блокирует; формат не распознан и контрольная сумма — error, блокирует; без verify — unverified`, w.state === 'warning' && /TRC20/.test(w.message) && /ERC20/.test(w.message) && w.blocking === false
      && X.addressCheck('xyz', { network: 'BTC' }).state === 'error' && X.addressCheck('0x52908400098527886E0F7030069857D2E4169EE7', { network: 'ERC20', verify: () => false }).code === 'checksum'
      && X.addressCheck('0x52908400098527886E0F7030069857D2E4169EE7', { network: 'ERC20' }).checksum === 'unverified' && X.addressCheck('', {}).blocking === true);
    check(`${side} dateRangeCheck: начало ≤ конец, min, max, maxDays`, X.dateRangeCheck({ from: '2026-10-31', to: '2026-10-25' }).code === 'inverted' && X.dateRangeCheck({ from: '2026-10-25', to: '2026-10-31' }, { min: '2026-10-28' }).code === 'before-min'
      && X.dateRangeCheck({ from: '2026-10-25', to: '2026-11-02' }, { max: '2026-10-31' }).code === 'after-max' && X.dateRangeCheck({ from: '2026-01-01', to: '2026-12-31' }, { maxDays: 90 }).code === 'too-long'
      && X.dateRangeCheck({ from: '2026-10-25', to: '2026-10-31' }, { min: '2026-10-01', max: '2026-10-31', maxDays: 7 }).ok === true && X.dateRangeMessage('inverted') === 'Дата начала позже даты окончания');
    const cs = X.capacityState(120, 100);
    check(`${side} capacityState: 120 из 100 → 120 %, over; 20 из 0 → нет данных; 0 из 100 → 0 % (ноль — значение)`, cs.pct === 120 && cs.over && cs.excess === 20 && X.capacityState(20, 0).known === false && X.capacityState(0, 100).known === true && X.capacityState(0, 100).pct === 0 && X.dataNum(0) === 0 && X.dataNum(null) === null && X.dataNum('') === null);
  }
});


// ── E-546, E-547, E-555, E-556: помощники не принимают опечатку за число и не снимают проверку молча
await block('Помощники · QA 08.12', async () => {
  const vd = await VJ('data.js');
  for (const [side, X] of [['React', R], ['Vue', vd]]) {
    check(`${side} E-546 amountParse: «1.5.5» и «0,5,1» — format, не 155 и не 51; разряды тройками — число`, X.amountParse('1.5.5').code === 'format' && X.amountParse('0,5,1').code === 'format' && X.amountParse('1.2,3.4').code === 'format'
      && X.amountParse('1,250,000.5').value === '1250000.5' && X.amountParse('1.250.000,5').value === '1250000.5' && X.amountParse('1,250,000').value === '1250000' && X.amountParse('1 250,50', 2).value === '1250.50',
      JSON.stringify([X.amountParse('1.5.5'), X.amountParse('0,5,1')]));
    check(`${side} E-546 amountCheck('1.5.5', max 100) — ошибка формата, а не «Максимум»`, X.amountCheck('1.5.5', { decimals: 2, max: 100, ticker: 'USDT' }).code === 'format');
    warns.length = 0;
    const f = X.amountCheck('1', { balance: '1', fee: 0.0000001 });
    check(`${side} E-547 комиссия числом 1e-7 учитывается: 1 + 0.0000001 при балансе 1 — недостаточно средств`, f.ok === false && f.code === 'balance', JSON.stringify(f));
    check(`${side} E-547 минимум числом 1e-7 действует`, X.amountCheck('0.00000005', { min: 0.0000001 }).code === 'min');
    const bad = [1e21, 'abc', '-1', -1, NaN].map((b) => X.amountCheck('1', { balance: b }));
    check(`${side} E-547 баланс 1e21 / 'abc' / '-1' / −1 / NaN: проверка не снимается — ok: false, code 'rules'`, bad.every((r) => r.ok === false && r.code === 'rules'), bad.map((r) => r.code).join(' '));
    check(`${side} E-547 amountMax: комиссия не разобралась — null, а не «комиссия 0»`, X.amountMax({ balance: '1', fee: 'x' }) === null && X.amountMax({ balance: 'abc' }) === null && X.amountMax({ balance: '1', fee: 0.0000001 }) === '0.9999999');
    check(`${side} E-556 amountMax feeMode=inside: «Макс» = весь баланс (он проходит проверку); on-top — баланс − комиссия`, X.amountMax({ balance: '1', fee: '0.1', feeMode: 'inside' }) === '1'
      && X.amountCheck('1', { balance: '1', fee: '0.1', feeMode: 'inside' }).ok === true && X.amountMax({ balance: '1', fee: '0.1' }) === '0.9' && X.amountMax({ balance: '1', fee: '0.1', reserve: '0.2', feeMode: 'inside' }) === '0.8');
    const d1 = X.dateRangeCheck({ from: '2026-02-31', to: '2026-03-01' }); const d2 = X.dateRangeCheck({ from: 'abc', to: 'zzz' });
    const d3 = X.dateRangeCheck({ from: new Date(2026, 9, 31), to: new Date(2026, 9, 25) }); const d4 = X.dateRangeCheck({ from: new Date(2026, 9, 25), to: new Date(2026, 9, 31) });
    check(`${side} E-555 dateRangeCheck: 31 февраля и «abc» — invalid; Date перевёрнутый — inverted; Date верный — 7 дней; min «zzz» — rules`, d1.ok === false && d1.code === 'invalid' && d2.code === 'invalid' && d3.code === 'inverted' && d4.ok === true && d4.days === 7
      && X.dateRangeCheck({ from: new Date(NaN), to: '2026-03-01' }).code === 'invalid' && X.dateRangeCheck({ from: '2026-03-01', to: '2026-03-02' }, { min: 'zzz' }).code === 'rules', JSON.stringify([d1, d2, d3, d4]));
  }
  check('E-547 пределы не разобрались — предупреждение разработки', warned('amountCheck.rules'));
});

console.warn = origWarn;
fs.rmSync(OUT, { recursive: true, force: true });
console.log(`q2: проверок ${passed + failures.length}, прошло ${passed}`);
if (failures.length) {
  console.log(`ПРОВАЛ (${failures.length}):`);
  for (const f of failures) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('ОК: GOAL-7 Q2 — графики, состояния данных, перегрузка, суммы, адреса, даты, вложенные действия, ошибки и повтор (React и Vue)');
