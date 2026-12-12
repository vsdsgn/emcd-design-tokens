#!/usr/bin/env node
// Q6 (GOAL-7): доступность и производительность на страницах-нагрузках из пакета React (tests/q6/app.js).
//   npm run q6                      — всё: axe · клавиатура · reflow 320 / 200 % · reduced motion · RTL · производительность · CSS
//   npm run q6 -- axe keyboard      — только названные части (axe | keyboard | reflow | motion | rtl | perf | css)
//   npm run q6 -- --browser=firefox   — axe/keyboard/reflow/motion/rtl; WebKit аналогично, perf/css — только Chromium
//   npm run q6 -- --check           — сравнить с tests/q6/baseline.json: новое правило axe, упавшая проверка, рост бюджета → код 1
//   npm run q6 -- --update          — записать baseline из текущего прогона
// Один Chromium на VPS: скрипт npm берёт /tmp/emcd-chromium.lock (flock). Результат — tests/q6/out/result.json + таблица в stdout.
// Числа производительности — из контейнера без GPU: сравнивать прогоны между собой, не с устройством.
import { chromium, firefox, webkit } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { serve, ROOT } from './serve.mjs';

const args = process.argv.slice(2);
const engine = args.find(a => a.startsWith('--browser='))?.split('=')[1] || 'chromium';
const engines = { chromium, firefox, webkit };
if (!Object.hasOwn(engines, engine)) throw new Error(`Unknown browser: ${engine}`);
const fullKeyboard = args.includes('--full-keyboard');
if (fullKeyboard && (engine !== 'webkit' || process.platform !== 'darwin')) throw new Error('--full-keyboard is the macOS WebKit Option+Tab mode');
const tabKey = fullKeyboard ? 'Alt+Tab' : 'Tab';
const shiftTabKey = fullKeyboard ? 'Alt+Shift+Tab' : 'Shift+Tab';
const variant = engine + (fullKeyboard ? '-full-keyboard' : '');
const OUT = join(ROOT, 'tests/q6/out', engine === 'chromium' ? '' : variant); mkdirSync(OUT, { recursive: true });
const BASELINE = join(ROOT, 'tests/q6', engine === 'chromium' ? 'baseline.json' : `baseline.${variant}.json`);
const PARTS = ['axe', 'keyboard', 'reflow', 'motion', 'rtl', 'perf', 'css'];
const want = args.filter((a) => PARTS.includes(a));
if (engine !== 'chromium' && want.some(p => p === 'perf' || p === 'css')) throw new Error('perf/css use Chromium CDP; choose axe keyboard reflow motion rtl for this engine');
const on = (p) => (engine === 'chromium' || !['perf', 'css'].includes(p)) && (!want.length || want.includes(p));
const FIT = args.includes('--no-fit') ? '' : '&fit=1'; // emcd-fit — правила следующего major (в т.ч. слой Modal); --no-fit — умолчания текущей версии
const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const server = await serve(); const BASE = `http://127.0.0.1:${server.address().port}/tests/q6/index.html`;
const browser = await engines[engine].launch(engine === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const result = { date: new Date().toISOString().slice(0, 10), engine, keyboardMode: fullKeyboard ? 'all-controls' : 'platform-default', browserVersion: browser.version(), ...(engine === 'chromium' ? { chromium: browser.version() } : {}), fit: !!FIT, checks: [] };
const check = (part, name, ok, extra = '') => { result.checks.push({ part, name, ok: !!ok, extra: String(extra) }); console.log(`${ok ? '✓' : '✗'} [${part}] ${name}${extra !== '' ? ' — ' + extra : ''}`); };
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

const WALK = () => {
  const desc = (el) => { if (!el || el === document.body) return 'body'; const n = el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || el.getAttribute('placeholder') || ''; return `${el.tagName.toLowerCase()}${el.getAttribute('role') ? '[' + el.getAttribute('role') + ']' : ''}«${n.trim().replace(/\s+/g, ' ').slice(0, 28)}»`; };
  const snap = (el) => { const out = []; let e = el; for (let i = 0; e && i < 4; i++, e = e.parentElement) for (const ps of [null, '::before', '::after']) { const c = getComputedStyle(e, ps); out.push([c.outlineStyle !== 'none' ? c.outlineWidth + c.outlineColor + c.outlineOffset : '', c.boxShadow, c.borderColor, c.backgroundColor].join('|')); }
    if (el.nextElementSibling) { const c = getComputedStyle(el.nextElementSibling); out.push([c.outlineStyle !== 'none' ? c.outlineWidth + c.outlineColor : '', c.boxShadow, c.borderColor].join('|')); } return out.join('§'); };
  return { desc, snap };
};
async function open(q, { vp = [1440, 900], media, dsf } = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: dsf || 1, reducedMotion: media === 'reduce' ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(`window.__w = (${WALK.toString()})();`);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${BASE}?${q}${FIT}`); await page.waitForSelector('[data-q6=ready]', { timeout: 120000 });
  return { ctx, page, errors, close: () => ctx.close() };
}
const SC = {
  b2c: { q: 's=b2c' }, workers: { q: 's=workers&n=100' }, withdraw: { q: 's=withdraw', open: '#open-withdraw' }, monitoring: { q: 's=monitoring&charts=12&points=100' },
  mobile: { q: 's=mobile&platform=mobile-web', vp: [375, 812], open: '#open-sheet' } };

// ───────────── axe-core: WCAG 2.2 A / AA ─────────────
if (on('axe')) {
  result.axe = [];
  const runAxe = async (page, label) => {
    await page.evaluate(AXE);
    const r = await page.evaluate(async () => { const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations', 'incomplete'] });
      const pick = (v) => ({ id: v.id, impact: v.impact, wcag: v.tags.filter((t) => /^wcag\d/.test(t)).join(' ') || 'best-practice', nodes: v.nodes.length, sample: v.nodes.slice(0, 3).map((n) => ({ target: n.target.join(' '), msg: (n.any[0] || n.all[0] || n.none[0] || {}).message || '' })) });
      return { violations: r.violations.map(pick), incomplete: r.incomplete.map(pick) }; });
    result.axe.push({ label, ...r });
    const wcag = r.violations.filter((v) => v.wcag !== 'best-practice');
    check('axe', label, wcag.length === 0, wcag.length ? wcag.map((v) => `${v.id} ×${v.nodes} (${v.impact})`).join(', ') : `нарушений WCAG 0; best-practice ${r.violations.length - wcag.length}; на ручную проверку ${r.incomplete.length}`);
  };
  for (const theme of ['light', 'dark']) for (const [id, s] of Object.entries(SC)) {
    const p = await open(`${s.q}&theme=${theme}`, s);
    await runAxe(p.page, `${id} · ${theme}`);
    if (s.open) {
      await p.page.click(s.open); await p.page.waitForTimeout(350); await runAxe(p.page, `${id} · ${theme} · окно открыто`);
      if (id === 'withdraw') { await p.page.click('#withdraw-next'); await p.page.waitForTimeout(100); await runAxe(p.page, `${id} · ${theme} · ошибка поля`);
        await p.page.fill('#withdraw-addr', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'); await p.page.fill('.emcd-modal input:not(#withdraw-addr)', '0.01'); await p.page.click('#withdraw-next'); await p.page.waitForTimeout(350); await runAxe(p.page, `${id} · ${theme} · 2FA`); }
    }
    if (p.errors.length) check('axe', `${id} · ${theme}: без ошибок в консоли`, false, p.errors[0].slice(0, 200));
    await p.close();
  }
}

// ───────────── Клавиатура ─────────────
async function tabWalk(page, max = 60) {
  const stops = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(tabKey);
    const s = await page.evaluate(([w, i]) => { const { desc, snap } = window.__w; const el = document.activeElement; if (!el || el === document.body) return null;
      if (el.hasAttribute('data-q6-i')) return { again: +el.getAttribute('data-q6-i') }; el.setAttribute('data-q6-i', i);
      const box = (el.type === 'checkbox' || el.type === 'radio' ? el.closest('label') || el : el).getBoundingClientRect(); // A scroll region can be taller than the viewport: test its visible intersection, not its offscreen centre.
      const largeRegion = el.getAttribute('role') === 'region' && (box.height > innerHeight || box.width > innerWidth);
      const cx = largeRegion ? (Math.max(0, box.left) + Math.min(innerWidth, box.right)) / 2 : box.left + box.width / 2;
      const cy = largeRegion ? (Math.max(0, box.top) + Math.min(innerHeight, box.bottom)) / 2 : box.top + box.height / 2;
      const top = document.elementFromPoint(cx, cy);
      const inView = box.width > 0 && cx >= 0 && cy >= 0 && cx <= innerWidth && cy <= innerHeight; const host = el.closest('label') || el;
      return { i, d: desc(el), dom: [...document.querySelectorAll('*')].indexOf(el), focused: snap(el), x: Math.round(box.left), y: Math.round(box.top + scrollY), w: Math.round(box.width), h: Math.round(box.height), inView, obscured: inView && top ? !(host.contains(top) || top.contains(el)) : false, by: inView && top && !(host.contains(top) || top.contains(el)) ? desc(top) + '.' + top.className : '' }; }, [null, i]);
    if (!s) { stops.push({ body: true }); continue; }
    if (s.again != null) { stops.push({ again: s.again }); break; }
    stops.push(s);
  }
  const plain = await page.evaluate(() => { const { snap } = window.__w; if (document.activeElement) document.activeElement.blur(); const o = {}; for (const el of document.querySelectorAll('[data-q6-i]')) { o[el.getAttribute('data-q6-i')] = snap(el); el.removeAttribute('data-q6-i'); } return o; });
  for (const s of stops) if (s.i != null) { s.visible = s.focused !== plain[s.i]; delete s.focused; }
  return stops;
}
if (on('keyboard')) {
  result.keyboard = {};
  const report = (id, stops, { wrap = false } = {}) => {
    const real = stops.filter((s) => s.i != null);
    result.keyboard[id] = real.map((s) => ({ d: s.d, x: s.x, y: s.y, w: s.w, h: s.h, visible: s.visible, inView: s.inView, obscured: s.obscured ? s.by : false }));
    const noRing = real.filter((s) => !s.visible); const obsc = real.filter((s) => s.obscured || !s.inView);
    check('keyboard', `${id}: у каждой остановки Tab виден фокус (${real.length} остановок)`, real.length > 0 && noRing.length === 0, noRing.map((s) => s.d).slice(0, 6).join(', '));
    check('keyboard', `${id}: фокус в окне просмотра и не перекрыт (WCAG 2.4.11)`, obsc.length === 0, obsc.map((s) => `${s.d}${s.by ? ' ← ' + s.by : ''}`).slice(0, 5).join(', '));
    // порядок Tab = порядок DOM (нет tabindex > 0 и перестановок); в окне допускается один переход «конец → начало»
    let back = 0; for (let i = 1; i < real.length; i++) if (real[i].dom < real[i - 1].dom) back++;
    check('keyboard', `${id}: порядок Tab = порядок разметки (${real.length} остановок)`, back <= (wrap ? 1 : 0), `возвратов ${back}: ${real.map((s) => s.d).slice(0, 10).join(' → ')}`);
  };
  const active = (page) => page.evaluate(() => window.__w.desc(document.activeElement));
  const inside = (page, sel) => page.evaluate((sel) => !!document.activeElement && !!document.activeElement.closest(sel), sel);

  for (const id of ['b2c', 'workers', 'monitoring']) { const p = await open(SC[id].q, SC[id]); report(id, await tabWalk(p.page, id === 'workers' ? 40 : 80)); await p.close(); }
  { // b2c: период переключается с клавиатуры; график доступен с клавиатуры
    const p = await open(SC.b2c.q); const { page } = p;
    const per = () => page.evaluate(() => { const g = document.querySelector('.emcd-chart-card__periods'); return { role: g.getAttribute('role'), name: g.getAttribute('aria-label'), on: [...g.querySelectorAll('button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent).join(',') }; });
    const p0 = await per(); await page.focus('.emcd-chart-card__periods button:last-child'); await page.keyboard.press('Enter'); await page.waitForTimeout(80); const p1 = await per();
    check('keyboard', 'b2c: период графика — группа с именем, выбор по Enter, состояние в aria-pressed', p0.role === 'group' && !!p0.name && p0.on === '7 д' && p1.on === '30 д', `${JSON.stringify(p0)} → ${JSON.stringify(p1)}`);
    const chart = await page.evaluate(() => { const c = document.querySelector('.emcd-chart-plot, .emcd-chart'); const f = c && (c.matches('[tabindex="0"]') ? c : c.querySelector('[tabindex="0"]')); if (!f) return null; f.focus(); return { role: f.getAttribute('role'), name: f.getAttribute('aria-label') }; });
    let tip = false; if (chart) { await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(50); tip = await page.evaluate(() => !!document.querySelector('.emcd-chart-tooltip, [role=tooltip]')); }
    check('keyboard', 'b2c: значения графика читаются с клавиатуры (фокус на графике, стрелки двигают точку)', !!chart && tip, chart ? `role=${chart.role} «${chart.name}», тултип ${tip}` : 'у графика нет остановки фокуса');
    await p.close(); }
  { // workers: сортировка и выбор строки с клавиатуры
    const p = await open(SC.workers.q); const { page } = p;
    await page.focus('th button, th [role=button]'); const s0 = await page.evaluate(() => [...document.querySelectorAll('th')].map((t) => t.getAttribute('aria-sort')).join(','));
    await page.keyboard.press('Enter'); await page.waitForTimeout(50); const s1 = await page.evaluate(() => [...document.querySelectorAll('th')].map((t) => t.getAttribute('aria-sort')).join(','));
    check('keyboard', 'workers: сортировка по Enter меняет aria-sort', s0 !== s1, `${s0} → ${s1}`);
    await page.focus('tbody input[type=checkbox]'); await page.keyboard.press('Space'); await page.waitForTimeout(50);
    const sel = await page.evaluate(() => ({ checked: document.querySelector('tbody input[type=checkbox]').checked, focus: document.activeElement && document.activeElement.type, all: document.querySelector('thead input[type=checkbox]').indeterminate || document.querySelector('thead input[type=checkbox]').getAttribute('aria-checked') }));
    check('keyboard', 'workers: Space выбирает строку, фокус остаётся на чекбоксе, «Выбрать строки страницы» отмечено частично', sel.checked && sel.focus === 'checkbox' && (sel.all === true || sel.all === 'mixed'), JSON.stringify(sel));
    await p.close(); }
  { // withdraw: Modal — начальный фокус, удержание, ошибка, шаг 2FA, Escape, возврат
    const p = await open(SC.withdraw.q); const { page } = p;
    await page.focus('#open-withdraw'); await page.keyboard.press('Enter'); await page.waitForTimeout(350);
    check('keyboard', 'withdraw: окно открыто с клавиатуры, фокус внутри окна', await inside(page, '[role=dialog]'), await active(page));
    const geo = await page.evaluate(() => { const d = document.querySelector('[role=dialog]').getBoundingClientRect(); const s = getComputedStyle(document.querySelector('.emcd-modal-scrim')); return { top: Math.round(d.top), bottom: Math.round(d.bottom), vh: innerHeight, position: s.position }; });
    check('keyboard', 'withdraw: окно целиком в окне просмотра, затемнение закрывает страницу (position: fixed)', geo.position === 'fixed' && geo.top >= 0 && geo.bottom <= geo.vh, JSON.stringify(geo));
    const stops = await tabWalk(page, 30); report('withdraw · окно', stops, { wrap: true });
    await page.focus('.emcd-modal input'); let out = 0; for (let i = 0; i < 25; i++) { await page.keyboard.press(i % 5 === 4 ? shiftTabKey : tabKey); if (!(await inside(page, '[role=dialog]'))) out++; }
    check('keyboard', 'withdraw: Tab / Shift+Tab не выходят из окна (25 нажатий)', out === 0, `вне окна ${out}`);
    await page.focus('#withdraw-next'); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    const err = await page.evaluate(() => { const i = document.querySelector('#withdraw-addr'); const ids = (i.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean); const live = document.querySelector('.emcd-modal [role=alert], .emcd-modal [aria-live]');
      return { invalid: i.getAttribute('aria-invalid'), described: ids.map((x) => (document.getElementById(x) || {}).textContent).join(' '), live: !!live, focus: document.activeElement.id }; });
    check('keyboard', 'withdraw: ошибка поля связана с полем (aria-invalid + aria-describedby) и объявляется', err.invalid === 'true' && /адрес/i.test(err.described) && err.live, JSON.stringify(err));
    await page.fill('#withdraw-addr', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'); await page.fill('.emcd-modal input:not(#withdraw-addr)', '0.01'); await page.focus('#withdraw-addr'); await page.keyboard.press('Enter'); await page.waitForTimeout(350);
    check('keyboard', 'withdraw: Enter в поле адреса отправляет форму первого шага', await page.locator('#withdraw-code').count() === 1);
    check('keyboard', 'withdraw: шаг 2FA — фокус внутри нового окна, на поле кода', (await inside(page, '[role=dialog]')) && (await page.evaluate(() => document.activeElement.id)) === 'withdraw-code', await active(page));
    await page.keyboard.type('123456'); await page.keyboard.press('Enter'); await page.waitForTimeout(350);
    const sub = await page.evaluate(() => (document.querySelector('[role=dialog] h2') || {}).textContent);
    check('keyboard', 'withdraw: Enter в поле кода отправляет шаг (форма в Body + кнопка футера с атрибутом form)', sub === 'Заявка создана', `заголовок окна «${sub}»`);
    if (sub !== 'Заявка создана') { await page.focus('#withdraw-confirm'); await page.keyboard.press('Enter'); await page.waitForTimeout(350); }
    await page.keyboard.press('Escape'); await page.waitForTimeout(350);
    const end = await page.evaluate(() => ({ dialog: !!document.querySelector('[role=dialog]'), focus: document.activeElement.id, overflow: document.body.style.overflow }));
    check('keyboard', 'withdraw: Escape закрывает окно, фокус возвращается на «Вывести», прокрутка разблокирована', !end.dialog && end.focus === 'open-withdraw' && end.overflow !== 'hidden', JSON.stringify(end));
    await p.close(); }
  { // mobile: Sheet + Tab bar
    const p = await open(SC.mobile.q, SC.mobile); const { page } = p;
    report('mobile', await tabWalk(page, 40));
    { const p2 = await open(SC.mobile.q + '&sp=0', SC.mobile); const st = (await tabWalk(p2.page, 40)).filter((s) => s.i != null && (s.obscured || !s.inView)); result.keyboardNoScrollPadding = st.map((s) => s.d);
      console.log(`  [keyboard] mobile без scroll-padding у страницы: под закреплённым Tab bar оказывается фокус ${st.length} остановок${st.length ? ' — ' + st.map((s) => s.d).slice(0, 3).join(', ') : ''}`); await p2.close(); }
    await page.focus('#open-sheet'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    check('keyboard', 'mobile: Sheet открыт с клавиатуры, фокус внутри', await inside(page, '[role=dialog]'), await active(page));
    report('mobile · Sheet', await tabWalk(page, 20), { wrap: true });
    await page.focus('.emcd-sheet input'); let out = 0; for (let i = 0; i < 15; i++) { await page.keyboard.press(tabKey); if (!(await inside(page, '[role=dialog]'))) out++; }
    check('keyboard', 'mobile: Tab не выходит из Sheet (15 нажатий)', out === 0, `вне окна ${out}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    const end = await page.evaluate(() => ({ dialog: !!document.querySelector('[role=dialog]'), focus: document.activeElement.id }));
    check('keyboard', 'mobile: Escape закрывает Sheet, фокус возвращается на «Фильтры»', !end.dialog && end.focus === 'open-sheet', JSON.stringify(end));
    const tb = await page.evaluate(() => { const n = document.querySelector('.q6-mobile__bar nav, .q6-mobile__bar [role=tablist], .q6-mobile__bar [role=navigation]'); const cur = document.querySelector('.q6-mobile__bar [aria-current], .q6-mobile__bar [aria-selected=true]'); return { nav: n ? n.tagName + ':' + (n.getAttribute('aria-label') || '') : null, current: cur ? cur.textContent.trim() : null }; });
    check('keyboard', 'mobile: Tab bar — навигация с именем и отмеченным текущим разделом', !!tb.nav && !!tb.current, JSON.stringify(tb));
    await p.close(); }
}

