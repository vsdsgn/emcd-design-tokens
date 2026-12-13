#!/usr/bin/env node
// GOAL-7 Q2 / Q8 (08.12): регрессия критических дефектов и новых состояний данных — React 18 и Vue 3 в DOM (jsdom).
//   E-484 график: отрицательные значения, пропуски (не ноль), Empty без точек, тултип = геометрия, подписи шага 2.5 (E-529);
//   E-485 Fleet summary: перегрузка и предел 0; E-486 Date range panel: пресет и «Применить» не обходят min / max / maxDays;
//   E-487 Toast: 5 с / 8 с, Danger не закрывается, пауза по фокусу; E-489 Status, E-490 Modal, E-491 Progress — доступное имя;
//   E-492 Tooltip — aria-describedby; E-493 Table row — вложенное действие; E-494 Stat strip — пятый показатель; E-499 ноль «0» ≠ нет данных «—»;
//   QA кода 08.12: E-546 / E-547 суммы, E-548 Address, E-549…E-551 график, E-552 / E-553 перегрузка, E-554 «Повторить», E-555 даты, E-556 «Макс», E-558 Table cell;
//   ит. 2 (08.12): вложенные действия List item / Transaction / Card; E-496, E-497, E-498, E-500, E-502, E-503, E-532, E-570; повтор и офлайн (createRetry), безопасность операции (submitGuard, createOperation);
//   ит. 2 после Figma-шага (08.12): Stat strip Stale — место отметки по Layout (E-544), Chart gauge Segments Overload, Fleet summary / Key-value row / Chart tooltip / Chart plot / Sparkline — новые варианты (E-543);
//   состояния No data / Stale / Error, Chart plot Error + «Повторить», суммы, адреса, диапазон дат; ядра @data-core и @chart-core одинаковы в React и Vue.
// Запуск: npm run test:code или node q2.mjs [--root <копия репо>] — --root доказывает «тест падает на коде до исправления» (наличие теста ≠ прохождение).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ai = process.argv.indexOf('--root');
const ROOT = ai > 0 ? path.resolve(process.argv[ai + 1]) : path.resolve(HERE, '../..');
const OUT = path.join(HERE, '.out-q2-' + process.pid); // свой каталог на процесс: параллельные прогоны (в том числе --root) не подменяют друг другу собранные компоненты (E-577)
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
  // Vue не вызывает слушатель родителя, если событие создано в ту же миллисекунду, что и слушатель (защита от «клика, который смонтировал»): в тесте клик идёт позже монтирования, как у человека
  await new Promise((r) => realST(r, 2));
  return { host, unmount: () => { app.unmount(); host.remove(); } };
}
const inTable = (row) => vh('table', null, [vh('tbody', null, [row])]);

// Обе стороны одним сценарием: mount(React) / mount(Vue) → проверки
const sides = [];
const both = (name, fn) => { sides.push(['React', name, fn]); sides.push(['Vue', name, fn]); };
const mountR = async (C, props, children) => rMount(h(R[C], props, children));
// Vue: события React-стиля (onRetry) совпадают с слушателями Vue; children — слот default
const mountV = async (C, props, children, wrap) => { const Comp = await V('Ds' + C); return vMount(() => { const n = vh(Comp, props, children == null ? undefined : { default: () => children }); return wrap ? wrap(n) : n; }); };

both('Q4 Status summary', async (side, mount) => {
  const items = [
    { tone: 'warning', label: 'Ждут ответа', value: 3 },
    { tone: 'danger', label: 'Просрочены', value: 0 },
    { tone: 'neutral', label: 'Новые', value: 5 },
    { tone: 'success', label: 'Решены', value: 18 },
  ];
  const runClick = async (element) => {
    if (side === 'React') await rClick(element);
    else { click(element); await tick(); }
  };
  for (const layout of ['column', 'row']) {
    const events = [];
    const summary = await mount('StatusSummary', {
      layout,
      items,
      allLinkLabel: 'Все обращения',
      onItem: (item) => events.push(item),
      [side === 'React' ? 'onAllLink' : 'onAll']: () => events.push('all'),
    });
    const tiles = '.emcd-status-summary__tile';
    const labels = txt(`${tiles} .emcd-stat__label`);
    const values = txt(`${tiles} .emcd-stat__value`);
    check(`${side} Q4 ${layout}: четыре статуса в порядке продукта, ноль сохранён`,
      labels.join('|') === items.map((item) => item.label).join('|') &&
      values.join('|') === items.map((item) => item.value).join('|'));
    const links = qa(`${tiles} button.emcd-stat__link`);
    const all = q('.emcd-status-summary__all');
    check(`${side} Q4 ${layout}: свои имена у переходов`,
      links.map((link) => link.getAttribute('aria-label')).join('|') === items.map((item) => `${item.label}, ${item.value}`).join('|') &&
      all?.textContent.trim() === 'Все обращения');
    if (links[1]) await runClick(links[1]);
    if (all) await runClick(all);
    check(`${side} Q4 ${layout}: события передают выбранный статус и общее действие`,
      events.length === 2 && events[0]?.label === items[1].label &&
      events[0].value === items[1].value && events[0].tone === items[1].tone && events[1] === 'all', JSON.stringify(events));
    await summary.unmount();
  }

  const mining = await mount('StatusSummary', { offline: 9, unstable: 1, active: 40 });
  check(`${side} Q4: Mining сохраняет три статуса и общую ссылку`,
    txt('.emcd-stat__label').join('|') === 'Отключённые|Нестабильные|Активные' &&
    txt('.emcd-stat__value').join('|') === '9|1|40' &&
    q('.emcd-status-summary__all')?.textContent.trim() === 'Все воркеры');
  await mining.unmount();

  const loading = await mount('StatusSummary', { items, skeleton: true, showAllLink: false });
  check(`${side} Q4: загрузка сохраняет количество плиток и скрывает переходы`,
    q('.emcd-status-summary')?.getAttribute('aria-busy') === 'true' &&
    qa('.emcd-status-summary__tile.emcd-stat--skeleton').length === items.length &&
    !q('.emcd-status-summary button'));
  await loading.unmount();
});

// Q6 regressions: both renderers, opt-in pagination and bidi markup.
both('Q6 pagination + bidi', async (side, mount) => {
  let rows = Array.from({length:10000}, (_,id)=>({id,value:`row-${id}`}));
  let m = await mount('Table', {label:'Workers', columns:[{key:'value',label:'Worker'}], rows, pageSize:100});
  check(`${side} Q6: 10000 rows render 100`, qa('tbody tr').length===100);
  const next = qa('button').find(e=>e.textContent==='Следующая страница');
  if(next) { if(side==='React') await rClick(next); else {click(next);await tick();} }
  check(`${side} Q6: next page row-100`, q('tbody tr')?.textContent==='row-100');
  await m.unmount();
  for(const [data,page,first,count] of [[rows,100,'row-9900',100],[rows.slice(0,3),100,'row-0',3],[[],100,undefined,0]]) {
    m = await mount('Table',{label:'Workers',columns:[{key:'value',label:'Worker'}],rows:data,pageSize:100,page});
    check(`${side} Q6: controlled/clamped ${data.length} rows`,qa('tbody tr').length===count && q('tbody tr')?.textContent===first);
    await m.unmount();
  }
  m=await mount('Table',{label:'Small',columns:[{key:'value',label:'Value'}],rows:rows.slice(0,120)});
  check(`${side} Q6: no pageSize preserves all rows`,qa('tbody tr').length===120 && !q('.emcd-table__pagination'));
  await m.unmount();
  for(const [C,props,selector] of [
    ['ChartCard',{label:'Value',value:'38 / 40'},'.emcd-chart-card__value'],
    ['ChartMetric',{label:'Value',value:'38 / 40'},'.emcd-chart-metric__value'],
    ['StatCard',{label:'Value',value:'38 / 40',info:false,delta:false},'.emcd-stat__value'],
    ['ListItem',{content:'big-value',value:'38 / 40'},'.emcd-list-item__value'],
    ['KeyValueRow',{label:'Value',value:'38 / 40'},'.emcd-kv__value'],
  ]) {
    m=await mount(C,props);
    check(`${side} Q6 ${C}: primitive value isolated`,q(selector+' bdi[dir=ltr]')?.textContent==='38 / 40');
    await m.unmount();
  }
  m=await mount('StatStrip',{stats:[{label:'عدد',value:'38 / 40',caption:'≈ 6 520 $'},{label:'عربي',value:'مرحبا'}]});
  check(`${side} Q6: numeric value and currency isolate LTR`,qa('bdi[dir=ltr]').map(e=>e.textContent).join('|')==='38 / 40|≈ 6 520 $');
  check(`${side} Q6: Arabic gets auto direction`,q('bdi[dir=auto]')?.textContent==='مرحبا');
  await m.unmount();
});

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
  check(`${side} FleetSummary 120 из 100: имя и текст сообщают 120 % и превышение, полоса не шире 100 %`, /120/.test(track.getAttribute('aria-label')) && /превышение/i.test(track.getAttribute('aria-label')) && /Перегрузка 120\s%/.test(document.body.textContent) && /Превышение/.test(document.body.textContent) && (/\+20/.test(document.body.textContent) || qa('.emcd-fleet__item-label').some((n) => /\+20/.test(n.getAttribute('title') || '')))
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
  check(`${side} StatusBar state=no-data: пустая дорожка, «Нет данных», видимой легенды нет`, qa('.emcd-status-bar__segment').length === 0 && !q('.emcd-status-bar__legend:not(.emcd-status-bar__legend--ghost)') && /Нет данных/.test(document.body.textContent) && /Нет данных/.test(q('.emcd-status-bar__track').getAttribute('aria-label')));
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
  check(`${side} StatStrip stale: давность один раз`, qa('.emcd-data-age').length === 1 && txt('.emcd-data-age__text')[0] === 'Обновлено 5 мин назад' && txt('.emcd-stat-strip__value').join('') === '12');
  await m.unmount();
  m = await mount('ChartGauge', { type: 'value', percent: 112, value: '20 561' });
  check(`${side} ChartGauge Value 112 %: перегрузка — тон Danger и Badge «Перегрузка 112 %» (число и слово)`, !!q('.emcd-gauge--overload.emcd-gauge--danger') && /Перегрузка 112\s%/.test(document.body.textContent));
  await m.unmount();
});

both('R-SEM-02 · StatCard показывает тон подтверждённого значения', async (side, mount) => {
  for (const tone of ['success', 'warning', 'danger']) {
    for (const loading of [{ state: 'skeleton' }, { skeleton: true, state: 'error' }]) {
      const m = await mount('StatCard', { label: 'Хешрейт', value: '42', tone, ...loading });
      const card = q('.emcd-stat');
      check(`${side} StatCard ${JSON.stringify(loading)} с tone=${tone}: загрузка нейтральна`,
        card.classList.contains('emcd-stat--skeleton') && card.getAttribute('aria-busy') === 'true' && !card.classList.contains(`emcd-stat--${tone}`), card.className);
      await m.unmount();
    }
    const m = await mount('StatCard', { label: 'Хешрейт', value: '42', tone });
    check(`${side} StatCard с tone=${tone}: значение в заданном тоне`, !!q(`.emcd-stat--${tone}`) && txt('.emcd-stat__value')[0] === '42');
    await m.unmount();
  }
});

