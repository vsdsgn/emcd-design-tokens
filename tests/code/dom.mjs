#!/usr/bin/env node
// Поведение окон и вкладок в DOM (jsdom) — React 18 и Vue 3 (05.12, внешний аудит: E-110 … E-115).
//   Modal / Sheet: начальный фокус, удержание Tab / Shift+Tab, возврат фокуса на триггер, блокировка прокрутки,
//                  стек слоёв (Escape и фон — только верхний), dismissible=false, свайп Sheet за грабер.
//   Tabs: умолчание — первая доступная вкладка, ровно одна вкладка с tabindex=0 (в т.ч. когда выбранная недоступна).
//   Tab bar: showAction=false — без центральной кнопки.
//   05.12: Vue DsModal open / scrim (паритет с React); уход Sheet (класс ухода, слой снят сразу, снятие после анимации; E-126);
//          свайп, после которого onClose шторку не закрыл, — transform сброшен (E-127).
//   06.12: Page header content=tabs-only (E-132), Account widget — до 4 действий по порядку §3.1 (E-133), CSS Fleet summary Stack (E-131).
//   07.12: Status bar — статус с нулём «—» в легенде (E-158); CSS Fleet summary пункт легенды ≤ 160 «…» (E-161).
//   08.12 (ит. 2): Vue = React по составу проверок — фокус под окном, фокус в верхнем слое, протяжка по Body, уход Sheet по open=false, повторное открытие, без анимации, Account widget > 4.
//   Контроллер слоёв: блок @overlay-core в packages/react/src/index.js совпадает с packages/vue/src/overlay.js.
// Запуск: npm run test:code (после ssr.mjs) или node dom.mjs [--root <копия репо>] — --root для доказательства «тест падает без исправления».
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ai = process.argv.indexOf('--root');
const ROOT = ai > 0 ? path.resolve(process.argv[ai + 1]) : path.resolve(HERE, '../..');
const OUT = path.join(HERE, '.out-dom-' + process.pid); // свой каталог на процесс (E-577)
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// ───────────── DOM ─────────────
const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
const { window } = dom;
for (const k of ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'KeyboardEvent', 'MouseEvent', 'FocusEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'MutationObserver']) {
  try { globalThis[k] = k === 'window' ? window : typeof window[k] === 'function' && /^[a-z]/.test(k) ? window[k].bind(window) : window[k]; } catch (e) { /* navigator у Node 22 — только чтение */ Object.defineProperty(globalThis, k, { value: window[k], configurable: true }); }
}
if (!window.PointerEvent) {
  window.PointerEvent = class PointerEvent extends window.MouseEvent {
    constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
  };
}
globalThis.PointerEvent = window.PointerEvent;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const failures = [];
let passed = 0;
const check = (name, ok, extra = '') => { if (ok) passed++; else failures.push(name + (extra ? ` — ${extra}` : '')); };
const key = (k, init = {}) => { const t = document.activeElement || document.body; t.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })); };
const click = (el) => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
const ptr = (el, type, y) => el.dispatchEvent(new window.PointerEvent(type, { bubbles: true, cancelable: true, clientY: y, pointerId: 1, pointerType: 'touch' }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stack = () => (globalThis.__emcdOverlay ? globalThis.__emcdOverlay.stack.length : 0);
// Анимация ухода для проверки ожидания (в jsdom CSS пакета не грузится): 60 мс на классе ухода
const exitStyle = () => { const st = document.createElement('style'); st.textContent = '.emcd-sheet--exit { animation-name: t; animation-duration: 60ms; }'; document.head.appendChild(st); return () => st.remove(); };
const label = (el) => (el ? el.getAttribute('aria-label') || el.textContent.trim() || el.className : 'null');

function confirmActions(render) {
  return [
    render('button', { key: 'delete', type: 'button' }, 'Удалить'),
    render('button', { key: 'cancel', type: 'button', 'data-autofocus': '' }, 'Отмена'),
  ];
}

function checkConfirmFocus(side) {
  const dialog = document.querySelector('[role="dialog"]');
  const actions = [...(dialog?.querySelectorAll('button:not([aria-label])') ?? [])];
  check(`${side} R-ACT-06: начальный фокус на «Отмена», хотя «Удалить» первое в DOM`,
    actions[0]?.textContent === 'Удалить' && document.activeElement === actions[1] && actions[1]?.textContent === 'Отмена',
    `фокус: ${label(document.activeElement)}`);
}

function checkConsequenceFocus(side) {
  const consequence = document.querySelector('[role="dialog"] p[data-autofocus]');
  check(`${side} R-ACT-06: при отсутствии отмены фокус на описании последствия`,
    !!consequence && document.activeElement === consequence, `фокус: ${label(document.activeElement)}`);
}

// E-641: Tab must be deterministic even when macOS skips native buttons.
// jsdom does not implement native Tab: these checks also prove the controller owns each step.
function tabSequence(fw, name, dlg) {
  const fixture = document.createElement('div');
  fixture.innerHTML = `<button data-seq="start">Start</button>
    <div hidden><button>Hidden ancestor</button></div>
    <div style="display:none"><button>CSS hidden ancestor</button></div>
    <button style="visibility:hidden">Invisible</button>
    <fieldset disabled><input aria-label="Disabled fieldset"></fieldset>
    <button tabindex="-2">Negative tabindex</button>
    <input type="radio" name="sequence" value="a" aria-label="A">
    <input type="radio" name="sequence" value="b" aria-label="B" checked>
    <button data-seq="end">End</button>`;
  dlg.appendChild(fixture);
  const start = fixture.querySelector('[data-seq=start]');
  const end = fixture.querySelector('[data-seq=end]');
  const radio = fixture.querySelector('input:checked');
  start.focus(); key('Tab');
  check(`${fw} ${name}: Tab skips hidden/disabled/negative tabindex and enters checked radio`, document.activeElement === radio, label(document.activeElement));
  key('Tab');
  check(`${fw} ${name}: radio group has one Tab stop`, document.activeElement === end, label(document.activeElement));
  key('Tab', { shiftKey:true });
  check(`${fw} ${name}: Shift+Tab returns to checked radio`, document.activeElement === radio, label(document.activeElement));
  const handled = e => e.preventDefault();
  start.addEventListener('keydown', handled); start.focus(); key('Tab');
  check(`${fw} ${name}: child-handled Tab is respected`, document.activeElement === start);
  fixture.remove();
}

// ───────────── Один контроллер на оба фреймворка ─────────────
const block = (src) => { const m = src.match(/\/\/ @overlay-core:begin[\s\S]*?\/\/ @overlay-core:end/); return m ? m[0] : null; };
const reactSrc = fs.readFileSync(path.join(ROOT, 'packages/react/src/index.js'), 'utf8');
const vueCorePath = path.join(ROOT, 'packages/vue/src/overlay.js');
{
  const a = block(reactSrc); const b = fs.existsSync(vueCorePath) ? block(fs.readFileSync(vueCorePath, 'utf8')) : null;
  check('Контроллер слоёв: блок @overlay-core в React = packages/vue/src/overlay.js', a && b && a === b, !a || !b ? 'блока нет' : 'тексты расходятся');
}
{
  const sliderTrack = (source) => source.match(/\/\/ @slider-track:begin[\s\S]*?\/\/ @slider-track:end/)?.[0];
  const reactTrack = sliderTrack(reactSrc);
  const vueTrack = sliderTrack(fs.readFileSync(path.join(ROOT, 'packages/vue/src/DsSlider.vue'), 'utf8'));
  check('Slider: обработчик нажатия React = Vue', reactTrack && reactTrack === vueTrack);
}

// ───────────── React ─────────────
fs.writeFileSync(path.join(OUT, 'react-index.mjs'), reactSrc);
const React = (await import('react')).default;
const { createRoot } = await import('react-dom/client');
const R = await import(pathToFileURL(path.join(OUT, 'react-index.mjs')).href);
const h = React.createElement;
const act = React.act || (await import('react-dom/test-utils')).act;
const origWarn = console.warn; console.warn = (...a) => { if (!String(a[0]).startsWith('[EMCD DS next-major]')) origWarn(...a); };

async function reactMount() {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  return { host, render: (el) => act(async () => { root.render(el); }), unmount: async () => { await act(async () => root.unmount()); host.remove(); } };
}

async function reactSuite(name, Comp, extra) {
  // 1. Фокус: начальный, удержание, возврат; прокрутка
  const m = await reactMount();
  const trigger = document.createElement('button'); trigger.textContent = 'Открыть'; document.body.appendChild(trigger); trigger.focus();
  const ui = (open, props = {}) => h(Comp, { open, title: 'Окно', onClose: () => {}, ...extra(h), ...props });
  await m.render(ui(true));
  const dlg = document.querySelector('[role="dialog"]');
  const first = dlg.querySelector('[data-t="first"]'); const last = [...dlg.querySelectorAll('button')].pop();
  check(`React ${name}: начальный фокус — первый контрол (не крестик)`, document.activeElement === first, `фокус: ${label(document.activeElement)}`);
  check(`React ${name}: прокрутка страницы заблокирована`, document.body.style.overflow === 'hidden', `overflow=${document.body.style.overflow}`);
  last.focus(); key('Tab');
  check(`React ${name}: Tab с последнего — на первый (фокус заперт)`, dlg.contains(document.activeElement) && document.activeElement !== last, `фокус: ${label(document.activeElement)}`);
  const firstFocusable = document.activeElement;
  key('Tab', { shiftKey: true });
  check(`React ${name}: Shift+Tab с первого — на последний`, document.activeElement === last, `фокус: ${label(document.activeElement)}`);
  tabSequence('React', name, dlg);
  trigger.focus();
  check(`React ${name}: фокус под окном возвращается в окно`, dlg.contains(document.activeElement), `фокус: ${label(document.activeElement)}`);
  void firstFocusable;
  await m.render(ui(false));
  check(`React ${name}: после закрытия фокус — на триггере`, document.activeElement === trigger, `фокус: ${label(document.activeElement)}`);
  check(`React ${name}: прокрутка страницы вернулась`, document.body.style.overflow === '', `overflow=${document.body.style.overflow}`);
  await m.unmount(); trigger.remove();

  // 2. dismissible=false: Escape и фон не закрывают, крестик — закрывает
  const m2 = await reactMount(); let n = 0;
  await m2.render(h(Comp, { open: true, title: 'Необратимо', dismissible: false, onClose: () => { n++; }, ...extra(h) }));
  key('Escape');
  check(`React ${name}: dismissible=false — Escape не закрывает`, n === 0, `onClose ×${n}`);
  const scrim = document.querySelector('.emcd-modal-scrim, .emcd-sheet-scrim'); click(scrim);
  check(`React ${name}: dismissible=false — фон не закрывает`, n === 0, `onClose ×${n}`);
  click(document.querySelector('.emcd-modal__close, .emcd-sheet__close'));
  check(`React ${name}: dismissible=false — крестик закрывает`, n === 1, `onClose ×${n}`);
  await m2.render(h(Comp, { open: true, title: 'Обычное', onClose: () => { n++; }, ...extra(h) }));
  key('Escape');
  check(`React ${name}: dismissible по умолчанию — Escape закрывает`, n === 2, `onClose ×${n}`);
  await m2.unmount();
}
const modalExtra = (hh) => ({ children: hh('button', { 'data-t': 'first' }, 'Поле'), actions: [hh('button', { key: 1 }, 'Отмена'), hh('button', { key: 2 }, 'Подтвердить')], footer: 'horizontal' });
const sheetExtra = (hh) => ({ children: hh('button', { 'data-t': 'first' }, 'Пункт'), footer: hh('button', null, 'Готово') });
await reactSuite('Modal', R.Modal, modalExtra);
await reactSuite('Sheet', R.Sheet, sheetExtra);
for (const [name, Comp, footer] of [['Modal', R.Modal, 'actions'], ['Sheet', R.Sheet, 'footer']]) {
  const m = await reactMount();
  await m.render(h(Comp, { title: 'Удалить устройство?', [footer]: confirmActions(h) }));
  checkConfirmFocus(`React ${name}`);
  await m.unmount();
  const explanation = await reactMount();
  await explanation.render(h(Comp, { title: 'Удалить устройство?', [footer]: confirmActions(h)[0] },
    h('p', { tabIndex: -1, 'data-autofocus': '' }, 'Данные устройства будут удалены.')));
  checkConsequenceFocus(`React ${name}`);
  await explanation.unmount();
}

// 3. Стек: Modal + Sheet поверх — Escape и фон действуют только на верхний
{
  const m = await reactMount(); const calls = [];
  const two = (top) => h(React.Fragment, null,
    h(R.Modal, { key: 'm', open: true, title: 'Низ', onClose: () => calls.push('modal'), children: h('button', null, 'a') }),
    top && h(R.Sheet, { key: 's', open: true, title: 'Верх', onClose: () => calls.push('sheet'), children: h('button', null, 'b') }));
  await m.render(two(true));
  key('Escape');
  check('React стек: Escape закрывает только верхний слой', calls.join() === 'sheet', `вызваны: ${calls.join() || '—'}`);
  click(document.querySelector('.emcd-modal-scrim'));
  check('React стек: клик по фону нижнего слоя не закрывает его, пока сверху другой', calls.join() === 'sheet', `вызваны: ${calls.join()}`);
  check('React стек: фокус — в верхнем слое', document.querySelector('.emcd-sheet').contains(document.activeElement), `фокус: ${label(document.activeElement)}`);
  await m.render(two(false));
  key('Escape');
  check('React стек: после закрытия верхнего Escape закрывает нижний', calls.join() === 'sheet,modal', `вызваны: ${calls.join()}`);
  await m.unmount();
}

// 4. Свайп Sheet за грабер
{
  const m = await reactMount(); let n = 0;
  await m.render(h(R.Sheet, { open: true, title: 'x', onClose: () => { n++; }, children: 'тело' }));
  const g = document.querySelector('.emcd-sheet__grabber');
  ptr(g, 'pointerdown', 0); ptr(g, 'pointermove', 200); ptr(g, 'pointerup', 200);
  check('React Sheet: свайп вниз за грабер закрывает', n === 1, `onClose ×${n}`);
  ptr(document.querySelector('.emcd-sheet__body'), 'pointerdown', 0); ptr(document.querySelector('.emcd-sheet__body'), 'pointermove', 200); ptr(document.querySelector('.emcd-sheet__body'), 'pointerup', 200);
  check('React Sheet: протяжка по Body не закрывает (прокрутка Body)', n === 1, `onClose ×${n}`);
  await m.render(h(R.Sheet, { open: true, title: 'x', dismissible: false, onClose: () => { n++; }, children: 'тело' }));
  const g2 = document.querySelector('.emcd-sheet__grabber');
  ptr(g2, 'pointerdown', 0); ptr(g2, 'pointermove', 200); ptr(g2, 'pointerup', 200);
  check('React Sheet: dismissible=false — свайп не закрывает', n === 1, `onClose ×${n}`);
  await m.unmount();
}
// 4a. E-127: свайп дошёл до порога, onClose вызван, но шторка не закрыта — вернуть на место
{
  const m = await reactMount(); let n = 0;
  await m.render(h(R.Sheet, { open: true, title: 'x', onClose: () => { n++; }, children: 'тело' }));
  const el = document.querySelector('.emcd-sheet'); const g = el.querySelector('.emcd-sheet__grabber');
  ptr(g, 'pointerdown', 0); ptr(g, 'pointermove', 200); ptr(g, 'pointerup', 200);
  await sleep(20);
  check('React Sheet: onClose не закрыл после свайпа — transform сброшен', n === 1 && el.style.transform === '', `onClose ×${n}, transform=${el.style.transform}`);
  await m.unmount();
}
// 4b. E-126: уход Sheet — слой снят сразу, шторка доигрывает анимацию (класс ухода), потом снимается
{
  const off = exitStyle();
  const m = await reactMount();
  const trigger = document.createElement('button'); document.body.appendChild(trigger); trigger.focus();
  await m.render(h(R.Sheet, { open: true, title: 'x', onClose: () => {}, children: h('button', null, 'a') }));
  await m.render(h(R.Sheet, { open: false, title: 'x', onClose: () => {}, children: h('button', null, 'a') }));
  const el = document.querySelector('.emcd-sheet');
  check('React Sheet: open=false — во время ухода шторка в DOM с классом ухода', !!el && el.classList.contains('emcd-sheet--exit') && document.querySelector('.emcd-sheet-scrim--exit') != null, el ? el.className : 'нет');
  check('React Sheet: во время ухода слой снят (стек, фокус на триггере, прокрутка)', stack() === 0 && document.activeElement === trigger && document.body.style.overflow === '', `стек ${stack()}, фокус ${label(document.activeElement)}`);
  await act(async () => { await sleep(150); });
  check('React Sheet: после анимации ухода шторка снята', !document.querySelector('.emcd-sheet'));
  await m.render(h(R.Sheet, { open: true, title: 'x', onClose: () => {}, children: 'b' }));
  await m.render(h(R.Sheet, { open: false, title: 'x', onClose: () => {}, children: 'b' }));
  await m.render(h(R.Sheet, { open: true, title: 'x', onClose: () => {}, children: 'b' }));
  await act(async () => { await sleep(150); });
  const again = document.querySelector('.emcd-sheet');
  check('React Sheet: открыли снова во время ухода — шторка остаётся, без класса ухода, слой в стеке', !!again && !again.classList.contains('emcd-sheet--exit') && stack() === 1, again ? again.className : 'нет');
  off();
  await m.unmount(); trigger.remove();
  const m2 = await reactMount();
  await m2.render(h(R.Sheet, { open: true, title: 'x', children: 'b' }));
  await m2.render(h(R.Sheet, { open: false, title: 'x', children: 'b' }));
  await act(async () => { await sleep(20); });
  check('React Sheet: без анимации (reduced motion) — снимается сразу', !document.querySelector('.emcd-sheet'));
  await m2.unmount();
}

// 5. Tabs: первая недоступна
const tabState = () => [...document.querySelectorAll('[role="tab"]')].map((t) => ({ v: t.textContent.trim(), sel: t.getAttribute('aria-selected') === 'true', ti: t.getAttribute('tabindex'), dis: t.disabled }));
const tabsCheck = (fw, what, want) => {
  const st = tabState(); const stops = st.filter((t) => t.ti === '0');
  if (want.sel) check(`${fw} Tabs ${what}: выбрана ${want.sel}`, st.find((t) => t.sel)?.v === want.sel, JSON.stringify(st));
  check(`${fw} Tabs ${what}: ровно одна фокусируемая вкладка (${want.stop})`, stops.length === 1 && stops[0].v === want.stop && !stops[0].dis, JSON.stringify(st));
};
{
  const m = await reactMount();
  const items = [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B', skeleton: true }, { value: 'c', label: 'C' }, { value: 'd', label: 'D' }];
  await m.render(h(R.Tabs, { key: 1, label: 't', items }));
  tabsCheck('React', 'без value, A disabled, B skeleton', { sel: 'C', stop: 'C' });
  await m.render(h(R.Tabs, { key: 2, label: 't', children: [h(R.Tab, { key: 'a', value: 'a', label: 'A', disabled: true }), h(R.Tab, { key: 'b', value: 'b', label: 'B' })] }));
  tabsCheck('React', 'дети Tab, A disabled', { sel: 'B', stop: 'B' });
  await m.render(h(R.Tabs, { key: 3, label: 't', value: 'a', onChange: () => {}, items: [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }] }));
  tabsCheck('React', 'выбранная стала disabled', { sel: 'A', stop: 'B' });
  await m.unmount();
}

// 6. Tab bar showAction
{
  const m = await reactMount();
  await m.render(h(R.TabBar, { showAction: false }));
  check('React TabBar: showAction=false — без центральной кнопки', !document.querySelector('.emcd-tab-bar__action') && document.querySelectorAll('.emcd-tab-bar__item').length === 4);
  await m.render(h(R.TabBar, {}));
  check('React TabBar: по умолчанию центральная кнопка есть (как было)', !!document.querySelector('.emcd-tab-bar__action'));
  await m.unmount();
}
// 7. 06.12 (E-131…E-133): Fleet summary Stack, Page header content, Account widget — до 4 действий по порядку §3.1
const ORDER = ['Пополнить', 'Обменять', 'Перевести', 'Вывести'];
const labels = (sel) => [...document.querySelectorAll(sel)].map((el) => el.textContent.trim());
{
  const m = await reactMount();
  await m.render(h(R.PageHeader, { content: 'tabs-only', title: 'Воркеры', tabs: h('div', { className: 't-tabs' }, 'табы'), actions: h('button', { className: 't-act' }, 'Подключить'), subtitle: 'x', breadcrumbs: [{ label: 'a' }] }));
  const hd = document.querySelector('.emcd-page-header');
  const row = hd && hd.querySelector('.emcd-page-header__row');
  check('React PageHeader content=tabs-only: одна строка — tabs слева, actions справа; заголовок скрыт для скринридера; без подзаголовка и крошек',
    hd.classList.contains('emcd-page-header--tabs-only') && hd.querySelectorAll('.emcd-page-header__row').length === 1 && row.children.length === 2
      && row.children[0].matches('.emcd-page-header__tabs') && row.children[1].matches('.emcd-page-header__actions')
      && !!hd.querySelector('h1.emcd-page-header__title--hidden') && !hd.querySelector('.emcd-page-header__subtitle, .emcd-page-header__breadcrumbs, .emcd-page-header__text'), hd.outerHTML.slice(0, 300));
  await m.render(h(R.PageHeader, { title: 'Воркеры', subtitle: 'x' }));
  check('React PageHeader: по умолчанию content=title — видимый заголовок (как было)', !!document.querySelector('h1.emcd-page-header__title:not(.emcd-page-header__title--hidden)') && !document.querySelector('.emcd-page-header--tabs-only'));
  await m.render(h(R.AccountWidget, { label: 'Основной счет', amount: '$ 0', actions: ORDER.map((label) => ({ label })) }));
  check('React AccountWidget compact: 4 действия по порядку §3.1, группа --four', labels('.emcd-account__action-label').join(' · ') === ORDER.join(' · ') && !!document.querySelector('.emcd-account__action-group--four'), labels('.emcd-account__action-label').join(' · '));
  await m.render(h(R.AccountWidget, { label: 'x', amount: '$ 0', actions: [{ label: 'Пополнить' }, { label: 'Обменять' }, { label: 'Вывести' }] }));
  check('React AccountWidget compact: 3 действия — прежний вид (без --four)', labels('.emcd-account__action-label').length === 3 && !document.querySelector('.emcd-account__action-group--four'));
  await m.render(h(R.AccountWidget, { label: 'x', amount: '$ 0', actions: [...ORDER, 'Лишнее'].map((label) => ({ label })) }));
  check('React AccountWidget compact: больше 4 — первые 4', labels('.emcd-account__action-label').join(' · ') === ORDER.join(' · '));
  await m.unmount();
}
// 8. 07.12 (E-158) → 08.12 (E-499, решение 1 GOAL-7 Q1): Status bar — известный ноль: сегмента нет, в легенде «0»; «—» — только когда count не задан (tests/code/q2.mjs)
const ZERO = [{ tone: 'danger', label: 'Сбой', count: 3 }, { tone: 'success', label: 'Норма', count: 7, value: '7' }, { tone: 'neutral', label: 'Выкл', count: 0 }];
{
  const m = await reactMount();
  await m.render(h(R.StatusBar, { caption: 'Статусы', segments: ZERO }));
  check('React StatusBar: count 0 — сегмента нет, в легенде «0» (известный ноль — значение; 08.12, E-499, E-158 пересмотрена)', document.querySelectorAll('.emcd-status-bar__segment').length === 2 && labels('.emcd-status-bar__value').join(' · ') === '3 · 7 · 0' && /Выкл 0/.test(document.querySelector('.emcd-status-bar__track').getAttribute('aria-label')), labels('.emcd-status-bar__value').join(' · '));
  await m.unmount();
}
{
  // CSS (jsdom не применяет стили): Stack — подпись над числом (колонка), метрики через 16; Tabs only — 80 и линия border/subtle
  const css = fs.readFileSync(path.join(ROOT, 'packages/styles/components.css'), 'utf8');
  const rule = (sel) => { const i = css.indexOf(sel + ' {'); return i < 0 ? '' : css.slice(i, css.indexOf('}', i)); };
  check('CSS Fleet summary Stack: метрика не в строку (подпись над числом, как Row)', !/flex-direction:\s*row/.test(rule('.emcd-fleet--stack .emcd-fleet__metric')) && /flex-direction:\s*column/.test(rule('.emcd-fleet__metric')));
  check('CSS Fleet summary Stack: метрики столбиком через space/16', /flex-direction:\s*column/.test(rule('.emcd-fleet--stack .emcd-fleet__metrics')) && /--space-16/.test(rule('.emcd-fleet--stack .emcd-fleet__metrics')));
  check('CSS Fleet summary: пункт легенды ≤ 160 и подпись «…» под emcd-fit (E-161)', /max-width:\s*var\(--size-legend-item-max, 160px\)/.test(rule(':where(.emcd-fit) .emcd-fleet__item')) && /text-overflow:\s*ellipsis/.test(rule(':where(.emcd-fit) .emcd-fleet__item-label')));
  // 08.12 (L-092, после Figma итерации 2): Top bar — высота на токене и поля space/4 (NM-22, E-445); Status summary Column — плитки HUG (NM-23, E-410); слои на layer/* (NM-24, E-418) — всё под emcd-fit
  check('CSS Top bar под emcd-fit: высота size/top-bar/height, поля space/4 (NM-22)', /min-height:\s*var\(--size-top-bar-height/.test(rule(':where(.emcd-fit) .emcd-top-bar')) && /padding-block:\s*var\(--space-4/.test(rule(':where(.emcd-fit) .emcd-top-bar')) && /calc\(var\(--control-height-md, 40px\) \+ 2 \* var\(--space-8/.test(rule('.emcd-top-bar')));
  check('CSS Status summary Column под emcd-fit: плитки по содержимому, Row не тронут (NM-23)', /flex:\s*none/.test(rule(':where(.emcd-fit) .emcd-status-summary:not(.emcd-status-summary--row) .emcd-status-summary__tile')) && /flex:\s*1 1 0/.test(rule('.emcd-status-summary__tile')));
  for (const [sel, l] of [['.emcd-action-bar', 'sticky'], ['.emcd-tab-bar', 'sticky'], ['.emcd-select-compact__menu', 'dropdown'], ['.emcd-select .emcd-select__menu', 'dropdown'], ['.emcd-breadcrumbs__menu', 'dropdown'], ['.emcd-date-range__popover', 'dropdown'], ['.emcd-sheet-scrim', 'modal'], ['.emcd-toast-stack', 'toast'], ['.emcd-tooltip-anchor > .emcd-tooltip', 'tooltip']])
    check(`CSS ${sel} под emcd-fit: z-index layer/${l} (NM-24)`, new RegExp(`z-index:\\s*var\\(--layer-${l}`).test(rule(`:where(.emcd-fit) ${sel}`)));
  check('CSS Promo card с картинкой под emcd-fit: колонка до края картинки, крестик в конце (NM-25, E-471)', /max-width:\s*calc\(100% - var\(--media\)/.test(rule(':where(.emcd-fit) .emcd-promo--media .emcd-promo__column')) && /margin-inline-start:\s*auto/.test(rule(':where(.emcd-fit) .emcd-promo--media .emcd-promo__close')));
  check('CSS Page header Tabs only: высота 80 и линия border/subtle', /min-height:\s*80px/.test(rule('.emcd-page-header--tabs-only')) && /--border-subtle/.test(rule('.emcd-page-header--tabs-only')));
}
document.body.innerHTML = ''; document.body.removeAttribute('style');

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
const V = async (n) => (await import(pathToFileURL(path.join(OUT, n + '.mjs')).href)).default;
const [DsModal, DsSheet, DsTabs, DsTab, DsTabBar, DsPageHeader, DsAccountWidget, DsStatusBar] = await Promise.all(['DsModal', 'DsSheet', 'DsTabs', 'DsTab', 'DsTabBar', 'DsPageHeader', 'DsAccountWidget', 'DsStatusBar'].map(V));
const vh = vue.h;
async function vueMount(render) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const app = vue.createApp({ render });
  app.config.warnHandler = (msg) => failures.push(`Vue предупреждение: ${msg}`);
  app.mount(host); await vue.nextTick();
  return { unmount: () => { app.unmount(); host.remove(); } };
}
const tick = async () => { await vue.nextTick(); await vue.nextTick(); };

async function vueSuite(name, Comp, slots, openProp) {
  const open = vue.ref(true); let n = 0;
  const trigger = document.createElement('button'); trigger.textContent = 'Открыть'; document.body.appendChild(trigger); trigger.focus();
  const m = await vueMount(() => (open.value || openProp ? vh(Comp, { title: 'Окно', ...(openProp ? { open: open.value } : {}), onClose: () => { n++; } }, slots()) : null));
  const dlg = document.querySelector('[role="dialog"]');
  const first = dlg.querySelector('[data-t="first"]'); const last = [...dlg.querySelectorAll('button')].pop();
  check(`Vue ${name}: начальный фокус — первый контрол (не крестик)`, document.activeElement === first, `фокус: ${label(document.activeElement)}`);
  check(`Vue ${name}: прокрутка страницы заблокирована`, document.body.style.overflow === 'hidden', `overflow=${document.body.style.overflow}`);
  last.focus(); key('Tab');
  check(`Vue ${name}: Tab с последнего — на первый (фокус заперт)`, dlg.contains(document.activeElement) && document.activeElement !== last, `фокус: ${label(document.activeElement)}`);
  key('Tab', { shiftKey: true });
  check(`Vue ${name}: Shift+Tab с первого — на последний`, document.activeElement === last, `фокус: ${label(document.activeElement)}`);
  // 08.12 (ит. 2): паритет с React — фокус, ушедший под окно, возвращается
  tabSequence('Vue', name, dlg);
  trigger.focus();
  check(`Vue ${name}: фокус под окном возвращается в окно`, dlg.contains(document.activeElement), `фокус: ${label(document.activeElement)}`);
  key('Escape');
  check(`Vue ${name}: Escape закрывает (dismissible по умолчанию)`, n === 1, `close ×${n}`);
  open.value = false; await tick();
  check(`Vue ${name}: после закрытия фокус — на триггере`, document.activeElement === trigger, `фокус: ${label(document.activeElement)}`);
  check(`Vue ${name}: прокрутка страницы вернулась`, document.body.style.overflow === '', `overflow=${document.body.style.overflow}`);
  m.unmount(); trigger.remove();

  let k = 0;
  const m2 = await vueMount(() => vh(Comp, { title: 'Необратимо', dismissible: false, onClose: () => { k++; } }, slots()));
  key('Escape');
  check(`Vue ${name}: dismissible=false — Escape не закрывает`, k === 0, `close ×${k}`);
  click(document.querySelector('.emcd-modal-scrim, .emcd-sheet-scrim'));
  check(`Vue ${name}: dismissible=false — фон не закрывает`, k === 0, `close ×${k}`);
  click(document.querySelector('.emcd-modal__close, .emcd-sheet__close'));
  check(`Vue ${name}: dismissible=false — крестик закрывает`, k === 1, `close ×${k}`);
  m2.unmount();
}
const vModalSlots = () => ({ default: () => vh('button', { 'data-t': 'first' }, 'Поле'), footer: () => [vh('button', null, 'Отмена'), vh('button', null, 'Подтвердить')] });
const vSheetSlots = () => ({ default: () => vh('button', { 'data-t': 'first' }, 'Пункт'), footer: () => vh('button', null, 'Готово') });
await vueSuite('DsModal', DsModal, vModalSlots, false);
await vueSuite('DsSheet', DsSheet, vSheetSlots, true);
for (const [name, Comp] of [['Modal', DsModal], ['Sheet', DsSheet]]) {
  const m = await vueMount(() => vh(Comp, { title: 'Удалить устройство?' }, { footer: () => confirmActions(vh) }));
  await tick();
  checkConfirmFocus(`Vue ${name}`);
  m.unmount();
  const explanation = await vueMount(() => vh(Comp, { title: 'Удалить устройство?' }, {
    default: () => vh('p', { tabindex: -1, 'data-autofocus': '' }, 'Данные устройства будут удалены.'),
    footer: () => confirmActions(vh)[0],
  }));
  await tick();
  checkConsequenceFocus(`Vue ${name}`);
  explanation.unmount();
}

{
  const top = vue.ref(true); const calls = [];
  const m = await vueMount(() => [vh(DsModal, { title: 'Низ', onClose: () => calls.push('modal') }, { default: () => vh('button', null, 'a') }),
    top.value ? vh(DsSheet, { title: 'Верх', onClose: () => calls.push('sheet') }, { default: () => vh('button', null, 'b') }) : null]);
  key('Escape');
  check('Vue стек: Escape закрывает только верхний слой', calls.join() === 'sheet', `вызваны: ${calls.join() || '—'}`);
  click(document.querySelector('.emcd-modal-scrim'));
  check('Vue стек: клик по фону нижнего слоя не закрывает его, пока сверху другой', calls.join() === 'sheet', `вызваны: ${calls.join()}`);
  check('Vue стек: фокус — в верхнем слое', document.querySelector('.emcd-sheet').contains(document.activeElement), `фокус: ${label(document.activeElement)}`);
  top.value = false; await tick();
  key('Escape');
  check('Vue стек: после закрытия верхнего Escape закрывает нижний', calls.join() === 'sheet,modal', `вызваны: ${calls.join()}`);
  m.unmount();
}
{
  let n = 0; const dismissible = vue.ref(false);
  const m = await vueMount(() => vh(DsSheet, { title: 'x', dismissible: dismissible.value, onClose: () => { n++; } }, { default: () => 'тело' }));
  dismissible.value = true; await tick();
  const g = document.querySelector('.emcd-sheet__grabber');
  ptr(g, 'pointerdown', 0); ptr(g, 'pointermove', 200); ptr(g, 'pointerup', 200);
  check('Vue DsSheet: свайп вниз за грабер закрывает', n === 1, `close ×${n}`);
  { const b = document.querySelector('.emcd-sheet__body'); ptr(b, 'pointerdown', 0); ptr(b, 'pointermove', 200); ptr(b, 'pointerup', 200); }
  check('Vue DsSheet: протяжка по Body не закрывает (прокрутка Body)', n === 1, `close ×${n}`);
  dismissible.value = false; await tick();
  ptr(g, 'pointerdown', 0); ptr(g, 'pointermove', 200); ptr(g, 'pointerup', 200);
  check('Vue DsSheet: dismissible=false — свайп не закрывает', n === 1, `close ×${n}`);
  m.unmount();
}
{
  // E-127: close вызван, но open не сменили — шторка возвращается
  let n = 0;
  const m = await vueMount(() => vh(DsSheet, { title: 'x', onClose: () => { n++; } }, { default: () => 'тело' }));
  const el = document.querySelector('.emcd-sheet'); const g = el.querySelector('.emcd-sheet__grabber');
  ptr(g, 'pointerdown', 0); ptr(g, 'pointermove', 200); ptr(g, 'pointerup', 200);
  await sleep(20);
  check('Vue DsSheet: close не закрыл после свайпа — transform сброшен', n === 1 && el.style.transform === '', `close ×${n}, transform=${el.style.transform}`);
  m.unmount();
}
{
  // E-126: уход DsSheet
  const off = exitStyle(); const open = vue.ref(true);
  const trigger = document.createElement('button'); document.body.appendChild(trigger); trigger.focus();
  const m = await vueMount(() => vh(DsSheet, { title: 'x', open: open.value, onClose: () => { open.value = false; } }, { default: () => vh('button', null, 'a') }));
  const g = document.querySelector('.emcd-sheet__grabber');
  ptr(g, 'pointerdown', 0); ptr(g, 'pointermove', 200); ptr(g, 'pointerup', 200); await tick();
  const el = document.querySelector('.emcd-sheet');
  check('Vue DsSheet: закрытие свайпом — уход с классом, слой снят', !!el && el.classList.contains('emcd-sheet--exit') && stack() === 0 && document.activeElement === trigger, el ? `${el.className}, стек ${stack()}` : 'нет');
  await sleep(20);
  check('Vue DsSheet: во время ухода transform свайпа не сброшен (шторка уезжает дальше)', !!document.querySelector('.emcd-sheet') && el.style.transform !== '', `transform=${el.style.transform}`);
  await sleep(130); await tick();
  check('Vue DsSheet: после анимации ухода шторка снята', !document.querySelector('.emcd-sheet'));
  open.value = true; await tick();
  const again = document.querySelector('.emcd-sheet');
  check('Vue DsSheet: открыли снова — без остаточного сдвига и класса ухода', !!again && again.style.transform === '' && !again.classList.contains('emcd-sheet--exit') && stack() === 1, again ? `${again.className} ${again.style.transform}` : 'нет');
  off(); m.unmount(); trigger.remove();
}
{
  // 08.12 (ит. 2): паритет с React 4b — уход по open=false (не свайпом), повторное открытие во время ухода, без анимации
  const off = exitStyle(); const open = vue.ref(true);
  const trigger = document.createElement('button'); document.body.appendChild(trigger); trigger.focus();
  const m = await vueMount(() => vh(DsSheet, { title: 'x', open: open.value, onClose: () => {} }, { default: () => vh('button', null, 'a') }));
  open.value = false; await tick();
  const el = document.querySelector('.emcd-sheet');
  check('Vue DsSheet: open=false — во время ухода шторка в DOM с классом ухода', !!el && el.classList.contains('emcd-sheet--exit') && document.querySelector('.emcd-sheet-scrim--exit') != null, el ? el.className : 'нет');
  check('Vue DsSheet: во время ухода слой снят (стек, фокус на триггере, прокрутка)', stack() === 0 && document.activeElement === trigger && document.body.style.overflow === '', `стек ${stack()}, фокус ${label(document.activeElement)}`);
  await sleep(150); await tick();
  check('Vue DsSheet: open=false — после анимации ухода шторка снята', !document.querySelector('.emcd-sheet'));
  open.value = true; await tick(); open.value = false; await tick(); open.value = true; await tick();
  await sleep(150); await tick();
  const again = document.querySelector('.emcd-sheet');
  check('Vue DsSheet: открыли снова во время ухода — шторка остаётся, без класса ухода, слой в стеке', !!again && !again.classList.contains('emcd-sheet--exit') && stack() === 1, again ? again.className : 'нет');
  off(); m.unmount(); trigger.remove();
  const open2 = vue.ref(true);
  const m2 = await vueMount(() => vh(DsSheet, { title: 'x', open: open2.value }, { default: () => 'b' }));
  open2.value = false; await tick(); await sleep(20); await tick();
  check('Vue DsSheet: без анимации (reduced motion) — снимается сразу', !document.querySelector('.emcd-sheet'));
  m2.unmount();
}
{
  // Vue DsModal: open / scrim — паритет с React
  const open = vue.ref(false); const scrim = vue.ref(true);
  const m = await vueMount(() => vh(DsModal, { title: 'M', open: open.value, scrim: scrim.value }, { default: () => vh('button', null, 'a') }));
  check('Vue DsModal: open=false — окна нет, слой не открыт', !document.querySelector('[role="dialog"]') && stack() === 0);
  open.value = true; await tick();
  check('Vue DsModal: open=true — окно с затемнением, слой в стеке, прокрутка заблокирована', !!document.querySelector('.emcd-modal-scrim [role="dialog"]') && stack() === 1 && document.body.style.overflow === 'hidden');
  scrim.value = false; await tick();
  check('Vue DsModal: scrim=false — без затемнения, без блокировки прокрутки, слой в стеке (Escape)', !document.querySelector('.emcd-modal-scrim') && !!document.querySelector('.emcd-modal[role="dialog"]') && stack() === 1 && document.body.style.overflow === '', `стек ${stack()}, overflow=${document.body.style.overflow}`);
  open.value = false; await tick();
  check('Vue DsModal: open=false — окно снято, слой снят', !document.querySelector('[role="dialog"]') && stack() === 0);
  m.unmount();
}
{
  const items = [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B', skeleton: true }, { value: 'c', label: 'C' }, { value: 'd', label: 'D' }];
  let m = await vueMount(() => vh(DsTabs, { label: 't', items })); await tick();
  tabsCheck('Vue', 'без v-model, A disabled, B skeleton', { sel: 'C', stop: 'C' }); m.unmount();
  m = await vueMount(() => vh(DsTabs, { label: 't' }, { default: () => [vh(DsTab, { value: 'a', label: 'A', disabled: true }), vh(DsTab, { value: 'b', label: 'B' })] })); await tick();
  tabsCheck('Vue', 'дети DsTab, A disabled', { sel: 'B', stop: 'B' }); m.unmount();
  m = await vueMount(() => vh(DsTabs, { label: 't', modelValue: 'a', items: [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }] })); await tick();
  tabsCheck('Vue', 'выбранная стала disabled', { sel: 'A', stop: 'B' }); m.unmount();
}
{
  let m = await vueMount(() => vh(DsTabBar, { showAction: false }));
  check('Vue DsTabBar: showAction=false — без центральной кнопки', !document.querySelector('.emcd-tab-bar__action') && document.querySelectorAll('.emcd-tab-bar__item').length === 4);
  m.unmount();
  m = await vueMount(() => vh(DsTabBar, {}));
  check('Vue DsTabBar: по умолчанию центральная кнопка есть (как было)', !!document.querySelector('.emcd-tab-bar__action'));
  m.unmount();
}

{
  let m = await vueMount(() => vh(DsPageHeader, { content: 'tabs-only', title: 'Воркеры', subtitle: 'x' }, { tabs: () => 'табы', actions: () => 'Подключить' }));
  let hd = document.querySelector('.emcd-page-header'); let row = hd && hd.querySelector('.emcd-page-header__row');
  check('Vue DsPageHeader content=tabs-only: одна строка — tabs слева, actions справа; заголовок скрыт; без подзаголовка',
    hd.classList.contains('emcd-page-header--tabs-only') && row.children.length === 2 && row.children[0].matches('.emcd-page-header__tabs') && row.children[1].matches('.emcd-page-header__actions')
      && !!hd.querySelector('h1.emcd-page-header__title--hidden') && !hd.querySelector('.emcd-page-header__subtitle, .emcd-page-header__text'), hd ? hd.outerHTML.slice(0, 300) : 'нет');
  m.unmount();
  m = await vueMount(() => vh(DsPageHeader, { title: 'Воркеры' }));
  check('Vue DsPageHeader: по умолчанию content=title (как было)', !!document.querySelector('h1.emcd-page-header__title:not(.emcd-page-header__title--hidden)') && !document.querySelector('.emcd-page-header--tabs-only'));
  m.unmount();
  const got = [];
  m = await vueMount(() => vh(DsAccountWidget, { label: 'x', amount: '$ 0', actions: ORDER.map((label) => ({ label })), onAction: (a) => got.push(a.label) }));
  check('Vue DsAccountWidget compact: 4 действия по порядку §3.1, группа --four', labels('.emcd-account__action-label').join(' · ') === ORDER.join(' · ') && !!document.querySelector('.emcd-account__action-group--four'), labels('.emcd-account__action-label').join(' · '));
  click(document.querySelectorAll('.emcd-account__action')[2]); await tick();
  check('Vue DsAccountWidget: третье действие — событие action «Перевести»', got[0] === 'Перевести', got.join(','));
  m.unmount();
  m = await vueMount(() => vh(DsAccountWidget, { label: 'x', amount: '$ 0', actions: [{ label: 'Пополнить' }, { label: 'Обменять' }, { label: 'Вывести' }] }));
  check('Vue DsAccountWidget compact: 3 действия — прежний вид (без --four)', labels('.emcd-account__action-label').length === 3 && !document.querySelector('.emcd-account__action-group--four'));
  m.unmount();
  m = await vueMount(() => vh(DsAccountWidget, { label: 'x', amount: '$ 0', actions: [...ORDER, 'Лишнее'].map((label) => ({ label })) }));
  check('Vue DsAccountWidget compact: больше 4 — первые 4', labels('.emcd-account__action-label').join(' · ') === ORDER.join(' · '), labels('.emcd-account__action-label').join(' · '));
  m.unmount();
  m = await vueMount(() => vh(DsStatusBar, { caption: 'Статусы', segments: ZERO }));
  check('Vue DsStatusBar: count 0 — сегмента нет, в легенде «0» (как React; 08.12, E-499)', document.querySelectorAll('.emcd-status-bar__segment').length === 2 && labels('.emcd-status-bar__value').join(' · ') === '3 · 7 · 0', labels('.emcd-status-bar__value').join(' · '));
  m.unmount();
}

console.warn = origWarn;
fs.rmSync(OUT, { recursive: true, force: true });
console.log(`dom: проверок ${passed + failures.length}, прошло ${passed}`);
if (failures.length) {
  console.log(`ПРОВАЛ (${failures.length}):`);
  for (const f of failures) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('ОК: Modal / Sheet / Tabs / Tab bar в DOM (React и Vue)');