// ───────────── Reflow: 320 px и масштаб 200 % ─────────────
const OVERFLOW = () => { const vw = document.documentElement.clientWidth; const scrolls = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  const off = []; const clip = [];
  for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const cs = getComputedStyle(e); if (cs.position === 'fixed' && cs.visibility === 'hidden') continue;
    if ((r.right > vw + 1 || r.left < -1) && !scrolls(e) && cs.visibility !== 'hidden' && cs.clip === 'auto' && cs.clipPath === 'none') off.push(`${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(' ')[0]} ${Math.round(r.left)}…${Math.round(r.right)}`);
    if (e.children.length === 0 && e.textContent.trim() && (cs.overflowX === 'hidden' || cs.overflowX === 'clip') && e.scrollWidth > e.clientWidth + 1 && cs.textOverflow !== 'ellipsis') clip.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} «${e.textContent.trim().slice(0, 20)}»`); }
  const ell = [...document.querySelectorAll('body *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis' && e.textContent.trim()).map((e) => `${String(e.className).split(' ')[0]} «${e.textContent.trim().slice(0, 24)}»`);
  return { vw, doc: document.documentElement.scrollWidth, off: [...new Set(off)], clip: [...new Set(clip)], ellipsis: [...new Set(ell)] }; };
if (on('reflow')) {
  result.reflow = [];
  for (const [mode, vp] of [['320 px', [320, 640]], ['200 % (1280 → 640)', [640, 450]]]) for (const [id, s] of Object.entries(SC)) {
    const p = await open(s.q, { vp }); const steps = [['', null]]; if (s.open) steps.push([' · окно', s.open]);
    for (const [suffix, sel] of steps) {
      if (sel) { await p.page.evaluate((sel) => document.querySelector(sel).click(), sel); await p.page.waitForTimeout(400); }
      const r = await p.page.evaluate(OVERFLOW); result.reflow.push({ mode, id: id + suffix, ...r });
      check('reflow', `${id}${suffix} · ${mode}: нет горизонтальной прокрутки страницы, ничего не уходит за край`, r.doc <= r.vw + 1 && r.off.length === 0, r.doc > r.vw + 1 || r.off.length ? `страница ${r.doc} при ${r.vw}; за краем: ${r.off.slice(0, 5).join(', ')}` : `обрезано «…»: ${r.ellipsis.length}`);
      const cut = r.ellipsis.filter((t) => /«[^»]*\d/.test(t) && !/emcd-(th|chart-axis)/.test(t));
      check('reflow', `${id}${suffix} · ${mode}: числовые значения не обрезаны «…» (суммы, показатели)`, cut.length === 0, cut.slice(0, 4).join(', '));
      const cutText = r.ellipsis.filter((t) => !cut.includes(t)); if (cutText.length) console.log(`  [reflow] ${id}${suffix} · ${mode}: текст обрезан «…» (${cutText.length}): ${cutText.slice(0, 5).join(', ')}`);
      const xl = await p.page.evaluate(() => { let n = 0; for (const row of document.querySelectorAll('.emcd-chart-plot__x-row')) { const rs = [...row.children].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => e.getBoundingClientRect()).filter((b) => b.width).sort((a, b) => a.left - b.left); for (let i = 1; i < rs.length; i++) if (rs[i].left < rs[i - 1].right - 0.5) { n++; break; } } return n; });
      if (!suffix && (id === 'b2c' || id === 'monitoring')) check('reflow', `${id} · ${mode}: подписи оси X не наезжают друг на друга`, xl === 0, `графиков с наложением: ${xl}`);
      if (r.clip.length) check('reflow', `${id}${suffix} · ${mode}: текст не обрезан без «…»`, false, r.clip.slice(0, 5).join(', '));
      if (sel) { const d = await p.page.evaluate(() => { const d = document.querySelector('[role=dialog]'); const r = d.getBoundingClientRect(); const b = [...d.querySelectorAll('button')].filter((x) => x.getBoundingClientRect().width).pop(); b.scrollIntoView({ block: 'nearest' }); const br = b.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), vw: innerWidth, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, lastBtn: br.top >= 0 && br.bottom <= innerHeight + 1 }; });
        check('reflow', `${id}${suffix} · ${mode}: окно в пределах экрана, последняя кнопка достижима`, d.left >= 0 && d.right <= d.vw && d.top >= 0 && d.bottom <= d.vh + 1 && d.lastBtn, JSON.stringify(d)); }
      await p.page.screenshot({ path: join(OUT, `reflow-${id}${suffix ? '-open' : ''}-${vp[0]}.png`) });
    }
    await p.close();
  }
}

// ───────────── Reduced motion ─────────────
if (on('motion')) {
  result.motion = [];
  const moving = () => { const out = new Set(); const sec = (v) => Math.max(...v.split(',').map((x) => (x.trim().endsWith('ms') ? parseFloat(x) / 1000 : parseFloat(x)) || 0));
    for (const e of document.querySelectorAll('body *')) for (const ps of [null, '::before', '::after']) { const c = getComputedStyle(e, ps); if (ps && c.content === 'none') continue;
      const a = c.animationName !== 'none' && sec(c.animationDuration) > 0.011; const t = sec(c.transitionDuration) > 0.011 && c.transitionProperty !== 'none';
      if ((a && c.animationName !== 'emcd-skeleton-pulse') || t) out.add(`${String(e.className.baseVal ?? e.className).split(' ').filter((x) => x.startsWith('emcd')).slice(0, 2).join('.') || e.tagName.toLowerCase()}${ps || ''} ${a ? 'animation ' + c.animationName + ' ' + c.animationDuration.split(',')[0] : 'transition ' + c.transitionProperty.split(',')[0] + ' ' + c.transitionDuration.split(',')[0]}`); }
    return [...out]; };
  for (const [id, s] of Object.entries(SC)) {
    const counts = {};
    for (const media of ['no-preference', 'reduce']) {
      const p = await open(id === 'b2c' ? s.q + '&skeleton=1' : s.q, { ...s, media }); if (s.open) { await p.page.click(s.open); await p.page.waitForTimeout(60); }
      counts[media] = await p.page.evaluate(moving);
      if (media === 'reduce') { const running = await p.page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.animationName !== 'emcd-skeleton-pulse' && (a.effect.getComputedTiming().duration > 11 || a.effect.getComputedTiming().iterations === Infinity)).map((a) => (a.animationName || a.transitionProperty) + '@' + String(a.effect.target && a.effect.target.className).split(' ')[0]));
        result.motion.push({ id, normal: counts['no-preference'].length, reduced: counts.reduce, running });
        check('motion', `${id}: при prefers-reduced-motion нет анимаций и переходов дольше 10 мс, кроме пульсации скелетона (обычно: ${counts['no-preference'].length} правил)`, counts.reduce.length === 0 && running.length === 0, [...counts.reduce, ...running].slice(0, 6).join('; ')); }
      await p.close();
    }
  }
}

// ───────────── RTL ─────────────
if (on('rtl')) {
  result.rtl = [];
  for (const [id, s] of Object.entries(SC)) {
    const p = await open(`${s.q}&dir=rtl&lang=ar`, s); if (s.open) { await p.page.click(s.open); await p.page.waitForTimeout(400); }
    const r = await p.page.evaluate(OVERFLOW);
    const m = await p.page.evaluate(() => { const x = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2); }; const vw = innerWidth;
      return { vw, sidebar: x('.q6-shell > nav, .q6-shell > aside'), close: x('[role=dialog] [aria-label="Закрыть"]'), dialog: x('[role=dialog]'), back: x('.emcd-top-bar button'), title: (() => { const e = document.querySelector('.emcd-page-header h1, .emcd-page-header__title'); if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); const m = document.querySelector('main').getBoundingClientRect(); return Math.round(b.left + b.width / 2 - m.left) < m.width / 2 ? 1 : vw; })(), thFirst: x('th'), checkbox: x('.emcd-sheet input[type=checkbox]'),
        chevron: (() => { const s = document.querySelector('.emcd-top-bar button svg'); return s ? getComputedStyle(s).transform + '|' + getComputedStyle(s.parentElement).transform : null; })() }; });
    result.rtl.push({ id, ...r, ...m });
    check('rtl', `${id}: dir=rtl — нет горизонтальной прокрутки, ничего за краем`, r.doc <= r.vw + 1 && r.off.length === 0, r.off.slice(0, 4).join(', '));
    const mir = [];
    if (m.sidebar != null && m.sidebar < m.vw / 2) mir.push(`сайдбар слева (${m.sidebar})`);
    if (m.title != null && m.title < m.vw / 2 && id !== 'mobile') mir.push(`заголовок слева (${m.title})`);
    if (m.close != null && m.dialog != null && m.close > m.dialog) mir.push(`крестик окна справа (${m.close} > ${m.dialog})`);
    if (m.back != null && m.back < m.vw / 2) mir.push(`«Назад» слева (${m.back})`);
    if (m.thFirst != null && m.thFirst < m.vw / 2) mir.push(`первая колонка слева (${m.thFirst})`);
    if (m.back != null && m.chevron && !/matrix\(-1/.test(m.chevron)) mir.push(`шеврон «Назад» не отражён (${m.chevron})`);
    check('rtl', `${id}: раскладка отражена (сайдбар, заголовок, крестик, «Назад», первая колонка)`, mir.length === 0, mir.join('; '));
    // числа и суммы в RTL не переставляются: «38 / 40», «6 520 $» читаются как в LTR (typography-l10n: изоляция направления)
    const nums = await p.page.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.children.length || !/\d[^\p{L}\d]*[\s/][^\p{L}\d]*\d/u.test(e.textContent)) continue; const t = e.firstChild; if (!t || t.nodeType !== 3) continue; const s = t.data; const a = s.search(/\d/); const b = s.length - 1 - [...s].reverse().join('').search(/\d/); if (a < 0 || b <= a) continue;
      const rc = (i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return r.getBoundingClientRect(); }; const ra = rc(a), rb = rc(b); if (Math.abs(ra.top - rb.top) > 4 || !ra.width) continue; if (ra.left > rb.left) out.push(`${String(e.className).split(' ')[0]} «${s.trim().slice(0, 18)}»`); } return [...new Set(out)]; });
    result.rtl.at(-1).numbersReordered = nums;
    check('rtl', `${id}: числа и суммы не переставлены (порядок цифр как в LTR)`, nums.length === 0, `${nums.length}: ${nums.slice(0, 4).join(', ')}`);
    await p.page.screenshot({ path: join(OUT, `rtl-${id}.png`) }); await p.close();
  }
  const css = readFileSync(join(ROOT, 'packages/styles/components.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const phys = {}; for (const m of css.matchAll(/[;{\s](margin-left|margin-right|padding-left|padding-right|border-left|border-right|text-align:\s*(?:left|right)|float:\s*(?:left|right))\b/g)) phys[m[1].replace(/\s+/g, '')] = (phys[m[1].replace(/\s+/g, '')] || 0) + 1;
  for (const m of css.matchAll(/[;{\s](left|right):\s*[^;}]+/g)) phys[m[1] + ':'] = (phys[m[1] + ':'] || 0) + 1;
  result.rtl.push({ id: 'css', physical: phys, logical: (css.match(/inline-(start|end)|inset-inline|margin-inline|padding-inline/g) || []).length, rtlRules: (css.match(/\[dir=["']?rtl|:dir\(rtl\)/g) || []).length });
  console.log(`  [rtl] components.css: физических свойств ${JSON.stringify(phys)}; логических ${result.rtl.at(-1).logical}; правил [dir=rtl] ${result.rtl.at(-1).rtlRules}`);
}

// ───────────── Производительность ─────────────
if (on('perf')) {
  result.perf = [];
  const PERF = [
    { id: 'b2c', q: 's=b2c' },
    { id: 'workers 100', q: 's=workers&n=100', actions: ['sort', 'select', 'filter'] },
    { id: 'workers 200', q: 's=workers&n=200', actions: ['sort', 'select', 'filter'] },
    { id: 'workers 500', q: 's=workers&n=500', actions: ['sort', 'select', 'filter'] },
    { id: 'workers 1 000', q: 's=workers&n=1000', actions: ['sort', 'select', 'filter'], scroll: true },
    { id: 'workers 10 000', q: 's=workers&n=10000', actions: ['sort', 'select', 'filter'], scroll: true },
    { id: 'withdraw', q: 's=withdraw', open: '#open-withdraw' },
    { id: 'monitoring 12 × 1 000', q: 's=monitoring&charts=12&points=1000', actions: ['tick'], scroll: true, hover: true },
    { id: 'mobile', q: 's=mobile&platform=mobile-web', vp: [375, 812], open: '#open-sheet' },
    { id: 'workers 1 000 · CPU 4×', q: 's=workers&n=1000', actions: ['sort', 'select'], cpu: 4 },
    { id: 'monitoring 12 × 1 000 · CPU 4×', q: 's=monitoring&charts=12&points=1000', actions: ['tick'], cpu: 4 }];
  for (const s of PERF) {
    const ctx = await browser.newContext({ viewport: { width: (s.vp || [1440])[0], height: (s.vp || [0, 900])[1] } }); const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
    await cdp.send('Performance.enable'); if (s.cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: s.cpu });
    await page.goto(`${BASE}?${s.q}${FIT}`); await page.waitForSelector('[data-q6=ready]', { timeout: 300000 });
    const row = { id: s.id, mount: await page.evaluate(() => window.__q6.mount), nodes: await page.evaluate(() => window.__q6.nodes()) };
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    await cdp.send('HeapProfiler.collectGarbage'); const m0 = await metrics();
    row.heapMB = +(m0.JSHeapUsedSize / 1048576).toFixed(1); row.layoutMs = Math.round(m0.LayoutDuration * 1000); row.styleMs = Math.round(m0.RecalcStyleDuration * 1000); row.scriptMs = Math.round(m0.ScriptDuration * 1000);
    row.update = {};
    for (const a of s.actions || []) { const t = []; for (let i = 0; i < (s.cpu ? 3 : 5); i++) t.push((await page.evaluate((a) => window.__q6.update(a), a)).total); row.update[a] = Math.round(med(t)); }
    if (s.open) { const t = await page.evaluate(async (sel) => { const t = performance.now(); document.querySelector(sel).click(); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); return performance.now() - t; }, s.open); row.update.open = Math.round(t); }
    if (s.scroll) row.scroll = await page.evaluate(async () => { const el = document.scrollingElement; const max = el.scrollHeight - innerHeight; const fr = []; let last = performance.now(); const n = 90;
      for (let i = 1; i <= n; i++) { el.scrollTop = (max * i) / n; await new Promise((r) => requestAnimationFrame(r)); const now = performance.now(); fr.push(now - last); last = now; }
      fr.sort((a, b) => a - b); return { height: el.scrollHeight, p95: Math.round(fr[Math.floor(n * 0.95)]), slow: Math.round((fr.filter((x) => x > 25).length / n) * 100) }; });
    if (s.hover) { await page.evaluate(() => scrollTo(0, 0)); const box = await page.locator('.emcd-chart-plot, .emcd-chart').first().boundingBox();
      if (box) { await page.evaluate(() => { window.__fr = []; let last = performance.now(); const tick = () => { const n = performance.now(); window.__fr.push(n - last); last = n; window.__raf = requestAnimationFrame(tick); }; window.__raf = requestAnimationFrame(tick); });
        for (let i = 0; i <= 60; i++) await page.mouse.move(box.x + 40 + ((box.width - 60) * i) / 60, box.y + box.height / 2);
        row.hover = await page.evaluate(() => { cancelAnimationFrame(window.__raf); const f = window.__fr.sort((a, b) => a - b); return { frames: f.length, p95: Math.round(f[Math.floor(f.length * 0.95)]), slow: Math.round((f.filter((x) => x > 25).length / f.length) * 100) }; }); } }
    await cdp.send('HeapProfiler.collectGarbage'); const m1 = await metrics(); row.heapAfterMB = +(m1.JSHeapUsedSize / 1048576).toFixed(1); row.domNodesCdp = m1.Nodes;
    row.longTasks = await page.evaluate(() => ({ n: window.__lt.length, max: Math.max(0, ...window.__lt), sum: window.__lt.reduce((a, b) => a + b, 0) }));
    result.perf.push(row);
    console.log(`  [perf] ${s.id}: первый рендер ${row.mount.sync} / ${row.mount.total} мс · DOM ${row.nodes} · heap ${row.heapMB} → ${row.heapAfterMB} МБ · layout ${row.layoutMs} · style ${row.styleMs} · обновление ${JSON.stringify(row.update)} · long tasks ${row.longTasks.n} (макс. ${row.longTasks.max}, сумма ${row.longTasks.sum})${row.scroll ? ` · прокрутка p95 ${row.scroll.p95} мс, медленных ${row.scroll.slow} %` : ''}${row.hover ? ` · hover p95 ${row.hover.p95} мс, медленных ${row.hover.slow} %` : ''}`);
    await ctx.close();
  }
  { // длинная сессия: 300 обновлений телеметрии — растут ли память и DOM
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable');
    await page.goto(`${BASE}?s=monitoring&charts=12&points=1000${FIT}`); await page.waitForSelector('[data-q6=ready]');
    const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value])); return { mb: +(m.JSHeapUsedSize / 1048576).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners }; };
    for (let i = 0; i < 20; i++) await page.evaluate(() => window.__q6.update('tick')); const a = await heap();
    for (let i = 0; i < 300; i++) await page.evaluate(() => window.__q6.update('tick')); const b = await heap();
    result.session = { ticks: 300, before: a, after: b };
    check('perf', 'длинная сессия: 300 обновлений 12 графиков — память и DOM не растут (≤ +20 %, узлы ±1 %)', b.mb <= a.mb * 1.2 + 1 && Math.abs(b.nodes - a.nodes) <= a.nodes * 0.01 && b.listeners <= a.listeners, `heap ${a.mb} → ${b.mb} МБ, узлы ${a.nodes} → ${b.nodes}, слушатели ${a.listeners} → ${b.listeners}`);
    await ctx.close(); }
  { // 10 000 воркеров: пройти все страницы в обе стороны через реальные клавиши.
    const { ctx, page, errors } = await open('s=workers&n=10000');
    try {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Performance.enable');
      const sample = async () => {
        await cdp.send('HeapProfiler.collectGarbage');
        const metrics = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]));
        return { heapBytes: metrics.JSHeapUsedSize, nodes: metrics.Nodes, listeners: metrics.JSEventListeners };
      };
      const nav = page.getByRole('navigation', { name: 'Страницы таблицы' });
      const previous = nav.getByRole('button', { name: 'Предыдущая страница' });
      const next = nav.getByRole('button', { name: 'Следующая страница' });
      const status = nav.getByRole('status');
      const selected = page.getByRole('checkbox', { name: 'Выбрать worker-00000' });
      const rows = page.locator('table tbody tr');
      const pages = 100;
      const pageSize = 100;
      const workerName = (index) => `worker-${String(index).padStart(5, '0')}`;
      const go = (button) => button.press('Enter', { timeout: 5000 });
      const mismatches = [];
      let maxRows = 0;
      const verify = async (number) => {
        const workers = await rows.evaluateAll((elements) => elements.map((row) => row.cells[1].textContent));
        maxRows = Math.max(maxRows, workers.length);
        const expected = Array.from({ length: pageSize }, (_, index) => workerName((number - 1) * pageSize + index));
        const label = (await status.textContent()).trim();
        if (label !== `${number} / ${pages}` || workers.length !== pageSize || workers.some((name, index) => name !== expected[index])) {
          mismatches.push({ page: number, label, rows: workers.length, first: workers[0], last: workers.at(-1) });
        }
      };

      await selected.press('Space');
      const startsSelected = await selected.isChecked();
      const startsAtFirst = await previous.isDisabled() && await next.isEnabled();
      for (let warmup = 0; warmup < 5; warmup++) {
        await go(next);
        await go(previous);
      }
      const before = await sample();
      await verify(1);
      for (let number = 2; number <= pages; number++) {
        await go(next);
        await verify(number);
      }
      const reachesLast = await next.isDisabled() && await previous.isEnabled();
      for (let number = pages - 1; number >= 1; number--) {
        await go(previous);
        await verify(number);
      }
      const returnsToFirst = await previous.isDisabled() && await next.isEnabled();
      const selectionRetained = startsSelected && await selected.isChecked({ timeout: 2000 }).catch((error) => {
        if (error.name !== 'TimeoutError') throw error;
        return false;
      });
      const after = await sample();
      const navigations = 2 * (pages - 1);
      result.tableSession = { rows: pages * pageSize, navigations, maxRows, mismatches, startsAtFirst, reachesLast, returnsToFirst, selectionRetained, errors, before, after };
      check('perf', 'длинная сессия таблицы: порядок строк, границы страниц и сохранение выбора',
        mismatches.length === 0 && maxRows === pageSize && startsAtFirst && reachesLast && returnsToFirst && selectionRetained && errors.length === 0,
        `${navigations} переходов, до ${maxRows} строк, несовпадений ${mismatches.length}, выбор ${selectionRetained}, ошибок браузера ${errors.length}`);
      const heapLimit = before.heapBytes * 1.2 + 1048576;
      check('perf', 'длинная сессия таблицы: память, DOM и слушатели',
        after.heapBytes <= heapLimit && Math.abs(after.nodes - before.nodes) <= before.nodes * 0.01 && after.listeners <= before.listeners,
        `heap ${(before.heapBytes / 1048576).toFixed(2)} → ${(after.heapBytes / 1048576).toFixed(2)} МБ, узлы ${before.nodes} → ${after.nodes}, слушатели ${before.listeners} → ${after.listeners}`);
    } finally {
      await ctx.close();
    }
  }
}

// ───────────── CSS: размер и неиспользуемая доля ─────────────
if (on('css')) {
  const files = ['build/css/ds.min.css', 'packages/styles/components.css'];
  result.css = { files: files.map((f) => { const b = readFileSync(join(ROOT, f)); return { file: f, kb: +(b.length / 1024).toFixed(1), gzipKb: +(gzipSync(b).length / 1024).toFixed(1) }; }), used: {} };
  const union = {}; const total = {};
  const pages = [['b2c', 's=b2c'], ['workers', 's=workers&n=100'], ['withdraw', 's=withdraw', '#open-withdraw'], ['monitoring', 's=monitoring&charts=12&points=100'], ['mobile', 's=mobile&platform=mobile-web', '#open-sheet', [375, 812]]];
  for (const [id, q, sel, vp] of pages) {
    const ctx = await browser.newContext({ viewport: { width: (vp || [1440])[0], height: (vp || [0, 900])[1] } }); const page = await ctx.newPage();
    await page.coverage.startCSSCoverage({ resetOnNavigation: false }); await page.goto(`${BASE}?${q}${FIT}`); await page.waitForSelector('[data-q6=ready]');
    if (sel) { await page.click(sel); await page.waitForTimeout(300); } await page.keyboard.press(tabKey); await page.mouse.move(400, 300);
    const cov = await page.coverage.stopCSSCoverage(); result.css.used[id] = {};
    for (const c of cov) { const f = files.find((x) => c.url.endsWith(x)); if (!f) continue; total[f] = c.text.length; const u = (union[f] ||= new Uint8Array(c.text.length)); let used = 0; for (const r of c.ranges) { used += r.end - r.start; u.fill(1, r.start, r.end); } result.css.used[id][f] = +((used / c.text.length) * 100).toFixed(1); }
    await ctx.close();
  }
  result.css.union = Object.fromEntries(Object.entries(union).map(([f, u]) => [f, +((u.reduce((a, b) => a + b, 0) / total[f]) * 100).toFixed(1)]));
  for (const f of result.css.files) console.log(`  [css] ${f.file}: ${f.kb} КБ (gzip ${f.gzipKb}) · использовано на 5 страницах вместе ${result.css.union[f.file]} % · по страницам ${Object.entries(result.css.used).map(([k, v]) => `${k} ${v[f.file]} %`).join(', ')}`);
}

await browser.close(); server.close();
writeFileSync(join(OUT, 'result.json'), JSON.stringify(result, null, 1));
const failed = result.checks.filter((c) => !c.ok);
console.log(`\nQ6: проверок ${result.checks.length}, не пройдено ${failed.length} → ${join(OUT, 'result.json')}`);

// ───────────── baseline ─────────────
const key = (c) => `[${c.part}] ${c.name.replace(/\(.*?\)/g, '').trim()}`;
const snap = { date: result.date, known: failed.map(key).sort(), budgets: result.perf ? Object.fromEntries(result.perf.map((r) => [r.id, { nodes: r.nodes, mount: Math.round(r.mount.total) }])) : undefined, css: result.css ? Object.fromEntries(result.css.files.map((f) => [f.file, f.gzipKb])) : undefined };
if (args.includes('--update')) { const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {}; writeFileSync(BASELINE, JSON.stringify({ ...prev, ...JSON.parse(JSON.stringify(snap)), known: want.length ? [...new Set([...(prev.known || []).filter((k) => !want.some((p) => k.startsWith(`[${p}]`))), ...snap.known])].sort() : snap.known }, null, 1) + '\n'); console.log('baseline записан'); }
if (args.includes('--check')) {
  if (!existsSync(BASELINE)) { console.error('нет tests/q6/baseline.json — сначала --update'); process.exit(1); }
  const base = JSON.parse(readFileSync(BASELINE, 'utf8')); const bad = [];
  for (const c of failed) if (!base.known.includes(key(c))) bad.push(`новая непройденная проверка: ${key(c)} — ${c.extra}`);
  const ran = new Set(result.checks.map(key)); const fixed = base.known.filter((k) => ran.has(k) && !failed.some((c) => key(c) === k));
  for (const r of result.perf || []) {
    const b = (base.budgets || {})[r.id];
    if (!b) continue;
    if (r.nodes > b.nodes * 1.1) bad.push(`${r.id}: DOM ${r.nodes} > ${b.nodes} + 10 %`);
    const mountLimit = b.mount * 3 + 50;
    if (r.mount.total > mountLimit) {
      bad.push(`${r.id}: первый рендер ${r.mount.total} мс > ${mountLimit} мс (3 × ${b.mount} + 50), синхронный рендер ${r.mount.sync} мс`);
    }
  }
  for (const f of (result.css || {}).files || []) { const b = (base.css || {})[f.file]; if (b && f.gzipKb > b * 1.1) bad.push(`${f.file}: gzip ${f.gzipKb} КБ > ${b} + 10 %`); }
  if (fixed.length) console.log(`исправлено относительно baseline (обновите --update): ${fixed.join('; ')}`);
  if (bad.length) { console.error('Q6 --check: ' + bad.length + ' регрессий\n' + bad.join('\n')); process.exit(1); }
  console.log(`Q6 --check: регрессий нет (известных непройденных ${failed.length}, в baseline ${base.known.length})`);
}

// Direct runs must not silently report success when a check fails.
if (!args.includes('--check') && failed.length) process.exitCode = 1;