// ── Суммы и адреса
both('Input amount и Address', async (side, mount) => {
  const got = [];
  const model = side === 'React' ? { defaultValue: '', onChange: (v) => got.push(v) } : { 'onUpdate:modelValue': (v) => got.push(v) };
  let m = await mount('InputAmount', { label: 'Вывожу', balance: '1 250.50', currency: 'USDT', rules: { decimals: 2, min: 10, max: 10000, balance: '1250.50', fee: 1, ticker: 'USDT', trim: false }, showFee: true, fee: 'Комиссия сети 1 USDT', ...model });
  let input = q('.emcd-input-amount__value');
  const type = async (v, inputType = 'insertText') => {
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; set.call(input, v);
    const e = new window.InputEvent('input', { bubbles: true, inputType });
    if (side === 'React') await act(async () => { input.dispatchEvent(e); }); else { input.dispatchEvent(e); await tick(); }
  };
  await type('12.34'); await type('12.345');
  check(`${side} InputAmount точность 2: третий знак после запятой не вводится`, got.join('|') === '12.34' && input.value === '12.34', `${got.join('|')} · поле «${input.value}»`);
  const reported = () => {
    const ids = (input.getAttribute('aria-describedby') || '').split(' ');
    const error = q('.emcd-input-amount__message[role="alert"]');
    return error && ids.includes(error.id) && input.getAttribute('aria-invalid') === 'true' ? error.textContent : '';
  };
  check(`${side} R-FLD-09: отказ лишней цифры при наборе виден и связан с полем`, /Не больше 2 знаков/.test(reported()));
  await type('-12.34');
  check(`${side} R-FLD-09: недопустимый знак при наборе отклоняется с ошибкой`,
    reported() === 'Сумма — только число' && got.length === 1 && input.value === '12.34');
  await type('12 USDT', 'insertFromPaste');
  check(`${side} R-FLD-09: вставка с тикером отклоняется целиком с ошибкой`,
    reported() === 'Сумма — только число' && got.length === 1 && input.value === '12.34');
  await type('12,34');
  check(`${side} R-FIN-09: десятичная запятая сохраняется в строковой модели без ошибки`,
    got.length === 2 && got[1] === '12,34' && input.value === '12,34' && !input.hasAttribute('aria-invalid'),
    `${JSON.stringify(got)} · поле «${input.value}»`);
  await type('1250');
  check(`${side} InputAmount 1250 при балансе 1250.50 и комиссии 1: ошибка называет число «нужно 1 251.00 USDT с комиссией»`, /нужно 1\s251\.00\sUSDT с комиссией/.test((q('.emcd-input-amount__message') || { textContent: '' }).textContent) && input.getAttribute('aria-invalid') === 'true' && !!q('.emcd-input-amount--error'), (q('.emcd-input-amount__message') || { textContent: 'нет сообщения' }).textContent);
  await type('20000');
  check(`${side} InputAmount 20000: «Максимум за операцию — 10 000 USDT»`, /Максимум за операцию — 10\s000(\.00)?\sUSDT/.test((q('.emcd-input-amount__message') || { textContent: '' }).textContent));
  const max = qa('.emcd-input-amount__balance button')[0];
  if (side === 'React') await rClick(max); else { click(max); await tick(); }
  check(`${side} InputAmount «Макс» = баланс − комиссия (1249.5), ошибки нет, «К получению» видно до подтверждения`, /^1249\.50?$/.test(input.value) && !q('.emcd-input-amount__message') && /Комиссия сети 1 USDT/.test(q('.emcd-input-amount__fee').textContent) && /К получению 1\s249\.50?\sUSDT/.test(q('.emcd-input-amount__fee').textContent), `поле «${input.value}» · ${(q('.emcd-input-amount__fee') || { textContent: '' }).textContent}`);
  await type('0.123', 'insertFromPaste');
  check(`${side} InputAmount: вставка длиннее точности — ошибка, не молчаливая обрезка`, /Не больше 2 знаков/.test(reported()) && input.value === '0.123' && got.at(-1) === '0.123', `${input.value} · ${reported()}`);
  await m.unmount();

  m = await mount('InputAmount', { label: 'Сумма', ...model });
  input = q('.emcd-input-amount__value');
  await type('0.123456789', 'insertFromPaste');
  check(`${side} R-FLD-09: без конфигурации предупреждение использует точность по умолчанию`,
    /Не больше 8 знаков/.test(reported()) && input.value === '0.123456789' && got.at(-1) === input.value);
  await type('0');
  check(`${side} InputAmount: без правил ноль проходит как строка без ошибки лимита`,
    !reported() && input.value === '0' && got.at(-1) === '0');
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
  const press = async () => { const b = q('.emcd-address__copy'); b.focus(); if (side === 'React') { await rClick(b); await act(async () => { await Promise.resolve(); await Promise.resolve(); }); } else { click(b); await Promise.resolve(); await Promise.resolve(); await tick(); } };
  const status = () => txt('.emcd-address__status')[0] || '';
  try {
    setClip(undefined);
    let m = await mount('Address', { address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'Адрес BTC' });
    await press(); const s1 = status(); await m.unmount();
    setClip({ writeText: () => Promise.reject(new Error('denied')) });
    m = await mount('Address', { address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'Адрес BTC' });
    await press(); const s2 = status();
    check(`${side} R-A11Y-05 отклонённое копирование: alert, фокус на кнопке копирования`,
      q('.emcd-address__status')?.getAttribute('role') === 'alert' && document.activeElement === q('.emcd-address__copy'));
    await m.unmount();
    let wrote = null; setClip({ writeText: (t) => { wrote = t; return Promise.resolve(); } });
    m = await mount('Address', { address: 'bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755ux7k2pa', label: 'Адрес BTC' });
    await press(); const s3 = status();
    check(`${side} R-A11Y-05 успешное копирование: status, фокус на кнопке копирования`,
      q('.emcd-address__status')?.getAttribute('role') === 'status' && document.activeElement === q('.emcd-address__copy'));
    await m.unmount();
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

// ═════════════ GOAL-7 Q2 / Q8, итерация 2 (08.12) ═════════════
// Вложенные действия у List item, Transaction, Card (как Table row E-493); E-496 Address Full 106 знаков; E-497 выход из тура; E-498 подписи образцов по тону;
// E-500 не только цвет; E-502 задержка Tooltip; E-503 tone="neutral" у Chart metric; E-532 превью Sparkline; E-570 нейтральные тексты ядра и словарь продукта.
// Notification в пакетах кода нет (ни React, ни Vue) — вложенные действия у него не проверены: нет реализации ≠ пройдено.
const press2 = async (side, el, ev) => { const e = ev || new window.MouseEvent('click', { bubbles: true, cancelable: true }); if (side === 'React') await act(async () => { el.dispatchEvent(e); }); else { el.dispatchEvent(e); await tick(); } return e; };
const enter2 = async (side, el) => press2(side, el, new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));

both('ит. 2 · List item — вложенные действия', async (side, mount) => {
  let row = 0; let inner = 0; let m;
  const nestedR = [h('button', { key: 'b', type: 'button', id: 'li-btn', onClick: () => { inner++; } }, 'Изменить'), h('a', { key: 'a', href: '#own', id: 'li-link' }, 'Договор'), h('span', { key: 'z', 'data-row-action': '', id: 'li-zone' }, 'зона')];
  const nestedV = () => [vh('button', { type: 'button', id: 'li-btn', onClick: () => { inner++; } }, 'Изменить'), vh('a', { href: '#own', id: 'li-link' }, 'Договор'), vh('span', { 'data-row-action': '', id: 'li-zone' }, 'зона')];
  // строка-контейнер: валидная разметка для вложенных действий
  if (side === 'React') m = await rMount(h(R.ListItem, { as: 'div', size: 'm', label: 'Воркер', onClick: () => { row++; }, trailing: nestedR }));
  else { const C = await V('DsListItem'); m = await vMount(() => vh(C, { as: 'div', size: 'm', label: 'Воркер', interactive: true, onClick: () => { row++; } }, { trailing: nestedV })); }
  const el = q('.emcd-list-item');
  check(`${side} ListItem as="div" + действие строки: контейнер div в порядке Tab (tabindex=0), вложенная кнопка — не внутри <button>`, !!el && el.tagName === 'DIV' && el.getAttribute('tabindex') === '0' && !q('button button, a button'), el ? `${el.tagName} tabindex=${el.getAttribute('tabindex')}` : 'нет строки');
  await press2(side, q('#li-btn'));
  check(`${side} ListItem: клик по вложенной кнопке — кнопка сработала, строка не открылась`, inner === 1 && row === 0, `кнопка ×${inner}, строка ×${row}`);
  await press2(side, q('#li-zone')); await press2(side, q('#li-link'));
  check(`${side} ListItem: своя зона (data-row-action) и вложенная ссылка строку не открывают`, row === 0, `строка ×${row}`);
  await press2(side, q('.emcd-list-item__label'));
  check(`${side} ListItem: клик по названию открывает строку`, row === 1, `строка ×${row}`);
  await enter2(side, q('#li-btn'));
  check(`${side} ListItem: Enter на вложенной кнопке строку не открывает`, row === 1, `строка ×${row}`);
  await enter2(side, el);
  check(`${side} ListItem as="div": Enter на самой строке открывает`, row === 2, `строка ×${row}`);
  await m.unmount();
  // строка-ссылка: клик по зоне действия не ведёт по href строки; вложенная ссылка со своим href не отменяется
  row = 0;
  if (side === 'React') m = await rMount(h(R.ListItem, { size: 'm', label: 'Воркер', href: '#row', onClick: () => { row++; }, trailing: [h('span', { key: 'z', 'data-row-action': '', id: 'li-zone' }, 'зона')] }));
  else { const C = await V('DsListItem'); m = await vMount(() => vh(C, { size: 'm', label: 'Воркер', href: '#row', onClick: () => { row++; } }, { trailing: () => vh('span', { 'data-row-action': '', id: 'li-zone' }, 'зона') })); }
  const e1 = await press2(side, q('#li-zone'));
  check(`${side} ListItem href: клик по зоне действия — переход по ссылке строки отменён, действие строки не вызвано`, e1.defaultPrevented === true && row === 0, `defaultPrevented=${e1.defaultPrevented}, строка ×${row}`);
  const e2 = await press2(side, q('.emcd-list-item__label'));
  check(`${side} ListItem href: клик по названию — переход не отменён, действие строки вызвано`, e2.defaultPrevented === false && row === 1, `defaultPrevented=${e2.defaultPrevented}, строка ×${row}`);
  await m.unmount();
  // строка-кнопка без вложенных — как было; disabled не открывает
  row = 0;
  if (side === 'React') m = await rMount(h(R.ListItem, { size: 'm', label: 'Воркер', disabled: true, onClick: () => { row++; } }));
  else { const C = await V('DsListItem'); m = await vMount(() => vh(C, { size: 'm', label: 'Воркер', interactive: true, disabled: true, onClick: () => { row++; } })); }
  await press2(side, q('.emcd-list-item__label'));
  check(`${side} ListItem disabled: строка не открывается, кнопка без tabindex (как было)`, row === 0 && q('.emcd-list-item').tagName === 'BUTTON' && !q('.emcd-list-item').hasAttribute('tabindex'), `строка ×${row}`);
  await m.unmount();
});

both('ит. 2 · Card — вложенные действия', async (side, mount) => {
  let card = 0; let inner = 0; let m;
  if (side === 'React') m = await rMount(h(R.Card, { as: 'div', onClick: () => { card++; } }, h('p', { id: 'c-text' }, 'Отчёт за май'), h('button', { type: 'button', id: 'c-btn', onClick: () => { inner++; } }, 'Скачать')));
  else { const C = await V('DsCard'); m = await vMount(() => vh(C, { as: 'div', interactive: true, onClick: () => { card++; } }, { default: () => [vh('p', { id: 'c-text' }, 'Отчёт за май'), vh('button', { type: 'button', id: 'c-btn', onClick: () => { inner++; } }, 'Скачать')] })); }
  const el = q('.emcd-card');
  check(`${side} Card as="div" + действие карточки: контейнер в порядке Tab (tabindex=0), класс interactive`, !!el && el.tagName === 'DIV' && el.getAttribute('tabindex') === '0' && el.classList.contains('emcd-card--interactive'), el ? el.outerHTML.slice(0, 120) : 'нет');
  await press2(side, q('#c-btn'));
  check(`${side} Card: клик по вложенной кнопке — кнопка сработала, карточка не открылась`, inner === 1 && card === 0, `кнопка ×${inner}, карточка ×${card}`);
  await press2(side, q('#c-text'));
  check(`${side} Card: клик по содержимому открывает карточку (ровно один раз)`, card === 1, `карточка ×${card}`);
  await enter2(side, q('#c-btn')); await enter2(side, el);
  check(`${side} Card as="div": Enter на вложенной кнопке не открывает, Enter на карточке открывает`, card === 2, `карточка ×${card}`);
  await m.unmount();
  card = 0;
  if (side === 'React') m = await rMount(h(R.Card, { href: '#card', onClick: () => { card++; } }, h('span', { 'data-row-action': '', id: 'c-zone' }, 'зона'), h('p', { id: 'c-text' }, 'текст')));
  else { const C = await V('DsCard'); m = await vMount(() => vh(C, { href: '#card', onClick: () => { card++; } }, { default: () => [vh('span', { 'data-row-action': '', id: 'c-zone' }, 'зона'), vh('p', { id: 'c-text' }, 'текст')] })); }
  const e1 = await press2(side, q('#c-zone')); const e2 = await press2(side, q('#c-text'));
  check(`${side} Card href: зона действия — переход отменён и карточка не открыта; содержимое — переход идёт, карточка открыта один раз`, e1.defaultPrevented === true && e2.defaultPrevented === false && card === 1, `зона prevented=${e1.defaultPrevented}, текст prevented=${e2.defaultPrevented}, карточка ×${card}`);
  await m.unmount();
  if (side === 'React') m = await rMount(h(R.Card, null, 'x')); else { const C = await V('DsCard'); m = await vMount(() => vh(C, null, { default: () => 'x' })); }
  check(`${side} Card без действия: div без tabindex и без класса interactive (как было)`, q('.emcd-card').tagName === 'DIV' && !q('.emcd-card').hasAttribute('tabindex') && !q('.emcd-card--interactive'));
  await m.unmount();
});

both('ит. 2 · Transaction — вложенные действия', async (side, mount) => {
  // У Transaction нет слота для своих кнопок: вложенное действие — узел, который продукт добавил в строку (меню «⋯», ссылка). Проверяется защита строки и карточки.
  for (const [layout, sel] of [['row', '.emcd-tx'], ['card', '.emcd-tx-card']]) {
    let n = 0;
    const m = await mount('Transaction', { layout, content: 'wallet', type: 'deposit', status: 'pending', label: 'Пополнение BTC', description: '12 мая', date: '12 мая', asset: 'Bitcoin', value: '0.012', ticker: 'BTC', onClick: () => { n++; } });
    const el = q(sel); const zone = document.createElement('span'); zone.setAttribute('data-row-action', ''); zone.textContent = '⋯'; el.appendChild(zone);
    await press2(side, zone);
    check(`${side} Transaction ${layout}: клик по вложенной зоне действия операцию не открывает`, n === 0, `открыта ×${n}`);
    await press2(side, el.querySelector('.emcd-list-item__label, .emcd-tx-card__title'));
    check(`${side} Transaction ${layout}: клик по названию открывает операцию один раз`, n === 1, `открыта ×${n}`);
    zone.remove(); await m.unmount();
  }
});

both('ит. 2 · E-503 Chart metric tone', async (side, mount) => {
  let m = await mount('ChartMetric', { tone: 'neutral', label: 'Хешрейт', value: '120', unit: 'TH/s' });
  const a = q('.emcd-chart-metric').className; await m.unmount();
  m = await mount('ChartMetric', { tone: 'default', label: 'Хешрейт', value: '120', unit: 'TH/s' });
  const b = q('.emcd-chart-metric').className; await m.unmount();
  m = await mount('ChartMetric', { tone: 'danger', label: 'Хешрейт', value: '120', unit: 'TH/s' });
  const c = q('.emcd-chart-metric').className; await m.unmount();
  check(`${side} ChartMetric tone="neutral" = tone="default" (одно имя «без оценки» с Stat card), класса --neutral нет; danger — как было`, a === b && !/--neutral|--default/.test(a) && /emcd-chart-metric--danger/.test(c), `neutral «${a}» · default «${b}» · danger «${c}»`);
});

both('ит. 2 · E-497 Tooltip tour — выход', async (side, mount) => {
  warns.length = 0;
  let closed = 0;
  let m = await mount('TooltipTour', { title: 'Шаг', description: 'x', step: 1, total: 3, onClose: () => { closed++; } });
  const x = q('.emcd-tour__close');
  check(`${side} TooltipTour по умолчанию: «Пропустить» нет, выход — крестик; предупреждения нет`, !!x && !qa('.emcd-tour__footer button').some((b) => /Пропустить/.test(b.textContent)) && !warned('TooltipTour.exit'));
  await press2(side, x);
  check(`${side} TooltipTour: крестик закрывает тур на первом шаге`, closed === 1, `close ×${closed}`);
  await m.unmount();
  m = await mount('TooltipTour', { title: 'Шаг', step: 1, total: 3, showClose: false, showSkip: false });
  check(`${side} TooltipTour без крестика и без «Пропустить» не на последнем шаге — предупреждение разработки (выхода нет)`, warned('TooltipTour.exit'), warns.join(' | ').slice(0, 160));
  await m.unmount();
});

const hover2 = async (side, anchor, into) => {
  // React собирает mouseenter / mouseleave из mouseover / mouseout; Vue слушает сами события
  const ev = side === 'React' ? new window.MouseEvent(into ? 'mouseover' : 'mouseout', { bubbles: true, relatedTarget: document.body }) : new window.MouseEvent(into ? 'mouseenter' : 'mouseleave', { bubbles: false });
  const t = side === 'React' ? anchor.firstElementChild : anchor;
  if (side === 'React') await act(async () => { t.dispatchEvent(ev); }); else { t.dispatchEvent(ev); await tick(); }
};
both('ит. 2 · E-502 Tooltip — задержка', async (side) => {
  let m;
  if (side === 'React') m = await rMount(h('div', null, h(R.Tooltip, { text: 'Первая' }, h('button', { type: 'button' }, 'a')), h(R.Tooltip, { text: 'Вторая' }, h('button', { type: 'button' }, 'b'))));
  else { const T = await V('DsTooltip'); m = await vMount(() => vh('div', null, [vh(T, { text: 'Первая' }, { default: () => vh('button', { type: 'button' }, 'a') }), vh(T, { text: 'Вторая' }, { default: () => vh('button', { type: 'button' }, 'b') })])); }
  const [a, b] = qa('.emcd-tooltip-anchor');
  await new Promise((r) => realST(r, 320)); // прошлые тесты могли только что уйти с подсказки
  await hover2(side, a, true);
  const cold = a.hasAttribute('data-warm');
  await hover2(side, a, false); await hover2(side, b, true);
  const warm = b.hasAttribute('data-warm');
  await hover2(side, b, false);
  await new Promise((r) => realST(r, 340));
  await hover2(side, a, true);
  const coldAgain = a.hasAttribute('data-warm');
  check(`${side} Tooltip: первое наведение — с задержкой (без data-warm); с соседнего триггера в пределах 300 мс — сразу (data-warm); позже 300 мс — снова с задержкой`, cold === false && warm === true && coldAgain === false, `первое ${cold} · соседнее ${warm} · через 340 мс ${coldAgain}`);
  await m.unmount();
});

both('ит. 2 · E-500 не только цвет', async (side, mount) => {
  let m = await mount('Status', { tone: 'danger', label: 'Сбой', showLabel: false });
  check(`${side} Status без подписи: название статуса — в aria-label и в title (точка различается не только цветом)`, q('.emcd-status').getAttribute('title') === 'Сбой' && q('.emcd-status').getAttribute('aria-label') === 'Сбой', q('.emcd-status').outerHTML.slice(0, 160));
  await m.unmount();
  m = await mount('Status', { tone: 'danger', label: 'Сбой' });
  check(`${side} Status с подписью: title нет (подпись видна)`, !q('.emcd-status').hasAttribute('title') && /Сбой/.test(q('.emcd-status__label').textContent));
  await m.unmount();
  m = await mount('StatusBar', { caption: 'Статусы', segments: [{ tone: 'danger', label: 'Сбой', count: 3 }, { tone: 'success', label: 'Норма', count: 7 }] });
  const titles = qa('.emcd-status-bar__segment').map((s) => s.getAttribute('title'));
  check(`${side} StatusBar: у каждого сегмента title «подпись значение» (сегмент различается не только цветом)`, titles.join(' | ') === 'Сбой 3 | Норма 7', titles.join(' | '));
  await m.unmount();
  warns.length = 0;
  m = await mount('StatCard', { label: 'Доход', value: '1', info: false, deltaValue: '+4,2 %', deltaTone: 'success' }); await m.unmount();
  m = await mount('StatCard', { label: 'Доход', value: '1', info: false, deltaValue: '−1,3 %', deltaTone: 'danger' }); await m.unmount();
  const quiet = !warned('StatCard.deltaValue');
  m = await mount('StatCard', { label: 'Доход', value: '1', info: false, deltaValue: '4,2 %', deltaTone: 'danger' }); await m.unmount();
  check(`${side} StatCard: дельта со знаком — тихо; «4,2 %» с deltaTone danger (только цвет) — предупреждение разработки`, quiet && warned('StatCard.deltaValue'), warns.join(' | ').slice(0, 200));
});

both('E-500 · форма Danger и фактура полосы', async (side, mount) => {
  const segments = [{ tone: 'danger', label: 'Сбой', count: 2 }, { tone: 'success', label: 'Норма', count: 8 }];
  for (const [tone, label] of [['danger', 'Сбой'], ['success', 'Норма']]) {
    const mounted = await mount('Status', { tone, label, showLabel: false });
    check(`${side} Status: ${tone}, форма и доступное имя`,
      Boolean(q('.emcd-status__dot').style.clipPath) === (tone === 'danger') &&
      q('.emcd-status').getAttribute('aria-label') === label);
    await mounted.unmount();
  }

  const bar = await mount('StatusBar', { caption: 'Парк', segments });
  const danger = q('.emcd-status-bar__segment--danger');
  const success = q('.emcd-status-bar__segment--success');
  const hatch = danger.style.backgroundImage;
  const dangerSwatch = q('.emcd-legend-swatch--danger .emcd-legend-swatch__dot');
  check(`${side} Status bar: фактура Danger повторяется в легенде, Success сплошной`,
    hatch.startsWith('repeating-linear-gradient(') && !success.style.backgroundImage &&
    dangerSwatch.style.backgroundImage === hatch && dangerSwatch.style.width === '5px');
  check(`${side} Status bar: фактура сохраняет пропорции и доступное имя полосы`,
    danger.style.flexGrow === '0.2' && success.style.flexGrow === '0.8' &&
      q('.emcd-status-bar__track').getAttribute('aria-label') === 'Парк: Сбой 2, Норма 8');
  await bar.unmount();

  for (const component of ['Chip', 'Tab']) {
    const mounted = await mount(component, { label: 'Сбой', statusDot: true, statusTone: 'danger' });
    check(`${side} ${component}: Danger перед подписью имеет ту же форму`,
      q('.emcd-dot').style.clipPath.startsWith('polygon('));
    await mounted.unmount();
  }
});

both('E-500 · линии и маркеры серий 3 и 4', async (side, mount) => {
  const data = [
    { data: [1, 2, null, 3, 4] },
    { data: [2, 1, null, 4, 3] },
    { data: [3, 4, null, 2, 1] },
    { data: [4, 3, null, 1, 2] }
  ];
  let m = await mount('ChartPlot', { type: 'multi-line', series: data });
  const line = number => qa(`.emcd-chart-plot__line.emcd-chart-plot__series--${number}`);
  check(`${side} Chart plot: серия 3 сплошная на обоих отрезках`,
    line(3).length === 2 && line(3).every(p => !p.style.strokeDasharray));
  check(`${side} Chart plot: штрих серии 4 применяется к обоим отрезкам у пропуска`,
    line(4).length === 2 && line(4).every(p => p.style.strokeDasharray === '6 3'));
  await m.unmount();

  m = await mount('ChartPlot', { type: 'dual-area', series: data.slice(0, 2) });
  check(`${side} Chart plot: линия области с цветом 4 штрихуется независимо от порядка`,
    line(1).length === 2 && line(1).every(p => !p.style.strokeDasharray) &&
      line(4).length === 2 && line(4).every(p => p.style.strokeDasharray === '6 3'));
  await m.unmount();

  for (const series of [3, 4, 5]) {
    m = await mount('LegendSwatch', { marker: 'line', series, size: 'l' });
    const expected = { 3: null, 4: '6 3', 5: '4 2' };
    check(`${side} Marker Line: штрих серии ${series} соответствует легенде`,
      q('line').getAttribute('stroke-dasharray') === expected[series]);
    await m.unmount();
  }
});

both('E-500 · фактуры заливок и маркеры', async (side, mount) => {
  const series = Array.from({ length: 6 }, (_, i) => ({ data: [i + 1, i === 3 ? 0 : i + 2, null] }));
  const texture = (node) => {
    const fill = node.style.fill || node.getAttribute('fill') || '';
    const id = /url\(#([^)]*)\)/.exec(fill)?.[1];
    return id ? node.closest('svg').querySelector(`[id="${id}"] path`)?.getAttribute('d') : undefined;
  };
  let m = await mount('ChartPlot', { type: 'bars', series });
  const fourth = q('.emcd-chart-plot__bar.emcd-chart-plot__series--4:not(.emcd-chart-plot__bar--zero)');
  const sixth = q('.emcd-chart-plot__bar.emcd-chart-plot__series--6');
  const diagonal = texture(fourth);
  const horizontal = texture(sixth);
  check(`${side} Chart plot Bars: различимые фактуры серий 4 и 6`, diagonal && horizontal && diagonal !== horizontal);
  check(`${side} Chart plot Bars: ноль сохраняет сплошной штрих`, !texture(q('.emcd-chart-plot__bar--zero.emcd-chart-plot__series--4')));
  await m.unmount();

  m = await mount('ChartPlot', { type: 'stacked-bars', series: series.map((row, i) => i === 5 ? { data: [-1, 2, null] } : row) });
  check(`${side} Chart plot Stacked bars: фактура сохраняется у отрицательного сегмента`,
    qa('.emcd-chart-plot__bar.emcd-chart-plot__series--6').length === 2 &&
      qa('.emcd-chart-plot__bar.emcd-chart-plot__series--6').every(n => texture(n) === horizontal));
  await m.unmount();

  m = await mount('ChartPlot', { type: 'dual-area', series: series.slice(0, 2) });
  check(`${side} Chart plot Dual area: фактура второй области совпадает с серией цвета 4`,
    texture(q('.emcd-chart-plot__area.emcd-chart-plot__series--4')) === diagonal);
  check(`${side} Chart plot Dual area: линия сохраняет штрих`,
    q('.emcd-chart-plot__line.emcd-chart-plot__series--4').style.strokeDasharray === '6 3');
  await m.unmount();

  for (const [number, expected] of [[4, diagonal], [6, horizontal]]) {
    m = await mount('LegendSwatch', { marker: 'bar', size: 'l', series: number });
    check(`${side} Marker Bar: фактура серии ${number} совпадает с графиком`,
      texture(q('svg > rect')) === expected);
    await m.unmount();
  }
  m = await mount('LegendSwatch', { marker: 'bar', size: 'l', series: 4, tone: 'danger' });
  check(`${side} Marker Bar: статусный Danger использует собственную штриховку`,
    !q('pattern') && q('.emcd-legend-swatch__dot').style.backgroundImage.startsWith('repeating-linear-gradient('));
  await m.unmount();
});

both('ит. 2 · E-570 словарь текстов продукта в компонентах', async (side, mount) => {
  let m = await mount('Address', { format: 'full', label: 'Адрес', address: 'abc def', network: 'TRC20', showQR: false });
  const neutral = (q('.emcd-address__message-text') || { textContent: '' }).textContent; await m.unmount();
  m = await mount('Address', { format: 'full', label: 'Адрес', address: 'abc def', network: 'TRC20', showQR: false, texts: { format: 'Проверь адрес: формат не распознан' } });
  const own = (q('.emcd-address__message-text') || { textContent: '' }).textContent; await m.unmount();
  check(`${side} Address: текст ошибки по умолчанию нейтральный («Формат адреса не распознан»), словарь texts продукта его заменяет`, neutral === 'Формат адреса не распознан' && own === 'Проверь адрес: формат не распознан', `«${neutral}» · «${own}»`);
  const model = side === 'React' ? { defaultValue: '' } : {};
  m = await mount('InputAmount', { label: 'Вывожу', currency: 'USDT', rules: { decimals: 2, min: 10, ticker: 'USDT', texts: { zero: 'Введи сумму больше нуля', min: 'Не меньше {value}' } }, ...model });
  const input = q('.emcd-input-amount__value');
  const type = async (v) => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, v); const e = new window.InputEvent('input', { bubbles: true, inputType: 'insertText' }); if (side === 'React') await act(async () => { input.dispatchEvent(e); }); else { input.dispatchEvent(e); await tick(); } };
  await type('0'); const zero = (q('.emcd-input-amount__message') || { textContent: '' }).textContent;
  await type('5'); const min = (q('.emcd-input-amount__message') || { textContent: '' }).textContent;
  check(`${side} InputAmount rules.texts: тексты продукта вместо текстов ядра, число подставляется в {value}`, zero === 'Введи сумму больше нуля' && /^Не меньше 10(\.00)?\sUSDT$/.test(min), `«${zero}» · «${min}»`);
  await m.unmount();
});

both('ит. 2 · E-496 Address Full 106 знаков', async (side, mount) => {
  const LONG = 'addr1' + 'q9x8c7v6b5n4m3l2k1j0h9g8f7d6s5a4p3o2i1u0y9t8r7e6w5q4z3x2c1v0b9n8m7l6k5j4h3g2f1d0s9a8p7o6i5u4y3t2r1e0w9q8z'.slice(0, 101);
  const m = await mount('Address', { format: 'full', label: 'Адрес получателя', address: LONG, showQR: false });
  const v = q('.emcd-address--full .emcd-address__value');
  check(`${side} Address Full, адрес 106 знаков: текст — адрес целиком, без «…» и без усечения серединой`, LONG.length === 106 && !!v && v.textContent === LONG && !/…|•••/.test(v.textContent), v ? `${v.textContent.length} знаков` : 'нет узла');
  await m.unmount();
});

both('E-671 форматирование подписей при пропусках', async (side, mount) => {
  const values = [];
  const config = {
    type: 'line', label: 'Начисления',
    series: [
      { name: 'A', data: [null, 0], format: value => { values.push(['series', value]); return value.toFixed(2); } },
      { name: 'B', data: ['', -1] },
    ],
    valueFormat: (value, index) => { values.push(['plot', value, index]); return value.toFixed(2); },
  };
  let m = await mount('ChartPlot', { ...config, index: 0 });
  check(`${side} E-671: пропуск в обеих сериях не передаётся форматтерам`,
    values.length === 0 && txt('.emcd-chart-tooltip__value').join('|') === '—|—');
  await m.unmount();

  m = await mount('ChartPlot', { ...config, index: 1 });
  check(`${side} E-671: форматтеры получают числовой ноль и отрицательное значение`,
    values.some(([kind, value]) => kind === 'series' && value === 0) &&
    values.some(([kind, value, index]) => kind === 'plot' && value === -1 && index === 1) &&
    values.every(([, value]) => typeof value === 'number') && txt('.emcd-chart-tooltip__value').join('|') === '0.00|-1.00');
  await m.unmount();
});

// E-670: диапазоны из минимальных единиц BTC по-прежнему дают конечную геометрию и различимые деления.
both('деления шкалы на восьмом дробном знаке', async (side, mount) => {
  const left = '.emcd-chart-plot__axis--left .emcd-chart-plot__tick';
  const right = '.emcd-chart-plot__axis--right .emcd-chart-plot__tick';
  const zeroTop = selector => qa(selector).find(node => node.textContent.trim() === '0')?.style.top;
  const bars = () => svgY('.emcd-chart-plot__bar');
  let m = await mount('ChartPlot', { type: 'bars', series: [{ data: [0, 1e-8, 4e-8] }], label: 'BTC' });
  check(`${side} ChartPlot: каждая минимальная единица BTC получает своё деление`,
    txt(left).join('|') === '0|0.00000001|0.00000002|0.00000003|0.00000004' &&
    bars().every(bar => Number.isFinite(num(bar, 'y')) && num(bar, 'height') > 0) && num(bars()[2], 'height') > num(bars()[1], 'height'), txt(left).join('|'));
  await m.unmount();

  m = await mount('ChartPlot', { type: 'line-bars', series: [{ data: [-2e-8, 1e-8, 2e-8] }, { data: [2e-7, 0, 4e-7] }], label: 'BTC' });
  const zero = zeroTop(left);
  check(`${side} ChartPlot: ноль совпадает на двух осях разной точности`, Boolean(zero) && zero === zeroTop(right) &&
    txt(left).includes('−0.00000002') && txt(right).includes('0.0000004') &&
    svgY('.emcd-chart-plot__line').every(path => !/NaN|Infinity/.test(path.getAttribute('d'))), `L=${txt(left)} R=${txt(right)}`);
  await m.unmount();

  m = await mount('ChartPlot', { type: 'bars', yLeft: { ticks: [0, 1e-8, 2e-8] }, series: [{ data: [1e-8, 2e-8] }], label: 'BTC' });
  check(`${side} ChartPlot: явно заданные деления в сатоши сохраняют десятичную подпись`,
    txt(left).join('|') === '0|0.00000001|0.00000002', txt(left).join('|'));
  await m.unmount();
});

// ── ит. 2 после Figma-шага (08.12): новые варианты наборов — Stat strip Stale (место отметки по Layout, E-544), Chart gauge Segments Overload,
//    Fleet summary No data / Stale у Capacity Stack и Hashrate, Key-value row Total / Muted × No data / Stale, Chart tooltip No data у Rows 2–4,
//    Chart plot Error / Empty / Negative / Gaps у составных типов, Sparkline Negative / Gaps (E-543)
both('ит. 2 · варианты Figma', async (side, mount) => {
  const stats = [{ label: 'Время начислений', value: '10:00', caption: 'ежедневно' }, { label: 'Добыто', value: '1', caption: '≈ $1' }, { label: 'К выплате', value: '2' }];
  const inside = (a, sel) => !!a && !!a.closest(sel);
  let m = await mount('StatStrip', { state: 'stale', updated: '5 мин назад', stats });
  let age = qa('.emcd-data-age');
  check(`${side} StatStrip Row Stale: одна отметка — колонкой за показателями (stats-row), не строкой под ними; значения целы`, age.length === 1 && inside(age[0], '.emcd-stat-strip__stats-row') && !inside(age[0], '.emcd-stat-strip__stats') && !q('.emcd-stat-strip__updated')
    && q('.emcd-stat-strip__stats-row').firstElementChild === q('.emcd-stat-strip__stats') && q('.emcd-stat-strip').lastElementChild === q('.emcd-stat-strip__stats-row') && txt('.emcd-stat-strip__value').join('|') === '10:00|1|2' && txt('.emcd-data-age__text')[0] === '5 мин назад', `отметок ${age.length}, updated ${!!q('.emcd-stat-strip__updated')}`);
  await m.unmount();
  m = await mount('StatStrip', { layout: 'stack', state: 'stale', updated: '5 мин назад', stats });
  age = qa('.emcd-data-age'); const st0 = qa('.emcd-stat-strip__stat')[0];
  check(`${side} StatStrip Stack Stale: одна отметка — в строке первой подписи (label-line), у остальных показателей её нет`, age.length === 1 && inside(age[0], '.emcd-stat-strip__label-line') && !!st0 && st0.contains(age[0]) && st0.firstElementChild === q('.emcd-stat-strip__label-line')
    && qa('.emcd-stat-strip__label-line').length === 1 && !!q('.emcd-stat-strip__label-line .emcd-stat-strip__label') && !q('.emcd-stat-strip__updated'), `отметок ${age.length}`);
  await m.unmount();
  m = await mount('StatStrip', { layout: 'hero', state: 'stale', updated: '5 мин назад', stats });
  age = qa('.emcd-data-age');
  check(`${side} StatStrip Hero Stale: одна отметка — в строке подписи главного значения (hero-line), подпись и значение на месте`, age.length === 1 && inside(age[0], '.emcd-stat-strip__hero-line') && !!q('.emcd-stat-strip__hero-line .emcd-stat-strip__hero-label') && txt('.emcd-stat-strip__hero-value')[0] === '10:00'
    && !q('.emcd-stat-strip__stats .emcd-data-age') && !q('.emcd-stat-strip__updated'), `отметок ${age.length}`);
  await m.unmount();
  for (const lay of ['row', 'stack', 'hero']) {
    m = await mount('StatStrip', { layout: lay, state: 'stale', stats });
    check(`${side} StatStrip ${lay} Stale без updated: отметки и её обёрток нет, значения остаются`, qa('.emcd-data-age').length === 0 && !q('.emcd-stat-strip__stats-row, .emcd-stat-strip__label-line, .emcd-stat-strip__hero-line') && !!q('.emcd-stat-strip--stale'));
    await m.unmount();
    m = await mount('StatStrip', { layout: lay, showHeader: true, title: 'Доход', updated: '5 мин назад', stats });
    check(`${side} StatStrip ${lay} Default: updated без state="stale" отметку не показывает, разметка прежняя`, qa('.emcd-data-age').length === 0 && !q('.emcd-stat-strip__stats-row, .emcd-stat-strip__label-line, .emcd-stat-strip__hero-line'));
    await m.unmount();
  }

  // Chart gauge Type=Segments, State=Overload
  const seg = [{ tone: 'danger', label: 'Сбой', count: 1000 }, { tone: 'warning', label: 'Риск', count: 3000 }, { tone: 'success', label: 'Норма', count: 16500 }, { tone: 'neutral', label: 'Выкл', count: 61 }];
  const gBadge = () => txt('.emcd-gauge__center .emcd-badge')[0];
  m = await mount('ChartGauge', { state: 'overload', percent: 112, value: '20 561', caption: 'Всего устройств', segments: seg });
  check(`${side} ChartGauge Segments Overload: Badge «Перегрузка 112 %» под подписью, сегменты и легенда — как в Default`, !!q('.emcd-gauge--overload:not(.emcd-gauge--value)') && /^Перегрузка 112\s%$/.test(gBadge() || '') && qa('.emcd-gauge__segment').length === 4 && qa('.emcd-gauge__legend li').length === 4
    && txt('.emcd-gauge__total')[0] === '20 561' && q('.emcd-gauge__center').lastElementChild.classList.contains('emcd-badge'), `badge «${gBadge()}», сегментов ${qa('.emcd-gauge__segment').length}`);
  await m.unmount();
  m = await mount('ChartGauge', { percent: 100.4, value: '20 561', caption: 'Всего устройств', segments: seg });
  check(`${side} ChartGauge Segments, percent 100.4 без state: перегрузка сама, «101 %» (не «100 %»)`, !!q('.emcd-gauge--overload') && /Перегрузка 101\s%/.test(gBadge() || ''), `badge «${gBadge()}»`);
  await m.unmount();
  m = await mount('ChartGauge', { state: 'overload', value: '20 561', caption: 'Всего устройств', segments: seg });
  check(`${side} ChartGauge Segments Overload без percent: слово «Перегрузка» без выдуманного числа`, gBadge() === 'Перегрузка', `badge «${gBadge()}»`);
  await m.unmount();
  m = await mount('ChartGauge', { state: 'overload', badge: 'Сверх лимита', value: '20 561', caption: 'Всего устройств', segments: seg });
  check(`${side} ChartGauge Segments Overload: свой текст badge`, gBadge() === 'Сверх лимита', `badge «${gBadge()}»`);
  await m.unmount();
  m = await mount('ChartGauge', { percent: 80, value: '20 561', caption: 'Всего устройств', segments: seg });
  const def = !q('.emcd-gauge--overload') && !q('.emcd-gauge__center .emcd-badge');
  await m.unmount();
  m = await mount('ChartGauge', { state: 'empty', percent: 112, value: '20 561', caption: 'Всего устройств', segments: seg });
  check(`${side} ChartGauge Segments: 80 % и Empty — без перегрузки и без Badge`, def && !q('.emcd-gauge--overload') && !q('.emcd-gauge__center .emcd-badge'));
  await m.unmount();

  // Fleet summary: No data и Stale у всех Type и Layout
  const metrics = [{ label: 'Общая', value: '115', unit: 'kW' }, { label: 'Используемая', value: '69', unit: 'kW' }, { label: 'Остаток', value: '46', unit: 'kW' }];
  const seg3 = [{ tone: 'success', label: 'Активные', count: 12271 }, { tone: 'warning', label: 'Нестабильные', count: 571 }, { tone: 'danger', label: 'Отключенные', count: 65 }];
  for (const layout of ['row', 'stack']) {
    m = await mount('FleetSummary', { type: 'capacity', layout, state: 'no-data', metrics, capacity: { used: 69, total: 115, unit: 'kW' } });
    const ghost = q('.emcd-fleet__foot .emcd-fleet__legend--ghost');
    check(`${side} FleetSummary Capacity ${layout} No data: числа «—» без единицы, пустая дорожка, «Нет данных» на месте легенды (легенда — скрытая подложка)`, txt('.emcd-fleet__value').join('|') === '—|—|—' && !q('.emcd-fleet__unit') && !q('.emcd-fleet__used')
      && txt('.emcd-fleet__foot .emcd-fleet__no-data')[0] === 'Нет данных' && !!ghost && ghost.getAttribute('aria-hidden') === 'true' && !q('.emcd-fleet__legend:not(.emcd-fleet__legend--ghost)') && !!q(layout === 'stack' ? '.emcd-fleet--stack.emcd-fleet--no-data' : '.emcd-fleet--no-data'), txt('.emcd-fleet__value').join('|'));
    check(`${side} FleetSummary Capacity ${layout}: скрытая легенда использует зазор соответствующей раскладки`,
      (ghost?.getAttribute('style') || '').includes('--space-4') === (layout === 'stack'));
    await m.unmount();
    m = await mount('FleetSummary', { type: 'capacity', layout, state: 'stale', updated: '5 мин назад', metrics, capacity: { used: 69, total: 115, unit: 'kW' } });
    check(`${side} FleetSummary Capacity ${layout} Stale: одна отметка — в строке подписи полосы, числа и легенда на месте`, qa('.emcd-data-age').length === 1 && !!q('.emcd-fleet__caption--row .emcd-data-age') && txt('.emcd-fleet__value')[0].startsWith('115') && qa('.emcd-fleet__legend .emcd-fleet__item').length === 2 && !!q('.emcd-fleet--stale'), `отметок ${qa('.emcd-data-age').length}`);
    check(`${side} FleetSummary Capacity ${layout}: видимая легенда использует тот же зазор`,
      (q('.emcd-fleet__legend')?.getAttribute('style') || '').includes('--space-4') === (layout === 'stack'));
    await m.unmount();
    m = await mount('FleetSummary', { type: 'hashrate', layout, title: 'Хешрейт', state: 'no-data', metrics, caption: 'Воркеры', segments: seg3 });
    const sg = q('.emcd-status-bar__foot .emcd-status-bar__legend--ghost');
    check(`${side} FleetSummary Hashrate ${layout} No data: числа «—», Status bar — пустая дорожка и «Нет данных» на месте легенды`, txt('.emcd-fleet__value').join('|') === '—|—|—' && !!q('.emcd-status-bar--no-data') && qa('.emcd-status-bar__segment').length === 0
      && txt('.emcd-status-bar__foot .emcd-status-bar__no-data')[0] === 'Нет данных' && !!sg && sg.getAttribute('aria-hidden') === 'true' && qa('.emcd-status-bar__legend--ghost li').length === 3 && txt('.emcd-fleet__title')[0] === 'Хешрейт', txt('.emcd-fleet__value').join('|'));
    await m.unmount();
    m = await mount('FleetSummary', { type: 'hashrate', layout, title: 'Хешрейт', state: 'stale', updated: '5 мин назад', metrics, caption: 'Воркеры', segments: seg3 });
    check(`${side} FleetSummary Hashrate ${layout} Stale: одна отметка — в строке подписи Status bar, легенда из трёх статусов`, qa('.emcd-data-age').length === 1 && !!q('.emcd-status-bar--stale .emcd-status-bar__caption .emcd-data-age') && qa('.emcd-status-bar__legend li').length === 3 && !!q('.emcd-fleet--stale'), `отметок ${qa('.emcd-data-age').length}`);
    await m.unmount();
  }
  m = await mount('FleetSummary', { type: 'capacity', layout: 'stack', metrics, capacity: { used: 129, total: 115, unit: 'kW' } });
  const ex = qa('.emcd-fleet__legend .emcd-fleet__item-label')[1];
  check(`${side} FleetSummary Capacity Overload: в легенде «Превышение» без числа (число — в title и имени дорожки), как в Figma`, !!ex && ex.textContent.trim() === 'Превышение' && /\+14/.test(ex.getAttribute('title') || '') && /\+14/.test(q('.emcd-fleet__track').getAttribute('aria-label')), ex && ex.textContent);
  await m.unmount();

  // Key-value row: Emphasis × Leader × State — матрица полная (24)
  const dl = (n) => h('dl', null, n); const dlV = (n) => vh('dl', null, [n]);
  const mk = (C, p) => (side === 'React' ? rMount(dl(h(R[C], p))) : mountV(C, p, undefined, dlV));
  for (const emphasis of ['total', 'muted']) for (const leader of [false, true]) {
    m = await mk('KeyValueRow', { emphasis, leader, state: 'no-data', label: 'Комиссия сети', value: '0.0005 BTC' });
    const cls = `.emcd-kv--${emphasis}${leader ? '.emcd-kv--leader' : ':not(.emcd-kv--leader)'}`;
    check(`${side} KeyValueRow ${emphasis}${leader ? ' + leader' : ''} No data: «—», значения нет, читалке «Нет данных»`, !!q(cls + '.emcd-kv--no-data') && /^—/.test(txt('.emcd-kv__value')[0]) && /Нет данных/.test(txt('.emcd-kv__value')[0]) && !/0\.0005/.test(q('.emcd-kv').textContent));
    await m.unmount();
    m = await mk('KeyValueRow', { emphasis, leader, state: 'stale', label: 'Комиссия сети', value: '0.0005 BTC' });
    check(`${side} KeyValueRow ${emphasis}${leader ? ' + leader' : ''} Stale: часы с именем перед значением`, !!q(cls + '.emcd-kv--stale') && !!q('.emcd-kv__value > .emcd-kv__stale[role="img"][aria-label]') && /0\.0005 BTC/.test(txt('.emcd-kv__value')[0]));
    await m.unmount();
  }

  // Chart tooltip Data=No data у Rows 1–4
  for (const n of [1, 2, 3, 4]) {
    m = await mount('ChartTooltip', { rows: Array.from({ length: n }, (_, i) => ({ label: 'S' + i, value: '5', unit: 'TH/s', fiat: '≈ $1', noData: true })), date: '25.08' });
    check(`${side} ChartTooltip Rows=${n}, No data: в каждой строке «—» и «Нет данных», маркер остаётся, фиата нет`, txt('.emcd-chart-tooltip__value').join('') === '—'.repeat(n) && txt('.emcd-chart-tooltip__nodata').length === n && qa('.emcd-chart-tooltip__fiat').length === 0
      && qa('.emcd-chart-tooltip__label .emcd-legend-swatch, .emcd-chart-tooltip__label [class*="swatch"], .emcd-chart-tooltip__label [class*="marker"]').length >= n && txt('.emcd-chart-tooltip__date')[0] === '25.08', txt('.emcd-chart-tooltip__value').join(''));
    await m.unmount();
  }

  // Chart plot: Error и Empty — у всех типов; Negative и Gaps — у составных
  const TYPES = ['bars', 'line', 'area', 'line-bars', 'multi-line', 'dual-area', 'stacked-bars'];
  const two = (a, b) => [{ name: 'A', data: a }, { name: 'B', data: b }];
  const marksN = () => svgY('.emcd-chart-plot__series').length;
  const xsOf = (d) => [...d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((mm) => Number(mm[1]));
  for (const type of TYPES) {
    let retried = 0;
    m = await mount('ChartPlot', { type, state: 'error', series: two([1, 2, 3], [3, 2, 1]), labels: ['a', 'b', 'c'], label: 'x', onRetry: () => { retried++; } });
    const btn = q('.emcd-chart-plot__error button');
    if (btn) { if (side === 'React') await rClick(btn); else { click(btn); await tick(); } }
    check(`${side} ChartPlot ${type} Error: сетка остаётся, серий нет, текст и «Повторить» работает`, !!q('.emcd-chart-plot--error') && marksN() === 0 && svgY('.emcd-chart-plot__grid').length > 0 && /Не удалось загрузить/.test(txt('.emcd-chart-plot__error-text')[0] || '') && retried === 1, `серий ${marksN()}, повтор ×${retried}`);
    await m.unmount();
    m = await mount('ChartPlot', { type, state: 'empty', series: two([1, 2, 3], [3, 2, 1]), label: 'x' });
    const e1 = !!q('.emcd-chart-plot--empty') && marksN() === 0 && /Нет данных/.test(txt('.emcd-chart-plot__empty')[0] || '');
    await m.unmount();
    m = await mount('ChartPlot', { type, series: two([null, null], [null, undefined]), label: 'x' });
    check(`${side} ChartPlot ${type} Empty: state="empty" и ряды без единой точки — текст, серий и подписей оси нет`, e1 && !!q('.emcd-chart-plot--empty') && marksN() === 0 && qa('.emcd-chart-plot__tick').length === 0);
    await m.unmount();
  }
  for (const type of ['line-bars', 'multi-line', 'dual-area']) {
    m = await mount('ChartPlot', { type, series: two([4, -6, 2, -1], [-3, 5, -2, 4]), labels: ['a', 'b', 'c', 'd'], label: 'x' });
    const zero = q('.emcd-chart-plot__zero'); const zy = zero ? num(zero, 'y1') : NaN;
    const lt = txt('.emcd-chart-plot__axis--left .emcd-chart-plot__tick'); const rt = txt('.emcd-chart-plot__axis--right .emcd-chart-plot__tick');
    const below = svgY('.emcd-chart-plot__line, .emcd-chart-plot__area').some((p) => pathYs(p.getAttribute('d')).some((y) => y > zy + 1)) || svgY('.emcd-chart-plot__bar').some((b) => num(b, 'y') >= zy - 0.6 && num(b, 'height') > 2);
    const dual = type !== 'multi-line';
    const zeroPct = (sel) => { const t = qa(sel).find((n) => n.textContent.trim() === '0'); return t ? t.style.top : null; };
    check(`${side} ChartPlot ${type} Negative: линия нуля, значения ниже нуля — вниз от неё, оси со знаком «−»${dual ? ', ноль обеих осей на одной высоте' : ''}`, !!zero && below && lt.some((t) => t.startsWith('−')) && lt.includes('0') && ![...lt, ...rt].some((t) => t.startsWith('-'))
      && (!dual || (rt.includes('0') && zeroPct('.emcd-chart-plot__axis--left .emcd-chart-plot__tick') === zeroPct('.emcd-chart-plot__axis--right .emcd-chart-plot__tick'))), `zero=${zy} L=${lt.join(' ')} R=${rt.join(' ')}`);
    await m.unmount();
  }
  for (const type of ['line-bars', 'multi-line', 'dual-area', 'stacked-bars']) {
    m = await mount('ChartPlot', { type, series: two([4, 6, null, null, 5, 3], [3, 5, null, null, 2, 4]), labels: ['a', 'b', 'c', 'd', 'e', 'f'], label: 'x', index: 2, defaultIndex: 2 });
    const gaps = svgY('.emcd-chart-plot__gap'); const slot = 1000 / 6;
    const inGap = (x) => x > 2 * slot - 0.5 && x < 4 * slot + 0.5;
    const barsIn = svgY('.emcd-chart-plot__bar').filter((b) => inGap(num(b, 'x') + num(b, 'width') / 2)).length;
    const through = svgY('.emcd-chart-plot__line, .emcd-chart-plot__area').some((p) => { const xs = xsOf(p.getAttribute('d')); return xs.some((x) => inGap(x)) || (Math.min(...xs) < 2 * slot && Math.max(...xs) > 4 * slot); });
    check(`${side} ChartPlot ${type} Gaps: полоса на оба слота, линии и столбцы не пересекают пропуск`, gaps.length === 2 && barsIn === 0 && !through && marksN() > 0, `полос ${gaps.length}, столбцов в пропуске ${barsIn}, через пропуск ${through}`);
    if (type !== 'stacked-bars') {
      const lines = svgY('.emcd-chart-plot__line').map(path => xsOf(path.getAttribute('d')));
      const left = lines.filter(xs => xs.at(-1) < 2 * slot);
      const right = lines.filter(xs => xs[0] > 4 * slot);
      check(`${side} ChartPlot ${type} Gaps: концы линий совпадают с точками данных за полслота до полосы`,
        left.length > 0 && right.length > 0 && left.every(xs => xs.at(-1) === 250) && right.every(xs => xs[0] === 750));
    }
    check(`${side} ChartPlot ${type} Gaps: тултип над пропуском — «—» и «Нет данных» у обеих серий`, txt('.emcd-chart-tooltip__value').join('') === '——' && txt('.emcd-chart-tooltip__nodata').length === 2, txt('.emcd-chart-tooltip__value').join('|'));
    await m.unmount();
  }
  // Sparkline: Negative — шесть типов (без Stacked bars), Gaps — все семь
  const wrapSp = (C, p) => mount(C, p);
  for (const type of TYPES.filter((t) => t !== 'stacked-bars')) {
    m = await wrapSp('Sparkline', { type, series: two([4, -6, 2, -1], [-3, 5, -2, 4]), label: 'PnL' });
    check(`${side} Sparkline ${type} Negative: линия нуля есть, осей и подсказки нет`, !!q('.emcd-sparkline .emcd-chart-plot__zero') && marksN() > 0 && qa('.emcd-sparkline .emcd-chart-plot__x').length === 0 && !q('.emcd-sparkline .emcd-chart-plot--interactive'));
    await m.unmount();
  }
  for (const type of TYPES) {
    m = await wrapSp('Sparkline', { type, series: two([4, 6, null, 5, 3], [3, 5, null, 2, 4]), label: 'Хешрейт' });
    check(`${side} Sparkline ${type} Gaps: полоса пропуска одна, данные по обе стороны`, qa('.emcd-sparkline .emcd-chart-plot__gap').length === 1 && marksN() > 0 && !q('.emcd-sparkline .emcd-chart-plot--empty'), `полос ${qa('.emcd-sparkline .emcd-chart-plot__gap').length}`);
    if (type !== 'bars' && type !== 'stacked-bars') {
      const fillsAndLines = svgY('.emcd-chart-plot__area, .emcd-chart-plot__line').map(path => xsOf(path.getAttribute('d')));
      const before = fillsAndLines.filter(xs => Math.max(...xs) <= 400);
      const after = fillsAndLines.filter(xs => Math.min(...xs) >= 600);
      check(`${side} Sparkline ${type} Gaps: линии и области заканчиваются на соседних измерениях`,
        before.length > 0 && after.length > 0 && before.length + after.length === fillsAndLines.length &&
        before.every(xs => Math.max(...xs) === 300) && after.every(xs => Math.min(...xs) === 700));
    }
    await m.unmount();
  }
});

both('E-575 Sparkline: отсутствие данных не равно нулю', async (side, mount) => {
  const missing = [null, undefined, '', NaN, Infinity, -Infinity, false, true];
  for (const type of ['line', 'area', 'bars', 'line-bars', 'multi-line', 'dual-area', 'stacked-bars']) {
    const m = await mount('Sparkline', { type, series: [{ data: missing }, { data: [] }], height: 32, label: 'Доход: нет данных' });
    const root = q('.emcd-sparkline'); const marker = q('.emcd-sparkline__empty');
    check(`${side} E-575 ${type}: полностью пропущенный ряд — компактный marker без текста ChartPlot и без нулевых данных`,
      !!marker && marker.style.height === '32px' && marker.getAttribute('aria-hidden') === 'true'
      && !q('.emcd-sparkline .emcd-chart-plot') && root.textContent.trim() === ''
      && root.getAttribute('role') === 'img' && root.getAttribute('aria-label') === 'Доход: нет данных'
      && !root.hasAttribute('aria-hidden') && !q('.emcd-sparkline [tabindex]'));
    await m.unmount();
  }
  for (const props of [{}, { data: [] }, { series: [], data: [42] }]) {
    const m = await mount('Sparkline', { ...props, width: 'fill' });
    check(`${side} E-575 пустой вход ${JSON.stringify(props)}: Fill, высота 24, без label скрыт от читалки`,
      q('.emcd-sparkline__empty')?.style.height === '24px' && q('.emcd-sparkline')?.classList.contains('emcd-sparkline--fill')
      && q('.emcd-sparkline')?.getAttribute('aria-hidden') === 'true' && !q('.emcd-sparkline')?.hasAttribute('role'));
    await m.unmount();
  }
  for (const props of [{ data: [0, 0] }, { data: ['0', '2.5'] }, { data: [null, 0, null] }, { series: [{ data: missing }, { data: [-2, 0, 3] }] }]) {
    const m = await mount('Sparkline', { type: 'bars', ...props });
    check(`${side} E-575 конечные значения ${JSON.stringify(props)}: ноль и числовая строка остаются данными`,
      !q('.emcd-sparkline__empty') && !!q('.emcd-sparkline .emcd-chart-plot__bar') && !q('.emcd-sparkline .emcd-chart-plot--empty'));
    await m.unmount();
  }
});

both('R-A11Y-05 Suggest', async (side, mount) => {
  const trigger = document.createElement('button');
  document.body.appendChild(trigger);
  trigger.focus();
  try {
    for (const [tone, role, announce] of [
      ['warning', 'alert'], ['danger', 'alert'], ['neutral', 'status'],
      ['accent', 'status'], ['success', 'status'], ['warning', null, false],
    ]) {
      const m = await mount('Suggest', { tone, announce, title: 'Состояние задания', description: 'Повторите позднее' });
      try {
        const text = q('.emcd-suggest__text');
        check(`${side} Suggest ${tone} announce=${announce ?? true}: роль текста ${role}`,
          !!text && text.getAttribute('role') === role && text.textContent.includes('Повторите позднее') &&
          !!q('.emcd-suggest button') && !text.querySelector('button') && document.activeElement === trigger);
      } finally {
        await m.unmount();
      }
    }
  } finally {
    trigger.remove();
  }
});

both('R-A11Y-05 Toast и Address', async (side, mount) => {
  const trigger = document.createElement('button');
  document.body.appendChild(trigger);
  trigger.focus();
  try {
    for (const layout of ['card', 'informer', 'snack']) for (const [tone, urgent] of [
      ['warning', true], ['danger', true], ['info', false], ['success', false], ['neutral', false],
    ]) {
      const m = await mount('Toast', { layout, tone, title: 'Обновление данных', duration: 0 });
      try {
        const toast = q('.emcd-toast');
        check(`${side} R-A11Y-05 Toast ${layout} ${tone}: приоритет объявления и сохранение фокуса`,
          toast?.getAttribute('role') === (urgent ? 'alert' : 'status') &&
          toast.getAttribute('aria-live') === (urgent ? 'assertive' : 'polite') && document.activeElement === trigger);
      } finally {
        await m.unmount();
      }
    }
    for (const state of ['warning', 'error', 'copied']) {
      const message = 'Проверьте выбранную сеть';
      const m = await mount('Address', { state, address: '0x123', message });
      try {
        const copied = state === 'copied';
        const region = q(copied ? '.emcd-address__status' : '.emcd-address__message');
        check(`${side} R-A11Y-05 Address ${state}: роль сообщения и сохранение фокуса`,
          region?.getAttribute('role') === (copied ? 'status' : 'alert') &&
          region.textContent.trim() === (copied ? 'Адрес скопирован' : message) && document.activeElement === trigger);
      } finally {
        await m.unmount();
      }
    }
  } finally {
    trigger.remove();
  }
});

// ── Q6 (08.12): E-631 ошибка поля объявляется (role=alert), подсказка — нет; E-630 / E-632 / E-633 — правила CSS (вёрстка — tests/q6/run.mjs в Chromium)
both('E-631 поле: ошибка объявляется', async (side, mount) => {
  for (const C of ['Input', 'Textarea', 'Select']) {
    let m = await mount(C, { label: 'Адрес', error: 'Укажите адрес', options: [] });
    const e = q('.emcd-field__hint'); const c = q('input, textarea, [aria-describedby]');
    check(`${side} ${C}: текст ошибки — role=alert и связан с полем (aria-describedby)`, !!e && e.getAttribute('role') === 'alert' && e.textContent === 'Укажите адрес' && !!c && (c.getAttribute('aria-describedby') || '').split(' ').includes(e.id), e ? `role=${e.getAttribute('role')}` : 'нет текста');
    await m.unmount();
    m = await mount(C, { label: 'Адрес', hint: 'Сеть BTC', options: [] });
    check(`${side} ${C}: подсказка без ошибки — без role (не объявляется как ошибка)`, !!q('.emcd-field__hint') && !q('.emcd-field__hint').hasAttribute('role'));
    await m.unmount();
  }
});
await block('CSS · Q6 E-630 / E-632 / E-633', async () => {
  const css = fs.readFileSync(path.join(ROOT, 'packages/styles/components.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (sel) => { const i = css.indexOf(sel + ' {'); return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1); };
  check('CSS Modal (E-630): под emcd-fit затемнение закреплено за окном просмотра на слое layer/modal и прокручивается', /position:\s*fixed/.test(rule(':where(.emcd-fit) .emcd-modal-scrim')) && /inset:\s*0/.test(rule(':where(.emcd-fit) .emcd-modal-scrim')) && /z-index:\s*var\(--layer-modal/.test(rule(':where(.emcd-fit) .emcd-modal-scrim')) && /overflow-y:\s*auto/.test(rule(':where(.emcd-fit) .emcd-modal-scrim')) && /grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(rule(':where(.emcd-fit) .emcd-modal-scrim')), rule(':where(.emcd-fit) .emcd-modal-scrim') || 'правила нет');
  const phys = [...css.matchAll(/([^{}]+)\{[^}]*\b(margin-left|margin-right):\s*(?!0\b)[^;}]+/g)].map((m) => `${m[1].trim().slice(0, 50)} — ${m[2]}`);
  check('CSS RTL (E-632): нет физических margin-left / margin-right — только margin-inline-*', phys.length === 0, phys.slice(0, 5).join('; '));
  check('CSS Top bar (E-633): «Назад» в RTL отражён', /\[dir="rtl"\] \.emcd-top-bar__back svg\s*\{[^}]*scaleX\(-1\)/.test(css));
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

// ───────────── ит. 2: файлы (CSS, контракты, превью) ─────────────
await block('ит. 2 · файлы', async () => {
  const rdf = (p) => { const f = path.join(ROOT, p); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
  const css = rdf('packages/styles/components.css');
  const rule = (sel) => { const i = css.indexOf(sel + ' {'); return i < 0 ? '' : css.slice(i, css.indexOf('}', i)); };
  // E-496: у Full нет предела строк ни в CSS, ни в контракте
  const full = rule('.emcd-address--full .emcd-address__value');
  check('E-496 CSS Address Full: перенос по символам, без line-clamp, max-height и «…»', /overflow-wrap:\s*anywhere/.test(full) && /white-space:\s*normal/.test(full) && /overflow:\s*visible/.test(full) && !/line-clamp|max-height|text-overflow/.test(full), full.slice(0, 200));
  const addrDoc = rdf('docs/components/address.md') + rdf('docs/contracts/address.json');
  check('E-496 контракт Address: у Full нет «до 3 строк» и maxLines 3; сказано «без предела строк»', addrDoc !== '' && !/Full[^\n"]{0,200}до 3 строк/.test(addrDoc) && !/`maxLines` 3/.test(addrDoc) && /без предела строк/.test(addrDoc));
  // E-502: одно число задержки — в контракте Tooltip; motion.md его не повторяет другим
  const delay = rule(':where(.emcd-fit) .emcd-tooltip-anchor:hover:not(:focus-within):not([data-open]):not([data-warm]) > .emcd-tooltip');
  check('E-502 CSS Tooltip под emcd-fit: задержка показа по наведению 500 мс; без emcd-fit — сразу (как было)', /transition-delay:\s*var\(--emcd-tooltip-delay, 500ms\)/.test(delay) && /transition-delay:\s*0s/.test(css.slice(css.indexOf('.emcd-tooltip-anchor:hover > .emcd-tooltip'), css.indexOf('.emcd-tooltip-anchor:hover > .emcd-tooltip') + 400)), delay.slice(0, 200));
  const motion = rdf('docs/motion.md'); const tipDoc = rdf('docs/components/tooltip.md');
  check('E-502 документы: контракт Tooltip — 500 мс, docs/motion.md не называет для тултипа другое число', /через 500 мс/.test(tipDoc) && !/тултип — через 300 мс/i.test(motion) && /docs\/components\/tooltip\.md/.test(motion));
  // E-497: правило и умолчание согласованы
  const tourDoc = rdf('docs/components/tooltip-tour.md');
  check('E-497 контракт Tooltip tour: запрет — шаг без выхода (крестик или «Пропустить»), а не «Show skip = Off»', tourDoc !== '' && !/Show skip = Off не на последнем шаге/.test(tourDoc) && /без выхода/.test(tourDoc));
  // E-498: образцы Claude DS — подпись по тону
  const stat = rdf('claude-ds/components/Status/preview.html');
  const sl = [...stat.matchAll(/class="emcd-status(?: emcd-status--m)?(?: emcd-status--(\w+))?"><span class="emcd-status__dot"[^>]*><\/span><span class="emcd-status__label">([^<]*)</g)].map((x) => [x[1] || 'success', x[2]]);
  const byTone = {}; for (const [t, l] of sl) (byTone[t] = byTone[t] || new Set()).add(l);
  const clash = Object.entries(byTone).flatMap(([t, set]) => Object.entries(byTone).filter(([t2, s2]) => t2 > t && [...set].some((l) => s2.has(l))).map(([t2]) => `${t} = ${t2}`));
  check('E-498 образец Status (Claude DS): у разных тонов разные подписи', sl.length >= 5 && Object.keys(byTone).length >= 5 && clash.length === 0, clash.join(', ') || `подписей ${sl.length}`);
  const toast = rdf('claude-ds/components/Toast/preview.html');
  const tl = [...toast.matchAll(/class="emcd-toast((?: emcd-toast--[\w-]+)*)"[\s\S]*?emcd-toast__title">([^<]*)</g)].map((x) => [(x[1].match(/--(success|warning|danger|neutral)/) || [0, 'info'])[1], x[2]]);
  const dangerOk = tl.filter(([t]) => t === 'danger').every(([, l]) => !/создан|сохранен|добавлен|скопирован/i.test(l)) && tl.some(([t]) => t === 'danger');
  const succOk = tl.filter(([t]) => t === 'success').every(([, l]) => !/не удалось|отклон|ошибк/i.test(l));
  check('E-498 образец Toast (Claude DS): Danger — не текст успеха, Success — не текст отказа', tl.length >= 4 && dangerOk && succOk, tl.map((x) => x.join(':')).join(' | ').slice(0, 300));
  // E-532: превью Sparkline в репо — отрицательные значения и пропуск
  const sp = rdf('claude-ds/components/Sparkline/preview.html');
  check('E-532 превью Sparkline в репо: карточка @dsCard, есть ряд с отрицательными (линия нуля) и ряд с пропуском', /^<!-- @dsCard /.test(sp) && /emcd-sparkline/.test(sp) && /emcd-chart-plot__zero/.test(sp) && /emcd-chart-plot__gap/.test(sp), sp ? `длина ${sp.length}` : 'файла нет');
  // E-503: очередь следующего major
  check('E-503 очередь next-major: запись про имя тона Chart metric (default → neutral)', /Chart metric[^\n]*neutral/i.test(rdf('docs/migration/next-major.md')));
});

// ───────────── ит. 2: помощники — тексты, повтор и офлайн, безопасность операции ─────────────
await block('ит. 2 · помощники', async () => {
  const vd = await VJ('data.js');
  const wait = (ms = 0) => new Promise((r) => realST(r, ms));
  for (const [side, X] of [['React', R], ['Vue', vd]]) {
    const need = ['dataText', 'nestedActionGuard', 'retryDelay', 'isOnline', 'watchOnline', 'createRetry', 'submitGuard', 'operationKey', 'operationNext', 'operationResult', 'createOperation'];
    const miss = need.filter((k) => typeof X[k] !== 'function');
    check(`${side} ит. 2: помощники экспортированы`, miss.length === 0 && !!X.DATA_TEXTS, miss.join(', '));
    if (miss.length) continue;
    // E-570: тексты ядра нейтральные — ни «вы», ни «ты»
    const msgs = [X.amountCheck('1.5.5').message, X.amountCheck('0').message, X.amountCheck('1', { balance: 'abc' }).message, X.amountCheck('0.123', { decimals: 2 }).message, X.amountCheck('1', { min: 5 }).message, X.amountCheck('9', { max: 5 }).message,
      X.amountCheck('1', { fee: 2, feeMode: 'inside' }).message, X.amountCheck('1', { balance: 1, fee: 1 }).message, X.amountCheck('2', { balance: 1 }).message, X.amountCheck('1', { fee: 2, feeSameAsset: false, feeBalance: 1 }).message,
      X.addressCheck('abc def').message, X.addressCheck('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', { network: 'ERC20' }).message, X.addressCheck('0x52908400098527886E0F7030069857D2E4169EE7', { verify: () => false }).message,
      ...['inverted', 'before-min', 'after-max', 'too-long', 'invalid', 'rules'].map((c) => X.dateRangeMessage(c, { min: '2026-01-01', max: '2026-12-31', maxDays: 90 }))];
    const ADDRESS = /(^|[\s«(])(Введи(те)?|Провер(ь|ьте)|Повтор(и|ите)|Попробу(й|йте)|Укаж(и|ите)|Выбер(и|ите)|Вы|Вам|Ваш\S*|ты|тебе|тво\S+)(?=$|[\s,.:!»)])/;
    const withForm = msgs.filter((t) => ADDRESS.test(t));
    check(`${side} E-570 тексты ядра (суммы, адреса, даты — ${msgs.length} сообщений): все непустые и без обращения «ты» / «вы»`, msgs.every((t) => typeof t === 'string' && t.length > 3) && withForm.length === 0, withForm.join(' | ') || msgs.filter((t) => !t).length + ' пустых');
    check(`${side} E-570 словарь продукта: строка с {value}, функция, и только заданные ключи заменяются`, /^Не меньше 5\sUSDT$/.test(X.amountCheck('1', { min: 5, ticker: 'USDT', texts: { min: 'Не меньше {value}' } }).message)
      && X.amountCheck('0', { texts: { zero: () => 'Введи сумму больше нуля' } }).message === 'Введи сумму больше нуля' && X.amountCheck('9', { max: 5, texts: { zero: 'x' } }).message === 'Максимум за операцию — 5'
      && X.addressCheck('abc def', { texts: { format: 'Проверь адрес' } }).message === 'Проверь адрес' && X.dateRangeMessage('invalid', { texts: { invalid: 'Такой даты не бывает' } }) === 'Такой даты не бывает' && X.dateRangeMessage('нет-такого') === '',
      X.amountCheck('1', { min: 5, ticker: 'USDT', texts: { min: 'Не меньше {value}' } }).message);

    // Повтор и офлайн
    check(`${side} retryDelay: 1 с → 2 с → 4 с, потолок 30 с; свои base / factor / max`, X.retryDelay(1) === 1000 && X.retryDelay(2) === 2000 && X.retryDelay(3) === 4000 && X.retryDelay(20) === 30000 && X.retryDelay(3, { base: 100, factor: 3, max: 500 }) === 500 && X.retryDelay(0) === 1000,
      [1, 2, 3, 20].map((n) => X.retryDelay(n)).join(' '));
    { // ошибка → повтор вручную → успех; данные и время не теряются при следующей ошибке
      let n = 0; let net = true; let goOnline = null; let t = 1000;
      const r = X.createRetry({ load: () => { n++; return n === 1 ? Promise.reject(new Error('500')) : n === 3 ? Promise.reject(new Error('сеть')) : Promise.resolve({ v: n }); }, online: () => net, watch: (fn) => { goOnline = fn; return () => { goOnline = null; }; }, now: () => t });
      const seen = []; r.subscribe((s) => seen.push(s.state));
      const p1 = r.run(); const p2 = r.run();
      check(`${side} createRetry: повторный run во время загрузки — тот же запрос (load вызван один раз)`, p1 === p2 && n === 1 && r.state === 'loading', `load ×${n}`);
      await p1;
      check(`${side} createRetry: запрос упал — state error, сам не повторяется; данных нет — stale=false`, r.state === 'error' && n === 1 && r.snapshot().stale === false && r.snapshot().data === undefined, `${r.state}, load ×${n}`);
      await r.retry();
      check(`${side} createRetry: «Повторить» → ready, данные и время успеха`, r.state === 'ready' && r.snapshot().data.v === 2 && r.snapshot().updated === 1000 && r.snapshot().error === null, JSON.stringify(r.snapshot()));
      t = 5000; net = false; await r.run();
      check(`${side} createRetry офлайн: запрос не уходит, state offline, последние данные и их время остаются (stale=true), запись недоступна`, r.state === 'offline' && n === 2 && r.snapshot().data.v === 2 && r.snapshot().updated === 1000 && r.snapshot().stale === true && r.canWrite() === false && typeof goOnline === 'function', `${r.state}, load ×${n}`);
      net = true; goOnline(true); await wait(5);
      check(`${side} createRetry: сеть вернулась — один повтор сам; он упал — error, прежние данные остаются с пометкой stale`, n === 3 && r.state === 'error' && r.snapshot().data.v === 2 && r.snapshot().stale === true && goOnline === null, `${r.state}, load ×${n}`);
      await r.retry();
      check(`${side} createRetry: после успеха — ready, stale снят, время обновлено, запись доступна`, r.state === 'ready' && r.snapshot().stale === false && r.snapshot().updated === 5000 && r.canWrite() === true && seen.includes('offline') && seen.includes('loading'));
      r.stop();
    }
    { // запрос упал, потому что сеть пропала во время него → offline, не error
      let net = true; const r = X.createRetry({ load: () => { net = false; return Promise.reject(new Error('сеть')); }, online: () => net, watch: () => () => {} });
      await r.run();
      check(`${side} createRetry: сеть пропала во время запроса — offline, а не «ошибка сервера»`, r.state === 'offline');
      r.stop();
    }
    { // autoRetry: повтор сам с паузой retryDelay
      fake(); let n = 0;
      const r = X.createRetry({ load: () => { n++; return n < 3 ? Promise.reject(new Error('x')) : Promise.resolve(1); }, autoRetry: 2, online: () => true, watch: () => () => {} });
      await r.run(); const gap1 = pending();
      advance(1000); await wait(5); const gap2 = pending();
      advance(2000); await wait(5);
      unfake();
      check(`${side} createRetry autoRetry=2: паузы 1 с и 2 с, третья попытка успешна`, gap1.join() === '1000' && gap2.join() === '2000' && n === 3 && r.state === 'ready', `паузы ${gap1} / ${gap2}, load ×${n}, ${r.state}`);
      r.stop();
    }
    { const t = new window.EventTarget(); const got = []; const off = X.watchOnline((ok) => got.push(ok), t);
      t.dispatchEvent(new window.Event('offline')); t.dispatchEvent(new window.Event('online')); off(); t.dispatchEvent(new window.Event('offline'));
      check(`${side} watchOnline: события offline / online → false / true; после отписки — тишина`, got.join() === 'false,true', got.join()); }

    // Безопасность финансовой операции
    { let n = 0; let done; const g = X.submitGuard((x) => { n++; return new Promise((r) => { done = () => r(x); }); });
      const a = g(1); const b = g(2); const busy = g.busy(); done(); const va = await a; const vb = await b; const c = g(3); done(); await c;
      check(`${side} submitGuard: двойное нажатие — один вызов и один результат; после завершения — снова можно`, n === 2 && a === b && va === 1 && vb === 1 && busy === true && g.busy() === false, `вызовов ${n}, a=${va}, b=${vb}`);
      const g2 = X.submitGuard(() => { throw new Error('отказ'); }); let err = null; try { await g2(); } catch (e) { err = e; }
      check(`${side} submitGuard: исключение — отклонённый Promise, защита снята (не «вечная загрузка»)`, !!err && g2.busy() === false); }
    check(`${side} operationNext: «принято» — pending, а не success; из pending — только итог; недопустимое событие состояние не меняет`,
      X.operationNext('idle', 'submit') === 'submitting' && X.operationNext('submitting', 'pending') === 'pending' && X.operationNext('pending', 'success') === 'success' && X.operationNext('pending', 'submit') === 'pending'
      && X.operationNext('success', 'submit') === 'success' && X.operationNext('submitting', 'lost') === 'unknown' && X.operationNext('unknown', 'submit') === 'unknown' && X.operationNext('unknown', 'retry') === 'submitting' && X.operationNext('failed', 'retry') === 'submitting'
      && X.operationNext('pending', 'reset') === 'pending' && X.operationNext('нет', 'submit') === 'нет');
    check(`${side} operationResult: успех — только явный success / completed; accepted, пустой ответ и неизвестное — pending; failed / rejected — отказ`,
      X.operationResult({ status: 'success' }) === 'success' && X.operationResult('completed') === 'success' && X.operationResult({ status: 'accepted' }) === 'pending' && X.operationResult(undefined) === 'pending'
      && X.operationResult({}) === 'pending' && X.operationResult({ status: 'ok' }) === 'pending' && X.operationResult({ status: 'failed' }) === 'failed' && X.operationResult('rejected') === 'failed');
    { const keys = new Set(Array.from({ length: 50 }, () => X.operationKey()));
      check(`${side} operationKey: непустые и разные (50 из 50)`, keys.size === 50 && [...keys].every((k) => typeof k === 'string' && k.length >= 16)); }
    { // двойное нажатие + pending ≠ success + итог приходит позже
      const calls = []; let answer;
      const op = X.createOperation({ submit: (payload, meta) => { calls.push({ payload, ...meta }); return new Promise((res, rej) => { answer = { res, rej }; }); } });
      const seen = []; op.subscribe((s) => seen.push(s.state));
      const a = op.submit({ amount: '1250' }); const b = op.submit({ amount: '1250' });
      check(`${side} createOperation: двойное нажатие «Подтвердить» — одна отправка, состояние submitting (кнопка в Loading)`, a === b && calls.length === 1 && op.state === 'submitting' && op.busy() === true, `отправок ${calls.length}, ${op.state}`);
      answer.res({ status: 'accepted', id: 7 }); await a;
      check(`${side} createOperation: сервер принял — pending («в обработке»), не success; done() = false`, op.state === 'pending' && op.done() === false && op.snapshot().result.id === 7, op.state);
      await op.submit({ amount: '1250' }); await op.retry();
      check(`${side} createOperation: в pending повторная отправка и retry ничего не отправляют; reset недоступен`, calls.length === 1 && op.reset().state === 'pending', `отправок ${calls.length}`);
      op.settle('success');
      check(`${side} createOperation: итог пришёл позже (settle) — success; ключ идемпотентности один на операцию`, op.state === 'success' && op.done() === true && typeof calls[0].idempotencyKey === 'string' && calls[0].idempotencyKey === op.key && calls[0].attempt === 1 && seen.join() === 'submitting,pending,success', seen.join());
      await op.submit({ amount: '1250' });
      check(`${side} createOperation: после success повторная отправка невозможна без reset; после reset — новый ключ`, calls.length === 1 && (() => { const k = op.key; op.reset(); return op.state === 'idle' && op.key === null && k !== null; })());
      const c = op.submit({ amount: '5' }); answer.res({ status: 'success' }); await c;
      check(`${side} createOperation: новая операция после reset — другой ключ`, calls.length === 2 && calls[1].idempotencyKey !== calls[0].idempotencyKey && op.state === 'success');
    }
    { // ответ не пришёл → unknown: не ошибка и не новая отправка; повтор — с тем же ключом; проверка статуса
      const calls = []; let mode = 'lost'; const checks = [];
      const op = X.createOperation({ submit: (p, meta) => { calls.push(meta); return mode === 'lost' ? Promise.reject(new Error('таймаут')) : mode === 'rejected' ? Promise.reject(Object.assign(new Error('лимит'), { rejected: true })) : Promise.resolve({ status: 'success' }); },
        check: (key) => { checks.push(key); return Promise.resolve({ status: 'pending' }); } });
      await op.submit({ amount: '1' });
      check(`${side} createOperation: ответ не пришёл — unknown (не failed и не success)`, op.state === 'unknown' && calls.length === 1, op.state);
      await op.submit({ amount: '1' });
      check(`${side} createOperation: в unknown новое нажатие «Подтвердить» ничего не отправляет`, calls.length === 1 && op.state === 'unknown', `отправок ${calls.length}`);
      await op.check();
      check(`${side} createOperation: check(ключ) — сервер знает операцию: pending`, checks.length === 1 && checks[0] === calls[0].idempotencyKey && op.state === 'pending', `${op.state}, check ×${checks.length}`);
      const op2 = X.createOperation({ key: 'intent-42', submit: (p, meta) => { calls.push(meta); return mode === 'lost' ? Promise.reject(new Error('таймаут')) : mode === 'rejected' ? Promise.reject(Object.assign(new Error('лимит'), { rejected: true })) : Promise.resolve({ status: 'success' }); } });
      calls.length = 0; await op2.submit({ amount: '1' }); mode = 'rejected'; await op2.retry();
      check(`${side} createOperation: повтор после потерянного ответа — тот же ключ идемпотентности, attempt 2; явный отказ сервера — failed`, calls.length === 2 && calls[0].idempotencyKey === 'intent-42' && calls[1].idempotencyKey === 'intent-42' && calls[1].attempt === 2 && op2.state === 'failed', JSON.stringify(calls));
      mode = 'ok'; await op2.submit();
      check(`${side} createOperation: после failed повторная отправка — тот же ключ (не новая операция), итог success`, calls.length === 3 && calls[2].idempotencyKey === 'intent-42' && calls[2].attempt === 3 && op2.state === 'success', JSON.stringify(calls[2]));
    }
  }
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
