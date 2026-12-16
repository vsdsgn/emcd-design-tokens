/* @ds-bundle: {"format":4,"namespace":"EMCD","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Badge"},{"name":"Chip"},{"name":"Checkbox"},{"name":"Radio"},{"name":"RadioGroup"},{"name":"Toggle"},{"name":"Input"},{"name":"Textarea"},{"name":"Modal"},{"name":"Counter"},{"name":"Status"},{"name":"Avatar"},{"name":"Divider"},{"name":"Spinner"},{"name":"Skeleton"},{"name":"Progress"},{"name":"StatusBar"},{"name":"BulkActionBar"},{"name":"Amount"},{"name":"Card"},{"name":"SectionHeader"},{"name":"Slider"},{"name":"Breadcrumbs"},{"name":"PageHeader"},{"name":"StatCard"},{"name":"Tooltip"},{"name":"Toast"},{"name":"Suggest"},{"name":"Tab"},{"name":"Tabs"},{"name":"Segment"},{"name":"Segmented"},{"name":"ListItem"},{"name":"Notification"},{"name":"Transaction"},{"name":"MenuItem"},{"name":"Menu"},{"name":"Select"},{"name":"PasswordField"},{"name":"Icon"},{"name":"Coin"},{"name":"AvatarGroup"},{"name":"CoinStack"},{"name":"NavItem"},{"name":"KeyValueRow"},{"name":"Search"},{"name":"SelectCompact"},{"name":"DateCell"},{"name":"Calendar"},{"name":"DateRangePanel"},{"name":"DateRangeField"},{"name":"PageIndicator"},{"name":"LegendSwatch"},{"name":"LegendItem"},{"name":"ChartMetric"},{"name":"TableHeaderCell"},{"name":"TableCell"},{"name":"TableRow"},{"name":"Table"},{"name":"PromoCard"},{"name":"SidebarNavItem"},{"name":"Sidebar"},{"name":"ChartCrosshair"},{"name":"ChartTooltip"},{"name":"Sparkline"},{"name":"ChartPlot"},{"name":"ChartCard"},{"name":"Sheet"},{"name":"TopBar"},{"name":"StatusSummary"},{"name":"PromoCarousel"},{"name":"ActionBar"},{"name":"FloatingButton"},{"name":"TabBarItem"},{"name":"TabBarDeprecated"},{"name":"TabBar"},{"name":"ChartGauge"},{"name":"ChartAxis"},{"name":"TooltipTour"},{"name":"EmptyState"},{"name":"TextBlock"},{"name":"StepperVertical"},{"name":"StepTextVertical"},{"name":"PeriodGrid"},{"name":"TimePickerWheel"},{"name":"StackedBarWidget"},{"name":"AccountWidget"},{"name":"CurrencyItem"},{"name":"ProfileBlock"},{"name":"AuthorizationWidget"},{"name":"TableSummaryBar"},{"name":"StatStrip"},{"name":"FleetSummary"},{"name":"Address"},{"name":"InputAmount"}]} */
/* EMCD DS 2.0 — компоненты React 18. Генерируется scripts/code-build.mjs из packages/react/src/index.js — не править руками. */
(function () {
'use strict';
var React = window.React;
// EMCD DS 2.0 — компоненты React 18 (пачка 1 — пилот из 10 наборов; пачка 2 — ещё 19 наборов; пачка 3 — наборы экранов майнинга и конструкции; пачка 4 — hover графика и выбор периода; пачка 5 — App: Floating button, Tab bar).
// Разметка и классы — те же, что в claude-ds/components/*/style.css (общий CSS для React, Vue и HTML).
// Без JSX и сборщика: React.createElement. Props — по контрактам docs/components/*.md («Props:»).
// Источник для Claude DS (bundle.js → window.EMCD) и для пакета @emcd/react.

const h = React.createElement;
const cx = (...a) => a.filter(Boolean).join(' ');
const useId = React.useId || (() => React.useMemo(() => 'emcd-' + Math.random().toString(36).slice(2, 8), []));

const SPINNER = (cls) => h('svg', { className: cls, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
  h('circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', strokeOpacity: 0.24, strokeWidth: 2 }),
  h('path', { d: 'M21 12a9 9 0 0 0-9-9', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }));
const CLOSE = h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true },
  h('path', { d: 'M6 6l12 12M18 6L6 18' }));

// Button / Icon button — матрица Figma 30.11: Primary (Default) · Secondary (Default, Accent, Danger) · Tertiary (Default) · Link (Default, Danger).
// 02.12: Inverted, Tertiary outline, Text, Ghost сняты (Text / Ghost → link, Tertiary outline → tertiary). Тон вне матрицы не применяется.
const BTN_TONES = { primary: [], secondary: ['accent', 'danger'], tertiary: [], link: ['danger'] };
const btnCls = (type, tone) => ['emcd-btn--' + (BTN_TONES[type] ? type : 'primary'), (BTN_TONES[type] || []).includes(tone) && 'emcd-btn--' + tone];
const SIZE_MOD = { xs: 'xs', s: 's', m: '', l: 'l', xl: 'xl' }; // xl 56 — устарел 03.12 (в Figma снят), рисуется как раньше; удаление — следующий major

// Следующий major (docs/migration/next-major.md, docs/LESSONS.md#l-081): ломающие изменения API — не молча.
// В разработке (NODE_ENV ≠ production) — одно предупреждение на компонент и свойство; в production и без process (Claude DS) — тишина.
const DEV = typeof process !== 'undefined' && !!process.env && process.env.NODE_ENV !== 'production';
const warnedNext = new Set();
function nextMajor(key, msg) {
  if (!DEV || warnedNext.has(key)) return;
  warnedNext.add(key);
  console.warn(`[EMCD DS next-major] ${key}: ${msg} См. docs/migration/next-major.md`);
}
// Свойство не передано, а его умолчание сменится в следующем major: подсказать задать его явно.
function pendingDefault(comp, props, prop, now, next) {
  if (props && props[prop] === undefined) nextMajor(`${comp}.${prop}`, `без ${prop} сейчас «${now}», в следующем major будет «${next}» — задайте ${prop} явно.`);
}
// Предупреждение разработки (08.12, GOAL-7 Q1 / Q8): неверное использование — один раз на ключ; в production и без process — тишина.
const warnedDev = new Set();
function devWarn(key, msg) {
  if (!DEV || warnedDev.has(key)) return;
  warnedDev.add(key);
  console.warn(`[EMCD DS] ${key}: ${msg}`);
}

// @data-core:begin
// Семантика данных (08.12, GOAL-7 Q2) — один текст на React и Vue (packages/vue/src/data.js; tests/code/dom.mjs сверяет блоки). См. docs/LESSONS.md#l-116
// Число из данных: null / undefined / '' / NaN / ±Infinity — «нет данных» (null); 0 — значение.
const DATA_DASH = '—';
const DATA_NBSP = ' ';
function dataNum(v) { if (v == null || v === '' || typeof v === 'boolean') return null; const n = Number(v); return Number.isFinite(n) ? n : null; }
// Занятость шкалы (Fleet summary Capacity, Chart gauge Value): pct — фактический процент (может быть больше 100), share — ширина заливки 0…1,
// over — превышение: шкала = факт, limit — где на шкале стоит предел, excess — на сколько больше. Предел 0 или неизвестен — known=false («—», не «0 %»).
// Тексты ядра (08.12, E-570): нейтральные, без обращения («ты» / «вы») — обращение задаёт продукт своим словарём `texts` (пресет продукта).
// Значение словаря — строка с подстановками {value}, {total}, {digits}, {from}, {to}, {date}, {days} или функция (vars) → строка. Ключа нет — нейтральный текст ядра.
const DATA_TEXTS = {
  amount: { precision: 'Не больше {digits} знаков после запятой', format: 'Сумма — только число', rules: 'Не удалось проверить сумму', zero: 'Сумма должна быть больше нуля', min: 'Минимум — {value}', max: 'Максимум за операцию — {value}',
    fee: 'Сумма меньше комиссии {value}', balanceWithFee: 'Недостаточно средств: нужно {value} с комиссией', balance: 'Недостаточно средств: доступно {value}', feeBalance: 'Для комиссии нужно {value}' },
  address: { format: 'Формат адреса не распознан', network: 'Адрес из другой сети: {from}, выбрана {to}', checksum: 'Адрес введён с ошибкой: контрольная сумма не сошлась' },
  dateRange: { inverted: 'Дата начала позже даты окончания', 'before-min': 'Начало периода — не раньше {date}', 'after-max': 'Конец периода — не позже {date}', 'too-long': 'Период — не длиннее {days} дн.', invalid: 'Такой даты нет', rules: 'Не удалось проверить период' },
};
function dataText(group, key, vars, texts) {
  const own = texts && texts[key] != null ? texts[key] : null; const t = own != null ? own : (DATA_TEXTS[group] || {})[key];
  if (t == null) return '';
  return typeof t === 'function' ? String(t(vars || {})) : String(t).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : m));
}
function capacityState(used, total) {
  const u = dataNum(used); const t = dataNum(total);
  if (u == null || t == null || t <= 0 || u < 0) return { known: false, pct: null, over: false, share: 0, limit: 1, excess: 0 };
  const over = u > t; const pct = Math.round((u / t) * 100);
  return { known: true, pct: over ? Math.max(101, pct) : Math.min(100, pct), over, share: over ? 1 : u / t, limit: over ? t / u : 1, excess: over ? u - t : 0 };
}

// ── Суммы: строки и целые единицы (BigInt), без плавающей точки. decimals — точность монеты.
// Разделители: пробелы — тысячи; «.» и «,» — если оба, последний — дробный; один знак несколько раз — тысячи; один раз — дробный.
function amountParse(text, decimals = 8) {
  let s = String(text == null ? '' : text).replace(/[\s   ]/g, '');
  if (s === '') return { ok: false, code: 'empty', value: null };
  const dots = (s.match(/\./g) || []).length; const commas = (s.match(/,/g) || []).length;
  // Разряды — только тройками одного знака («1,250,000», «1.250.000,5»); «1.5.5» и «0,5,1» — опечатка, а не число (E-546). См. docs/LESSONS.md#l-119
  const grouped = (x) => /^\d{1,3}(\.\d{3})+$/.test(x) || /^\d{1,3}(,\d{3})+$/.test(x);
  if (dots && commas) { const last = Math.max(s.lastIndexOf('.'), s.lastIndexOf(',')); const head = s.slice(0, last); const tail = s.slice(last + 1);
    if (/[.,]/.test(tail) || head.includes(s[last]) || !(grouped(head) || /^\d{1,3}$/.test(head))) return { ok: false, code: 'format', value: null };
    s = head.replace(/[.,]/g, '') + '.' + tail; }
  else if (dots > 1 || commas > 1) { if (!grouped(s)) return { ok: false, code: 'format', value: null }; s = s.replace(/[.,]/g, ''); }
  else s = s.replace(',', '.');
  if (!/^\d*\.?\d*$/.test(s) || s === '.') return { ok: false, code: 'format', value: null };
  const parts = s.split('.'); const int = parts[0] || ''; const frac = parts[1] || '';
  if (frac.length > decimals) return { ok: false, code: 'precision', value: null }; // лишние знаки не обрезаем молча: вставка длиннее точности — ошибка
  return { ok: true, code: null, value: (int.replace(/^0+(?=\d)/, '') || '0') + (frac ? '.' + frac : '') };
}
// An edit that will not reach the model still needs feedback from the field.
function amountInputRejection(value, inputType, rules = {}) {
  if (!/^[\d\s.,]*$/.test(value)) return dataText('amount', 'format', undefined, rules.texts);
  const digits = rules.decimals ?? 8;
  if (inputType !== 'insertFromPaste' && amountParse(value, digits).code === 'precision') {
    return dataText('amount', 'precision', { digits }, rules.texts);
  }
  return null;
}
// Строка → единицы; лишние знаки отбрасываются вниз (баланс, комиссия, лимиты приходят от продукта с любой точностью). Не число — null.
function amountUnits(value, decimals = 8) {
  const p = amountParse(value, 1e9); if (!p.ok) return null;
  const parts = p.value.split('.');
  return BigInt(parts[0] + (parts[1] || '').slice(0, decimals).padEnd(decimals, '0'));
}
// Предел от продукта (баланс, комиссия, минимум, максимум, резерв): строка или число. Число — через toFixed (1e-7 не теряется как «1e-7»).
// Не разобралось (текст, минус, NaN, ≥ 1e21) — undefined: проверку нельзя молча снять, вызывающий отвечает ошибкой (E-547). null / undefined / '' — «не задано» (null).
function amountLimit(v, decimals = 8) {
  if (v == null || v === '') return null;
  if (typeof v === 'bigint') return v < 0n ? undefined : v * 10n ** BigInt(decimals);
  if (typeof v === 'number') { if (!Number.isFinite(v) || v < 0 || v >= 1e21) return undefined; const u = amountUnits(v.toFixed(Math.min(100, decimals)), decimals); return u == null ? undefined : u; }
  if (typeof v !== 'string') return undefined;
  const u = amountUnits(v, decimals); return u == null ? undefined : u;
}
function amountFromUnits(units, decimals = 8, trim = true) {
  const neg = units < 0n; const s = (neg ? -units : units).toString().padStart(decimals + 1, '0');
  const int = s.slice(0, s.length - decimals); let frac = decimals ? s.slice(s.length - decimals) : '';
  if (trim) frac = frac.replace(/0+$/, '');
  return (neg ? '-' : '') + int + (frac ? '.' + frac : '');
}
// Показ: тысячи неразрывным пробелом, дробная часть — как введена.
function amountFormat(value) {
  const s = String(value == null ? '' : value); const neg = s[0] === '-'; const parts = (neg ? s.slice(1) : s).split('.');
  return (neg ? '−' : '') + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, DATA_NBSP) + (parts[1] != null ? '.' + parts[1] : '');
}
// «Макс»: баланс − комиссия (если она в том же активе и сверх суммы) − резерв сети, вниз по точности монеты, не меньше нуля.
// feeMode 'inside' — комиссия из суммы: «Макс» = баланс − резерв (E-556). Предел не разобрался — null и предупреждение, а не «комиссия 0» (E-547).
function amountMax(o) {
  const d = o.decimals == null ? 8 : o.decimals; const bal = amountLimit(o.balance, d); const fee0 = amountLimit(o.fee, d); const res0 = amountLimit(o.reserve, d);
  if (bal === undefined || fee0 === undefined || res0 === undefined) { devWarn('amountMax.rules', 'balance, fee или reserve не разобраны как число — «Макс» не посчитан.'); return null; }
  if (bal == null) return null;
  const fee = o.feeSameAsset === false || o.feeMode === 'inside' ? 0n : fee0 || 0n; const res = res0 || 0n;
  const m = bal - fee - res; return amountFromUnits(m > 0n ? m : 0n, d);
}
// Проверка суммы. feeMode: 'on-top' (по умолчанию) — комиссия сверх суммы: списывается сумма + комиссия, получатель получает сумму;
// 'inside' — комиссия из суммы: списывается сумма, получатель получает сумму − комиссия. Ошибка называет число (минимум, максимум, сколько нужно).
// o.texts — словарь текстов продукта (ключи DATA_TEXTS.amount); без него — нейтральные тексты ядра (E-570).
function amountCheck(value, o = {}) {
  const d = o.decimals == null ? 8 : o.decimals; const tk = o.ticker ? DATA_NBSP + o.ticker : ''; const ftk = o.feeTicker ? DATA_NBSP + o.feeTicker : tk;
  const fmt = (u) => amountFormat(amountFromUnits(u, d, o.trim !== false));
  const bad = (code, message) => ({ ok: false, code, message, value: null, total: null, receive: null });
  const T = (key, vars) => dataText('amount', key, vars, o.texts);
  const p = amountParse(value, d);
  if (!p.ok) return bad(p.code, p.code === 'precision' ? T('precision', { digits: d }) : p.code === 'format' ? T('format') : '');
  const u = amountUnits(p.value, d); const same = o.feeSameAsset !== false; const inside = o.feeMode === 'inside';
  // Пределы от продукта: не разобрался хоть один — ошибка 'rules' (операцию не пропускаем) и предупреждение разработки (E-547)
  const lim = { fee: amountLimit(o.fee, d), reserve: amountLimit(o.reserve, d), min: amountLimit(o.min, d), max: amountLimit(o.max, d), balance: amountLimit(o.balance, d), feeBalance: amountLimit(o.feeBalance, d) };
  const wrong = Object.keys(lim).filter((k) => lim[k] === undefined);
  if (wrong.length) { devWarn('amountCheck.rules', `не разобраны как число: ${wrong.join(', ')} — проверка суммы не выполнена, результат ok: false.`); return bad('rules', T('rules')); }
  const fee = lim.fee || 0n; const res = lim.reserve || 0n;
  if (u === 0n) return bad('zero', T('zero'));
  const min = lim.min; const max = lim.max;
  if (min != null && u < min) return bad('min', T('min', { value: fmt(min) + tk }));
  if (max != null && u > max) return bad('max', T('max', { value: fmt(max) + tk }));
  if (same && inside && u <= fee) return bad('fee', T('fee', { value: fmt(fee) + tk }));
  const total = u + (same && !inside ? fee : 0n) + res;
  const bal = lim.balance;
  if (bal != null && total > bal) return bad('balance', same && !inside && fee > 0n ? T('balanceWithFee', { value: fmt(total) + tk }) : T('balance', { value: fmt(bal) + tk }));
  if (!same && lim.feeBalance != null) { const fb = lim.feeBalance; if (fee > fb) return bad('fee-balance', T('feeBalance', { value: fmt(fee) + ftk })); }
  return { ok: true, code: null, message: '', value: p.value, total: amountFromUnits(total, d), receive: amountFromUnits(same && inside ? u - fee : u, d) };
}

// ── Адреса. Усечение — только серединой: 6 + «•••» + 6 (тонкие шпации). Формат подсказывает семейство сети — для предупреждения «другая сеть».
// Контрольную сумму считает продукт (verify): DS не подтверждает адрес сам — без verify результат помечен checksum='unverified'.
function addressShort(address, head = 6, tail = 6) {
  const a = String(address == null ? '' : address).trim();
  return a.length <= head + tail + 3 ? a : a.slice(0, head) + ' ••• ' + a.slice(a.length - tail);
}
const ADDRESS_FAMILY = [
  ['evm', /^0x[0-9a-fA-F]{40}$/, 'EVM (ERC20, BEP20)'],
  ['tron', /^T[1-9A-HJ-NP-Za-km-z]{33}$/, 'TRC20'],
  ['bitcoin', /^(bc1[a-z0-9]{11,71}|BC1[A-Z0-9]{11,71}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/, 'Bitcoin'],
  ['litecoin', /^(ltc1[a-z0-9]{11,71}|[LM][1-9A-HJ-NP-Za-km-z]{26,33})$/, 'Litecoin'],
  ['ton', /^(EQ|UQ)[A-Za-z0-9_-]{46}$/, 'TON'],
];
const ADDRESS_NETWORK = { erc20: 'evm', bep20: 'evm', eth: 'evm', ethereum: 'evm', bsc: 'evm', arbitrum: 'evm', polygon: 'evm', optimism: 'evm', base: 'evm', trc20: 'tron', tron: 'tron', trx: 'tron',
  btc: 'bitcoin', bitcoin: 'bitcoin', ltc: 'litecoin', litecoin: 'litecoin', ton: 'ton' };
function addressFamily(address) {
  const a = String(address == null ? '' : address).trim(); const f = ADDRESS_FAMILY.find((x) => x[1].test(a));
  return f ? f[0] : null;
}
// → { state: 'default' | 'warning' | 'error', code: null | 'empty' | 'format' | 'network' | 'checksum', message, family, checksum: 'ok' | 'failed' | 'unverified', blocking }
// network — выбранная сеть (id продукта: «TRC20», «ERC20»…); networkLabel — её подпись; families — свои соответствия сеть → семейство; verify(address, family) → true | false.
function addressCheck(address, o = {}) {
  const a = String(address == null ? '' : address).trim();
  const out = (state, code, message, family, checksum) => ({ state, code, message, family: family || null, checksum: checksum || 'unverified', blocking: state === 'error' || code === 'empty' });
  if (!a) return out('default', 'empty', '');
  const fam = addressFamily(a); const map = { ...ADDRESS_NETWORK, ...(o.families || {}) };
  const want = o.network == null ? null : map[String(o.network).toLowerCase()] || null;
  const label = (f) => { const x = ADDRESS_FAMILY.find((y) => y[0] === f); return x ? x[2] : f; };
  const T = (key, vars) => dataText('address', key, vars, o.texts); // o.texts — словарь продукта (ключи DATA_TEXTS.address), E-570
  if (/\s/.test(a) || (want && !fam)) return out('error', 'format', T('format'), fam);
  if (want && fam && fam !== want) return out('warning', 'network', T('network', { from: o.addressLabel || label(fam), to: o.networkLabel || o.network }), fam);
  if (typeof o.verify === 'function') { const v = o.verify(a, fam); if (v === false) return out('error', 'checksum', T('checksum'), fam, 'failed'); if (v === true) return out('default', null, '', fam, 'ok'); }
  return out('default', null, '', fam);
}

// ── Диапазон дат: строки ISO «ГГГГ-ММ-ДД». Начало ≤ конец; пределы min / max; длина — не больше maxDays (включая оба конца).
// Дата — строка «ГГГГ-ММ-ДД…» или объект Date (берётся местная дата). Несуществующая («2026-02-31») и нечитаемая («abc») — code 'invalid';
// нечитаемые пределы min / max — code 'rules': проверка не снимается молча (E-555).
function dateISO(x) {
  if (x == null || x === '') return null;
  if (x instanceof Date) { if (Number.isNaN(x.getTime())) return undefined; return `${String(x.getFullYear()).padStart(4, '0')}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/.exec(String(x)); if (!m) return undefined;
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return t.getUTCFullYear() === +m[1] && t.getUTCMonth() === +m[2] - 1 && t.getUTCDate() === +m[3] ? `${m[1]}-${m[2]}-${m[3]}` : undefined;
}
function dateRangeCheck(range, o = {}) {
  const from = dateISO(range && range.from); const to = dateISO(range && range.to); const min = dateISO(o.min); const max = dateISO(o.max);
  if (from === undefined || to === undefined) return { ok: false, code: 'invalid', days: null };
  if (min === undefined || max === undefined) { devWarn('dateRangeCheck.rules', 'min или max — не дата «ГГГГ-ММ-ДД»: диапазон не проверен, результат ok: false.'); return { ok: false, code: 'rules', days: null }; }
  if (!from || !to) return { ok: false, code: 'incomplete', days: null };
  const t = (s) => { const p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
  const days = Math.round((t(to) - t(from)) / 864e5) + 1;
  if (from > to) return { ok: false, code: 'inverted', days };
  if (min && from < min) return { ok: false, code: 'before-min', days };
  if (max && to > max) return { ok: false, code: 'after-max', days };
  if (o.maxDays && days > o.maxDays) return { ok: false, code: 'too-long', days };
  return { ok: true, code: null, days };
}
function dateRangeMessage(code, o = {}) {
  const f = o.format || ((s) => String(s).slice(0, 10).split('-').reverse().join('.'));
  // o.texts — словарь продукта (ключи DATA_TEXTS.dateRange), E-570
  if (!Object.prototype.hasOwnProperty.call(DATA_TEXTS.dateRange, code)) return '';
  return dataText('dateRange', code, { date: code === 'before-min' ? f(o.min) : code === 'after-max' ? f(o.max) : '', days: o.maxDays }, o.texts);
}
// Вложенное действие в нажимаемой строке (Table row; 08.12, E-493): клик и Enter на интерактивном внутри строки строку не открывают.
// Своя зона — ссылка, кнопка, поле, роль действия, tabindex или data-row-action на любом узле.
const NESTED_ACTION = 'a[href], button, input, select, textarea, summary, label, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="tab"], [role="option"], [tabindex]:not([tabindex="-1"]), [data-row-action]';
function nestedAction(target, row) { const hit = target && target.closest ? target.closest(NESTED_ACTION) : null; return !!hit && hit !== row && !!row && row.contains(hit); }
// То же для List item, Transaction, Card (08.12, ит. 2; E-572, см. docs/LESSONS.md#l-121): строка — ссылка или кнопка на всю площадь. Возвращает true, когда событие принадлежит вложенному действию и строку открывать нельзя.
// Строка-ссылка: клик по вложенной кнопке не должен вести по href строки — переход отменяется (вложенная ссылка со своим href работает как обычно).
// Кнопка внутри <button> / <a> — невалидная разметка: в разработке подсказка рендерить строку контейнером (as="div"), цель деталей — название.
function nestedActionGuard(e, name) {
  const row = e && e.currentTarget; const target = e && e.target;
  if (!nestedAction(target, row)) return false;
  const link = target.closest('a[href]'); const hit = target.closest(NESTED_ACTION);
  if (row.tagName === 'A' && (!link || link === row) && e.preventDefault) e.preventDefault();
  if ((row.tagName === 'A' || row.tagName === 'BUTTON') && /^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL)$/.test(hit.tagName)) devWarn((name || 'Row') + '.nested', 'интерактивный элемент внутри строки-кнопки или строки-ссылки — невалидная разметка: задайте as="div" (строка — контейнер, клавиатура — Tab и Enter), вложенные действия останутся своими зонами.');
  return true;
}

// ── Повтор запроса и офлайн (08.12, GOAL-7 Q2 ит. 2; docs/patterns.md §6.1): помощники без своей вёрстки — что показать, решает паттерн (Suggest над блоком, последние данные с давностью).
// Пауза перед повтором: base × factor^(attempt − 1), не больше max; jitter 0…1 — доля случайного разброса (по умолчанию 0: число предсказуемо).
function retryDelay(attempt, o = {}) {
  const base = o.base == null ? 1000 : o.base; const factor = o.factor == null ? 2 : o.factor; const max = o.max == null ? 30000 : o.max;
  const n = Math.max(1, Math.floor(Number(attempt) || 1)); const d = Math.min(max, base * factor ** (n - 1));
  const j = Math.min(1, Math.max(0, Number(o.jitter) || 0)); return Math.round(j ? d * (1 - j + (o.random || Math.random)() * j) : d);
}
// Сеть устройства: navigator.onLine === false — офлайн; нет navigator (сервер) или значение неизвестно — считаем «в сети» (ошибку покажет сам запрос).
function isOnline() { return !(typeof navigator !== 'undefined' && navigator && navigator.onLine === false); }
function watchOnline(fn, target) {
  const t = target || (typeof window !== 'undefined' ? window : null); if (!t || !t.addEventListener) return () => {};
  const on = () => fn(true); const off = () => fn(false); t.addEventListener('online', on); t.addEventListener('offline', off);
  return () => { t.removeEventListener('online', on); t.removeEventListener('offline', off); };
}
// Загрузка блока с повтором. state: idle | loading | ready | error | offline. Последние данные не теряются при ошибке и офлайне: data + updated (время успеха) + stale=true —
// «последние известные с пометкой времени», а не «—». Один запрос за раз (повторный run во время загрузки возвращает тот же Promise). Офлайн — запрос не уходит,
// при возврате сети повторяется сам один раз; при ошибке сам не повторяется (кнопка «Повторить» → retry), если не задано autoRetry (число попыток с паузой retryDelay).
// o: { load(ctx) → Promise<data>, autoRetry, delay, online() → boolean, watch(fn) → отписка, now() }. ctx: { attempt }.
function createRetry(o) {
  let st = { state: 'idle', data: undefined, error: null, updated: null, stale: false, attempt: 0 };
  let cur = null; let timer = null; let auto = 0; let stopWatch = null; const subs = new Set();
  const online = o.online || isOnline; const watch = o.watch || watchOnline; const now = o.now || (() => Date.now());
  const set = (patch) => { st = { ...st, ...patch }; subs.forEach((f) => f(st)); };
  const unwatch = () => { if (stopWatch) { stopWatch(); stopWatch = null; } };
  const wait = () => { if (!stopWatch) stopWatch = watch((ok) => { if (ok && st.state === 'offline') { unwatch(); run(); } }); };
  function run() {
    if (cur) return cur;
    clearTimeout(timer); timer = null;
    if (!online()) { set({ state: 'offline', stale: st.updated != null }); wait(); return Promise.resolve(st); }
    unwatch();
    const attempt = st.attempt + 1; set({ state: 'loading', attempt });
    let p; try { p = Promise.resolve(o.load({ attempt })); } catch (e) { p = Promise.reject(e); }
    cur = p.then((data) => { cur = null; auto = 0; set({ state: 'ready', data, error: null, updated: now(), stale: false, attempt: 0 }); return st; },
      (error) => { cur = null;
        if (!online()) { set({ state: 'offline', error, stale: st.updated != null }); wait(); return st; }
        set({ state: 'error', error, stale: st.updated != null });
        if (auto < (Number(o.autoRetry) || 0)) { auto++; timer = setTimeout(() => { timer = null; run(); }, retryDelay(auto, o.delay)); }
        return st; });
    return cur;
  }
  return { get state() { return st.state; }, snapshot: () => st, subscribe: (f) => { subs.add(f); return () => subs.delete(f); }, run, retry: () => { auto = 0; return run(); },
    // запись при офлайне и во время загрузки недоступна (действия записи — Disabled, причина — в сообщении страницы)
    canWrite: () => online() && st.state !== 'offline', stop: () => { clearTimeout(timer); timer = null; unwatch(); subs.clear(); } };
}

// ── Безопасность финансовой операции (08.12, GOAL-7 Q2 ит. 2; контракт financial-operations): помощники без вёрстки.
// Повторное нажатие: пока вызов идёт, fn второй раз не вызывается — все нажатия получают один и тот же Promise. run.busy() — идёт ли вызов (кнопка в Loading).
function submitGuard(fn) {
  let cur = null;
  const run = (...a) => { if (cur) return cur; let p; try { p = Promise.resolve(fn(...a)); } catch (e) { p = Promise.reject(e); } cur = p.then((v) => { cur = null; return v; }, (e) => { cur = null; throw e; }); return cur; };
  run.busy = () => !!cur; return run;
}
// Ключ идемпотентности: один на намерение пользователя (операцию), не на попытку — повтор уходит с тем же ключом, сервер не проведёт операцию дважды.
function operationKey() {
  const c = typeof crypto !== 'undefined' ? crypto : null;
  if (c && c.randomUUID) return c.randomUUID();
  const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return `${hex(8)}-${hex(4)}-4${hex(3)}-${'89ab'[Math.floor(Math.random() * 4)]}${hex(3)}-${hex(12)}`;
}
// Состояния операции: idle → submitting → success | pending | failed | unknown. «Принято в обработку» (pending) — не успех: экран «В обработке», итог придёт позже (settle).
// unknown — ответ не пришёл (сеть, таймаут): операция могла пройти — не «ошибка» и не новая отправка; проверка статуса (check) или повтор с тем же ключом.
// Таблица переходов — чистая функция: недопустимое событие состояние не меняет.
const OPERATION_NEXT = {
  idle: { submit: 'submitting' },
  submitting: { success: 'success', pending: 'pending', failed: 'failed', lost: 'unknown' },
  pending: { success: 'success', failed: 'failed' },
  unknown: { retry: 'submitting', success: 'success', pending: 'pending', failed: 'failed' },
  failed: { retry: 'submitting', reset: 'idle' },
  success: { reset: 'idle' },
};
function operationNext(state, event) { const row = OPERATION_NEXT[state]; return row && row[event] ? row[event] : state; }
// Ответ сервера → событие: успех — только явный 'success' / 'completed'; явный отказ — 'failed' / 'rejected'; всё остальное (в том числе пустой ответ и 'accepted') — pending.
function operationResult(r) { const s = r && typeof r === 'object' ? r.status : r; return s === 'success' || s === 'completed' ? 'success' : s === 'failed' || s === 'rejected' ? 'failed' : 'pending'; }
// Контроллер операции. o: { submit(payload, { idempotencyKey, attempt }) → Promise<{ status }>, check(idempotencyKey) → Promise<{ status }>, key — свой ключ (строка или функция),
// classify(error) → 'failed' | 'unknown' (по умолчанию 'unknown': исключение — ответа нет; отказ сервера с признаком error.rejected === true — 'failed') }.
// submit во время отправки, в pending, success и unknown ничего не отправляет (возвращает текущее состояние); после failed submit и retry уходят с тем же ключом; новый ключ — только после reset().
function createOperation(o) {
  let st = { state: 'idle', key: null, attempt: 0, result: null, error: null }; let cur = null; let payload0; const subs = new Set();
  const set = (patch) => { st = { ...st, ...patch }; subs.forEach((f) => f(st)); return st; };
  const classify = o.classify || ((e) => (e && e.rejected === true ? 'failed' : 'unknown'));
  const send = (payload) => {
    const key = st.key || (typeof o.key === 'function' ? o.key() : o.key) || operationKey(); const attempt = st.attempt + 1;
    payload0 = payload; set({ state: 'submitting', key, attempt, error: null });
    let p; try { p = Promise.resolve(o.submit(payload, { idempotencyKey: key, attempt })); } catch (e) { p = Promise.reject(e); }
    cur = p.then((r) => { cur = null; return set({ state: operationNext('submitting', operationResult(r)), result: r == null ? null : r }); },
      (e) => { cur = null; return set({ state: operationNext('submitting', classify(e) === 'failed' ? 'failed' : 'lost'), error: e }); });
    return cur;
  };
  const submit = (payload) => { if (cur) return cur; if (st.state === 'idle') return send(payload); if (st.state === 'failed') return send(payload === undefined ? payload0 : payload); return Promise.resolve(st); };
  const retry = () => { if (cur) return cur; return st.state === 'failed' || st.state === 'unknown' ? send(payload0) : Promise.resolve(st); };
  const settle = (status, result) => { const ev = operationResult(status); const next = st.state === 'pending' || st.state === 'unknown' ? operationNext(st.state, ev) : st.state; return next === st.state ? st : set({ state: next, result: result === undefined ? st.result : result }); };
  const check = () => { if (cur || !o.check || !(st.state === 'pending' || st.state === 'unknown')) return Promise.resolve(st);
    let p; try { p = Promise.resolve(o.check(st.key)); } catch (e) { p = Promise.reject(e); }
    return p.then((r) => settle(r, r), () => st); };
  return { get state() { return st.state; }, get key() { return st.key; }, snapshot: () => st, subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    busy: () => st.state === 'submitting', done: () => st.state === 'success', submit, retry, check, settle,
    reset: () => { if (cur || st.state === 'pending' || st.state === 'unknown') return st; payload0 = undefined; return set({ state: 'idle', key: null, attempt: 0, result: null, error: null }); } };
}
// @data-core:end

// Точка статуса _Dot S (Status dot у Tab и Chip): success | warning | danger | neutral
const DANGER_DOT = { clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' };
const DANGER_HATCH = { backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 3px, var(--surface-current, var(--surface-level-1)) 3px 4px)' };
const dangerMarkerStyle = (tone, marker) => {
  if (tone !== 'danger') return undefined;
  if (marker === 'dot') return DANGER_DOT;
  if (marker === 'bar') return { ...DANGER_HATCH, width: '5px' };
  return undefined;
};
const DOT = (tone, k) => h('span', { key: k, className: cx('emcd-dot', tone && tone !== 'success' && 'emcd-dot--' + tone),
  'aria-hidden': true, style: dangerMarkerStyle(tone, 'dot') });

/** Button — действие. Одна главная (primary) на экран или блок. fullWidth (05.12, E-083, только добавлено) — на всю ширину контейнера: иконка и подпись — одной группой по центру.
 * size: xs 24 (Web) · s 32 · m 40 (Web, по умолчанию) · l 48 (App, главный CTA внизу экрана); xl 56 — устарел (предупреждение), удаление в следующем major. Иконки — цвета подписи. */
const Button = React.forwardRef(function Button(
  { type = 'primary', tone = 'default', size = 'm', label, children, iconLeft, iconRight, badge, badgeIcon = 'history', loading = false, disabled, htmlType = 'button', fullWidth = false, className, ...rest }, ref) {
  if (size === 'xl') nextMajor('Button.size', 'size="xl" (56) устарел и будет удалён в следующем major — используйте "l" (48).');
  // 22.11: badge — состояние действия после подписи («Авто» + history); Primary — Neutral Solid, остальные — Accent Subtle
  const onFill = type === 'primary';
  const badgeNode = badge ? h(Badge, { size: 's', tone: onFill ? 'neutral' : 'accent', style: onFill ? 'solid' : 'subtle', className: 'emcd-btn__badge', label: badge, icon: badgeIcon ? h(Icon, { name: badgeIcon }) : null }) : null;
  return h('button', {
    ref, type: htmlType, disabled, 'aria-busy': loading || undefined,
    className: cx('emcd-btn', ...btnCls(type, tone), SIZE_MOD[size] && 'emcd-btn--' + SIZE_MOD[size], fullWidth && 'emcd-btn--full', className),
    ...rest,
  }, loading ? SPINNER() : iconLeft, h('span', null, label ?? children), badgeNode, !loading && iconRight);
});

/** Icon button — действие иконкой; `label` обязателен (доступное имя и тултип на Web). size: xs 24 · s 32 · m 40 · l 48 (XL снят). */
const IconButton = React.forwardRef(function IconButton(
  { type = 'tertiary', tone = 'default', size = 'm', label, icon, children, loading = false, disabled, htmlType = 'button', className, ...rest }, ref) {
  pendingDefault('IconButton', arguments[0], 'type', 'tertiary', 'primary');
  return h('button', {
    ref, type: htmlType, disabled, 'aria-label': label, title: label, 'aria-busy': loading || undefined,
    className: cx('emcd-btn', 'emcd-icon-btn', ...btnCls(type, tone), SIZE_MOD[size] && 'emcd-btn--' + SIZE_MOD[size], className),
    ...rest,
  }, loading ? SPINNER() : (icon ?? children));
});

/** Badge — неинтерактивная метка статуса или свойства. Тона Info нет (Info = цвет бренда → accent). */
function Badge({ size = 'm', tone = 'neutral', style = 'subtle', content = 'text', value, label, children, icon, skeleton = false, className, ...rest }) {
  // 22.11: Counter слит в Badge — content='number' (Figma Content=Number): XS 16 → разметка Counter S, S 20 → Counter M
  if (content === 'number') return h(Counter, { size: size === 'xs' ? 's' : 'm', tone, value: value ?? label ?? children, className, ...rest });
  return h('span', {
    className: cx('emcd-badge', size !== 'm' && 'emcd-badge--' + size, tone !== 'neutral' && 'emcd-badge--' + tone, style === 'solid' && 'emcd-badge--solid', skeleton && 'emcd-badge--skeleton', className),
    'aria-hidden': skeleton || undefined, ...rest,
  }, icon, h('span', { className: 'emcd-badge__label' }, label ?? children));
}

/** Chip — фильтр или выбор; `selected` → aria-pressed (инверсная белая плашка). `statusDot` — точка статуса перед подписью (statusTone). `onRemove` — крестик удаления.
 *  skeleton — плашка skeleton/base того же размера (подпись задаёт ширину, скрыта), не нажимается и скрыта от читалки. */
function Chip({ size = 's', selected = false, label, children, metaText, icon, statusDot = false, statusTone = 'success', onRemove, removeLabel = 'Убрать', trailingIcon, disabled, skeleton = false, onClick, className, ...rest }) {
  pendingDefault('Chip', arguments[0], 'size', 's', 'm');
  if (skeleton) {
    return h('span', { className: cx('emcd-chip', size === 'm' && 'emcd-chip--m', 'emcd-chip--skeleton', className), 'aria-hidden': true, ...rest },
      h('span', { className: 'emcd-chip__label' }, label ?? children), metaText != null && h('span', { className: 'emcd-chip__meta' }, metaText));
  }
  const body = [icon, statusDot && DOT(statusTone, 'dot'), h('span', { key: 'l', className: 'emcd-chip__label' }, label ?? children), metaText != null && h('span', { key: 'm', className: 'emcd-chip__meta' }, metaText), trailingIcon];
  if (onRemove) {
    return h('span', { className: cx('emcd-chip', size === 'm' && 'emcd-chip--m', selected && 'emcd-chip--selected', className), ...rest },
      h('button', { type: 'button', className: 'emcd-chip__action', 'aria-pressed': selected, disabled, onClick }, ...body),
      h('button', { type: 'button', className: 'emcd-chip__remove', 'aria-label': removeLabel, disabled, onClick: onRemove }, CLOSE));
  }
  return h('button', { type: 'button', className: cx('emcd-chip', size === 'm' && 'emcd-chip--m', selected && 'emcd-chip--selected', className), 'aria-pressed': selected, disabled, onClick, title: typeof (label ?? children) === 'string' ? (label ?? children) : undefined, ...rest }, ...body);
}

function CheckLike({ kind, status, tone = 'default', size = 'm', controlPosition = 'start', label, description, badge, showLabel = true, children, disabled, onChange, className, inputProps, ...rest }) {
  const ref = React.useRef(null);
  const checked = kind === 'checkbox' ? status === 'on' || status === true : !!status;
  React.useEffect(() => { if (ref.current && kind === 'checkbox') ref.current.indeterminate = status === 'indeterminate'; }, [status, kind]);
  const isToggle = kind === 'toggle';
  const base = isToggle ? 'emcd-toggle' : 'emcd-check';
  const endMod = isToggle ? (controlPosition === 'start' && 'emcd-toggle--start') : (controlPosition === 'end' && 'emcd-check--end');
  return h('label', { className: cx(base, size === 's' && base + '--s', endMod, tone === 'danger' && 'emcd-check--danger', className), ...rest },
    // Без onChange — неуправляемый (кликается в прототипе), с onChange — управляемый.
    h('input', { ref, type: kind === 'radio' ? 'radio' : 'checkbox', role: isToggle ? 'switch' : undefined, disabled,
      ...(onChange ? { checked, onChange: (e) => onChange(e.target.checked, e) } : { defaultChecked: checked }),
      'aria-invalid': tone === 'danger' || undefined, 'aria-label': !showLabel && typeof (label ?? children) === 'string' ? (label ?? children) : undefined, ...inputProps }),
    // showLabel=false (26.11) — контрол без видимой подписи: строка таблицы, слот List item; подпись уходит в aria-label
    showLabel && h('span', { className: base + '__text' },
      // badge (21.11) — Badge S Accent Subtle сразу после подписи: выгода / новизна опции («8% APR»); переносится под длинную подпись
      badge != null ? h('span', { className: 'emcd-check__label-row' }, h('span', { className: 'emcd-check__label', title: typeof (label ?? children) === 'string' ? (label ?? children) : undefined }, label ?? children), h(Badge, { size: 's', tone: 'accent', label: badge, className: 'emcd-check__badge' })) : h('span', { className: 'emcd-check__label', title: typeof (label ?? children) === 'string' ? (label ?? children) : undefined }, label ?? children),
      description && h('span', { className: base + '__desc' }, description)));
}

/** Checkbox — независимый выбор; status: off | on | indeterminate. onChange(checked, event). */
function Checkbox({ status = 'off', ...p }) { return h(CheckLike, { kind: 'checkbox', status, ...p }); }
/** Radio — один из группы; оборачивать в RadioGroup. */
function Radio({ status = false, name, value, ...p }) { return h(CheckLike, { kind: 'radio', status, inputProps: { name, value }, ...p }); }
/** Radio group — fieldset + legend. */
function RadioGroup({ legend, children, className, ...rest }) {
  return h('fieldset', { className: cx('emcd-radio-group', className), role: 'radiogroup', ...rest }, legend && h('legend', null, legend), children);
}
/** Toggle — мгновенное вкл / выкл без кнопки «Сохранить». По умолчанию переключатель справа (controlPosition = end). */
function Toggle({ status = false, controlPosition = 'end', ...p }) { return h(CheckLike, { kind: 'toggle', status, controlPosition, ...p }); }

function Field({ size = 'm', labelPosition = 'on-border', state = 'default', label, hint, error, counter, className, children, as = 'label' }) {
  const isError = state === 'error' || !!error;
  const msg = error || hint;
  const id = useId();
  return h(as, { className: cx('emcd-field', size !== 'm' && 'emcd-field--' + size, labelPosition === 'on-border' && 'emcd-field--on-border', isError && 'emcd-field--error', state === 'disabled' && 'emcd-field--disabled', state === 'readonly' && 'emcd-field--readonly', state === 'skeleton' && 'emcd-field--skeleton', className), 'aria-hidden': state === 'skeleton' || undefined },
    label && h('span', { className: 'emcd-field__label' }, label),
    children(msg ? id : undefined, isError),
    (msg || counter != null) && h('span', { className: 'emcd-field__row' }, msg && h('span', { className: 'emcd-field__hint', id, role: isError ? 'alert' : undefined }, msg), counter != null && h('span', { className: 'emcd-field__counter' }, counter)));
}

/** Input — однострочное поле. state: default | error | disabled | readonly | loading | skeleton. */
const Input = React.forwardRef(function Input(
  { size = 'm', labelPosition = 'on-border', state = 'default', label, hint, error, counter, leading, trailing, suffix, className, ...inputProps }, ref) {
  return h(Field, { size, labelPosition, state: state === 'loading' ? 'default' : state, label, hint, error, counter, className },
    (describedBy, isError) => h('span', { className: 'emcd-input' },
      leading && h('span', { className: 'emcd-input__leading' }, leading),
      h('input', { ref, disabled: state === 'disabled', readOnly: state === 'readonly', 'aria-invalid': isError || undefined, 'aria-describedby': describedBy, 'aria-busy': state === 'loading' || undefined, ...inputProps }),
      suffix && h('span', { className: 'emcd-input__suffix' }, suffix),
      state === 'loading' ? h('span', { className: 'emcd-input__trailing' }, SPINNER('emcd-field__spinner')) : trailing && h('span', { className: 'emcd-input__trailing' }, trailing)));
});

/** Textarea — многострочное поле; растёт по содержимому до max-height, дальше скролл. size: m | l (меняет шрифт и отступы); подпись только над полем. */
const Textarea = React.forwardRef(function Textarea(
  { size = 'm', state = 'default', label, hint, error, counter, maxLength, className, value, defaultValue, ...rest }, ref) {
  const [len, setLen] = React.useState(String(value ?? defaultValue ?? '').length);
  const shown = counter ?? (maxLength ? `${value != null ? String(value).length : len}/${maxLength}` : undefined);
  return h(Field, { size, labelPosition: 'above', state, label, hint, error, counter: shown, className },
    (describedBy, isError) => h('textarea', { ref, className: 'emcd-textarea', maxLength, value, defaultValue, disabled: state === 'disabled', readOnly: state === 'readonly', 'aria-invalid': isError || undefined, 'aria-describedby': describedBy,
      onInput: (e) => setLen(e.target.value.length), ...rest }));
});

// Контроллер слоёв Modal · Sheet · Side panel (05.12, E-110…E-113): блок @overlay-core — дословная копия packages/vue/src/overlay.js
// (tests/code/dom.mjs сверяет). Стек общий с Vue (globalThis). См. docs/LESSONS.md#l-081: поведение исправлено, API прежний.
// @overlay-core:begin
const OVERLAY_FOCUSABLE = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [contenteditable=""], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
function overlayState() {
  const g = typeof globalThis !== 'undefined' ? globalThis : {};
  if (!g.__emcdOverlay) g.__emcdOverlay = { stack: [], scroll: null, listening: false };
  return g.__emcdOverlay;
}
function overlayFocusables(el) {
  // E-641: hidden ancestors, disabled fieldsets and radio groups must follow native Tab semantics.
  const candidates = [...el.querySelectorAll(OVERLAY_FOCUSABLE)].filter((n) => {
    if (n.closest('[hidden], [inert], [aria-hidden="true"]') || n.matches(':disabled')) return false;
    if (n.hasAttribute('tabindex') && Number(n.getAttribute('tabindex')) < 0) return false;
    const style = getComputedStyle(n);
    if (style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    for (let p = n; p; p = p.parentElement) {
      if (getComputedStyle(p).display === 'none') return false;
      if (p.tagName === 'DETAILS' && !p.open && !p.querySelector('summary')?.contains(n)) return false;
      if (p === el) break;
    }
    return true;
  });
  return candidates.filter((n) => {
    if (n.tagName !== 'INPUT' || n.type !== 'radio' || !n.name) return true;
    const group = candidates.filter((r) => r.tagName === 'INPUT' && r.type === 'radio' && r.name === n.name && r.form === n.form);
    return n === (group.find((r) => r.checked) || group[0]);
  }).sort((a, b) => (a.tabIndex > 0 ? a.tabIndex : Infinity) - (b.tabIndex > 0 ? b.tabIndex : Infinity));
}
function overlayTop() { const s = overlayState().stack; return s[s.length - 1] || null; }
function overlayOnKey(e) {
  const top = overlayTop();
  if (!top || !top.el.isConnected) return;
  if (e.key === 'Escape') {
    if (e.defaultPrevented) return; // Escape уже обработал вложенный контрол (меню Select, поиск)
    e.preventDefault();
    if (top.opts().dismissible !== false) top.dismiss(e);
    return;
  }
  if (e.key !== 'Tab' || !top.trap || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
  const list = overlayFocusables(top.el);
  // E-641: control every Tab, not only boundaries. macOS WebKit may skip native buttons
  // and leave the document before the last DOM candidate ever receives focus.
  e.preventDefault();
  if (!list.length) { top.el.focus(); return; }
  const current = list.indexOf(document.activeElement);
  const next = current < 0 ? (e.shiftKey ? list.length - 1 : 0) : (current + (e.shiftKey ? -1 : 1) + list.length) % list.length;
  list[next].focus();
}
function overlayOnFocusIn(e) {
  const top = overlayTop();
  if (!top || !top.trap || !top.el.isConnected || top.el.contains(e.target)) return;
  overlayInitialFocus(top.el); // фокус ушёл под верхний слой (клик, программно) — вернуть в верхний
}
function overlayInitialFocus(el) {
  const auto = el.querySelector('[data-autofocus], [autofocus]');
  const list = overlayFocusables(el);
  let target = auto || list.find((n) => !n.matches('.emcd-modal__close, .emcd-sheet__close, .emcd-side-panel__close')) || list[0] || el;
  if (target !== el && el.matches('.emcd-modal--wrap-text, .emcd-sheet--wrap-text')) {
    const panel = el.getBoundingClientRect();
    const control = target.getBoundingClientRect();
    if (control.top < panel.top || control.bottom > panel.bottom) target = el;
  }
  if (target === el && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
}
function overlayLockScroll() {
  const st = overlayState();
  if (st.scroll || typeof document === 'undefined') return;
  const b = document.body; const gap = window.innerWidth - document.documentElement.clientWidth;
  st.scroll = { overflow: b.style.overflow, paddingRight: b.style.paddingRight };
  b.style.overflow = 'hidden';
  if (gap > 0) b.style.paddingRight = `calc(${getComputedStyle(b).paddingRight} + ${gap}px)`;
}
function overlayUnlockScroll() {
  const st = overlayState();
  if (!st.scroll) return;
  document.body.style.overflow = st.scroll.overflow; document.body.style.paddingRight = st.scroll.paddingRight;
  st.scroll = null;
}
/** Открыть слой: el — корень окна (role=dialog), opts() — { dismissible, onDismiss(e) } на момент события. Вернёт close() — снять слой.
 *  trap=false (окно без затемнения, scrim=false: встроено в макет / демо) — только стек Escape, без удержания фокуса и блокировки прокрутки. */
function overlayOpen(el, opts, trap = true) {
  if (typeof document === 'undefined' || !el) return () => {};
  const st = overlayState();
  const layer = { el, opts, trap, trigger: document.activeElement, dismiss: (e) => { const o = opts(); if (o.onDismiss) o.onDismiss(e); } };
  st.stack.push(layer);
  if (!st.listening) { document.addEventListener('keydown', overlayOnKey); document.addEventListener('focusin', overlayOnFocusIn); st.listening = true; }
  if (trap) { overlayLockScroll(); if (!el.contains(document.activeElement)) overlayInitialFocus(el); }
  return () => {
    const i = st.stack.indexOf(layer);
    if (i < 0) return;
    const wasTop = i === st.stack.length - 1;
    st.stack.splice(i, 1);
    if (!st.stack.some((l) => l.trap)) overlayUnlockScroll();
    if (!st.stack.length) { document.removeEventListener('keydown', overlayOnKey); document.removeEventListener('focusin', overlayOnFocusIn); st.listening = false; }
    const t = layer.trigger;
    if (trap && wasTop && t && t.isConnected && typeof t.focus === 'function' && t !== document.body) {
      const back = () => { try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); } };
      back();
      // окно ещё в DOM (уход, E-126) — фреймворк после коммита может вернуть фокус внутрь (React restoreSelection): повторить после коммита
      Promise.resolve().then(() => { if (el.isConnected && el.contains(document.activeElement) && t.isConnected) back(); });
    }
  };
}
/** Клик по затемнению: закрыть, только если слой верхний и dismissible ≠ false. */
function overlayScrimDismiss(el, e) {
  const top = overlayTop();
  if (!top || top.el !== el || top.opts().dismissible === false) return;
  top.dismiss(e);
}
/** Свайп вниз за грабер / шапку Sheet (E-113): Body прокручивается сам, свайп не перехватывает. Порог — 25 % высоты (≤ 120) или быстрый рывок.
 *  dismissible=false — шторка тянется с сопротивлением и возвращается. Вернёт снятие обработчиков. */
function overlaySwipe(el, opts) {
  if (typeof window === 'undefined' || !el) return () => {};
  let start = null;
  el.style.transform = ''; // окно открыли снова (в т.ч. во время ухода после свайпа) — без остаточного сдвига
  const handle = (t) => {
    const selector = el.classList.contains('emcd-sheet--wrap-text') ? '.emcd-sheet__grabber' : '.emcd-sheet__grabber, .emcd-sheet__header';
    return t instanceof Element && t.closest(selector) && !t.closest('button, a, input, select, textarea, [role="button"]');
  };
  const down = (e) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || !handle(e.target)) return;
    start = { y: e.clientY, t: e.timeStamp, dy: 0, id: e.pointerId };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* без захвата */ }
    el.style.transition = 'none';
  };
  const move = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dy = Math.max(0, e.clientY - start.y);
    start.dy = opts().dismissible === false ? dy / 3 : dy;
    el.style.transform = start.dy ? `translateY(${start.dy}px)` : '';
  };
  const up = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const { dy } = start; const v = dy / Math.max(1, e.timeStamp - start.t);
    start = null;
    el.style.transition = 'transform var(--motion-duration-exit, 150ms) var(--motion-easing-standard, cubic-bezier(0.2, 0, 0, 1))';
    const go = opts().dismissible !== false && e.type === 'pointerup' && (dy > Math.min(120, el.offsetHeight * 0.25) || (dy > 24 && v > 0.5));
    if (!go) { el.style.transform = ''; return; }
    const o = opts(); if (o.onDismiss) o.onDismiss(e);
    // E-127: onDismiss не закрыл шторку (окно осталось в стеке и не уходит) — вернуть её на место, а не оставлять сдвинутой
    setTimeout(() => { if (el.isConnected && !el.classList.contains('emcd-sheet--exit') && overlayState().stack.some((l) => l.el === el)) el.style.transform = ''; }, 0);
  };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
}
/** Уход окна (05.12, E-126): ждёт CSS-анимацию ухода на el (класс ухода ставит фреймворк: .emcd-sheet--exit — motion/duration/exit), затем done().
 *  Слой к этому моменту уже снят (фокус на триггере, стек и прокрутка освобождены) — окно только доигрывает анимацию.
 *  Нет анимации (reduced motion, SSR, тесты) — done() на следующем такте. Вернёт отмену (окно открыли снова до конца ухода). */
function overlayExit(el, done) {
  if (typeof window === 'undefined' || !el) { done(); return () => {}; }
  let over = false;
  const onEnd = (e) => { if (e.target === el) finish(); };
  const finish = () => { if (over) return; over = true; clearTimeout(timer); el.removeEventListener('animationend', onEnd); done(); };
  const cs = getComputedStyle(el);
  const ms = String(cs.animationDuration || '').split(',').reduce((m, v) => Math.max(m, (parseFloat(v) || 0) * (/ms\s*$/.test(v) ? 1 : 1000)), 0);
  const animated = cs.animationName && cs.animationName !== 'none' && ms > 0;
  if (animated) el.addEventListener('animationend', onEnd);
  const timer = setTimeout(finish, animated ? ms + 50 : 0);
  return () => { if (over) return; over = true; clearTimeout(timer); el.removeEventListener('animationend', onEnd); };
}

function trackDatePopover(anchor, popover) {
  const panel = popover.firstElementChild;
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!panel || !view || !doc.documentElement.clientWidth) return () => {};
  const inset = 8;
  const gap = 'var(--space-8, 8px)';
  const place = () => {
    const box = anchor.getBoundingClientRect();
    const viewportWidth = doc.documentElement.clientWidth;
    const viewportHeight = doc.documentElement.clientHeight;
    // Read the resolved inset so spacing tokens expressed in rem are measured in CSS pixels.
    const style = view.getComputedStyle(popover);
    const insetSide = popover.style.bottom.startsWith('calc(') ? style.bottom : style.top;
    const gapSize = Math.max(0, parseFloat(insetSide) - anchor.clientHeight) || 8;
    const width = Math.min(panel.offsetWidth, Math.max(0, viewportWidth - inset * 2));
    const rtl = view.getComputedStyle(anchor).direction === 'rtl';
    const start = rtl ? box.right - width : box.left;
    const end = rtl ? box.left : box.right - width;
    const fits = (x) => x >= inset && x + width <= viewportWidth - inset;
    const left = fits(start) ? start : fits(end) ? end : Math.max(inset, Math.min(start, viewportWidth - inset - width));
    const below = Math.max(0, viewportHeight - inset - box.bottom - gapSize);
    const above = Math.max(0, box.top - inset - gapSize);
    const flip = panel.offsetHeight > below && above > below;
    const height = flip ? above : below;
    Object.assign(popover.style, {
      width: `${width}px`,
      transform: `translateX(${left - start}px)`,
      top: flip ? 'auto' : `calc(100% + ${gap})`,
      bottom: flip ? `calc(100% + ${gap})` : 'auto',
      maxHeight: `${height}px`,
      overflow: panel.offsetHeight > height || panel.offsetWidth > width ? 'auto' : '',
    });
  };
  const onScroll = (event) => { if (event.target !== popover) place(); };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(anchor);
  observer?.observe(panel);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', onScroll, true);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', onScroll, true);
  };
}

function trackAnchoredMenu(trigger, menu, { matchTriggerWidth = true } = {}) {
  const body = trigger.closest('.emcd-modal__body');
  const modal = body?.parentElement;
  const list = menu.querySelector('.emcd-menu__items');
  const doc = trigger.ownerDocument;
  const view = doc.defaultView;
  if (!list || !view || !doc.documentElement.clientWidth) return () => {};

  const inset = 8;
  const gap = matchTriggerWidth ? Math.max(0, parseFloat(view.getComputedStyle(menu).top) - trigger.parentElement.clientHeight) || 4 : 4;
  const original = Object.fromEntries(['position', 'left', 'top', 'right', 'width', 'minWidth', 'maxHeight', 'overflowY', 'visibility']
    .map(key => [key, menu.style[key]]));
  const originalListHeight = list.style.maxHeight;
  const place = () => {
    const field = trigger.getBoundingClientRect();
    const bodyBounds = body?.getBoundingClientRect();
    const viewportWidth = doc.documentElement.clientWidth;
    const viewportHeight = doc.documentElement.clientHeight;
    // Fixed positioning escapes the body's overflow but stays in the dialog's stacking context.
    // Measure its origin so the dialog's opening scale animation also positions the list correctly.
    Object.assign(menu.style, { position: modal || !matchTriggerWidth ? 'fixed' : 'absolute', left: '0px', top: '0px', right: 'auto',
      width: matchTriggerWidth ? `${trigger.offsetWidth}px` : 'max-content' });
    if (!matchTriggerWidth) {
      const minWidth = `max(var(--size-menu-min, 160px), ${trigger.offsetWidth}px)`;
      menu.style.minWidth = `min(${minWidth}, var(--size-menu-max, 320px), ${Math.max(0, viewportWidth - 2 * inset)}px)`;
    }
    const origin = menu.getBoundingClientRect();
    const scale = origin.width / menu.offsetWidth || 1;
    const width = Math.min(matchTriggerWidth ? field.width : origin.width, Math.max(0, viewportWidth - 2 * inset));
    menu.style.width = `${width / scale}px`;
    const below = Math.max(0, viewportHeight - inset - field.bottom - gap);
    const above = Math.max(0, field.top - gap - inset);
    const scrollTop = list.scrollTop;
    const menuScrollTop = menu.scrollTop;
    menu.style.maxHeight = '';
    menu.style.overflowY = '';
    list.style.maxHeight = '';
    const desired = menu.offsetHeight * scale;
    // Search and any other menu content outside the list keep their space.
    const chromeHeight = Math.max(0, menu.offsetHeight - list.offsetHeight);
    const flip = desired > below && above > below;
    const available = flip ? above : below;
    if (available / scale <= chromeHeight) {
      menu.style.maxHeight = `${available / scale}px`;
      menu.style.overflowY = 'auto';
      menu.scrollTop = menuScrollTop;
    } else {
      list.style.maxHeight = `min(var(--size-menu-max-height, 320px), ${available / scale - chromeHeight}px)`;
    }
    list.scrollTop = scrollTop;
    const left = field.left + (view.getComputedStyle(trigger).direction === 'rtl' ? field.width - width : 0);
    const x = Math.max(inset, Math.min(left, viewportWidth - inset - width));
    const top = flip ? field.top - gap - menu.getBoundingClientRect().height : field.bottom + gap;
    menu.style.left = `${(x - origin.left) / scale}px`;
    menu.style.top = `${(top - origin.top) / scale}px`;
    const clipped = field.bottom <= Math.max(0, bodyBounds?.top ?? 0) || field.top >= Math.min(viewportHeight, bodyBounds?.bottom ?? viewportHeight) ||
      field.right <= 0 || field.left >= viewportWidth;
    menu.style.visibility = clipped ? 'hidden' : '';
  };

  const onScroll = (event) => { if (event.target !== list && event.target !== menu) place(); };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(trigger);
  if (body) observer?.observe(body);
  observer?.observe(list);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', onScroll, true);
  modal?.addEventListener('animationend', place);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', onScroll, true);
    modal?.removeEventListener('animationend', place);
    Object.assign(menu.style, original);
    list.style.maxHeight = originalListHeight;
  };
}

function revealSelectOption(trigger) {
  if (!trigger) return;
  const doc = trigger.ownerDocument;
  const list = doc.getElementById(trigger.getAttribute('aria-controls'));
  const option = doc.getElementById(trigger.getAttribute('aria-activedescendant'));
  if (!list || !option || !list.contains(option)) return;
  const bounds = list.getBoundingClientRect();
  const rect = option.getBoundingClientRect();
  if (rect.top < bounds.top) list.scrollTop -= bounds.top - rect.top;
  else if (rect.bottom > bounds.bottom) list.scrollTop += rect.bottom - bounds.bottom;
}

function followTooltipPointer(anchor, bubble, event, leave) {
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!anchor.getClientRects().length || !bubble.getClientRects().length || view.getComputedStyle(bubble).visibility !== 'visible') return null;
  const cross = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const edge = (points) => {
    const chain = [];
    for (const point of points) {
      while (chain.length >= 2 && cross(chain.at(-2), chain.at(-1), point) <= 0) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  };
  const inside = ({ clientX, clientY }) => {
    // The hull joins both rectangles, including laterally shifted bubbles.
    const points = [anchor, bubble].flatMap(node => {
      const { left, top, right, bottom } = node.getBoundingClientRect();
      return [[left - 1, top - 1], [right + 1, top - 1], [right + 1, bottom + 1], [left - 1, bottom + 1]];
    }).sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
    const hull = [...edge(points), ...edge(points.reverse())];
    return hull.every((point, i) => cross(point, hull[(i + 1) % hull.length], [clientX, clientY]) >= 0);
  };
  if (!inside(event)) return null;
  const move = (e) => { if (!inside(e)) end(); };
  const stop = () => {
    doc.removeEventListener('pointermove', move, true);
    doc.documentElement.removeEventListener('mouseleave', end);
    view.removeEventListener('blur', end);
  };
  const end = () => { stop(); leave(); };
  doc.addEventListener('pointermove', move, true);
  doc.documentElement.addEventListener('mouseleave', end);
  view.addEventListener('blur', end);
  return stop;
}

function trackHoveredTooltipEscape(anchor, bubble, dismiss) {
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  const key = (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.target?.closest?.('.emcd-tooltip-anchor')) return;
    const layer = overlayTop();
    if (layer && !layer.el.contains(anchor)) return;
    if (view.getComputedStyle(bubble).visibility !== 'visible') return;
    event.preventDefault();
    dismiss();
  };
  doc.addEventListener('keydown', key, true);
  return () => doc.removeEventListener('keydown', key, true);
}

function trackTooltip(anchor, bubble, placement, arrow) {
  const tip = bubble.querySelector('.emcd-tooltip__arrow');
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!tip || !view || !doc.documentElement.clientWidth) return () => {};
  const inset = 8;
  const opposite = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' };
  const vertical = (side) => side === 'top' || side === 'bottom';
  const originalWidth = bubble.style.maxWidth;
  const originalShift = bubble.style.translate;
  const originalArrowShift = tip.style.translate;
  const originalTop = bubble.style.top;
  const originalLeft = bubble.style.left;
  const swap = (prefix, choices, value) => {
    bubble.classList.remove(...choices.map((choice) => prefix + choice));
    if (value) bubble.classList.add(prefix + value);
  };
  const setSide = (side) => swap('emcd-tooltip--', Object.keys(opposite), side);
  const setArrow = (align) => swap('emcd-tooltip--arrow-', ['start', 'end'], align === 'center' ? null : align);
  const place = () => {
    const width = doc.documentElement.clientWidth;
    const height = doc.documentElement.clientHeight;
    const field = anchor.getBoundingClientRect();
    const fixed = view.getComputedStyle(bubble).position === 'fixed';
    const rtl = view.getComputedStyle(anchor).direction === 'rtl';
    const physical = rtl && !vertical(placement) ? opposite[placement] : placement;
    const preferred = physical in opposite ? physical : 'top';
    const perpendicular = vertical(preferred) ? (rtl ? ['end', 'start'] : ['start', 'end']) : ['top', 'bottom'];
    const candidates = [preferred, opposite[preferred], ...perpendicular];
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

    bubble.style.translate = originalShift;
    tip.style.translate = originalArrowShift;
    bubble.style.maxWidth = originalWidth;
    const maxWidth = view.getComputedStyle(bubble).maxWidth;
    const viewportMax = Math.max(0, width - inset * 2);
    bubble.style.maxWidth = maxWidth === 'none' ? `${viewportMax}px` : `min(${maxWidth}, ${viewportMax}px)`;
    const placeSide = (side) => {
      setSide(side);
      setArrow(rtl && vertical(side) && arrow !== 'center' ? opposite[arrow] : arrow);
      if (!fixed) return;
      const bounds = bubble.getBoundingClientRect();
      const x = field.left + (field.width - bounds.width) / 2;
      const y = field.top + (field.height - bounds.height) / 2;
      bubble.style.left = `${side === 'start' ? field.left - bounds.width - 17 : side === 'end' ? field.right + 17 : x}px`;
      bubble.style.top = `${side === 'top' ? field.top - bounds.height - 17 : side === 'bottom' ? field.bottom + 17 : y}px`;
    };

    let bestSide = preferred;
    let bestOverflow = Infinity;
    for (const side of candidates) {
      placeSide(side);
      const rect = bubble.getBoundingClientRect();
      const overflow = vertical(side)
        ? Math.max(0, inset - rect.top, rect.bottom - height + inset)
        : Math.max(0, inset - rect.left, rect.right - width + inset);
      if (overflow < bestOverflow) {
        bestOverflow = overflow;
        bestSide = side;
      }
      if (overflow === 0) break;
    }
    placeSide(bestSide);
    const rect = bubble.getBoundingClientRect();
    const x = clamp(rect.left, inset, width - inset - rect.width) - rect.left;
    const y = clamp(rect.top, inset, height - inset - rect.height) - rect.top;
    bubble.style.translate = `${x}px ${y}px`;

    // Move the arrow along the shifted edge, keeping it clear of the rounded corner.
    const arrowBox = tip.getBoundingClientRect();
    if (vertical(bestSide) && x) {
      const center = clamp(field.left + field.width / 2, rect.left + x + 29, rect.right + x - 29);
      tip.style.translate = `${center - arrowBox.left - arrowBox.width / 2}px 0px`;
    } else if (!vertical(bestSide) && y) {
      const center = clamp(field.top + field.height / 2, rect.top + y + 29, rect.bottom + y - 29);
      tip.style.translate = `0px ${center - arrowBox.top - arrowBox.height / 2}px`;
    }
  };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(anchor);
  observer?.observe(bubble);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', place, true);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', place, true);
    setSide(placement);
    setArrow(arrow);
    bubble.style.translate = originalShift;
    tip.style.translate = originalArrowShift;
    bubble.style.maxWidth = originalWidth;
    bubble.style.top = originalTop;
    bubble.style.left = originalLeft;
  };
}
// @overlay-core:end
function useOverlay(ref, open, opts, trap = true) {
  const o = React.useRef(opts); o.current = opts;
  useIsoLayoutEffect(() => (open && ref.current ? overlayOpen(ref.current, () => o.current, trap) : undefined), [open, trap]);
}
function useSwipe(ref, open, opts, scrim) {
  const o = React.useRef(opts); o.current = opts;
  React.useEffect(() => (open && ref.current ? overlaySwipe(ref.current, () => o.current) : undefined), [open, scrim]);
}

/** Modal — диалог. header: title | coin | empty | illustration (иллюстрация, заголовок и описание до 3 строк по центру); footer: single | stacked | horizontal | none. width: sm | md | lg. На Compact — Sheet.
 *  Фокус заперт в окне, начальный — [data-autofocus] или первый контрол, после закрытия — на триггер; прокрутка страницы заблокирована; Escape и фон — только у верхнего слоя.
 *  dismissible (по умолчанию true) — false для необратимого шага: Escape и клик по фону не закрывают (крестик — отдельно, showClose). scrim=false — встроенный макет: без удержания фокуса.
 *  label (08.12, E-490) — доступное имя окна без заголовка (header="empty"); без title и label — предупреждение разработки. */
function Modal({ open = true, header = 'title', footer = 'single', title, description, coin, illustration, divider = false, showClose = true, dismissible = true, onClose, closeLabel = 'Закрыть', width = 'md', children, actions, scrim = true, label, wrapText = false, className }) {
  const id = useId();
  const ref = React.useRef(null);
  // dismissible=false (E-111) — необратимый шаг: Escape и клик по затемнению не закрывают; крестик — по showClose отдельно
  useOverlay(ref, open, { dismissible, onDismiss: () => { if (onClose) onClose(); } }, scrim);
  if (!open) return null;
  const close = showClose && h(IconButton, { type: 'link', label: closeLabel, className: 'emcd-modal__close', onClick: onClose, icon: CLOSE });
  const head = header === 'coin'
    ? h('div', { className: 'emcd-modal__heading' }, coin ?? h('span', { className: 'emcd-modal__coin' }), h('div', null, h('h2', { className: 'emcd-modal__title', id }, title), description && h('p', { className: 'emcd-modal__desc' }, description)))
    : header === 'title' ? h('h2', { className: 'emcd-modal__title', id }, title) : null;
  // Header=Illustration (03.12): крестик в строке шапки, ниже — иллюстрация (слот), заголовок и описание по центру; описание до 3 строк «…»
  const hero = header === 'illustration' && h('div', { className: 'emcd-modal__hero' },
    h('div', { className: 'emcd-modal__media' }, illustration),
    h('div', { className: 'emcd-modal__hero-text' }, h('h2', { className: 'emcd-modal__title', id }, title), description && h('p', { className: 'emcd-modal__desc' }, description)));
  // 08.12 (E-490): у окна всегда есть имя — заголовок шапки, иначе label (или title); имени нет — предупреждение разработки
  const labelled = (!!head || !!hero) && title != null && title !== '';
  const name = labelled ? undefined : label ?? (typeof title === 'string' && title !== '' ? title : undefined);
  if (open && !labelled && !name) devWarn('Modal.label', 'у окна нет доступного имени: задайте title (шапка) или label (header="empty").');
  const dialog = h('div', { className: cx('emcd-modal', width !== 'md' && 'emcd-modal--' + width, footer === 'none' && 'emcd-modal--no-footer', wrapText && 'emcd-modal--wrap-text', className), role: 'dialog', 'aria-modal': true, 'aria-labelledby': labelled ? id : undefined, 'aria-label': name, 'data-open': '', ref, tabIndex: -1 },
    h('div', { className: cx('emcd-modal__header', hero && 'emcd-modal__header--illustration') }, head, close),
    hero,
    divider && h('hr', { className: 'emcd-modal__divider' }),
    h('div', { className: 'emcd-modal__body' }, typeof children === 'string' ? h('p', null, children) : children),
    footer !== 'none' && h('div', { className: cx('emcd-modal__footer', footer === 'horizontal' && 'emcd-modal__footer--horizontal') }, actions));
  return scrim ? h('div', { className: 'emcd emcd-modal-scrim', onClick: (e) => { if (e.target === e.currentTarget) overlayScrimDismiss(ref.current, e); } }, dialog) : dialog;
}

// ───────────── Пачка 2 ─────────────
// Иконки (24, обводка 1.5, currentColor) — минимальный набор для компонентов; в продукте — иконки DS.
const ICO = (...kids) => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, ...kids);
const P = (d, k) => h('path', { d, key: k });
const C = (r = 9, cy = 12, k = 'c') => h('circle', { cx: 12, cy, r, key: k });
const I = {
  chevronDown: () => ICO(P('M6 9l6 6 6-6')),
  check: () => ICO(P('M5 12.5l4.5 4.5L19 7.5')),
  minus: () => ICO(P('M7 12h10')),
  eye: () => ICO(P('M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0', 'p'), C(3)),
  eyeOff: () => ICO(P('M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61M9.88 9.88a3 3 0 1 0 4.24 4.24M3 3l18 18')),
  info: () => ICO(C(), P('M12 11v5M12 8h.01', 'p')),
  clock: () => ICO(C(), P('M12 7.5V12l3 2', 'p')),
  checkCircle: () => ICO(C(), P('M8.5 12.5l2.5 2.5 4.5-5', 'p')),
  alertTriangle: () => ICO(P('M10.3 4.2L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0zM12 10v4M12 17h.01')),
  alertCircle: () => ICO(C(), P('M12 8v4.5M12 16h.01', 'p')),
  arrowUp: () => ICO(P('M12 19V5M6 11l6-6 6 6')),
  arrowDown: () => ICO(P('M12 5v14M18 13l-6 6-6-6')),
  lightning: () => ICO(P('M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8z')),
  exchange: () => ICO(P('M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7')),
  user: () => ICO(C(4, 8), P('M4 21a8 8 0 0 1 16 0', 'p')),
  search: () => ICO(h('circle', { cx: 11, cy: 11, r: 7, key: 'c' }), P('M20 20l-3.5-3.5', 'p')),
};

// Неуправляемый по умолчанию: без value — своё состояние (прототип кликается), с value — управляемый.
function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const set = React.useCallback((v, ...a) => { if (!controlled) setInner(v); if (onChange) onChange(v, ...a); }, [controlled, onChange]);
  return [controlled ? value : inner, set];
}
const ARROW_KEYS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
// Перемещение по группе стрелками (Tabs, Segmented): фокус + выбор, Home / End; в RTL ← и → меняются местами.
function rovingKeys(e, selector) {
  const list = [...e.currentTarget.querySelectorAll(selector)].filter((el) => !el.disabled);
  const i = list.indexOf(document.activeElement);
  if (i < 0) return;
  let step = ARROW_KEYS[e.key];
  if (step && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && getComputedStyle(e.currentTarget).direction === 'rtl') step = -step;
  const next = e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : step ? list[(i + step + list.length) % list.length] : null;
  if (!next) return;
  e.preventDefault(); next.focus(); next.click();
}

/** Counter — число у таба, пункта меню, иконки. Не статус. */
/** @deprecated 22.11 — Badge content='number' (Figma: Badge · Content=Number). Оставлен как реализация числа. */
function Counter({ size = 's', tone = 'neutral', value, children, className, ...rest }) {
  return h('span', { className: cx('emcd-counter', size === 'm' && 'emcd-counter--m', tone !== 'neutral' && 'emcd-counter--' + tone, className), ...rest }, value ?? children);
}

/** Status — точка + подпись: состояние, которое обновляется само. showLabel=false — только с aria-label (подпись уходит в него). */
function Status({ size = 's', tone = 'success', label, children, showLabel = true, className, ...rest }) {
  pendingDefault('Status', arguments[0], 'size', 's', 'm');
  const text = label ?? children;
  // 08.12 (E-489): без подписи имя — строка label или aria-label / aria-labelledby; имени нет — точка декоративна (aria-hidden) и предупреждение разработки
  const named = typeof text === 'string' && text !== '' ? text : undefined;
  const ext = rest['aria-label'] != null || rest['aria-labelledby'] != null;
  const mute = !showLabel && !named && !ext;
  if (mute) devWarn('Status.label', 'showLabel=false без строки label (или aria-label): у статуса нет доступного имени — точка скрыта от читалки.');
  return h('span', { className: cx('emcd-status', size === 'm' && 'emcd-status--m', tone !== 'success' && 'emcd-status--' + tone, className),
    // Название статуса без подписи доступно и при наведении.
    role: showLabel || mute ? undefined : 'img', 'aria-label': showLabel ? undefined : named, title: showLabel ? undefined : named, 'aria-hidden': mute ? true : undefined, ...rest },
  h('span', { className: 'emcd-status__dot', 'aria-hidden': true, style: dangerMarkerStyle(tone, 'dot') }),
  showLabel && h('span', { className: 'emcd-status__label' }, text));
}

// Инициалы аватара (03.12): до 2 заглавных — переданные initials или первые буквы имени и фамилии; 2xs и xs — 1 (два не помещаются в круг).
function avatarInitials(initials, name, size) {
  const src = initials != null && String(initials).trim() ? String(initials).trim() : String(name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join('');
  return Array.from(src).slice(0, size === '2xs' || size === 'xs' ? 1 : 2).join('').toLocaleUpperCase();
}

/** Avatar — круг: инициалы (Text, до 2 букв; 2xs / xs — 1), иконка (Icon) или фото (Image). status — точка «в сети». */
function Avatar({ size = 'xs', type, initials, name, src, alt = '', icon, status = false, skeleton = false, className, ...rest }) {
  pendingDefault('Avatar', arguments[0], 'size', 'xs', 'm');
  const kind = type ?? (src ? 'image' : (initials || name) ? 'text' : 'icon');
  const letter = avatarInitials(initials, name, size);
  const inner = kind === 'image' ? h('img', { src, alt }) : kind === 'text' ? h('span', { 'aria-hidden': !!name || undefined }, letter) : (icon ?? I.user());
  return h('span', { className: cx('emcd-avatar', size !== 'xs' && 'emcd-avatar--' + size, kind === 'icon' && 'emcd-avatar--icon', skeleton && 'emcd-avatar--skeleton', className),
    role: name && kind !== 'image' ? 'img' : undefined, 'aria-label': name && kind !== 'image' ? name : undefined, 'aria-hidden': skeleton || undefined, ...rest },
  h('span', { className: 'emcd-avatar__circle' }, inner), status && !skeleton && h('span', { className: 'emcd-avatar__status', 'aria-label': 'В сети', role: 'img' }));
}

/** Divider — линия border-subtle. label=true — подпись «или» (только Horizontal). style: solid | dotted (во Vue — variant). */
function Divider({ orientation = 'horizontal', label = false, labelText = 'или', style = 'solid', className, ...rest }) {
  const cls = cx('emcd-divider', orientation === 'vertical' && 'emcd-divider--vertical', style === 'dotted' && 'emcd-divider--dotted', className);
  if (orientation === 'vertical') return h('span', { role: 'separator', 'aria-orientation': 'vertical', className: cls, ...rest });
  if (label) return h('div', { role: 'separator', className: cx(cls, 'emcd-divider--label'), ...rest }, h('span', { className: 'emcd-divider__label' }, labelText));
  return h('hr', { className: cls, ...rest });
}

/** Spinner (Figma Progress circle · Mode=Indeterminate) — неизвестная длительность; цвет от родителя. В блоке — с подписью для скринридера.
 *  size: s 16 (по умолчанию) · m 20 (как иконка в контроле) · l 24; xs — синоним s (16, имя Figma).
 *  Следующий major: имена = Figma — xs 16 · s 20 · m 24, по умолчанию m 24 (docs/migration/next-major.md). */
const SPIN_MOD = { xs: '', s: '', m: 'm', l: 'l' };
function Spinner({ size = 's', label = 'Загрузка', className, ...rest }) {
  pendingDefault('Spinner', arguments[0], 'size', 's (16)', 'm (24)');
  return h('svg', { className: cx('emcd-spinner', SPIN_MOD[size] && 'emcd-spinner--' + SPIN_MOD[size], className), viewBox: '0 0 24 24', fill: 'none', role: 'status', 'aria-label': label, ...rest },
    h('circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', strokeOpacity: 0.2, strokeWidth: 2 }),
    h('path', { d: 'M21 12a9 9 0 0 0-9-9', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }));
}

/** Skeleton — кирпич загрузки для текста и блоков без своего State=Skeleton (строки списков, факты). shape: text 12 · title 20 (radius/inner) | circle (radius/full) | rect (radius/container).
 *  width / height — по ожидаемому контенту (число — px). Декоративен (aria-hidden): aria-busy — у контейнера. Все скелетоны экрана пульсируют синхронно; reduced motion — статично (patterns 3.11a). */
function Skeleton({ shape = 'text', width, height, className, style, ...rest }) {
  return h('span', { className: cx('emcd-skeleton', shape !== 'text' && 'emcd-skeleton--' + shape, className), 'aria-hidden': true,
    style: width != null || height != null ? { width, height, ...style } : style, ...rest });
}

/** Progress — доля выполненного. percent 0–100 — ширина fill; value — текст справа («6 000 / 10 000 USDT»). Indeterminate — только Accent. */
function Progress({ size = 's', tone = 'accent', mode = 'determinate', label, value, percent = 0, showLabel = true, className, ...restAll }) {
  pendingDefault('Progress', arguments[0], 'size', 's', 'm');
  const ind = mode === 'indeterminate';
  const pct = Math.max(0, Math.min(100, Number(percent) || 0));
  // 08.12 (E-491): имя — на элементе с role=progressbar: aria-label / aria-labelledby уходят на дорожку, не на обёртку; без имени — предупреждение разработки
  const { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, ...rest } = restAll;
  const name = ariaLabel ?? (ariaLabelledby ? undefined : typeof label === 'string' && label !== '' ? label : undefined);
  if (!name && !ariaLabelledby) devWarn('Progress.label', 'у индикатора нет доступного имени: задайте label строкой, aria-label или aria-labelledby.');
  return h('div', { className: cx('emcd-progress', size === 'm' && 'emcd-progress--m', !ind && tone !== 'accent' && 'emcd-progress--' + tone, ind && 'emcd-progress--indeterminate', className), ...rest },
    showLabel && (label != null || value != null) && h('div', { className: 'emcd-progress__row' },
      h('span', { className: 'emcd-progress__label' }, label), !ind && value != null && h('span', { className: 'emcd-progress__value' }, value)),
    h('div', { className: 'emcd-progress__track', role: 'progressbar', 'aria-label': name, 'aria-labelledby': ariaLabelledby,
      'aria-valuemin': ind ? undefined : 0, 'aria-valuemax': ind ? undefined : 100, 'aria-valuenow': ind ? undefined : pct, 'aria-valuetext': !ind && typeof value === 'string' ? value : undefined },
    h('span', { className: 'emcd-progress__fill', style: ind ? undefined : { width: pct + '%' } })));
}

/** Status bar — полоса статусов парка (draft; 02.12 — 1:1 как в Мониторинге): подпись Label/MD, дорожка 16 из сегментов по статусам, легенда «Marker Bar M + подпись Label/SM + число Body/SM».
 *  segments: [{ tone: 'danger'|'warning'|'success'|'neutral', label, value, count }] — порядок Danger → Warning → Success → Neutral, ширина сегмента — доля count (минимум 8 px). */
const STATUS_BAR_ORDER = ['danger', 'warning', 'success', 'neutral'];
// Давность данных (State=Stale): часы + «5 мин назад»; читалке — «Данные устарели, обновлено …». Один раз на источник данных (карточка, виджет, шапка блока).
const dataAge = (text, k) => (text == null || text === '' ? null : h('span', { key: k, className: 'emcd-data-age' }, I.clock(), h('span', { className: 'emcd-sr-only' }, 'Данные устарели, обновлено '), h('span', { className: 'emcd-data-age__text' }, text)));
function StatusBar({ caption, showCaption = true, showLegend = true, segments = [], state = 'default', updated, noDataText = 'Нет данных', className, ...rest }) {
  // 08.12 (решение 1, E-499; E-158 пересмотрена): известный ноль — «0» (сегмента в дорожке нет), count не задан — «—» (нет данных).
  // state: no-data — пустая дорожка и «Нет данных», без легенды; stale — дорожка приглушена, у подписи часы и давность (updated).
  const segs = segments.filter(Boolean).slice().sort((a, b) => STATUS_BAR_ORDER.indexOf(a.tone) - STATUS_BAR_ORDER.indexOf(b.tone));
  const shown = (x) => x.value ?? (dataNum(x.count) == null ? DATA_DASH : x.count);
  const total = segs.reduce((a, x) => a + (Number(x.count) || 0), 0);
  const noData = state === 'no-data'; const stale = state === 'stale';
  const summary = noData ? noDataText : segs.map((x) => `${x.label} ${shown(x)}`).join(', ') + (stale && updated ? `, устарело: ${updated}` : '');
  const legend = (ghost) => h('ul', { className: cx('emcd-status-bar__legend', ghost && 'emcd-status-bar__legend--ghost'), 'aria-hidden': true },
    segs.map((x, i) => h('li', { key: i, className: 'emcd-status-bar__item' }, h(LegendSwatch, { marker: 'bar', tone: x.tone, size: 'm' }), h('span', { className: 'emcd-status-bar__label', title: !ghost && typeof x.label === 'string' ? x.label : undefined }, x.label), h('span', { className: 'emcd-status-bar__value' }, ghost ? DATA_DASH : shown(x)))));
  return h('div', { className: cx('emcd-status-bar', noData && 'emcd-status-bar--no-data', stale && 'emcd-status-bar--stale', className), ...rest },
    showCaption && caption != null && h('p', { className: 'emcd-status-bar__caption' }, stale && updated ? h('span', { className: 'emcd-status-bar__caption-text' }, caption) : caption, stale && dataAge(updated)),
    h('div', { className: 'emcd-status-bar__track', role: 'img', 'aria-label': (typeof caption === 'string' ? caption + ': ' : '') + summary },
      !noData && segs.filter((x) => Number(x.count) > 0).map((x, i) => h('span', { key: i,
        className: cx('emcd-status-bar__segment', 'emcd-status-bar__segment--' + x.tone),
        title: typeof x.label === 'string' ? `${x.label} ${shown(x)}` : undefined,
        style: { flexGrow: total ? Number(x.count) / total : 1, ...(x.tone === 'danger' ? DANGER_HATCH : {}) } }))),
    // No data (ит. 2, E-543): высота = Default — «Нет данных» стоит на месте легенды; сама легенда остаётся невидимой подложкой (держит высоту при переносе пунктов на узкой ширине)
    noData && (showLegend && segs.length ? h('div', { className: 'emcd-status-bar__foot' }, h('p', { className: 'emcd-status-bar__no-data', 'aria-hidden': true }, noDataText), legend(true)) : h('p', { className: 'emcd-status-bar__no-data', 'aria-hidden': true }, noDataText)),
    showLegend && !noData && legend(false));
}

/** Bulk action bar — полоса массовых действий над выбранными строками (draft, 22.11): «Выбрано N из M», до двух действий (Button Tertiary M),
 *  «⋯» (onMore — Menu с остальными, удаление — там), «Снять выбор» (onClear, Esc). count / total — числа; label — свой текст вместо «Выбрано N из M». */
function BulkActionBar({ count, total, label, actions = [], onMore, moreLabel = 'Ещё действия', onClear, clearLabel = 'Снять выбор', toolbarLabel = 'Действия с выбранными', className, ...rest }) {
  const text = label ?? `Выбрано ${count}${total != null ? ' из ' + total : ''}`;
  return h('div', { role: 'toolbar', 'aria-label': toolbarLabel, className: cx('emcd-bulk-bar', className),
    onKeyDown: (e) => { if (e.key === 'Escape' && onClear) onClear(e); }, ...rest },
    h('span', { className: 'emcd-bulk-bar__count', 'aria-live': 'polite' }, text),
    h('span', { className: 'emcd-bulk-bar__actions' },
      actions.slice(0, 2).map((a, i) => h(Button, { key: i, type: 'tertiary', size: 'm', label: a.label, iconLeft: a.icon && h(Icon, { name: a.icon, size: 'sm' }), onClick: a.onClick, disabled: a.disabled })),
      onMore && h(IconButton, { type: 'tertiary', size: 'm', label: moreLabel, icon: h(Icon, { name: 'more-horizontal' }), onClick: onMore })),
    onClear && h(IconButton, { type: 'link', size: 'm', label: clearLabel, icon: h(Icon, { name: 'close' }), onClick: onClear }));
}

const MINUS = '−';
/** Amount — сумма + тикер (неразрывный пробел) + фиат второй строкой. Sign: positive «+» и цвет успеха; negative «−» (U+2212), не красный.
 *  tone (19.11): default | success | danger — цвет суммы и тикера без знака (только sign none; итог дохода в Калькуляторе — success); со знаком не применяется.
 *  skeleton — загрузка: строка значения → плашка высотой строки размера (на всю доступную ширину, не шире предела размера), фиат → короче, если showFiat; sign не применяется. */
function Amount({ size = 's', sign = 'none', tone = 'default', value, ticker, fiat, showFiat = true, align = 'start', skeleton = false, className, ...rest }) {
  if (skeleton) {
    return h('span', { className: cx('emcd-amount', size !== 's' && 'emcd-amount--' + size, align === 'end' && 'emcd-amount--end', 'emcd-amount--skeleton', className), 'aria-busy': true, ...rest },
      h('span', { className: 'emcd-amount__row' }, h('span', { className: 'emcd-amount__bone', 'aria-hidden': true })),
      showFiat && h('span', { className: 'emcd-amount__bone emcd-amount__bone--fiat', 'aria-hidden': true }));
  }
  let v = value;
  if (typeof v === 'number' || typeof v === 'string') {
    v = String(v).replace(/^[-+−]\s*/, '');
    if (sign === 'positive') v = '+' + v; else if (sign === 'negative') v = MINUS + v;
  }
  return h('span', { className: cx('emcd-amount', size !== 's' && 'emcd-amount--' + size, sign !== 'none' && 'emcd-amount--' + sign, sign === 'none' && tone !== 'default' && 'emcd-amount--tone-' + tone, align === 'end' && 'emcd-amount--end', className), ...rest },
    h('span', { className: 'emcd-amount__row' }, h('span', { className: 'emcd-amount__value' }, v), ticker != null && ' ', ticker != null && h('span', { className: 'emcd-amount__ticker' }, ticker)),
    showFiat && fiat != null && h('span', { className: 'emcd-amount__fiat' }, fiat));
}

/** Card — подложка: Level по вложенности, Radius, Padding, Border. Кликабельная — href (ссылка) или onClick (кнопка) на всю площадь.
 *  ambientLight (19.11) — фоновое пятно light/ambient справа сверху, обрезано радиусом карточки; в стиле Base прозрачное (видно в Expressive). Одна герой-карточка на экран. */
function Card({ level = 1, radius = 'container', padding = 's', border = true, ambientLight = false, as, href, onClick, children, className, ...rest }) {
  const tag = as ?? (href ? 'a' : onClick ? 'button' : 'div');
  // 08.12 (ит. 2, как Table row E-493): вложенное действие — своя зона; карточка-ссылка ловит клик и без onClick (переход по href от вложенной кнопки отменяется).
  // Карточка-контейнер (as="div") с onClick — в порядке Tab, Enter открывает (только с самой карточки).
  const box = typeof tag === 'string' && tag !== 'a' && tag !== 'button';
  const click = onClick || href ? (e) => { if (!nestedActionGuard(e, 'Card') && onClick) onClick(e); } : undefined;
  return h(tag, { href, onClick: click, type: tag === 'button' ? 'button' : undefined, tabIndex: box && onClick ? 0 : undefined,
    onKeyDown: box && onClick ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onClick(e); } : undefined,
    className: cx('emcd-card', Number(level) !== 1 && 'emcd-card--level-' + level, radius !== 'container' && 'emcd-card--radius-' + radius, padding !== 's' && 'emcd-card--padding-' + padding, border && 'emcd-card--border', ambientLight && 'emcd-card--ambient', (href || onClick) && 'emcd-card--interactive', className), ...rest }, children);
}

/** Section header — заголовок секции внутри карточки или формы (draft, 19.11): title (заголовок h2–h4, по умолчанию h3), caption — строка body/sm text/secondary, trailing — слот справа (Toggle, Button Text, Badge, Select compact).
 *  size: m — label/lg 16 Medium (секция карточки) · s — label/md 14 Medium (подсекция). Заголовок страницы — не он (Page header); шапка виджета — Card / Chart card. */
function SectionHeader({ size = 'm', level = 3, title, caption, showCaption, trailing, showTrailing, wrapText = false, children, className, ...rest }) {
  const lv = [2, 3, 4].includes(Number(level)) ? Number(level) : 3;
  const withCaption = (showCaption ?? caption != null) && caption != null;
  const tr = trailing ?? children;
  const withTrailing = (showTrailing ?? tr != null) && tr != null;
  return h('div', { className: cx('emcd-section-header', size === 's' && 'emcd-section-header--s', size === 'l' && 'emcd-section-header--l', wrapText && 'emcd-section-header--wrap-text', className), ...rest },
    h('div', { className: 'emcd-section-header__text' },
      h('h' + lv, { className: 'emcd-section-header__title' }, title),
      withCaption && h('p', { className: 'emcd-section-header__caption' }, caption)),
    withTrailing && h('div', { className: 'emcd-section-header__trailing' }, tr));
}

/** Page header — шапка страницы (beta, 19.11). size: large — Web, Heading/XL, действия справа (до двух: Secondary M + Primary M);
 *  compact — под Top bar на корневых экранах App / мобильного веба, Heading/LG, действия рядом под заголовком с переносом.
 *  title — заголовок `level` (по умолчанию h1); subtitle — сводка одной строкой (showSubtitle); breadcrumbs — слот, только на вложенных страницах Web
 *  (оборачивается в nav «Хлебные крошки»); actions — слот (showActions); tabs — слот Tabs того же размера, последним (showTabs). Контракт: docs/components/page-header.md */
/** Breadcrumbs — путь к текущей странице (Web, над заголовком Page header). items: [{ label, href, onClick, disabled }] — последний = текущая страница (не ссылка, aria-current).
 *  Больше 4 уровней (или collapsed) — первый · «…» · два последних; «…» — кнопка, открывает Menu со скрытыми уровнями (Esc — закрыть). Разделитель «/» — CSS, скрыт от читалки. */
// @slider-track:begin
function sliderTrackClick(event, setValue) {
  const track = event.currentTarget;
  const inputs = track.querySelectorAll('input[type="range"]');
  if (event.target.tagName === 'INPUT' || inputs[0].disabled) return;
  const style = getComputedStyle(track);
  const radius = parseFloat(style.getPropertyValue('--t')) / 2 || 0;
  const bounds = track.getBoundingClientRect();
  const width = bounds.width - 2 * radius;
  if (width <= 0) return;
  const distance = style.direction === 'rtl' ? bounds.right - event.clientX : event.clientX - bounds.left;
  const ratio = Math.min(1, Math.max(0, (distance - radius) / width));
  const min = Number(inputs[0].min);
  const max = Number(inputs[0].max);
  const requested = min + ratio * (max - min);
  const first = inputs[0].valueAsNumber;
  const last = inputs[1]?.valueAsNumber;
  const index = last == null || requested <= (first + last) / 2 ? 0 : 1;
  const input = inputs[index];
  // The browser applies the native step and bounds without changing the live input.
  const stepped = input.cloneNode();
  stepped.valueAsNumber = requested;
  input.focus({ preventScroll: true });
  if (stepped.valueAsNumber !== input.valueAsNumber) setValue(index, stepped.valueAsNumber);
}
// @slider-track:end

/** Slider — 🟠 draft. type: single — значение (steps — число шагов 3 / 5 / 10, точки на треке; labels — подписи шагов) | range — диапазон [от, до] на непрерывной шкале.
 *  value / defaultValue — число (single) или [a, b] (range); onChange(next). format(v) — подпись значения; valueText — своя строка вместо format. Нативные input[type=range]. */
function Slider({ type = 'single', size = 'm', label, showLabel = true, info, value, defaultValue, onChange, min = 0, max = 100, step, steps, labels = false, format, valueText,
  description, disabled = false, startLabel = 'От', endLabel = 'До', className, ...rest }) {
  if (steps) pendingDefault('Slider', arguments[0], 'labels', 'false', 'true');
  const range = type === 'range';
  const st = step ?? (steps ? (max - min) / (steps - 1) : 1);
  const init = defaultValue ?? (range ? [min, max] : min);
  const [cur, setCur] = useControllable(value, init, onChange);
  const fmt = format || ((v) => String(v));
  const pct = (v) => ((Number(v) - min) / (max - min || 1)) * 100;
  const [a, b] = range ? cur : [min, cur];
  const id = useId();
  const set = (i, v) => { if (!range) return setCur(v); const n = [...cur]; n[i] = i === 0 ? Math.min(v, n[1]) : Math.max(v, n[0]); setCur(n); };
  const shown = valueText ?? (range ? fmt(a) + ' – ' + fmt(b) : fmt(cur));
  const marks = steps ? Array.from({ length: steps }, (_, i) => min + i * (max - min) / (steps - 1)) : [];
  const input = (v, i, aria) => h('input', { key: i, type: 'range', className: 'emcd-slider__input', min, max, step: st, value: v, disabled, onChange: (e) => set(i, Number(e.target.value)),
    'aria-label': aria, 'aria-labelledby': aria ? undefined : (showLabel && label ? id : undefined), 'aria-valuetext': fmt(v) });
  return h('div', { className: cx('emcd-slider', size === 's' && 'emcd-slider--s', range && 'emcd-slider--range', disabled && 'emcd-slider--disabled', className), style: { '--a': pct(a) / 100, '--b': pct(b) / 100 }, ...rest },
    (showLabel && label != null) && h('div', { className: 'emcd-slider__head' }, h('span', { id, className: 'emcd-slider__label' }, h('span', { className: 'emcd-slider__label-text' }, label), info), h('span', { className: 'emcd-slider__value', 'aria-hidden': true }, shown)),
    h('div', { className: 'emcd-slider__track', onClick: (e) => sliderTrackClick(e, set) },
      h('span', { className: 'emcd-slider__fill', style: { left: 'auto', insetInlineStart: range ? 'calc(var(--a) * (100% - var(--t)) + var(--t) / 2)' : 0 }, 'aria-hidden': true }),
      !range && marks.map((m, i) => h('span', { key: i, className: cx('emcd-slider__dot', m <= cur && 'emcd-slider__dot--on'), style: { insetInlineStart: 'calc(' + pct(m) + '% + ' + (9 - 18 * pct(m) / 100) + 'px)' }, 'aria-hidden': true })),
      range ? [input(a, 0, (label ? label + ': ' : '') + startLabel), input(b, 1, (label ? label + ': ' : '') + endLabel)] : input(cur, 0)),
    labels && marks.length > 0 && h('div', { className: 'emcd-slider__marks', 'aria-hidden': true }, marks.map((m, i) => h('span', { key: i }, fmt(m)))),
    description != null && h('p', { className: 'emcd-slider__desc' }, description));
}

function Breadcrumbs({ items = [], collapsed, label = 'Хлебные крошки', moreLabel = 'Показать скрытые уровни', className, ...rest }) {
  const [open, setOpen] = React.useState(false);
  const id = useId();
  const trigger = React.useRef(null);
  const menu = React.useRef(null);
  const fold = (collapsed ?? items.length > 4) && items.length > 3;
  const hidden = fold ? items.slice(1, -2) : [];
  const shown = fold ? [items[0], null, ...items.slice(-2)] : items;
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const go = (it) => (e) => { close(); if (it.onClick) it.onClick(e); else if (it.href && typeof window !== 'undefined') window.location.assign(it.href); };
  const isOpen = open && hidden.length > 0;
  useIsoLayoutEffect(() => {
    if (!isOpen) return undefined;
    const stop = trackAnchoredMenu(trigger.current, menu.current, { matchTriggerWidth: false });
    menu.current.querySelector('.emcd-menu-item:not(:disabled)')?.focus();
    return stop;
  }, [isOpen]);
  const onMenuKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const enabled = menu.current.querySelectorAll('.emcd-menu-item:not(:disabled)');
      enabled[e.key === 'Home' ? 0 : enabled.length - 1]?.focus();
    }
  };
  const last = items.length - 1;
  return h('nav', { className: cx('emcd-breadcrumbs', className), 'aria-label': label, ...rest },
    h('ol', { className: 'emcd-breadcrumbs__list' }, shown.map((it, i) => {
      if (it === null) return h('li', { key: 'more' }, h('button', { ref: trigger, type: 'button', className: 'emcd-breadcrumbs__item', 'aria-label': moreLabel, 'aria-haspopup': 'menu', 'aria-expanded': isOpen, 'aria-controls': isOpen ? id : undefined,
        onClick: () => setOpen(!isOpen), onKeyDown: (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); } else if (e.key === 'Escape' && isOpen) onMenuKey(e); } }, '…'));
      const isCur = items.indexOf(it) === last;
      return h('li', { key: i },
        isCur ? h('span', { className: 'emcd-breadcrumbs__item emcd-breadcrumbs__item--current', 'aria-current': 'page', title: typeof it.label === 'string' ? it.label : undefined }, it.label)
          : h('a', { className: 'emcd-breadcrumbs__item', href: it.disabled ? undefined : it.href, 'aria-disabled': it.disabled || undefined, onClick: it.onClick, title: typeof it.label === 'string' ? it.label : undefined }, it.label));
    })),
    isOpen && h(Menu, { ref: menu, id, label: moreLabel, className: 'emcd-breadcrumbs__menu', onKeyDown: onMenuKey,
      items: hidden.map((it, i) => ({ value: i, label: it.label, disabled: it.disabled, onClick: go(it) })) }));
}

/** Page header — шапка страницы. content (06.12, E-132; = Figma ось Content, только добавлено; по умолчанию 'title'): 'title' — прежний вид (заголовок, подзаголовок, табы под ним);
 *  'tabs-only' — Tabs раздела вместо заголовка: одна строка (tabs слева, actions справа), линия border/subtle под всей шапкой, Large — высота 80 (docs/exceptions.md), Compact — Tabs M + Icon button;
 *  крошки и подзаголовок не выводятся, showTabs не действует (вкладки — само содержимое), заголовок остаётся для скринридера (скрытый h1). */
function PageHeader({ size = 'large', content = 'title', level = 1, title, subtitle, showSubtitle, breadcrumbs, breadcrumbsLabel = 'Хлебные крошки', actions, showActions, tabs, showTabs, wrapText = false, className, ...rest }) {
  const lv = [1, 2, 3].includes(Number(level)) ? Number(level) : 1;
  const on = (show, v) => (show ?? true) && v != null && v !== false;
  if (content === 'tabs-only') {
    return h('header', { className: cx('emcd-page-header', size === 'compact' && 'emcd-page-header--compact', 'emcd-page-header--tabs-only', className), ...rest },
      title != null && h('h' + lv, { className: 'emcd-page-header__title emcd-page-header__title--hidden' }, title),
      h('div', { className: 'emcd-page-header__row' },
        tabs != null && tabs !== false && h('div', { className: 'emcd-page-header__tabs' }, tabs),
        on(showActions, actions) && h('div', { className: 'emcd-page-header__actions' }, actions)));
  }
  return h('header', { className: cx('emcd-page-header', size === 'compact' && 'emcd-page-header--compact', wrapText && 'emcd-page-header--wrap-text', className), ...rest },
    Array.isArray(breadcrumbs) ? h(Breadcrumbs, { items: breadcrumbs, label: breadcrumbsLabel, className: 'emcd-page-header__breadcrumbs' })
      : breadcrumbs != null && breadcrumbs !== false && h('nav', { className: 'emcd-page-header__breadcrumbs', 'aria-label': breadcrumbsLabel }, breadcrumbs),
    h('div', { className: 'emcd-page-header__row' },
      h('div', { className: 'emcd-page-header__text' },
        h('h' + lv, { className: 'emcd-page-header__title' }, title),
        on(showSubtitle, subtitle) && h('p', { className: 'emcd-page-header__subtitle' }, subtitle)),
      on(showActions, actions) && h('div', { className: 'emcd-page-header__actions' }, actions)),
    on(showTabs, tabs) && h('div', { className: 'emcd-page-header__tabs' }, tabs));
}

const DELTA_TONE = { success: 'success', danger: 'danger', neutral: 'neutral' };
/** Stat card — один показатель. skeleton — полосы на месте подписи, числа и дельты (дельта — если delta), высота как у Default; тон в загрузке — neutral (решает родитель). tone: neutral | danger | warning | success (плитки статусной сводки); align: start | center (плитки статусов).
 *  delta + deltaValue («+4,2 %») + deltaTone: success рост · danger падение · neutral без изменений. link — Icon button XS с шевроном chevron-right, как в Figma (onLink): Danger — Secondary Danger, иначе Tertiary. */
// E-636: isolate values without changing the direction/alignment of their layout container.
// Pure numbers/currency have no strong Unicode letter: explicitly LTR, even in an RTL parent.
const bidiDir = (value) => /\p{L}/u.test(String(value ?? '')) ? 'auto' : 'ltr';
const bidiValue = (value) => typeof value === 'string' || typeof value === 'number' ? h('bdi', { dir: bidiDir(value) }, value) : value;

function StatCard({ tone: toneProp = 'neutral', align = 'start', size = 'm', label, value, unit, info = true, infoText, delta = true, deltaValue, deltaTone = 'success', deltaCaption, showFooter = false, footer,
  link = false, linkLabel = 'Открыть список', onLink, ambientLight = false, skeleton: skeletonProp = false, state = 'default', updated, noDataText = 'Нет данных', errorText = 'Ошибка загрузки', retryLabel = 'Повторить', onRetry, className, ...rest }) {
  // Tone describes a confirmed value. Loading and unavailable states use Neutral.
  const skeleton = skeletonProp || state === 'skeleton';
  const st = skeleton ? 'skeleton' : ['no-data', 'stale', 'error'].includes(state) ? state : 'default';
  const tone = st === 'default' ? toneProp : 'neutral';
  if (arguments[0] && arguments[0].info === undefined && infoText) nextMajor('StatCard.info', 'без info сейчас ⓘ видна (true), в следующем major будет false (Figma Info = Off, 04.12) — задайте info явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
  // 08.12 (E-500): рост и падение различаются не только цветом Badge — у значения дельты знак («+4,2 %», «−1,3 %») или стрелка
  if (delta && deltaValue != null && typeof deltaValue === 'string' && (deltaTone === 'success' || deltaTone === 'danger') && !/[+\-−–↑↓▲▼]/.test(deltaValue)) devWarn('StatCard.deltaValue', `deltaTone="${deltaTone}" без знака в deltaValue («${deltaValue}»): рост и падение различаются только цветом — добавьте «+» / «−».`);
  const cls = cx('emcd-stat', tone !== 'neutral' && 'emcd-stat--' + tone, align === 'center' && 'emcd-stat--center', size === 's' && 'emcd-stat--s', ambientLight && 'emcd-stat--ambient', skeleton && 'emcd-stat--skeleton', st !== 'default' && st !== 'skeleton' && 'emcd-stat--' + st, className);
  if (skeleton) {
    const bones = size === 's' ? [72, 100, 16, 56] : [100, 140, 20, 80]; // 07.12 E-150: полосы как в Figma (S 72 · 100 · 56, M 100 · 140 · 80)
    return h('div', { className: cls, 'aria-busy': true, ...rest },
      h('div', { className: 'emcd-stat__label-row' }, h('span', { className: 'emcd-stat__bone', style: { width: bones[0], height: 12 } })),
      h('div', { className: 'emcd-stat__value-row' }, h('span', { className: 'emcd-stat__bone', style: { width: bones[1], height: bones[2] } })),
      // строки — как у Default (та же высота): дельта — только при delta, подвал — при showFooter
      delta && h('div', { className: 'emcd-stat__delta-row' }, h('span', { className: 'emcd-stat__bone', style: { width: bones[3], height: 12 } })),
      showFooter && footer != null && h('div', { className: 'emcd-stat__footer' }, footer));
  }
  return h('div', { className: cls, ...rest },
    h('div', { className: 'emcd-stat__label-row' }, h('span', { className: 'emcd-stat__label' }, label),
      info && infoText && h(Tooltip, { text: infoText }, h('button', { type: 'button', className: 'emcd-stat__info', 'aria-label': 'Что это' }, I.info()))),
    // ноль — «0» с единицей (значение); нет данных — «—» + «Нет данных», без дельты, единица остаётся; устарело — значение text/secondary + часы и давность;
    // ошибка — текст на месте значения и «Повторить» на месте дельты (высота плитки не прыгает)
    st === 'error' ? h('div', { className: 'emcd-stat__value-row', role: 'status' }, h('span', { className: 'emcd-stat__error' }, errorText))
      : h('div', { className: 'emcd-stat__value-row' }, h('span', { className: 'emcd-stat__value' }, st === 'no-data' ? DATA_DASH : bidiValue(value)), unit != null && h('span', { className: 'emcd-stat__unit' }, bidiValue(unit))),
    st === 'no-data' ? h('div', { className: 'emcd-stat__delta-row' }, h('span', { className: 'emcd-stat__caption' }, noDataText))
      : st === 'stale' ? (updated != null && h('div', { className: 'emcd-stat__delta-row' }, dataAge(updated)))
        : st === 'error' ? (onRetry && h('div', { className: 'emcd-stat__delta-row' }, h(Button, { type: 'link', size: 's', label: retryLabel, onClick: onRetry })))
          : delta && deltaValue != null && h('div', { className: 'emcd-stat__delta-row' },
            h(Badge, { size: 's', tone: DELTA_TONE[deltaTone] || 'neutral', label: deltaValue }), deltaCaption != null && h('span', { className: 'emcd-stat__caption' }, bidiValue(deltaCaption))),
    showFooter && footer != null && h('div', { className: 'emcd-stat__footer' }, footer),
    link && h(IconButton, { type: tone === 'danger' ? 'secondary' : 'tertiary', tone: tone === 'danger' ? 'danger' : 'default', size: 'xs', label: linkLabel, className: 'emcd-stat__link', icon: h(Icon, { name: 'chevron-right' }), onClick: onLink }));
}

const TIP_ARROW = h('svg', { className: 'emcd-tooltip__arrow', viewBox: '0 0 26 9', 'aria-hidden': true },
  h('path', { className: 'emcd-tooltip__arrow-fill', d: 'M0 -1.5V.5L10.6 7.9Q13 9.6 15.4 7.9L26 .5V-1.5Z' }),
  h('path', { className: 'emcd-tooltip__arrow-edge', d: 'M0 .5L10.6 7.9Q13 9.6 15.4 7.9L26 .5' }));
const TOOLTIP_WARM = 300; // мс: окно «между соседними — сразу» (контракт Tooltip)
let tooltipLeft = 0; // когда курсор ушёл с последнего триггера (общее на страницу)
/** Tooltip — подсказка к элементу на Web. С children — оборачивает триггер (наведение, фокус, Escape скрывает); без children — сам пузырь (макет). */
function Tooltip({ placement = 'top', tone = 'neutral', arrow = 'center', text, children, open, className, ...rest }) {
  const id = useId();
  const [hidden, setHidden] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [travel, setTravel] = React.useState(false);
  const travelCleanup = React.useRef(null);
  const anchorRef = React.useRef(null);
  const bubbleRef = React.useRef(null);
  // 08.12 (E-502): задержка показа по наведению — одно число, в контракте Tooltip: 500 мс; с соседнего триггера в пределах 300 мс — сразу (data-warm); фокус — сразу.
  // Задержка действует под классом emcd-fit (NM-26); без него показ мгновенный, как раньше.
  const [warm, setWarm] = React.useState(false);
  const visible = children != null && open !== false && !hidden && (open || hovered || focused);
  const stopTravel = () => { travelCleanup.current?.(); travelCleanup.current = null; setTravel(false); };
  const endHover = () => { stopTravel(); tooltipLeft = Date.now(); setHovered(false); };
  const dismiss = () => { stopTravel(); setHidden(true); };
  useIsoLayoutEffect(() => {
    if (!visible || !anchorRef.current || !bubbleRef.current) return undefined;
    return trackTooltip(anchorRef.current, bubbleRef.current, placement, arrow);
  }, [visible, placement, arrow, tone, className]);
  useIsoLayoutEffect(() => {
    if (!visible || !hovered || !anchorRef.current || !bubbleRef.current) return undefined;
    return trackHoveredTooltipEscape(anchorRef.current, bubbleRef.current, dismiss);
  }, [visible, hovered]);
  useIsoLayoutEffect(() => { if (open === false) { stopTravel(); setHovered(false); } }, [open]);
  React.useEffect(() => () => travelCleanup.current?.(), []);
  const bubble = h('span', { ref: bubbleRef, role: 'tooltip', id, className: cx('emcd-tooltip', 'emcd-tooltip--' + placement, tone === 'accent' && 'emcd-tooltip--accent', arrow !== 'center' && 'emcd-tooltip--arrow-' + arrow, className), ...rest }, h('span', { className: 'emcd-tooltip__text' }, text), TIP_ARROW);
  if (children == null) return bubble;
  // 08.12 (E-492): прежний aria-describedby триггера сохраняется, id подсказки добавляется; open=false — подсказки в DOM нет, ссылки на неё тоже
  const own = React.isValidElement(children) ? children.props['aria-describedby'] : undefined;
  const trigger = React.isValidElement(children) ? React.cloneElement(children, { 'aria-describedby': open === false ? own : [own, id].filter(Boolean).join(' ') }) : children;
  return h('span', { ref: anchorRef, className: 'emcd-tooltip-anchor', 'data-open': open ? '' : undefined, 'data-hidden': hidden ? '' : undefined, 'data-warm': warm ? '' : undefined,
    'data-hovering': hovered ? '' : undefined, 'data-hover-path': travel ? '' : undefined,
    onMouseEnter: () => {
      if (!hovered) setHidden(false);
      setWarm(!!travelCleanup.current || Date.now() - tooltipLeft < TOOLTIP_WARM);
      stopTravel();
      setHovered(true);
    },
    onKeyDown: (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented && visible && bubbleRef.current &&
          getComputedStyle(bubbleRef.current).visibility === 'visible') {
        e.preventDefault();
        dismiss();
      }
    },
    onMouseLeave: (e) => {
      if (visible && bubbleRef.current) {
        travelCleanup.current = followTooltipPointer(e.currentTarget, bubbleRef.current, e, endHover);
        if (travelCleanup.current) { setTravel(true); return; }
      }
      endHover();
    },
    onFocus: () => { if (!focused) setHidden(false); setFocused(true); },
    onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); },
  }, trigger, open === false ? null : bubble);
}

function TextDetails({ text, mode, className }) {
  const root = React.useRef(null);
  const id = useId();
  const [clipped, setClipped] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  useIsoLayoutEffect(() => {
    const box = root.current;
    if (!box) return undefined;
    const check = () => {
      const label = box.querySelector('.emcd-text-details__label');
      const next = label.scrollWidth > label.clientWidth || label.scrollHeight > label.clientHeight;
      setClipped(next);
      if (!next) setExpanded(false);
    };
    check();
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(check) : null;
    resize?.observe(box);
    document.fonts?.addEventListener('loadingdone', check);
    return () => { resize?.disconnect(); document.fonts?.removeEventListener('loadingdone', check); };
  }, [text, mode]);
  const label = cx(className, 'emcd-text-details__label');
  const value = h('bdi', { dir: bidiDir(text) }, text);
  return h('span', { ref: root, className: 'emcd-text-details' }, mode === 'tooltip'
    ? h(Tooltip, { text: h('bdi', { dir: bidiDir(text) }, text), open: clipped ? undefined : false },
      h('span', { className: label, tabIndex: clipped ? 0 : undefined, role: clipped ? 'group' : undefined, 'aria-label': clipped ? text : undefined }, value))
    : h(React.Fragment, null,
      clipped ? h('button', { type: 'button', className: label, 'aria-expanded': expanded, 'aria-controls': id, onClick: () => setExpanded(!expanded) }, value)
        : h('span', { className: label }, value),
      h('span', { id, className: 'emcd-text-details__expanded', hidden: !expanded }, value)));
}

const TOAST_GLYPH = { info: 'M12 11v5M12 7.8h.01', success: 'M8 12.3l2.8 2.8 5.2-5.6', warning: 'M12 7.5v5M12 16.2h.01', danger: 'M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6' };
/** Toast — отклик на действие, исчезает сам (duration, мс; без него — 5 с, с действием — 8 с; Danger — не закрывается сам; 0 — не закрывать; пауза — наведение и фокус). Card — Web; Informer — App сверху; Snack — App снизу (22.11, бывший Snack). Без onClose крестик скрывает сам Toast. */
function Toast({ layout = 'card', tone = 'info', title, showTitle = true, description, showDescription = true, actions = false, actionLabel = 'Открыть', onAction,
  close = true, onClose, closeLabel = 'Закрыть уведомление', icon = true, timer = false, duration, safeArea = true, open, wrapText = false, className, children, ...rest }) {
  const [shown, setShown] = React.useState(true);
  const visible = open ?? shown;
  // 08.12 (E-487, решение 6): без duration — 5 с, с действием — 8 с; Danger сам не закрывается (явный duration разрешён); duration=0 — не закрывать. Пауза — наведение и фокус внутри
  const auto = duration !== undefined ? Number(duration) || 0 : tone === 'danger' ? 0 : actions ? 8000 : 5000;
  if (tone === 'danger' && auto > 0) devWarn('Toast.duration', 'tone="danger" с duration: ошибка исчезнет сама — по контракту Danger закрывает пользователь.');
  const left = React.useRef(auto);
  const started = React.useRef(0);
  const tm = React.useRef(null);
  const hovered = React.useRef(false);
  const focused = React.useRef(false);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  const hide = React.useCallback(() => { setShown(false); if (closeRef.current) closeRef.current(); }, []);
  const start = React.useCallback(() => {
    if (!left.current || tm.current || hovered.current || focused.current) return;
    started.current = Date.now();
    tm.current = setTimeout(() => { tm.current = null; left.current = 0; hide(); }, left.current);
  }, [hide]);
  const pause = () => { if (!tm.current) return; clearTimeout(tm.current); tm.current = null; left.current = Math.max(0, left.current - (Date.now() - started.current)); };
  React.useEffect(() => {
    left.current = auto;
    if (visible) start();
    else { hovered.current = false; focused.current = false; }
    return () => { clearTimeout(tm.current); tm.current = null; };
  }, [visible, auto, start]);
  const hold = {
    onPointerEnter: (e) => { if (e.pointerType !== 'touch') { hovered.current = true; pause(); } },
    onPointerLeave: (e) => { if (e.pointerType !== 'touch') { hovered.current = false; start(); } },
    onFocus: () => { focused.current = true; pause(); },
    onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) { focused.current = false; start(); } },
  };
  if (!visible) return null;
  const urgent = tone === 'warning' || tone === 'danger';
  if (layout === 'snack') { // 22.11: Snack слит в Toast — тёмная плашка App у нижнего края, одна строка, линейная иконка, действие без крестика
    const ico = { info: I.info, neutral: I.info, success: I.checkCircle, warning: I.alertTriangle, danger: I.alertCircle }[tone] || I.info;
    return h('div', { role: urgent ? 'alert' : 'status', 'aria-live': urgent ? 'assertive' : 'polite',
      className: cx('emcd-toast', 'emcd-toast--snack', wrapText && 'emcd-toast--snack-wrap-text', tone !== 'info' && 'emcd-toast--' + tone, className), ...hold, ...rest },
    icon && h('span', { className: 'emcd-toast__snack-icon', 'aria-hidden': true }, ico()),
    h('p', { className: 'emcd-toast__title' }, title), children,
    actions && (actions === true ? h(Button, { type: 'link', size: 'm', label: actionLabel, onClick: onAction, className: 'emcd-toast__snack-action' }) : actions));
  }
  const card = layout !== 'informer';
  const btns = actions === true ? h(Button, { type: 'secondary', size: 's', label: actionLabel, onClick: onAction }) : actions || null;
  return h('div', { role: urgent ? 'alert' : 'status', 'aria-live': urgent ? 'assertive' : 'polite',
    className: cx('emcd-toast', !card && 'emcd-toast--informer', tone !== 'info' && 'emcd-toast--' + tone, !card && safeArea && 'emcd-toast--safe-area', className),
    style: timer && auto ? { '--emcd-toast-duration': auto + 'ms' } : undefined, ...hold, ...rest },
  card && icon && tone !== 'neutral' && h('span', { className: 'emcd-toast__icon' },
    h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('circle', { cx: 12, cy: 12, r: 12 }), h('path', { d: TOAST_GLYPH[tone] }))),
  h('div', { className: 'emcd-toast__content' },
    showTitle && title != null && h('p', { className: 'emcd-toast__title' }, title),
    card && showDescription && description != null && h('p', { className: 'emcd-toast__desc' }, description),
    children,
    card && btns && h('div', { className: 'emcd-toast__actions' }, btns)),
  (close || (card && timer)) && h('div', { className: 'emcd-toast__tools' },
    card && timer && h('svg', { className: 'emcd-toast__timer', viewBox: '0 0 16 16', 'aria-hidden': true }, h('circle', { cx: 8, cy: 8, r: 6 }), h('circle', { cx: 8, cy: 8, r: 6 })),
    close && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-toast__close', icon: CLOSE, onClick: hide })));
}

const SUGGEST_ICON = { neutral: I.info, accent: I.info, success: I.checkCircle, warning: I.alertTriangle, danger: I.alertCircle };
/** Suggest — сообщение внутри страницы (Card — в колонке; Strip — вверху на всю ширину). 0–2 кнопки; крестик скрывает. */
function Suggest({ layout = 'card', tone = 'neutral', title, showTitle = true, description, showDescription = true, showLeading, leading,
  primaryAction = true, primaryLabel = 'Подробнее', onPrimary, toned = false, actionType, secondaryAction = false, secondaryLabel = 'Позже', onSecondary,
  close = true, onClose, closeLabel = 'Скрыть', announce = true, wrapText = false, className, children, ...rest }) {
  const [shown, setShown] = React.useState(true);
  if (!shown) return null;
  const strip = layout === 'strip';
  // Strip (17.11, по продукту) — без иконки: левый блок только если явно передан leading или showLeading
  const lead = showLeading ?? (strip ? (toned || leading != null) : true);
  const act = actionType ?? (toned ? 'tertiary' : 'secondary'); // toned (04.12) — Tertiary S; умолчание для strip — NM-18
  const messageRole = announce ? (tone === 'warning' || tone === 'danger' ? 'alert' : 'status') : undefined;
  return h('section', { className: cx('emcd-suggest', strip && 'emcd-suggest--strip', toned && 'emcd-suggest--toned', tone !== 'neutral' && 'emcd-suggest--' + tone,
    !close && 'emcd-suggest--no-close', wrapText && 'emcd-suggest--wrap-text', className), ...rest },
    // Декор Expressive (01.12, legacy Banner 2.0): обводка цвета тона (decor/tint) + свечение снизу light/status/<тон> (decor/light); в Base не рисуется
    h('span', { className: 'emcd-suggest__decor', 'aria-hidden': true }, h('span', { className: 'emcd-suggest__light' })),
    lead && h('span', { className: 'emcd-suggest__leading' }, leading ?? (SUGGEST_ICON[tone] || I.info)()),
    h('div', { className: 'emcd-suggest__content' },
      h('div', { className: 'emcd-suggest__text', role: messageRole },
        showTitle && title != null && h('p', { className: 'emcd-suggest__title' }, title),
        showDescription && description != null && h('p', { className: 'emcd-suggest__desc' }, description), children),
      primaryAction && h('div', { className: 'emcd-suggest__actions' },
        // Действие (26.11, Figma): Secondary S у всех тонов — подложка нейтральная (surface/level-2), Primary внутри Suggest не используем
        h(Button, { type: act, size: 's', label: primaryLabel, onClick: onPrimary }),
        secondaryAction && h(Button, { type: 'tertiary', size: 's', label: secondaryLabel, onClick: onSecondary }))),
    close && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-suggest__close', icon: CLOSE, onClick: () => { setShown(false); if (onClose) onClose(); } }));
}

const TabsCtx = React.createContext(null);
/** Tab — вкладка Tabs. size: s | m | l | page (табы-заголовок страницы, было xl). counter — число в Counter (Neutral; counterTone accent / danger — только если требует действия).
 *  statusDot — точка статуса перед подписью (табы-фильтры по статусу), тон — statusTone. */
function Tab({ size, selected, value, label, children, counter, counterTone = 'neutral', icon, statusDot = false, statusTone = 'success', disabled, skeleton = false, onClick, className, ...rest }) {
  const ctx = React.useContext(TabsCtx);
  const sz = size ?? (ctx && ctx.size) ?? 'm';
  const sel = ctx && value !== undefined ? ctx.value === value : !!selected;
  // Roving tabindex (E-115): в группе фокусируема ровно одна вкладка — выбранная, а если она Disabled / Skeleton — первая доступная
  const stop = ctx && value !== undefined && ctx.focusValue !== undefined ? ctx.focusValue === value : sel;
  return h('button', { type: 'button', role: 'tab', 'aria-selected': sel, tabIndex: ctx ? (stop ? 0 : -1) : undefined, disabled: disabled || skeleton, 'aria-hidden': skeleton || undefined,
    className: cx('emcd-tab', sz !== 'm' && 'emcd-tab--' + sz, skeleton && 'emcd-tab--skeleton', className),
    onClick: (e) => { if (ctx && value !== undefined) ctx.select(value, e); if (onClick) onClick(e); }, ...rest },
  icon, statusDot && DOT(statusTone), h('span', { className: 'emcd-tab__label' }, label ?? children),
  counter != null && counter !== false && h(Counter, { size: sz === 'l' || sz === 'page' ? 'm' : 's', tone: counterTone, value: counter }),
  h('span', { className: 'emcd-tab__ring', 'aria-hidden': true }));
}
/** Tabs — бар вкладок (2–6). items: [{ value, label, counter, icon, disabled }] или дети Tab с value. Без value — неуправляемый (выбрана первая доступная: не Disabled и не Skeleton). */
function Tabs({ size = 'm', fill = false, items, value, defaultValue, onChange, label, children, className, ...rest }) {
  const kids = React.Children.toArray(children).filter(React.isValidElement);
  // E-115 (05.12): умолчание — первая доступная вкладка, а не первая по счёту (Disabled / Skeleton с клавиатуры не выбрать)
  const tabs = items ? items.map((it, i) => ({ value: it.value ?? i, on: !it.disabled && !it.skeleton })) : kids.map((k) => ({ value: k.props.value, on: !k.props.disabled && !k.props.skeleton }));
  const firstOn = tabs.find((t) => t.on);
  const first = firstOn ? firstOn.value : tabs[0] && tabs[0].value;
  const [cur, set] = useControllable(value, defaultValue ?? first, onChange);
  const focusValue = tabs.some((t) => t.on && t.value === cur) ? cur : firstOn ? firstOn.value : undefined;
  const ref = React.useRef(null);
  React.useEffect(() => { // выбранная вкладка — в зоне видимости при открытии
    const bar = ref.current; const el = bar && bar.querySelector('[aria-selected="true"]');
    if (el && (el.offsetLeft < bar.scrollLeft || el.offsetLeft + el.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = el.offsetLeft - 16;
  }, []);
  return h(TabsCtx.Provider, { value: { size, value: cur, focusValue, select: (v, e) => set(v, e) } },
    h('div', { ref, role: 'tablist', 'aria-label': label, className: cx('emcd-tabs', size !== 'm' && 'emcd-tabs--' + size, fill && 'emcd-tabs--fill', className), onKeyDown: (e) => rovingKeys(e, '[role="tab"]'), ...rest },
      items ? items.map((it, i) => h(Tab, { key: it.value ?? i, ...it, value: it.value ?? i })) : children));
}

const SegCtx = React.createContext(null);
/** Segment — сегмент Segmented. showLabel=false — только иконка, label уходит в aria-label. */
function Segment({ size, selected, value, tone, label, children, showLabel = true, icon, disabled, onClick, className, ...rest }) {
  const ctx = React.useContext(SegCtx);
  const sel = ctx && value !== undefined ? ctx.value === value : !!selected;
  const t = tone ?? (ctx && ctx.tone) ?? 'neutral';
  const text = label ?? children;
  return h('button', { type: 'button', role: 'radio', 'aria-checked': sel, tabIndex: ctx ? (sel ? 0 : -1) : undefined, disabled,
    'aria-label': showLabel ? undefined : (typeof text === 'string' ? text : undefined), title: showLabel ? undefined : (typeof text === 'string' ? text : undefined),
    className: cx('emcd-segment', t === 'accent' && 'emcd-segment--accent', !showLabel && 'emcd-segment--icon-only', className),
    onClick: (e) => { if (ctx && value !== undefined) ctx.select(value, e); if (onClick) onClick(e); }, ...rest },
  icon, showLabel && h('span', { className: 'emcd-segment__label' }, text));
}
/** Segmented — один из 2–4, применяется сразу. items: [{ value, label, icon, disabled }] или дети Segment. label — aria-label группы. */
function Segmented({ size = 's', items, value, defaultValue, onChange, tone = 'neutral', label, block = false, children, className, ...rest }) {
  pendingDefault('Segmented', arguments[0], 'size', 's', 'm');
  const kids = React.Children.toArray(children).filter(React.isValidElement);
  const first = items ? (items[0] && (items[0].value ?? 0)) : kids[0] && kids[0].props.value;
  const [cur, set] = useControllable(value, defaultValue ?? first, onChange);
  return h(SegCtx.Provider, { value: { value: cur, tone, select: (v, e) => set(v, e) } },
    h('div', { role: 'radiogroup', 'aria-label': label, className: cx('emcd-segmented', size !== 's' && 'emcd-segmented--' + size, block && 'emcd-segmented--block', className), onKeyDown: (e) => rovingKeys(e, '[role="radio"]'), ...rest },
      items ? items.map((it, i) => h(Segment, { key: it.value ?? i, ...it, value: it.value ?? i })) : children));
}

/** List item — строка списка. content: text-first | description-first | big-value | description-only; showDescription=false — без описания. href / onClick — строка открывает детали (Hover / Pressed). */
/** List item — строка списка. inset=false (19.11) — без боковых полей и мин. высоты: список внутри Card (край текста = край заголовка карточки; M в одну строку — 48). */
function ListItem({ size = 'l', content = 'text-first', label, description, showDescription = true, value, subvalue, leading, trailing, divider = false, inset = true, disabled = false, href, onClick, as, textDetails, className, children, ...rest }) {
  pendingDefault('ListItem', arguments[0], 'size', 'l', 'm');
  const interactive = !!(href || onClick);
  const tag = as ?? (href ? 'a' : onClick ? 'button' : 'div');
  const labelNode = (name) => !disabled && !interactive && tag !== 'a' && tag !== 'button' && textDetails && typeof name === 'string'
    ? h(TextDetails, { key: 'l', className: 'emcd-list-item__label', text: name, mode: textDetails })
    : h('span', { key: 'l', className: 'emcd-list-item__label' }, name);
  const L = label != null && labelNode(label);
  // showDescription=false (19.11) — строка из одного названия (во всех Content, кроме description-only)
  const D = showDescription && description != null && h('span', { key: 'd', className: 'emcd-list-item__desc' }, description);
  const body = content === 'description-first' ? [D, L]
    : content === 'big-value' ? [D, h('span', { key: 'v', className: 'emcd-list-item__value-row' }, h('span', { className: 'emcd-list-item__value' }, bidiValue(value ?? label)), subvalue != null && h('span', { className: 'emcd-list-item__subvalue' }, bidiValue(subvalue)))]
      : content === 'description-only' ? [labelNode(label ?? description)] : [L, D];
  // 08.12 (ит. 2, как Table row E-493): вложенное действие (кнопка, ссылка, Toggle в trailing, data-row-action) — своя зона: клик и Enter на нём строку не открывают.
  // Строка-контейнер (as="div" / "li") с onClick — в порядке Tab, Enter открывает (только с самой строки): так строка с вложенными действиями остаётся валидной разметкой.
  const box = typeof tag === 'string' && tag !== 'a' && tag !== 'button';
  const live = !disabled && (onClick || href);
  const click = live ? (e) => { if (!nestedActionGuard(e, 'ListItem') && onClick) onClick(e); } : undefined;
  return h(tag, { href: disabled ? undefined : href, onClick: click, type: tag === 'button' ? 'button' : undefined, disabled: tag === 'button' ? disabled : undefined,
    tabIndex: box && onClick && !disabled ? 0 : undefined, onKeyDown: box && onClick && !disabled ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onClick(e); } : undefined,
    'aria-disabled': tag !== 'button' && disabled ? true : undefined,
    className: cx('emcd-list-item', size === 'm' && 'emcd-list-item--m', content !== 'text-first' && 'emcd-list-item--' + content, interactive && 'emcd-list-item--interactive', divider && 'emcd-list-item--divider', !inset && 'emcd-list-item--flush', disabled && 'emcd-list-item--disabled', className), ...rest },
  leading != null && h('span', { className: 'emcd-list-item__leading' }, leading),
  h('span', { className: 'emcd-list-item__content' }, ...body, children),
  trailing != null && h('span', { className: 'emcd-list-item__trailing' }, bidiValue(trailing)));
}

/** Notification — запись в ленте. Состояние прочтения и удаление записи хранит вызывающий код. */
function Notification({ as = 'article', label, description, time, dateTime, leading, status = 'unread', actions = 'none',
  href, onOpen, onRead, onAction, onDismiss, actionLabel = 'Открыть', dismissLabel = 'Скрыть уведомление',
  unreadLabel = 'Непрочитано', className, ...rest }) {
  const id = useId();
  const unread = status === 'unread';
  const action = actions === 'action' || actions === 'both';
  const dismiss = actions === 'close' || actions === 'both';
  const target = href ? 'a' : onOpen || onRead ? 'button' : 'div';
  const interactive = target !== 'div';
  const open = e => {
    onOpen?.(e);
    if (!e.defaultPrevented && unread) onRead?.(e);
  };
  const namedBy = unread ? `${id}-label ${id}-unread` : `${id}-label`;
  const describedBy = [description && `${id}-description`, time && `${id}-time`].filter(Boolean).join(' ') || undefined;
  return h(as, { ...rest, className: cx('emcd-notification', unread && 'emcd-notification--unread', className) },
    h(target, { className: 'emcd-notification__main', href, type: target === 'button' ? 'button' : undefined,
      onClick: interactive ? open : undefined, 'aria-labelledby': interactive ? namedBy : undefined,
      'aria-describedby': interactive ? describedBy : undefined },
    leading != null && h('span', { className: 'emcd-notification__leading', 'aria-hidden': true }, leading),
    h('span', { className: 'emcd-notification__content' },
      h('span', { className: 'emcd-notification__label', id: `${id}-label` }, label),
      unread && h('span', { className: 'emcd-sr', id: `${id}-unread` }, unreadLabel),
      description && h('span', { className: 'emcd-notification__description', id: `${id}-description` }, description))),
    (time || unread || action || dismiss) && h('div', { className: cx('emcd-notification__end', actions === 'both' && 'emcd-notification__end--stacked') },
      (time || unread) && h('span', { className: 'emcd-notification__meta' },
        time && h('time', { id: `${id}-time`, dateTime }, time),
        unread && h('span', { className: 'emcd-notification__dot', 'aria-hidden': true })),
      (action || dismiss) && h('div', { className: 'emcd-notification__actions' },
        action && h(Button, { type: 'secondary', size: 's', label: actionLabel, onClick: onAction }),
        dismiss && h(IconButton, { type: 'link', size: 's', label: dismissLabel, icon: CLOSE, onClick: onDismiss }))));
}

const TX_TYPE = { withdrawal: [I.arrowUp, 'Вывод'], deposit: [I.arrowDown, 'Пополнение'], reward: [I.lightning, 'Начисление'], exchange: [I.exchange, 'Обмен'] };
const TX_STATUS = { completed: ['success', 'Выполнено'], pending: ['warning', 'В обработке'], failed: ['danger', 'Отклонено'] };
/** Transaction — операция в истории; нажимается вся строка / карточка (детали). layout: row — строка списка (Web, история); card — карточка App (date, asset, coin, value, ticker, label). Знак суммы — по Type и Status: «−» вывод, «+» пополнение и начисление; обмен и Failed — без знака.
 *  Completed (19.11) — статус не показываем: справа сумма и фиат «≈ $…» (fiat); Status — только у незавершённых (pending, failed). */
function Transaction({ layout = 'row', content, type = 'withdrawal', status = 'completed', label, description, date, asset, coin = 'btc', value, ticker, fiat, statusLabel, showLeading = true, explorerHref, explorerLabel = 'В Explorer', onExplorer, href, onClick, className, ...rest }) {
  // 03.12 (P2, шаг 5): content — строка основного майнинга 1:1 (Figma Content): accrual — тип / дата · «+сумма» / «≈ фиат»; payout — получатель / дата · сумма / Link «В Explorer»; wallet — прежняя строка (Type × Status).
  // Без content — прежний вид (Wallet); умолчание content="accrual" и showLeading=false — в следующем major (NM-12). См. docs/LESSONS.md#l-081
  pendingDefault('Transaction', arguments[0], 'content', 'wallet', 'accrual');
  if (content === 'accrual' || content === 'payout') return TxMining({ content, label, description, coin, value, ticker, fiat, showLeading: arguments[0].showLeading ?? false, explorerHref, explorerLabel, onExplorer, href, onClick, className, rest });
  const [icon, word] = TX_TYPE[type] || TX_TYPE.withdrawal;
  const [tone, stWord] = TX_STATUS[status] || TX_STATUS.completed;
  const sign = status === 'failed' || type === 'exchange' ? 'none' : type === 'withdrawal' ? 'negative' : 'positive';
  // Layout=Card (01.12, legacy App txn-card-history): сверху дата + Badge S статуса, посередине монета (Coin M 24) + название + сумма, снизу название операции
  if (layout === 'card') {
    const tag = href ? 'a' : 'button';
    // 08.12 (ит. 2): вложенное действие в карточке операции — своя зона (nestedActionGuard)
    return h(tag, { href, type: tag === 'button' ? 'button' : undefined, onClick: (e) => { if (!nestedActionGuard(e, 'Transaction') && onClick) onClick(e); }, className: cx('emcd-tx-card', 'emcd-tx--' + type, 'emcd-tx--' + status, className), ...rest },
      h('span', { className: 'emcd-tx-card__top' }, h('span', { className: 'emcd-tx-card__date' }, date ?? description), h(Badge, { size: 's', tone, label: statusLabel ?? stWord })),
      h('span', { className: 'emcd-tx-card__main' }, h(Coin, { coin, size: 'm' }), h('span', { className: 'emcd-tx-card__asset' }, asset ?? ticker),
        h('span', { className: 'emcd-tx-card__amount' }, h('span', { className: 'emcd-tx-card__value' }, (sign === 'negative' ? MINUS + ' ' : sign === 'positive' ? '+ ' : '') + (value ?? '')),
          ticker != null && h('span', { className: 'emcd-tx-card__ticker' }, ticker))),
      h('span', { className: 'emcd-tx-card__title' }, label ?? word));
  }
  return h(ListItem, { size: 'm', label: label ?? word, description, href, onClick: onClick ?? (href ? undefined : () => {}),
    className: cx('emcd-tx', 'emcd-tx--' + type, 'emcd-tx--' + status, className),
    leading: showLeading ? h('span', { className: 'emcd-tx__icon' }, icon()) : undefined,
    trailing: status === 'completed' ? h(Amount, { size: 'm', sign, value, ticker, fiat, showFiat: fiat != null, align: 'end' })
      : [h(Amount, { key: 'a', size: 'm', sign, value, ticker, showFiat: false, align: 'end' }), h(Status, { key: 's', size: 's', tone, label: statusLabel ?? stWord })], ...rest });
}

// Transaction · Content Accrual | Payout (03.12): _List row M; Icon (Coin XL 40) — showLeading, по умолчанию выкл.; Status у начислений и выплат не показываем. Детали — Sheet из Key-value row по нажатию на строку.
// 03.12 (решение координатора): ни одного вложенного интерактивного элемента. Есть ссылка «В Explorer» — строка обычный контейнер (не <a>, не <button>, без role / tabIndex);
// детали открывает явная цель — название строки как Link (href → <a>, только onClick → <button>). Ссылка: explorerHref → <a target=_blank>, только onExplorer → <button>. Одна цель — один элемент.
// Поведение href / onClick строки при ссылке «В Explorer» (раньше — вся строка) — запись NM-15 в docs/migration/next-major.md. См. docs/LESSONS.md#l-081
function TxMining({ content, label, description, coin, value, ticker, fiat, showLeading, explorerHref, explorerLabel, onExplorer, href, onClick, className, rest }) {
  const payout = content === 'payout';
  const hasLink = payout && !!(explorerHref || onExplorer);
  const link = hasLink ? h(explorerHref ? 'a' : 'button', { key: 'x', href: explorerHref, type: explorerHref ? undefined : 'button', target: explorerHref ? '_blank' : undefined, rel: explorerHref ? 'noopener noreferrer' : undefined,
    className: 'emcd-btn emcd-btn--link emcd-btn--s emcd-tx__explorer', onClick: onExplorer }, h('span', null, explorerLabel), h(Icon, { name: 'arrow-new-tab', size: 'sm' })) : null;
  const text = label ?? (payout ? 'Выплата' : 'Начисление');
  // При ссылке: название — единственная цель деталей (если есть href / onClick), иначе — текст
  const title = hasLink && (href || onClick) ? h(href ? 'a' : 'button', { href, type: href ? undefined : 'button', onClick, className: 'emcd-tx__details' }, text) : text;
  return h(ListItem, { size: 'm', label: title, description, href: hasLink ? undefined : href, as: hasLink ? 'div' : undefined,
    onClick: hasLink ? undefined : onClick ?? (href ? undefined : () => {}),
    className: cx('emcd-tx', 'emcd-tx--' + content, hasLink && 'emcd-tx--static', className),
    leading: showLeading ? h(Coin, { coin, size: 'xl' }) : undefined,
    trailing: [h(Amount, { key: 'a', size: 'm', sign: payout ? 'none' : 'positive', value, ticker, fiat: payout ? undefined : fiat, showFiat: !payout && fiat != null, align: 'end' }), link], ...rest });
}

const MenuCtx = React.createContext({ size: 'm', role: 'menu' });
/** Menu item — пункт меню. tone danger — разрушающее, последним после разделителя. selected — галочка (одиночный выбор); showSelection — глиф Checkbox (множественный). */
function MenuItem({ size, tone = 'default', label, description, leading, trailing, selected, defaultSelected = false, showSelection = false, disabled, role, onClick, className, children, ...rest }) {
  const ctx = React.useContext(MenuCtx);
  const sz = size ?? ctx.size;
  const [on, setOn] = React.useState(defaultSelected);
  const isOn = selected ?? on;
  const r = role ?? (ctx.role === 'listbox' ? 'option' : showSelection ? 'menuitemcheckbox' : 'menuitem');
  return h(r === 'option' ? 'div' : 'button', { type: r === 'option' ? undefined : 'button', role: r, disabled: r === 'option' ? undefined : disabled, 'aria-disabled': r === 'option' && disabled ? true : undefined,
    'aria-selected': r === 'option' ? !!isOn : undefined, 'aria-checked': r === 'menuitemcheckbox' ? !!isOn : undefined, tabIndex: r === 'option' ? -1 : undefined,
    className: cx('emcd-menu-item', sz === 'l' && 'emcd-menu-item--l', tone === 'danger' && 'emcd-menu-item--danger', className),
    onClick: (e) => { if (disabled) return; if (showSelection && selected === undefined) setOn(!on); if (onClick) onClick(e); }, ...rest },
  showSelection && h('span', { className: 'emcd-menu-item__box', 'aria-hidden': true }, I.check()),
  leading != null && h('span', { className: 'emcd-menu-item__leading' }, leading),
  h('span', { className: 'emcd-menu-item__content' }, h('span', { className: 'emcd-menu-item__label' }, label ?? children), description != null && h('span', { className: 'emcd-menu-item__desc' }, description)),
  trailing != null && h('span', { className: 'emcd-menu-item__trailing' }, trailing),
  !showSelection && isOn && h('span', { className: 'emcd-menu-item__check' }, I.check()));
}
/** Menu — всплывающий список. items: [{ label, description, leading, trailing, tone, disabled, selected, onClick } | { group: 'Подпись' } | { divider: true }] или дети. search — от 10 пунктов. */
const Menu = React.forwardRef(function Menu({ size = 'm', search = false, searchPlaceholder = 'Поиск', onSearch, items, role = 'menu', multiple = false, anchorRef, label, className, children, id, style, ...rest }, ref) {
  const root = React.useRef(null);
  React.useImperativeHandle(ref, () => root.current, []);
  useIsoLayoutEffect(() => {
    if (anchorRef?.current && root.current) return trackAnchoredMenu(anchorRef.current, root.current, { matchTriggerWidth: false });
    return undefined;
  }, [anchorRef]);
  const keys = (e) => {
    const list = [...e.currentTarget.querySelectorAll('.emcd-menu-item:not(:disabled)')];
    const i = list.indexOf(document.activeElement);
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step || !list.length) return;
    e.preventDefault(); list[(i + step + list.length) % list.length].focus();
  };
  return h(MenuCtx.Provider, { value: { size, role } },
    h('div', { ref: root, className: cx('emcd-menu', className), style: anchorRef ? { zIndex: 'var(--layer-dropdown, 1000)', ...style } : style, ...rest },
      search && h(Input, { placeholder: searchPlaceholder, 'aria-label': searchPlaceholder, leading: I.search(), onChange: onSearch ? (e) => onSearch(e.target.value, e) : undefined }),
      h('div', { id, role, 'aria-label': label, 'aria-multiselectable': role === 'listbox' && multiple ? true : undefined, className: 'emcd-menu__items', onKeyDown: role === 'menu' ? keys : undefined },
        items ? items.map((it, i) => it.divider ? h('hr', { key: i, className: 'emcd-menu__line', role: 'separator' })
          : it.group ? h('div', { key: i, className: 'emcd-menu__group', role: 'presentation' }, it.group)
            : h(MenuItem, { key: it.value ?? i, ...it })) : children)));
});

/** Select — поле выбора одного значения (5+ вариантов). options: [{ value, label, description, leading, disabled }]. Без value — неуправляемый. На Compact — Sheet (в продукте). */
function Select({ size = 'm', labelPosition = 'above', label, hint, error, state = 'default', placeholder = 'Выберите …', options = [], value, defaultValue, onChange, open, defaultOpen = false, onOpenChange,
  leading, menuSize = 'm', wrapText = false, className, ...rest }) {
  const id = useId();
  const [cur, setCur] = useControllable(value, defaultValue, onChange);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [active, setActive] = React.useState(-1);
  const root = React.useRef(null);
  const btn = React.useRef(null);
  const menu = React.useRef(null);
  const isError = state === 'error' || !!error;
  const blocked = state === 'disabled' || state === 'skeleton';
  const msg = error || hint;
  const sel = options.find((o) => o.value === cur);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  React.useEffect(() => {
    if (!isOpen) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [isOpen, setOpen]);
  useIsoLayoutEffect(() => {
    if (!isOpen || !btn.current || !menu.current) return undefined;
    return trackAnchoredMenu(btn.current, menu.current);
  }, [isOpen, blocked]);
  useIsoLayoutEffect(() => { if (isOpen) revealSelectOption(btn.current); }, [isOpen, active]);
  const openMenu = () => { setOpen(true); const i = options.indexOf(sel); setActive(i >= 0 ? i : enabled[0] ?? -1); };
  const choose = (o) => { if (o.disabled) return; setCur(o.value); setOpen(false); if (btn.current) btn.current.focus(); };
  const onKey = (e) => {
    if (blocked) return;
    if (!isOpen) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu(); } return; }
    if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); setOpen(false); return; } // E-124 (меню открыто — проверено выше): Escape закрывает только меню, не окно
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const k = enabled.indexOf(active); const n = enabled.length;
      setActive(enabled[(k + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]);
    } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); setActive(e.key === 'Home' ? enabled[0] : enabled[enabled.length - 1]); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active]) choose(options[active]); }
  };
  return h('div', { ref: root, className: cx('emcd-field', size !== 'm' && 'emcd-field--' + size, labelPosition === 'on-border' && label && 'emcd-field--on-border', isError && 'emcd-field--error', state === 'disabled' && 'emcd-field--disabled', state === 'skeleton' && 'emcd-field--skeleton', className), 'aria-hidden': state === 'skeleton' || undefined },
    label && h('span', { className: 'emcd-field__label', id: id + '-l' }, label),
    h('div', { className: cx('emcd-select', isOpen && 'emcd-select--open', wrapText && 'emcd-select--wrap-text') },
      h('button', { ref: btn, type: 'button', role: 'combobox', className: 'emcd-input emcd-select__trigger', disabled: blocked, 'aria-haspopup': 'listbox', 'aria-expanded': !!isOpen, 'aria-controls': id + '-lb',
        'aria-labelledby': label ? id + '-l ' + id + '-v' : undefined, 'aria-invalid': isError || undefined, 'aria-describedby': msg ? id + '-h' : undefined, 'aria-busy': state === 'loading' || undefined,
        'aria-activedescendant': isOpen && active >= 0 ? id + '-o' + active : undefined, onClick: () => (isOpen ? setOpen(false) : openMenu()), onKeyDown: onKey, ...rest },
      (sel && sel.leading) || leading ? h('span', { className: 'emcd-input__leading' }, (sel && sel.leading) || leading) : null,
      h('span', { id: id + '-v', className: cx('emcd-select__value', !sel && 'emcd-select__value--placeholder') }, sel ? sel.label : placeholder),
      state === 'loading' && SPINNER('emcd-field__spinner'),
      h('span', { className: 'emcd-select__chevron' }, I.chevronDown())),
      isOpen && !blocked && h(Menu, { ref: menu, size: menuSize, role: 'listbox', id: id + '-lb', label: typeof label === 'string' ? label : undefined, className: 'emcd-select__menu' },
        state === 'loading' ? h('div', { className: 'emcd-menu__empty' }, 'Загружаем варианты…')
          : options.map((o, i) => h(MenuItem, { key: o.value ?? i, id: id + '-o' + i, label: o.label, description: o.description, leading: o.leading, disabled: o.disabled, selected: o.value === cur,
            'data-active': i === active ? '' : undefined, onMouseDown: (e) => e.preventDefault(), onMouseEnter: () => setActive(i), onClick: () => choose(o) })))),
    msg && h('span', { className: 'emcd-field__row' }, h('span', { className: 'emcd-field__hint', id: id + '-h', role: isError ? 'alert' : undefined }, msg)));
}

const PASSWORD_RULES = [
  { label: 'Минимум 8 символов', test: (v) => v.length >= 8 },
  { label: 'Цифра', test: (v) => /\d/.test(v) },
  { label: 'Заглавная и строчная буквы', test: (v) => /\p{Lu}/u.test(v) && /\p{Ll}/u.test(v) },
  { label: 'Спецсимвол: ! @ # $ %', test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
];
/** Password field — поле пароля + «глаз» + требования (отмечаются по мере ввода). showRequirements=false — вход. Ошибку показывать после отправки, не на каждый символ. */
const PasswordField = React.forwardRef(function PasswordField({ label = 'Пароль', placeholder = 'Придумайте пароль', showRequirements = true, requirements = PASSWORD_RULES,
  state = 'default', error, hint, value, defaultValue = '', onChange, visible, defaultVisible = false, onVisibleChange, size = 'm', className, ...inputProps }, ref) {
  const [val, setVal] = useControllable(value, defaultValue, onChange ? (v, e) => onChange(e) : undefined);
  const [shown, setShown] = useControllable(visible, defaultVisible, onVisibleChange);
  const disabled = state === 'disabled';
  const v = String(val ?? '');
  return h('div', { className: cx('emcd-password', disabled && 'emcd-password--disabled', className) },
    h(Input, { ref, size, label, placeholder, state, error, hint, type: shown ? 'text' : 'password', autoComplete: showRequirements ? 'new-password' : 'current-password', value: v,
      onChange: (e) => setVal(e.target.value, e),
      trailing: h(IconButton, { type: 'link', size: 's', label: shown ? 'Скрыть пароль' : 'Показать пароль', 'aria-pressed': !!shown, disabled, icon: shown ? I.eyeOff() : I.eye(), onClick: (e) => { e.preventDefault(); setShown(!shown); } }),
      ...inputProps }),
    showRequirements && h('ul', { className: 'emcd-password__reqs', 'aria-label': 'Требования к паролю', 'aria-live': 'polite' },
      requirements.map((r, i) => { const met = !!r.test(v); return h('li', { key: i, className: cx('emcd-password__req', met && 'emcd-password__req--met') },
        met ? I.check() : I.minus(), h('span', null, r.label), h('span', { className: 'emcd-sr' }, met ? ' — выполнено' : ' — не выполнено')); })));
});

// ───────────── Пачка 3 — экраны майнинга (атомы, молекулы, организмы, конструкции) ─────────────
// @icons:begin — генерирует scripts/icons-code.mjs из icons/svg и icons/symbols/coin; не править руками.
// Иконки: имя → { viewBox, body } (обводка currentColor; logo-* — заливка currentColor). Монеты: тикер → { viewBox, body } (цвета Symbols).
const ICONS = {
  "sort": {"viewBox":"0 0 20 20","body":"<path d=\"M10.8333 13.3333L14.1667 16.6666L17.5 13.3333M14.1667 16.6666L14.1667 3.33331M9.16667 6.66665L5.83333 3.33331L2.5 6.66665M5.83333 3.33331L5.83333 16.6666\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "sort-line-down": {"viewBox":"0 0 20 20","body":"<path d=\"M9.16667 13.3333L5.83333 16.6666L2.5 13.3333M5.83333 16.6666L5.83334 3.33331M9.16666 3.33331H17.5M9.16666 6.66666H15M9.16666 9.99998H12.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "sort-line-up": {"viewBox":"0 0 20 20","body":"<path d=\"M9.16667 6.66665L5.83333 3.33331L2.5 6.66665M5.83333 3.33331L5.83334 16.6666M9.16666 9.99998H12.5M9.16666 13.3333H15M9.16666 16.6667H17.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "filter": {"viewBox":"0 0 20 20","body":"<path d=\"M8.33336 16.6667C8.33329 16.8215 8.37637 16.9733 8.45777 17.1051C8.53917 17.2368 8.65566 17.3433 8.79419 17.4125L10.4609 18.2458C10.5879 18.3093 10.7291 18.3393 10.8711 18.3329C11.013 18.3264 11.1509 18.2838 11.2717 18.2091C11.3925 18.1344 11.4922 18.03 11.5614 17.9059C11.6305 17.7818 11.6668 17.6421 11.6667 17.5V11.6667C11.6669 11.2537 11.8204 10.8554 12.0975 10.5492L18.1167 3.89167C18.2246 3.77213 18.2955 3.6239 18.3209 3.4649C18.3464 3.3059 18.3252 3.14294 18.2599 2.99573C18.1947 2.84851 18.0882 2.72335 17.9534 2.63538C17.8185 2.5474 17.661 2.50038 17.5 2.5H2.50003C2.33886 2.50006 2.18118 2.54685 2.04607 2.6347C1.91096 2.72255 1.80422 2.84769 1.73878 2.99497C1.67334 3.14225 1.65201 3.30534 1.67738 3.46449C1.70274 3.62364 1.77371 3.77203 1.88169 3.89167L7.90252 10.5492C8.17964 10.8554 8.33317 11.2537 8.33336 11.6667V16.6667Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "info": {"viewBox":"0 0 20 20","body":"<path d=\"M10 13.3334V10M10 6.66669H10.0083M18.3334 10C18.3334 14.6024 14.6024 18.3334 10 18.3334C5.39765 18.3334 1.66669 14.6024 1.66669 10C1.66669 5.39765 5.39765 1.66669 10 1.66669C14.6024 1.66669 18.3334 5.39765 18.3334 10Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-down": {"viewBox":"0 0 20 20","body":"<path d=\"M5 7.5L10 12.5L15 7.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-up": {"viewBox":"0 0 20 20","body":"<path d=\"M15 12.5L10 7.5L5 12.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-left": {"viewBox":"0 0 20 20","body":"<path d=\"M12.5 15L7.5 10L12.5 5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "chevron-right": {"viewBox":"0 0 20 20","body":"<path d=\"M7.5 15L12.5 10L7.5 5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "arrow-right": {"viewBox":"0 0 20 20","body":"<path d=\"M4.16666 10H15.8333M10 15.8333L15.8333 10L10 4.16667\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "arrow-left": {"viewBox":"0 0 20 20","body":"<path d=\"M9.99999 4.16667L4.16666 10L9.99999 15.8333M4.16666 10L15.8333 10\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "arrow-new-tab": {"viewBox":"0 0 20 20","body":"<path d=\"M17.5 7.5V2.5H12.5M17.5 2.5L8.33334 11.6667M15 10.8333V15.8333C15 16.2754 14.8244 16.6993 14.5118 17.0118C14.1993 17.3244 13.7754 17.5 13.3333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V6.66667C2.5 6.22464 2.67559 5.80072 2.98816 5.48816C3.30072 5.17559 3.72464 5 4.16667 5H9.16667\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "close": {"viewBox":"0 0 20 20","body":"<path d=\"M15 5L5 15M5 5L15 15\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "check": {"viewBox":"0 0 20 20","body":"<path d=\"M16.6666 5L7.49998 14.1667L3.33331 10\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "plus": {"viewBox":"0 0 20 20","body":"<path d=\"M4.16663 10H15.8333M9.99997 4.16669V15.8334\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "minus": {"viewBox":"0 0 20 20","body":"<path d=\"M4.16669 10H15.8334\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "menu": {"viewBox":"0 0 20 20","body":"<path d=\"M3.33331 4.16666H16.6666M3.33331 10H16.6666M3.33331 15.8333H16.6666\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "more-horizontal": {"viewBox":"0 0 20 20","body":"<path d=\"M10.8333 10C10.8333 10.4602 10.4602 10.8333 9.99997 10.8333C9.53974 10.8333 9.16664 10.4602 9.16664 10C9.16664 9.53977 9.53974 9.16667 9.99997 9.16667C10.4602 9.16667 10.8333 9.53977 10.8333 10ZM16.6666 10C16.6666 10.4602 16.2935 10.8333 15.8333 10.8333C15.3731 10.8333 15 10.4602 15 10C15 9.53977 15.3731 9.16667 15.8333 9.16667C16.2935 9.16667 16.6666 9.53977 16.6666 10ZM4.99998 10C4.99998 10.4602 4.62688 10.8333 4.16665 10.8333C3.70641 10.8333 3.33331 10.4602 3.33331 10C3.33331 9.53977 3.70641 9.16667 4.16665 9.16667C4.62688 9.16667 4.99998 9.53977 4.99998 10Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "more-vertical": {"viewBox":"0 0 20 20","body":"<path d=\"M10.8334 10C10.8334 10.4602 10.4603 10.8333 10 10.8333C9.53978 10.8333 9.16669 10.4602 9.16669 10C9.16669 9.53977 9.53978 9.16667 10 9.16667C10.4603 9.16667 10.8334 9.53977 10.8334 10ZM10.8334 4.16666C10.8334 4.6269 10.4603 4.99999 10 4.99999C9.53978 4.99999 9.16669 4.6269 9.16669 4.16666C9.16669 3.70642 9.53978 3.33333 10 3.33333C10.4603 3.33333 10.8334 3.70642 10.8334 4.16666ZM10.8334 15.8333C10.8334 16.2936 10.4603 16.6667 10 16.6667C9.53978 16.6667 9.16669 16.2936 9.16669 15.8333C9.16669 15.3731 9.53978 15 10 15C10.4603 15 10.8334 15.3731 10.8334 15.8333Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "dots-grid": {"viewBox":"0 0 20 20","body":"<path d=\"M10.8334 4.16667C10.8334 4.62691 10.4603 5 10 5C9.53978 5 9.16669 4.62691 9.16669 4.16667C9.16669 3.70643 9.53978 3.33334 10 3.33334C10.4603 3.33334 10.8334 3.70643 10.8334 4.16667ZM16.6667 4.16667C16.6667 4.62691 16.2936 5 15.8333 5C15.3731 5 15 4.62691 15 4.16667C15 3.70643 15.3731 3.33334 15.8333 3.33334C16.2936 3.33334 16.6667 3.70643 16.6667 4.16667ZM4.99998 4.16667C4.99998 4.62691 4.62688 5 4.16665 5C3.70641 5 3.33331 4.62691 3.33331 4.16667C3.33331 3.70643 3.70641 3.33334 4.16665 3.33334C4.62688 3.33334 4.99998 3.70643 4.99998 4.16667ZM10.8334 10C10.8334 10.4602 10.4603 10.8333 10 10.8333C9.53978 10.8333 9.16669 10.4602 9.16669 10C9.16669 9.53976 9.53978 9.16666 10 9.16666C10.4603 9.16666 10.8334 9.53976 10.8334 10ZM16.6667 10C16.6667 10.4602 16.2936 10.8333 15.8333 10.8333C15.3731 10.8333 15 10.4602 15 10C15 9.53976 15.3731 9.16666 15.8333 9.16666C16.2936 9.16666 16.6667 9.53976 16.6667 10ZM4.99998 10C4.99998 10.4602 4.62688 10.8333 4.16665 10.8333C3.70641 10.8333 3.33331 10.4602 3.33331 10C3.33331 9.53976 3.70641 9.16666 4.16665 9.16666C4.62688 9.16666 4.99998 9.53976 4.99998 10ZM10.8334 15.8333C10.8334 16.2936 10.4603 16.6667 10 16.6667C9.53978 16.6667 9.16669 16.2936 9.16669 15.8333C9.16669 15.3731 9.53978 15 10 15C10.4603 15 10.8334 15.3731 10.8334 15.8333ZM16.6667 15.8333C16.6667 16.2936 16.2936 16.6667 15.8333 16.6667C15.3731 16.6667 15 16.2936 15 15.8333C15 15.3731 15.3731 15 15.8333 15C16.2936 15 16.6667 15.3731 16.6667 15.8333ZM4.99998 15.8333C4.99998 16.2936 4.62688 16.6667 4.16665 16.6667C3.70641 16.6667 3.33331 16.2936 3.33331 15.8333C3.33331 15.3731 3.70641 15 4.16665 15C4.62688 15 4.99998 15.3731 4.99998 15.8333Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "search": {"viewBox":"0 0 20 20","body":"<path d=\"M17.5 17.5L13.8834 13.8833M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "calendar": {"viewBox":"0 0 20 20","body":"<path d=\"M6.66669 1.66669V4.16669M13.3333 1.66669V4.16669M2.5 7.50002H17.5M4.16667 2.50002H15.8333C16.7538 2.50002 17.5 3.24621 17.5 4.16669V15.8334C17.5 16.7538 16.7538 17.5 15.8333 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8334V4.16669C2.5 3.24621 3.24619 2.50002 4.16667 2.50002Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "list": {"viewBox":"0 0 20 20","body":"<path d=\"M2.5 4.16669H2.50833M2.5 10H2.50833M2.5 15.8334H2.50833M6.66669 4.16669H17.5M6.66669 10H17.5M6.66669 15.8334H17.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "folder": {"viewBox":"0 0 20 20","body":"<path d=\"M16.6667 16.6667C17.1087 16.6667 17.5326 16.4911 17.8452 16.1785C18.1578 15.866 18.3334 15.442 18.3334 15V6.66667C18.3334 6.22464 18.1578 5.80072 17.8452 5.48816C17.5326 5.17559 17.1087 5 16.6667 5H10.0834C9.80462 5.00273 9.52964 4.93551 9.2836 4.80448C9.03757 4.67346 8.82832 4.48281 8.67502 4.25L8.00002 3.25C7.84826 3.01956 7.64167 2.8304 7.39877 2.6995C7.15587 2.56859 6.88428 2.50005 6.60835 2.5H3.33335C2.89133 2.5 2.4674 2.67559 2.15484 2.98816C1.84228 3.30072 1.66669 3.72464 1.66669 4.16667V15C1.66669 15.442 1.84228 15.866 2.15484 16.1785C2.4674 16.4911 2.89133 16.6667 3.33335 16.6667H16.6667Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "folder-add": {"viewBox":"0 0 20 20","body":"<path d=\"M10 8.33333V13.3333M7.50002 10.8333H12.5M16.6667 16.6667C17.1087 16.6667 17.5326 16.4911 17.8452 16.1785C18.1578 15.866 18.3334 15.442 18.3334 15V6.66667C18.3334 6.22464 18.1578 5.80072 17.8452 5.48816C17.5326 5.17559 17.1087 5 16.6667 5H10.0834C9.80462 5.00273 9.52964 4.93551 9.2836 4.80448C9.03757 4.67346 8.82832 4.48281 8.67502 4.25L8.00002 3.25C7.84826 3.01956 7.64167 2.8304 7.39877 2.6995C7.15587 2.56859 6.88428 2.50005 6.60835 2.5H3.33335C2.89133 2.5 2.4674 2.67559 2.15484 2.98816C1.84228 3.30072 1.66669 3.72464 1.66669 4.16667V15C1.66669 15.442 1.84228 15.866 2.15484 16.1785C2.4674 16.4911 2.89133 16.6667 3.33335 16.6667H16.6667Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "tuning": {"viewBox":"0 0 20 20","body":"<path d=\"M8.33333 4.16667H2.5M10 15.8333H2.5M11.6667 2.5V5.83333M13.3333 14.1667V17.5M17.5 10H10M17.5 15.8333H13.3333M17.5 4.16667H11.6667M6.66669 8.33333V11.6667M6.66667 10H2.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "eye": {"viewBox":"0 0 20 20","body":"<path d=\"M1.71835 10.2901C1.6489 10.103 1.6489 9.89715 1.71835 9.71006C2.39476 8.06993 3.54294 6.66759 5.01732 5.6808C6.4917 4.69402 8.22588 4.16724 10 4.16724C11.7741 4.16724 13.5083 4.69402 14.9827 5.6808C16.4571 6.66759 17.6053 8.06993 18.2817 9.71006C18.3511 9.89715 18.3511 10.103 18.2817 10.2901C17.6053 11.9302 16.4571 13.3325 14.9827 14.3193C13.5083 15.3061 11.7741 15.8329 10 15.8329C8.22588 15.8329 6.4917 15.3061 5.01732 14.3193C3.54294 13.3325 2.39476 11.9302 1.71835 10.2901ZM12.5 10.0001C12.5 11.3808 11.3807 12.5001 10 12.5001C8.61929 12.5001 7.5 11.3808 7.5 10.0001C7.5 8.61934 8.61929 7.50005 10 7.50005C11.3807 7.50005 12.5 8.61934 12.5 10.0001Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "eye-off": {"viewBox":"0 0 20 20","body":"<path d=\"M8.94415 4.22997C10.8853 3.99863 12.8488 4.40898 14.5349 5.39834C16.2209 6.3877 17.5368 7.90169 18.2817 9.70913C18.3511 9.89623 18.3511 10.102 18.2817 10.2891C17.9754 11.0316 17.5707 11.7296 17.0783 12.3641M11.7367 11.7983C11.2652 12.2537 10.6336 12.5057 9.97815 12.5C9.32266 12.4943 8.69563 12.2314 8.23211 11.7678C7.76859 11.3043 7.50567 10.6773 7.49997 10.0218C7.49428 9.36631 7.74626 8.7348 8.20166 8.2633M14.5658 14.5825C13.4604 15.2373 12.2271 15.6466 10.9495 15.7828C9.6719 15.9189 8.37997 15.7787 7.16137 15.3715C5.94277 14.9644 4.82601 14.2999 3.88686 13.4231C2.94771 12.5463 2.20814 11.4778 1.71835 10.29C1.6489 10.1029 1.6489 9.89706 1.71835 9.70996C2.45721 7.91817 3.75724 6.41433 5.42335 5.42413M1.66669 1.66663L18.3334 18.3333\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "copy": {"viewBox":"0 0 20 20","body":"<path d=\"M3.33332 13.3333C2.41666 13.3333 1.66666 12.5833 1.66666 11.6667V3.33332C1.66666 2.41666 2.41666 1.66666 3.33332 1.66666H11.6667C12.5833 1.66666 13.3333 2.41666 13.3333 3.33332M8.33332 6.66666H16.6667C17.5871 6.66666 18.3333 7.41285 18.3333 8.33332V16.6667C18.3333 17.5871 17.5871 18.3333 16.6667 18.3333H8.33332C7.41285 18.3333 6.66666 17.5871 6.66666 16.6667V8.33332C6.66666 7.41285 7.41285 6.66666 8.33332 6.66666Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "link": {"viewBox":"0 0 20 20","body":"<path d=\"M8.33331 10.8333C8.69119 11.3118 9.14778 11.7077 9.6721 11.9941C10.1964 12.2806 10.7762 12.4509 11.3722 12.4936C11.9681 12.5363 12.5663 12.4503 13.1261 12.2415C13.6859 12.0327 14.1942 11.7059 14.6166 11.2833L17.1166 8.78335C17.8756 7.9975 18.2956 6.94499 18.2861 5.85251C18.2766 4.76002 17.8384 3.71497 17.0659 2.94243C16.2934 2.1699 15.2483 1.7317 14.1558 1.7222C13.0633 1.71271 12.0108 2.13269 11.225 2.89168L9.79165 4.31668M11.6666 9.16668C11.3088 8.68824 10.8522 8.29236 10.3279 8.0059C9.80353 7.71943 9.22373 7.54908 8.62777 7.5064C8.03182 7.46372 7.43366 7.54971 6.87386 7.75853C6.31406 7.96735 5.80572 8.29412 5.38332 8.71668L2.88332 11.2167C2.12432 12.0025 1.70435 13.055 1.71384 14.1475C1.72334 15.24 2.16154 16.2851 2.93407 17.0576C3.70661 17.8301 4.75166 18.2683 5.84415 18.2778C6.93663 18.2873 7.98914 17.8673 8.77498 17.1083L10.2 15.6833\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "refresh": {"viewBox":"0 0 20 20","body":"<path d=\"M2.5 10C2.5 8.01088 3.29018 6.10322 4.6967 4.6967C6.10322 3.29018 8.01088 2.5 10 2.5C12.0967 2.50789 14.1092 3.32602 15.6167 4.78333L17.5 6.66667M13.3333 6.66667H17.5L17.5 2.5M17.5 10C17.5 11.9891 16.7098 13.8968 15.3033 15.3033C13.8968 16.7098 11.9891 17.5 10 17.5C7.90329 17.4921 5.89081 16.674 4.38333 15.2167L2.5 13.3333M2.5 17.5V13.3333L6.66667 13.3333\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "chart-bar": {"viewBox":"0 0 20 20","body":"<path d=\"M5 15V12M10 15V5M15 15V9\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "file-excel": {"viewBox":"0 0 20 20","body":"<path d=\"M7.76603 8.53196L5.58663 11.4589M5.58585 8.53196L7.76525 11.4589M10.134 6.87165H17.0832M13.3206 3.37251V9.68007C13.3206 10.0751 13.6403 10.3948 14.0353 10.3948H17.0833M6.74531 13.834V14.491C6.74531 15.7409 7.53054 16.6303 8.78851 16.6303H15.0462C16.3042 16.6303 17.0814 15.7409 17.0814 14.491V5.50897C17.0814 4.25901 16.3042 3.36963 15.0462 3.36963H8.78851C7.53054 3.36963 6.74531 4.25901 6.74531 5.50897V6.16599M4.9534 6.16721H8.5454C9.80093 6.16721 10.5822 7.05339 10.5822 8.30815V11.6926C10.5822 12.9474 9.80093 13.8335 8.5454 13.8335H4.9534C3.69784 13.8335 2.91663 12.9474 2.91663 11.6926V8.30815C2.91663 7.05339 3.70105 6.16721 4.9534 6.16721Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "download": {"viewBox":"0 0 20 20","body":"<path d=\"M10 12.5V2.5M14.1666 8.33334L10 12.5L5.83331 8.33334M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "send": {"viewBox":"0 0 20 20","body":"<path d=\"M9.09462 10.9044C8.93536 10.7454 8.74555 10.6203 8.53665 10.5367L1.92831 7.88666C1.84941 7.855 1.78208 7.79996 1.73536 7.72893C1.68864 7.65791 1.66477 7.57428 1.66695 7.4893C1.66912 7.40431 1.69725 7.32202 1.74754 7.25347C1.79783 7.18493 1.86789 7.13341 1.94831 7.10583L17.7816 1.68916C17.8555 1.66249 17.9354 1.6574 18.012 1.67449C18.0886 1.69158 18.1588 1.73013 18.2143 1.78564C18.2698 1.84116 18.3084 1.91133 18.3255 1.98796C18.3426 2.06458 18.3375 2.14449 18.3108 2.21833L12.8941 18.0517C12.8666 18.1321 12.815 18.2021 12.7465 18.2524C12.678 18.3027 12.5957 18.3309 12.5107 18.333C12.4257 18.3352 12.3421 18.3113 12.271 18.2646C12.2 18.2179 12.145 18.1506 12.1133 18.0717L9.46331 11.4617C9.3793 11.2529 9.25388 11.0633 9.09462 10.9044ZM9.09462 10.9044L18.2116 1.78917\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "question": {"viewBox":"0 0 20 20","body":"<path d=\"M7.57501 7.50002C7.77093 6.94307 8.15764 6.47344 8.66664 6.17429C9.17564 5.87515 9.77409 5.7658 10.356 5.86561C10.9379 5.96542 11.4657 6.26795 11.8459 6.71962C12.2261 7.17129 12.4342 7.74295 12.4333 8.33335C12.4333 10 9.93335 10.8334 9.93335 10.8334M10 14.1667H10.0083M18.3334 10C18.3334 14.6024 14.6024 18.3334 10 18.3334C5.39765 18.3334 1.66669 14.6024 1.66669 10C1.66669 5.39765 5.39765 1.66669 10 1.66669C14.6024 1.66669 18.3334 5.39765 18.3334 10Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "lightning": {"viewBox":"0 0 20 20","body":"<path d=\"M13.2617 3.33334C13.356 3.06615 13.3567 2.77484 13.2637 2.50719C13.1707 2.23953 12.9896 2.0114 12.75 1.8602C12.5103 1.70901 12.2264 1.64371 11.9448 1.67501C11.6632 1.70632 11.4006 1.83237 11.2 2.03251L3.70002 9.53251C3.52514 9.70728 3.40601 9.92998 3.35771 10.1725C3.3094 10.4149 3.33409 10.6663 3.42864 10.8947C3.52319 11.1232 3.68337 11.3184 3.88891 11.4558C4.09444 11.5933 4.33611 11.6666 4.58335 11.6667H7.91835C7.98492 11.6668 8.05049 11.6828 8.10959 11.7134C8.16868 11.7441 8.21958 11.7884 8.25801 11.8428C8.29644 11.8971 8.3213 11.9599 8.33049 12.0258C8.33969 12.0917 8.33295 12.1589 8.31085 12.2217L6.73835 16.6667C6.64403 16.934 6.64334 17.2254 6.73642 17.4931C6.82949 17.7608 7.01079 17.989 7.25058 18.1401C7.49037 18.2913 7.7744 18.3564 8.05609 18.3249C8.33778 18.2934 8.60039 18.1671 8.80085 17.9667L16.3009 10.4667C16.4755 10.2918 16.5944 10.0691 16.6425 9.8267C16.6906 9.58429 16.6658 9.33306 16.5712 9.10475C16.4765 8.87644 16.3164 8.68131 16.1109 8.54401C15.9054 8.4067 15.6638 8.33339 15.4167 8.33334H12.0859C12.0191 8.33344 11.9533 8.3175 11.894 8.28688C11.8348 8.25625 11.7837 8.21183 11.7451 8.15736C11.7066 8.10289 11.6817 8.03995 11.6725 7.97385C11.6634 7.90774 11.6702 7.84041 11.6925 7.77751L13.2617 3.33334Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "trend-up": {"viewBox":"0 0 20 20","body":"<path d=\"M18.3333 10.8333V5.83331H13.3333M18.3333 5.83331L11.25 12.9166L7.08335 8.74998L1.66669 14.1666\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "settings": {"viewBox":"0 0 20 20","body":"<path d=\"M8.05918 3.44666C8.10509 2.96361 8.32945 2.51503 8.68843 2.18856C9.0474 1.86209 9.5152 1.68118 10.0004 1.68118C10.4857 1.68118 10.9535 1.86209 11.3124 2.18856C11.6714 2.51503 11.8958 2.96361 11.9417 3.44666C11.9693 3.75871 12.0716 4.05951 12.2401 4.32361C12.4086 4.58771 12.6382 4.80733 12.9096 4.96389C13.1809 5.12045 13.486 5.20933 13.7989 5.22301C14.1119 5.23669 14.4235 5.17477 14.7075 5.04249C15.1484 4.84231 15.6481 4.81334 16.1092 4.96123C16.5703 5.10912 16.9599 5.42329 17.2021 5.84258C17.4443 6.26188 17.5219 6.7563 17.4197 7.22964C17.3175 7.70297 17.0428 8.12134 16.6492 8.40333C16.3928 8.5832 16.1836 8.82217 16.0391 9.10001C15.8946 9.37786 15.8192 9.68642 15.8192 9.99958C15.8192 10.3127 15.8946 10.6213 16.0391 10.8991C16.1836 11.177 16.3928 11.416 16.6492 11.5958C17.0428 11.8778 17.3175 12.2962 17.4197 12.7695C17.5219 13.2429 17.4443 13.7373 17.2021 14.1566C16.9599 14.5759 16.5703 14.89 16.1092 15.0379C15.6481 15.1858 15.1484 15.1568 14.7075 14.9567C14.4235 14.8244 14.1119 14.7625 13.7989 14.7761C13.486 14.7898 13.1809 14.8787 12.9096 15.0353C12.6382 15.1918 12.4086 15.4114 12.2401 15.6755C12.0716 15.9396 11.9693 16.2404 11.9417 16.5525C11.8958 17.0355 11.6714 17.4841 11.3124 17.8106C10.9535 18.1371 10.4857 18.318 10.0004 18.318C9.5152 18.318 9.0474 18.1371 8.68843 17.8106C8.32945 17.4841 8.10509 17.0355 8.05918 16.5525C8.03163 16.2403 7.92926 15.9394 7.76073 15.6752C7.5922 15.411 7.36249 15.1913 7.09104 15.0348C6.81959 14.8782 6.5144 14.7893 6.20133 14.7757C5.88825 14.7621 5.57651 14.8242 5.29251 14.9567C4.85158 15.1568 4.35195 15.1858 3.89084 15.0379C3.42974 14.89 3.04015 14.5759 2.79791 14.1566C2.55567 13.7373 2.47811 13.2429 2.58031 12.7695C2.68251 12.2962 2.95718 11.8778 3.35084 11.5958C3.60719 11.416 3.81645 11.177 3.96092 10.8991C4.10538 10.6213 4.1808 10.3127 4.1808 9.99958C4.1808 9.68642 4.10538 9.37786 3.96092 9.10001C3.81645 8.82217 3.60719 8.5832 3.35084 8.40333C2.95773 8.1212 2.68355 7.70299 2.58159 7.22998C2.47964 6.75697 2.55718 6.26294 2.79916 5.84392C3.04114 5.4249 3.43027 5.11081 3.89092 4.96269C4.35157 4.81458 4.85083 4.84302 5.29168 5.04249C5.57564 5.17477 5.8873 5.23669 6.20026 5.22301C6.51322 5.20933 6.81829 5.12045 7.08962 4.96389C7.36096 4.80733 7.59059 4.58771 7.75906 4.32361C7.92754 4.05951 8.02991 3.75871 8.05751 3.44666M12.5 10C12.5 11.3807 11.3807 12.5 10 12.5C8.61929 12.5 7.5 11.3807 7.5 10C7.5 8.61929 8.61929 7.5 10 7.5C11.3807 7.5 12.5 8.61929 12.5 10Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "user": {"viewBox":"0 0 20 20","body":"<path d=\"M15.8334 17.5V15.8333C15.8334 14.9493 15.4822 14.1014 14.857 13.4763C14.2319 12.8512 13.3841 12.5 12.5 12.5H7.50002C6.61597 12.5 5.76812 12.8512 5.143 13.4763C4.51788 14.1014 4.16669 14.9493 4.16669 15.8333V17.5M13.3334 5.83333C13.3334 7.67428 11.841 9.16667 10 9.16667C8.15907 9.16667 6.66669 7.67428 6.66669 5.83333C6.66669 3.99238 8.15907 2.5 10 2.5C11.841 2.5 13.3334 3.99238 13.3334 5.83333Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "users": {"viewBox":"0 0 20 20","body":"<path d=\"M13.3334 17.5V15.8333C13.3334 14.9493 12.9822 14.1014 12.357 13.4763C11.7319 12.8512 10.8841 12.5 10 12.5H5.00002C4.11597 12.5 3.26812 12.8512 2.643 13.4763C2.01788 14.1014 1.66669 14.9493 1.66669 15.8333V17.5M13.3333 2.60666C14.0481 2.79197 14.6811 3.20938 15.133 3.79338C15.585 4.37738 15.8301 5.0949 15.8301 5.83333C15.8301 6.57175 15.585 7.28928 15.133 7.87327C14.6811 8.45727 14.0481 8.87468 13.3333 9.05999M18.3333 17.5V15.8333C18.3328 15.0948 18.0869 14.3773 17.6345 13.7936C17.182 13.2099 16.5484 12.793 15.8333 12.6083M10.8334 5.83333C10.8334 7.67428 9.34097 9.16667 7.50002 9.16667C5.65907 9.16667 4.16669 7.67428 4.16669 5.83333C4.16669 3.99238 5.65907 2.5 7.50002 2.5C9.34097 2.5 10.8334 3.99238 10.8334 5.83333Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "bell-notifications": {"viewBox":"0 0 20 20","body":"<path d=\"M8.55664 17.5C8.70293 17.7534 8.91332 17.9637 9.16668 18.11C9.42003 18.2563 9.70743 18.3333 9.99997 18.3333C10.2925 18.3333 10.5799 18.2563 10.8333 18.11C11.0866 17.9637 11.297 17.7534 11.4433 17.5M2.71833 12.7717C2.60947 12.891 2.53763 13.0394 2.51155 13.1988C2.48547 13.3582 2.50627 13.5217 2.57142 13.6695C2.63658 13.8173 2.74328 13.943 2.87855 14.0312C3.01381 14.1195 3.17182 14.1666 3.33333 14.1667H16.6667C16.8282 14.1667 16.9862 14.1199 17.1216 14.0318C17.2569 13.9437 17.3637 13.8181 17.4291 13.6704C17.4944 13.5228 17.5154 13.3593 17.4895 13.1998C17.4637 13.0404 17.392 12.892 17.2833 12.7725C16.175 11.63 15 10.4159 15 6.66669C15 5.3406 14.4732 4.06883 13.5355 3.13115C12.5979 2.19347 11.3261 1.66669 10 1.66669C8.67392 1.66669 7.40215 2.19347 6.46447 3.13115C5.52679 4.06883 5 5.3406 5 6.66669C5 10.4159 3.82417 11.63 2.71833 12.7717Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "calculator": {"viewBox":"0 0 20 20","body":"<path d=\"M6.66669 5.00002H13.3334M13.3333 11.6667V15M13.3333 8.33335H13.3416M10 8.33335H10.0083M6.66669 8.33335H6.67502M10 11.6667H10.0083M6.66669 11.6667H6.67502M10 15H10.0083M6.66669 15H6.67502M4.99998 1.66669H15C15.9205 1.66669 16.6666 2.41288 16.6666 3.33335V16.6667C16.6666 17.5872 15.9205 18.3334 15 18.3334H4.99998C4.07951 18.3334 3.33331 17.5872 3.33331 16.6667V3.33335C3.33331 2.41288 4.07951 1.66669 4.99998 1.66669Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "history": {"viewBox":"0 0 20 20","body":"<path d=\"M2.5 10C2.5 11.4834 2.93987 12.9334 3.76398 14.1668C4.58809 15.4001 5.75943 16.3614 7.12987 16.9291C8.50032 17.4968 10.0083 17.6453 11.4632 17.3559C12.918 17.0665 14.2544 16.3522 15.3033 15.3033C16.3522 14.2544 17.0665 12.918 17.3559 11.4632C17.6453 10.0083 17.4968 8.50032 16.9291 7.12987C16.3614 5.75943 15.4001 4.58809 14.1668 3.76398C12.9334 2.93987 11.4834 2.5 10 2.5C7.90329 2.50789 5.89081 3.32602 4.38333 4.78333L2.5 6.66667M6.66667 6.66667H2.5V2.5M10 5.83334V10L13.3333 11.6667\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "wallet": {"viewBox":"0 0 20 20","body":"<path d=\"M15.8333 5.83333V3.33333C15.8333 3.11232 15.7455 2.90036 15.5893 2.74408C15.433 2.5878 15.221 2.5 15 2.5H4.16667C3.72464 2.5 3.30072 2.67559 2.98816 2.98816C2.67559 3.30072 2.5 3.72464 2.5 4.16667M15.8333 5.83333H4.16667C3.72464 5.83333 3.30072 5.65774 2.98816 5.34518C2.67559 5.03262 2.5 4.60869 2.5 4.16667M15.8333 5.83333H16.6667C16.8877 5.83333 17.0996 5.92113 17.2559 6.07741C17.4122 6.23369 17.5 6.44565 17.5 6.66667V10M2.5 4.16667V15.8333C2.5 16.2754 2.67559 16.6993 2.98816 17.0118C3.30072 17.3244 3.72464 17.5 4.16667 17.5H16.6667C16.8877 17.5 17.0996 17.4122 17.2559 17.2559C17.4122 17.0996 17.5 16.8877 17.5 16.6667V13.3333M17.5 10H15C14.558 10 14.134 10.1756 13.8215 10.4882C13.5089 10.8007 13.3333 11.2246 13.3333 11.6667C13.3333 12.1087 13.5089 12.5326 13.8215 12.8452C14.134 13.1577 14.558 13.3333 15 13.3333H17.5M17.5 10C17.721 10 17.933 10.0878 18.0893 10.2441C18.2455 10.4004 18.3333 10.6123 18.3333 10.8333V12.5C18.3333 12.721 18.2455 12.933 18.0893 13.0893C17.933 13.2455 17.721 13.3333 17.5 13.3333\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "devices": {"viewBox":"0 0 20 20","body":"<path d=\"M15 6.66671V5.00004C15 4.55801 14.8244 4.13409 14.5119 3.82153C14.1993 3.50897 13.7754 3.33337 13.3334 3.33337H3.33335C2.89133 3.33337 2.4674 3.50897 2.15484 3.82153C1.84228 4.13409 1.66669 4.55801 1.66669 5.00004V10.8334C1.66669 11.2754 1.84228 11.6993 2.15484 12.0119C2.4674 12.3244 2.89133 12.5 3.33335 12.5H10M8.33331 15.8334V12.5334M5.83331 15.8334H9.99998M15 10H16.6666C17.5871 10 18.3333 10.7462 18.3333 11.6667V16.6667C18.3333 17.5872 17.5871 18.3334 16.6666 18.3334H15C14.0795 18.3334 13.3333 17.5872 13.3333 16.6667V11.6667C13.3333 10.7462 14.0795 10 15 10Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "card": {"viewBox":"0 0 20 20","body":"<path d=\"M1.875 8.125H18.125M5.625 12.5H8.75M4.475 3.125H15.525C16.961 3.125 18.125 4.289 18.125 5.725V14.275C18.125 15.711 16.961 16.875 15.525 16.875H4.475C3.039 16.875 1.875 15.711 1.875 14.275V5.725C1.875 4.289 3.039 3.125 4.475 3.125Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "mining-coin": {"viewBox":"0 0 20 20","body":"<path d=\"M13.1688 12.0907L9.99964 6.75388L6.83146 12.0907H13.1688ZM18.125 10C18.125 5.51236 14.4876 1.875 10 1.875C5.51236 1.875 1.875 5.51236 1.875 10C1.875 14.4876 5.51236 18.125 10 18.125C14.4876 18.125 18.125 14.4876 18.125 10Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "exchange": {"viewBox":"0 0 20 20","body":"<path d=\"M6.66665 9.16667L3.33331 5.83333L6.66665 2.5M3.33331 5.83333L16.6666 5.83334M13.3333 10.8333L16.6666 14.1667L13.3333 17.5M16.6666 14.1667L3.33331 14.1667\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "coinhold-coins": {"viewBox":"0 0 20 20","body":"<path d=\"M16.0938 10C16.0938 11.6822 13.3649 13.0469 9.99942 13.0469C6.6339 13.0469 3.90625 11.6822 3.90625 10M16.0938 4.92188V14.9637C16.0938 16.7103 13.3649 18.125 9.99942 18.125C6.6339 18.125 3.90625 16.7103 3.90625 14.9637V4.92188M16.0938 4.92188C16.0938 6.60403 13.3649 7.96875 9.99942 7.96875C6.6339 7.96875 3.90625 6.60403 3.90625 4.92188M16.0938 4.92188C16.0938 3.23973 13.3649 1.875 9.99942 1.875C6.6339 1.875 3.90625 3.23973 3.90625 4.92188\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "percentage": {"viewBox":"0 0 20 20","body":"<path d=\"M15.8333 4.16666L4.16666 15.8333M7.49998 5.41665C7.49998 6.56724 6.56724 7.49998 5.41665 7.49998C4.26605 7.49998 3.33331 6.56724 3.33331 5.41665C3.33331 4.26605 4.26605 3.33331 5.41665 3.33331C6.56724 3.33331 7.49998 4.26605 7.49998 5.41665ZM16.6667 14.5833C16.6667 15.7339 15.7339 16.6667 14.5833 16.6667C13.4327 16.6667 12.5 15.7339 12.5 14.5833C12.5 13.4327 13.4327 12.5 14.5833 12.5C15.7339 12.5 16.6667 13.4327 16.6667 14.5833Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "suitcase": {"viewBox":"0 0 20 20","body":"<path d=\"M13.3334 16.6666V3.33329C13.3334 2.89127 13.1578 2.46734 12.8452 2.15478C12.5326 1.84222 12.1087 1.66663 11.6667 1.66663H8.33335C7.89133 1.66663 7.4674 1.84222 7.15484 2.15478C6.84228 2.46734 6.66669 2.89127 6.66669 3.33329V16.6666M3.33335 4.99995H16.6667C17.5872 4.99995 18.3334 5.74615 18.3334 6.66662V15C18.3334 15.9204 17.5872 16.6666 16.6667 16.6666H3.33335C2.41288 16.6666 1.66669 15.9204 1.66669 15V6.66662C1.66669 5.74615 2.41288 4.99995 3.33335 4.99995Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "lock": {"viewBox":"0 0 20 20","body":"<path d=\"M5.83331 9.16663V5.83329C5.83331 4.72822 6.2723 3.66842 7.0537 2.88701C7.8351 2.10561 8.89491 1.66663 9.99998 1.66663C11.105 1.66663 12.1649 2.10561 12.9463 2.88701C13.7277 3.66842 14.1666 4.72822 14.1666 5.83329V9.16663M4.16667 9.16663H15.8333C16.7538 9.16663 17.5 9.91283 17.5 10.8333V16.6666C17.5 17.5871 16.7538 18.3333 15.8333 18.3333H4.16667C3.24619 18.3333 2.5 17.5871 2.5 16.6666V10.8333C2.5 9.91283 3.24619 9.16663 4.16667 9.16663Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "web": {"viewBox":"0 0 20 20","body":"<path d=\"M18.3334 9.99996C18.3334 14.6023 14.6024 18.3333 10 18.3333M18.3334 9.99996C18.3334 5.39759 14.6024 1.66663 10 1.66663M18.3334 9.99996H1.66669M10 18.3333C5.39765 18.3333 1.66669 14.6023 1.66669 9.99996M10 18.3333C7.86022 16.0865 6.66669 13.1027 6.66669 9.99996C6.66669 6.89724 7.86022 3.91342 10 1.66663M10 18.3333C12.1398 16.0865 13.3334 13.1027 13.3334 9.99996C13.3334 6.89724 12.1398 3.91342 10 1.66663M1.66669 9.99996C1.66669 5.39759 5.39765 1.66663 10 1.66663\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "gift": {"viewBox":"0 0 20 20","body":"<path d=\"M10 5.83335V17.5M10 5.83335C9.69856 4.59119 9.17953 3.52924 8.5106 2.78599C7.84168 2.04273 7.05389 1.65268 6.24999 1.66669C5.69746 1.66669 5.16755 1.88618 4.77685 2.27688C4.38615 2.66758 4.16666 3.19748 4.16666 3.75002C4.16666 4.30255 4.38615 4.83246 4.77685 5.22316C5.16755 5.61386 5.69746 5.83335 6.24999 5.83335M10 5.83335C10.3014 4.59119 10.8205 3.52924 11.4894 2.78599C12.1583 2.04273 12.9461 1.65268 13.75 1.66669C14.3025 1.66669 14.8324 1.88618 15.2231 2.27688C15.6138 2.66758 15.8333 3.19748 15.8333 3.75002C15.8333 4.30255 15.6138 4.83246 15.2231 5.22316C14.8324 5.61386 14.3025 5.83335 13.75 5.83335M16.6667 9.16669V15.8334C16.6667 16.2754 16.4911 16.6993 16.1785 17.0119C15.866 17.3244 15.442 17.5 15 17.5H5.00001C4.55798 17.5 4.13406 17.3244 3.8215 17.0119C3.50894 16.6993 3.33334 16.2754 3.33334 15.8334V9.16669M16.6667 9.16669C17.1269 9.16669 17.5 8.79359 17.5 8.33335V6.66668C17.5 6.20645 17.1269 5.83335 16.6667 5.83335H3.33333C2.8731 5.83335 2.5 6.20645 2.5 6.66668V8.33335C2.5 8.79359 2.87311 9.16669 3.33334 9.16669M16.6667 9.16669H3.33334\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "rocket": {"viewBox":"0 0 20 20","body":"<path d=\"M10 12.5V16.6667C10 16.6667 12.525 16.2084 13.3333 15C14.2333 13.65 13.3333 10.8334 13.3333 10.8334M10 12.5C11.1639 12.0571 12.2806 11.4987 13.3333 10.8334M10 12.5L7.5 10M7.5 10C7.94345 8.84957 8.50184 7.74676 9.16667 6.70838C10.1377 5.15587 11.4897 3.87758 13.0942 2.99512C14.6986 2.11266 16.5022 1.65535 18.3333 1.66671C18.3333 3.93338 17.6833 7.91671 13.3333 10.8334M7.5 10L3.33331 10C3.33331 10 3.79165 7.47505 4.99998 6.66671C6.34998 5.76671 9.16667 6.70838 9.16667 6.70838M3.74998 13.75C2.49998 14.8 2.08331 17.9167 2.08331 17.9167C2.08331 17.9167 5.19998 17.5 6.24998 16.25C6.84165 15.55 6.83331 14.475 6.17498 13.825C5.85107 13.5159 5.42439 13.3372 4.97683 13.3234C4.52928 13.3096 4.09238 13.4615 3.74998 13.75Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "home": {"viewBox":"0 0 20 20","body":"<path d=\"M12.5 17.9164V11.2498C12.5 11.0288 12.4122 10.8168 12.2559 10.6605C12.0996 10.5042 11.8877 10.4164 11.6667 10.4164H8.33333C8.11232 10.4164 7.90036 10.5042 7.74408 10.6605C7.5878 10.8168 7.5 11.0288 7.5 11.2498V17.9164M2.5 8.74978C2.49994 8.50734 2.55278 8.2678 2.65482 8.04788C2.75687 7.82796 2.90566 7.63295 3.09083 7.47645L8.92417 2.47728C9.22499 2.22304 9.60613 2.08355 10 2.08355C10.3939 2.08355 10.775 2.22304 11.0758 2.47728L16.9092 7.47645C17.0943 7.63295 17.2431 7.82796 17.3452 8.04788C17.4472 8.2678 17.5001 8.50734 17.5 8.74978V16.2498C17.5 16.6918 17.3244 17.1157 17.0118 17.4283C16.6993 17.7409 16.2754 17.9164 15.8333 17.9164H4.16667C3.72464 17.9164 3.30072 17.7409 2.98816 17.4283C2.67559 17.1157 2.5 16.6918 2.5 16.2498V8.74978Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "asic": {"viewBox":"0 0 20 20","body":"<path d=\"M4.17 2.5H15.83C16.7523 2.5 17.5 3.24766 17.5 4.17V7.5C17.5 8.42234 16.7523 9.17 15.83 9.17H4.17C3.24766 9.17 2.5 8.42234 2.5 7.5V4.17C2.5 3.24766 3.24766 2.5 4.17 2.5ZM3.75 12.5H10.42C11.1104 12.5 11.67 13.0596 11.67 13.75V16.25C11.67 16.9404 11.1104 17.5 10.42 17.5H3.75C3.05963 17.5 2.5 16.9404 2.5 16.25V13.75C2.5 13.0596 3.05963 12.5 3.75 12.5Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "qr-scan": {"viewBox":"0 0 20 20","body":"<path d=\"M14.1667 10V13.3333C14.1667 13.5543 14.0789 13.7663 13.9226 13.9226C13.7663 14.0789 13.5543 14.1667 13.3333 14.1667H10M14.1667 2.5H15.8333C16.2754 2.5 16.6993 2.67559 17.0118 2.98816C17.3244 3.30072 17.5 3.72464 17.5 4.16667V5.83333M14.1667 6.66666V5.83333M17.5 14.1667V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H14.1667M2.5 5.83333V4.16667C2.5 3.72464 2.67559 3.30072 2.98816 2.98816C3.30072 2.67559 3.72464 2.5 4.16667 2.5H5.83333M5.83334 14.1667H5.84168M5.83333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V14.1667M6.66668 5.83333H9.16668C9.62691 5.83333 10 6.20642 10 6.66666V9.16666C10 9.6269 9.62691 9.99999 9.16668 9.99999H6.66668C6.20644 9.99999 5.83334 9.6269 5.83334 9.16666V6.66666C5.83334 6.20642 6.20644 5.83333 6.66668 5.83333Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "edit": {"viewBox":"0 0 20 20","body":"<path d=\"M12.5 4.16666L15.8333 7.5M17.645 5.67667C18.0856 5.23619 18.3332 4.63872 18.3333 4.01571C18.3333 3.3927 18.0859 2.79518 17.6454 2.35459C17.205 1.91399 16.6075 1.66643 15.9845 1.66635C15.3615 1.66627 14.764 1.91369 14.3234 2.35417L3.20169 13.4783C3.00821 13.6713 2.86512 13.9088 2.78503 14.17L1.68419 17.7967C1.66266 17.8687 1.66103 17.9453 1.67949 18.0182C1.69794 18.0911 1.73579 18.1577 1.78902 18.2108C1.84225 18.264 1.90888 18.3017 1.98183 18.3201C2.05477 18.3384 2.13133 18.3367 2.20336 18.315L5.83086 17.215C6.09183 17.1356 6.32934 16.9934 6.52253 16.8008L17.645 5.67667Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "file-csv": {"viewBox":"0 0 20 20","body":"<path d=\"M4.0083 9.47557V5.59634C4.04152 4.2064 5.18289 3.0983 6.57605 3.10427L12.4016 3.10425C12.7829 3.10425 13.1477 3.25876 13.4114 3.5333L16.0004 6.22497C16.2502 6.48558 16.3904 6.83241 16.3904 7.19249V9.47557M12.2678 3.30881V5.41705C12.2678 6.41221 13.0745 7.21895 14.0697 7.21895H16.2087\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/><path d=\"M5.18667 16.8957C3.77453 16.8957 2.91669 15.9719 2.91669 14.4344C2.91669 12.9002 3.79103 11.973 5.16027 11.973C6.05111 11.973 6.74068 12.3689 7.06732 13.0552C7.13331 13.1806 7.1663 13.3093 7.1663 13.4281C7.1663 13.6887 6.99144 13.857 6.72749 13.857C6.50313 13.857 6.36125 13.758 6.25237 13.527C6.03461 13.042 5.64528 12.7979 5.17017 12.7979C4.41791 12.7979 3.9329 13.4281 3.9329 14.4311C3.9329 15.4473 4.41131 16.0742 5.17347 16.0742C5.67498 16.0742 6.05111 15.8465 6.26557 15.3681C6.36785 15.1437 6.49323 15.0547 6.70439 15.0547C6.98484 15.0547 7.1696 15.2328 7.1696 15.4968C7.1696 15.609 7.14321 15.7145 7.09372 15.83C6.79677 16.4899 6.0874 16.8957 5.18667 16.8957Z\" fill=\"currentColor\"/><path d=\"M10.0974 16.8957C9.11413 16.8957 8.48395 16.5031 8.29258 15.9818C8.25959 15.896 8.23979 15.8036 8.23979 15.7145C8.23979 15.4506 8.42126 15.2757 8.67861 15.2757C8.88318 15.2757 9.01845 15.3549 9.13723 15.5661C9.2923 15.929 9.66513 16.094 10.1204 16.094C10.655 16.094 11.0179 15.8366 11.0179 15.4869C11.0179 15.1734 10.7935 14.9953 10.1963 14.8732L9.69153 14.7742C8.7413 14.5861 8.27609 14.1308 8.27609 13.4215C8.27609 12.5504 9.03495 11.973 10.0941 11.973C10.9651 11.973 11.6217 12.3393 11.8328 12.9595C11.8559 13.0255 11.8691 13.0948 11.8691 13.1806C11.8691 13.4182 11.6976 13.5798 11.4435 13.5798C11.2191 13.5798 11.0806 13.4907 10.9684 13.2862C10.81 12.9265 10.5032 12.7781 10.0941 12.7781C9.60244 12.7781 9.2758 13.009 9.2758 13.3588C9.2758 13.6524 9.50346 13.8339 10.0677 13.9461L10.5692 14.0483C11.5788 14.2496 12.0143 14.6554 12.0143 15.378C12.0143 16.3084 11.2851 16.8957 10.0974 16.8957Z\" fill=\"currentColor\"/><path d=\"M14.9387 16.8792C14.5494 16.8792 14.3185 16.7077 14.1733 16.3018L12.8469 12.7418C12.8139 12.6494 12.7974 12.557 12.7974 12.4613C12.7974 12.1809 13.0086 11.9895 13.322 11.9895C13.5893 11.9895 13.7477 12.1116 13.8302 12.3821L14.9453 15.7904H14.9684L16.0803 12.3722C16.1628 12.105 16.3113 11.9895 16.5719 11.9895C16.8755 11.9895 17.0834 12.1776 17.0834 12.4481C17.0834 12.5372 17.0669 12.6263 17.0339 12.7154L15.7009 16.3051C15.5557 16.7077 15.3248 16.8792 14.9387 16.8792Z\" fill=\"currentColor\"/>"},
  "device-mobile": {"viewBox":"0 0 20 20","body":"<path d=\"M10 15H10.0083M5.83332 1.66663H14.1667C15.0871 1.66663 15.8333 2.41282 15.8333 3.33329V16.6666C15.8333 17.5871 15.0871 18.3333 14.1667 18.3333H5.83332C4.91285 18.3333 4.16666 17.5871 4.16666 16.6666V3.33329C4.16666 2.41282 4.91285 1.66663 5.83332 1.66663Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\" vector-effect=\"non-scaling-stroke\"/>"},
  "nav-card": {"viewBox":"0 0 20 20","body":"<path d=\"M5.45524 15.5311H14.6984C16.2299 15.5311 17.4714 14.2896 17.4714 12.7581V7.21224C17.4714 5.68078 16.2299 4.43929 14.6984 4.43929H5.45524C3.92378 4.43929 2.68229 5.68078 2.68229 7.21224V12.7581C2.68229 14.2896 3.92378 15.5311 5.45524 15.5311Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M5.45492 7.67496H8.22787\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-dashboard": {"viewBox":"0 0 20 20","body":"<path d=\"M6.6 15.9583C5.19167 15.9583 4.05 14.8167 4.05 13.4083V6.60834C4.05 5.20001 5.19167 4.05833 6.6 4.05833C8.00833 4.05833 9.15 5.20001 9.15 6.60833V13.4083C9.15 14.8167 8.00833 15.9583 6.6 15.9583Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"round\"/><path d=\"M13.6125 10.8583C12.3215 10.8583 11.275 9.8118 11.275 8.52083V6.39583C11.275 5.10487 12.3215 4.05833 13.6125 4.05833C14.9035 4.05833 15.95 5.10487 15.95 6.39584V8.52083C15.95 9.8118 14.9035 10.8583 13.6125 10.8583Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"round\"/><path d=\"M13.8249 17.6583V13.4083M15.95 15.5376L11.7 15.5376\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-earn": {"viewBox":"0 0 20 20","body":"<path d=\"M13.7498 8.63092L9.99986 8.63092L6.24993 8.63092L2.5 8.63092L4.70786 4.16666L7.35386 4.16666L9.99986 4.16666L12.6461 4.16666M7.35386 4.16666L6.24993 8.63092M12.6461 4.16666L15.2924 4.16666L17.4997 8.63092L13.7498 8.63092M12.6461 4.16666L13.7498 8.63092M10.0001 16.6667L2.50027 8.63094L17.5 8.63094L10.0001 16.6667Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"round\"/>"},
  "nav-exchange": {"viewBox":"0 0 20 20","body":"<path d=\"M14.689 17.084V11.7118V9.59867M8.06613 17.0839V8.70361M11.3779 17.0834V10.9412M4.6582 17.0834V12.2838\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M15.9055 3.33334L10.9242 8.25594L7.79153 5.12302L6.00142 6.91314L4.43507 8.47949L3.31624 9.59831M15.9055 6.46583V3.33334H12.8977\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-faq": {"viewBox":"0 0 20 20","body":"<path d=\"M9.24999 11.2599L9.25984 12.0099L10.7597 11.9902L10.7499 11.2402L9.99993 11.2501L9.24999 11.2599ZM11.1675 9.9065L10.8056 9.24952L10.796 9.255L11.1675 9.9065ZM7.4637 8.2865V9.0365H8.9637V8.2865H8.2137H7.4637ZM9.31673 13.7044C9.31673 14.1186 9.65252 14.4544 10.0667 14.4544C10.4809 14.4544 10.8167 14.1186 10.8167 13.7044H10.0667H9.31673ZM10.8167 13.6809C10.8167 13.2667 10.4809 12.9309 10.0667 12.9309C9.65252 12.9309 9.31673 13.2667 9.31673 13.6809H10.0667H10.8167ZM9.99993 11.2501L10.7499 11.2402C10.7486 11.1412 10.7766 11.0698 10.8935 10.9647C11.0466 10.8269 11.2404 10.7283 11.5391 10.558L11.1675 9.9065L10.796 9.255C10.5927 9.37091 10.1978 9.57281 9.89021 9.84955C9.54634 10.1589 9.24154 10.6163 9.24999 11.2599L9.99993 11.2501ZM11.1675 9.9065L11.5294 10.5634C12.3223 10.1266 12.944 9.36604 12.944 8.2865H12.194H11.444C11.444 8.69729 11.2371 9.01189 10.8056 9.24959L11.1675 9.9065ZM12.194 8.2865H12.944C12.944 6.76658 11.7141 5.54599 10.2043 5.54599V6.29599V7.04599C10.8885 7.04599 11.444 7.59784 11.444 8.2865H12.194ZM10.2043 6.29599V5.54599C8.68573 5.54599 7.4637 6.76798 7.4637 8.2865H8.2137H8.9637C8.9637 7.59643 9.51413 7.04599 10.2043 7.04599V6.29599ZM10.0667 13.7044H10.8167V13.6809H10.0667H9.31673V13.7044H10.0667Z\" fill=\"currentColor\"/><path d=\"M11.4504 3.06674C12.7008 3.32832 13.8572 3.9232 14.7971 4.78836C15.7371 5.65353 16.4255 6.75678 16.7896 7.98129C17.1537 9.20579 17.1798 10.506 16.8652 11.7441C16.5507 12.9823 15.9072 14.1123 15.0028 15.0146C14.0984 15.9168 12.9668 16.5577 11.728 16.8693C10.4891 17.181 9.18896 17.1518 7.96531 16.7848C6.74167 16.4178 5.64004 15.7268 4.77709 14.7848C3.91414 13.8429 3.32199 12.6851 3.06335 11.4341\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.93727 9.45636C3.06705 7.76992 3.79602 6.18559 4.99235 4.98989C6.18868 3.79418 7.77339 3.06604 9.45989 2.93713\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-home": {"viewBox":"0 0 20 20","body":"<path d=\"M3.75 8.74997L3.85112 8.79987C4.17091 8.95768 4.37337 9.28336 4.37337 9.63997V15.1469C4.37337 15.6643 4.7928 16.0837 5.31019 16.0837H14.6784C15.1958 16.0837 15.6152 15.6643 15.6152 15.1469V9.64463C15.6152 9.2856 15.8204 8.95815 16.1435 8.80158L16.25 8.74997\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M8.1209 15.6155V12.3366C8.1209 11.8192 8.54033 11.3998 9.05772 11.3998H10.9314C11.4488 11.3998 11.8682 11.8192 11.8682 12.3366V15.6155\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.91666 9.16656L9.31955 3.71404C9.66661 3.41849 10.176 3.41566 10.5263 3.70734L17.0833 9.16656\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-loan": {"viewBox":"0 0 20 20","body":"<path d=\"M9.9998 5.97204L9.9998 9.86093M9.9998 9.86093L9.9998 13.7498M9.9998 9.86093H13.8887M9.9998 9.86093H6.11091\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M11.4504 3.06677C12.7008 3.32835 13.8572 3.92323 14.7971 4.78839C15.7371 5.65356 16.4255 6.75681 16.7896 7.98132C17.1537 9.20582 17.1798 10.506 16.8652 11.7441C16.5507 12.9823 15.9072 14.1123 15.0028 15.0146C14.0984 15.9168 12.9668 16.5577 11.728 16.8694C10.4891 17.181 9.18896 17.1518 7.96531 16.7848C6.74167 16.4179 5.64004 15.7268 4.77709 14.7849C3.91414 13.8429 3.32199 12.6851 3.06335 11.4341\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.97154 9.11764C3.16595 7.56881 3.86654 6.12758 4.96442 5.01793C6.0623 3.90828 7.49599 3.19237 9.04265 2.98146\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-mining": {"viewBox":"0 0 20 20","body":"<circle cx=\"10.0412\" cy=\"10.0411\" r=\"6.66667\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M10.0407 3.37482C13.3957 3.37482 14.3626 6.58423 12.2778 8.37482\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M4.12354 13.1111C2.57881 10.1329 4.98267 7.79693 7.53205 8.82318\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M15.3979 14.0088C13.4009 16.7048 10.2465 15.5714 10.0486 12.8303\" stroke-width=\"1.5\" stroke=\"currentColor\"/><circle cx=\"2.5\" cy=\"2.5\" r=\"0.833333\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"2.5\" r=\"0.833333\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"0.833333\" fill=\"currentColor\"/><circle cx=\"2.5\" cy=\"17.5\" r=\"0.833333\" fill=\"currentColor\"/>"},
  "nav-p2p": {"viewBox":"0 0 20 20","body":"<path d=\"M4.58333 8.75008H10.0001L10 10.4168L15 6.36171L9.99997 2.91669L10 4.58342H5H2.5\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M17.5 11.25L10 11.25L10.0001 9.58336L5.00024 13.75L10 17.0833L10.0001 15.4166L12.9167 15.4167L15.8333 15.4166\" stroke-width=\"1.5\" stroke=\"currentColor\"/>"},
  "nav-referrals": {"viewBox":"0 0 20 20","body":"<path d=\"M8.9309 12.1596C9.40917 12.7515 10.0712 13.1724 10.8036 13.3163C11.5403 13.4611 12.2936 13.3126 12.8995 12.8752C13.504 12.4389 13.8865 11.7697 13.9997 11.0256C14.1126 10.2844 13.9538 9.51213 13.5728 8.85232\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M6.86151 13.8936C7.89711 15.0693 9.1153 15.9754 10.3796 16.4706C11.6452 16.9662 12.9379 17.0394 14.0651 16.5839C15.2015 16.1246 16.0263 15.1854 16.4674 13.9619C16.9046 12.7493 16.9524 11.3029 16.6553 9.81745C16.3575 8.32805 15.7198 6.8294 14.8272 5.50236C13.9351 4.17612 12.8135 3.05876 11.5892 2.3019C10.3681 1.54702 9.06096 1.16249 7.83333 1.27935C6.58565 1.39812 5.52819 2.02692 4.82225 3.06589\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.77081 8.13511L5.44279 8.92724L7.61944 7.1868L7.69176 9.97279L10.0196 11.5051L7.39236 12.4348L6.65442 15.1222L4.95835 12.9108L2.17439 13.0395L3.75345 10.7431L2.77081 8.13511Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/>"},
  "nav-soon": {"viewBox":"0 0 20 20","body":"<path d=\"M5.83333 13.3333L4.88095 13.6328L4.16667 16.1328L6.66667 15.4185L6.97282 14.4661\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M2.91632 9.16627L5.1179 7.16566L7.91679 6.66647\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M11.662 17.537L13.5483 15.4662L13.8045 12.5\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M12.9167 8.75C12.9167 9.44036 12.357 10 11.6667 10C10.9763 10 10.4167 9.44036 10.4167 8.75C10.4167 8.05964 10.9763 7.5 11.6667 7.5C12.357 7.5 12.9167 8.05964 12.9167 8.75Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/><path d=\"M8.12353 15.8039L4.58351 12.2639L6.49811 8.91341C7.10703 7.84781 7.85531 6.86814 8.72314 6.0003C10.6304 4.09305 13.2781 3.11818 15.9668 3.33325L16.9736 3.41379L17.0542 4.42079C17.2693 7.10939 16.2944 9.75709 14.3872 11.6643C13.5194 12.5322 12.5396 13.2805 11.474 13.8894L8.12353 15.8039Z\" stroke-width=\"1.5\" stroke=\"currentColor\" stroke-linejoin=\"round\"/>"},
  "nav-wallet": {"viewBox":"0 0 20 20","body":"<path d=\"M16.6663 12.9168H13.1356C11.985 12.9168 11.0522 11.984 11.0522 10.8334V9.01326C11.0522 7.86267 11.985 6.92993 13.1356 6.92993L16.6663 6.92993C17.1265 6.92993 17.4996 7.30303 17.4996 7.76326V12.0834C17.4996 12.5437 17.1265 12.9168 16.6663 12.9168Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2.76286 10.1535V6.25002C2.76286 5.09943 3.6956 4.16669 4.84619 4.16669H15.4164C16.567 4.16669 17.4997 5.09943 17.4997 6.25002V14.0573C17.4997 15.2078 16.567 16.1406 15.4164 16.1406H4.84619C3.6956 16.1406 2.76286 15.2078 2.76286 14.0572V10.1535Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M14.7694 9.90988C14.7694 10.4186 14.357 10.8309 13.8483 10.8309C13.3396 10.8309 12.9272 10.4186 12.9272 9.90988C12.9272 9.4012 13.3396 8.98883 13.8483 8.98883C14.357 8.98883 14.7694 9.4012 14.7694 9.90988Z\" fill=\"currentColor\"/>"},
  "logo-emcd": {"viewBox":"0 0 24 24","body":"<path d=\"M16.7539 21.1553H1.72949L2.99707 17.2539H18.0264L16.7539 21.1553Z\" fill=\"currentColor\"/><path d=\"M21.7344 5.74707H11.5557L10.2549 9.55664H16.8281L15.5059 13.458H8.92285L8.92188 13.4609H4.20215L7.97559 1.8457H23L21.7344 5.74707Z\" fill=\"currentColor\"/>"},
};
const COINS = {
  "alph": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-alph-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#232323\"/><path d=\"M10.0757 19.9267C10.0757 19.5923 10.3468 19.3212 10.6812 19.3212L13.3303 18.7914C13.6647 18.7914 13.9358 19.0625 13.9358 19.3969L14.0115 24.8464C14.0115 25.1808 13.7404 25.4519 13.406 25.4519L10.7569 26.0574C10.4225 26.0574 10.1514 25.7863 10.1514 25.4519L10.0757 19.9267Z\" fill=\"white\"/><path d=\"M10.3128 8.87492C10.1518 8.52489 10.3543 8.11549 10.7302 8.0311L13.6095 7.38475C13.8872 7.32242 14.1708 7.46186 14.291 7.71982L21.5578 23.3158C21.7235 23.6713 21.5126 24.0881 21.128 24.1652L18.1341 24.7657C17.8591 24.8208 17.5821 24.6799 17.4649 24.425L10.3128 8.87492Z\" fill=\"white\"/><path d=\"M17.8716 7.25713C17.8716 6.96681 18.0776 6.71735 18.3627 6.66252L21.0875 6.13853C21.4609 6.06671 21.8074 6.35286 21.8074 6.73314V12.1698C21.8074 12.4559 21.6071 12.703 21.3272 12.7622L18.6024 13.3386C18.2259 13.4183 17.8716 13.1311 17.8716 12.7462V7.25713Z\" fill=\"#FF3637\"/></g><defs><clipPath id=\"emcd-coin-alph-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "avax": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-avax-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#E84142\"/><path d=\"M20.8683 16.2419C21.3464 15.3985 22.118 15.3985 22.5961 16.2419L25.5737 21.5797C26.0518 22.4231 25.6606 23.1111 24.7043 23.1111H18.7058C17.7604 23.1111 17.3692 22.4231 17.8364 21.5797L20.8683 16.2419ZM15.1089 5.96589C15.587 5.1225 16.3477 5.1225 16.8258 5.96589L17.4887 7.18658L19.0535 9.99418C19.4339 10.7932 19.4339 11.7365 19.0535 12.5355L13.8048 21.8238C13.3267 22.5785 12.5334 23.0556 11.6532 23.1111H7.29559C6.3393 23.1111 5.94809 22.4342 6.42624 21.5797L15.1089 5.96589Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-avax-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "bel": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-bel-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#232323\"/><path d=\"M21.3629 3.43054C21.8195 3.75385 22.1177 4.18595 22.2576 4.72684C22.3122 4.93834 22.3494 5.13663 22.3692 5.3217C22.3731 5.35883 22.3873 5.39418 22.41 5.4239C22.4327 5.45362 22.4632 5.47657 22.4981 5.49024C23.6586 5.94465 24.3669 6.78407 24.623 8.00849C24.8354 9.02223 24.4942 10.1896 23.6035 10.7969C23.0615 11.1662 22.4468 11.3315 21.8065 11.4653C21.8 11.4666 21.794 11.4698 21.7893 11.4745C21.7846 11.4793 21.7814 11.4852 21.7801 11.4918C21.7788 11.4983 21.7794 11.505 21.7819 11.5112C21.7844 11.5174 21.7887 11.5227 21.7942 11.5264C22.2965 11.8856 22.6809 12.1687 22.9475 12.3758C23.2587 12.6181 23.6415 12.9632 24.0959 13.411C24.7018 14.0086 25.2248 14.6742 25.6649 15.4079C25.7739 15.5888 25.7252 15.745 25.593 15.9102C25.4335 16.1085 25.279 16.2118 25.3898 16.4803C25.593 16.9738 25.72 17.2867 25.7706 17.4189C26.322 18.8482 26.5134 20.2905 26.3448 21.7457C26.111 23.7608 25.0361 25.3479 23.3813 26.4831C21.8099 27.5615 20.0627 28.1961 18.1399 28.3866C17.1303 28.4869 16.1259 28.5183 15.1267 28.4808C13.8158 28.4318 12.5994 28.2398 11.4774 27.905C9.86635 27.4247 8.49156 26.5712 7.35306 25.3446C6.01683 23.9053 5.44537 22.1871 5.6387 20.1899C5.94991 16.9722 7.35141 14.3374 9.84322 12.2857C10.9828 11.3477 12.2221 10.6603 13.5611 10.2235C13.5947 10.2124 13.6253 10.1941 13.6509 10.1698C13.6765 10.1455 13.6963 10.1159 13.709 10.0831C13.861 9.6887 14.0304 9.31361 14.2171 8.95779C14.2477 8.89913 14.2725 8.77355 14.265 8.67854C14.1967 7.83471 14.2121 7.03743 14.3113 6.2867C14.3834 5.74086 14.5534 5.21347 14.8211 4.70453C15.482 3.49167 16.4644 2.77894 17.7681 2.56633C19.0515 2.35648 20.2497 2.64455 21.3629 3.43054ZM15.1003 9.4122C14.598 9.52897 14.3281 9.85972 14.2906 10.4045C14.3138 10.5719 14.3598 10.6945 14.4286 10.7721C13.9902 10.9473 13.5696 11.1188 13.167 11.2868C12.6476 11.5039 12.2381 11.698 11.9385 11.8693C10.3819 12.7599 9.11148 13.9532 8.12721 15.4492C6.95649 17.2288 6.38311 19.3968 6.47564 21.4912C6.49657 21.9517 6.61004 22.3942 6.81603 22.8189C7.01487 23.3245 7.19223 23.6916 7.34811 23.9202C8.33624 25.3727 9.66283 26.3861 11.3279 26.9606C12.6443 27.4145 13.9998 27.6367 15.3944 27.6274C16.5605 27.6191 17.339 27.599 17.7301 27.567C19.4684 27.4238 21.0729 26.9031 22.5435 26.0047C23.0585 25.6907 23.4931 25.3545 23.8473 24.9959C25.1339 23.6949 25.685 22.0624 25.5005 20.0982C25.3804 18.8209 25.0105 17.5995 24.3909 16.434C24.3716 16.3982 24.3342 16.3735 24.2785 16.3597C24.4195 16.2027 24.5669 16.049 24.7205 15.8987C24.8406 15.7808 24.9095 15.669 24.9271 15.5632C24.9574 15.382 24.9172 15.2118 24.8065 15.0526C24.7299 14.9436 24.4834 14.6318 24.067 14.1174C23.9712 13.9984 23.758 13.8662 23.6415 13.6935C23.6052 13.6396 23.5625 13.5936 23.5135 13.5556C23.4242 13.4873 23.3546 13.4239 23.3044 13.3655C22.983 12.9954 22.7013 12.7905 22.2353 12.4485C22.0784 12.3334 21.9341 12.2488 21.8024 12.1948C21.5755 12.1017 21.4152 12.0379 21.3216 12.0031C21.2378 11.9718 21.1781 11.8993 21.1423 11.7859C21.0073 11.3612 21.0073 10.9988 21.1423 10.6986C21.5609 10.6358 21.9484 10.554 22.3047 10.4532C22.9921 10.2582 23.5366 9.88891 23.7465 9.17095C23.8797 8.71599 23.8624 8.26213 23.6944 7.80938C23.3628 6.91543 22.7278 6.38254 21.7892 6.21069C21.7176 6.19747 21.6523 6.16359 21.5934 6.10906C21.5449 6.06445 21.5143 6.00359 21.5017 5.92648C21.478 5.78382 21.4725 5.64557 21.4852 5.51172C21.5358 4.92568 21.3397 4.47154 20.8969 4.14933C20.123 3.58586 19.2241 3.33304 18.2002 3.39088C17.4128 3.43549 16.7709 3.70814 16.2446 4.25343C15.49 5.03611 15.1102 5.98486 15.1053 7.09967C15.1009 8.02667 15.1055 8.73444 15.1193 9.223C15.1204 9.26321 15.1141 9.32627 15.1003 9.4122Z\" fill=\"#694B3E\"/><path d=\"M21.4849 5.51175C21.3053 5.46493 21.1356 5.51285 20.9759 5.65551C20.3557 6.20796 19.9454 6.88379 19.7449 7.68299C19.7405 7.70048 19.7414 7.71887 19.7473 7.73588C19.7533 7.7529 19.7641 7.7678 19.7784 7.77877C19.7927 7.78974 19.8099 7.79629 19.8278 7.79762C19.8458 7.79896 19.8638 7.79501 19.8796 7.78627C20.215 7.599 20.5788 7.50316 20.971 7.49875C21.6793 7.48994 22.029 7.85154 22.0202 8.58355C22.0164 8.87712 21.9048 9.09414 21.6856 9.23459C21.4703 9.37174 21.1626 9.52596 20.7628 9.69726C20.4532 9.82945 20.2266 10.05 20.0828 10.359C20.0305 10.4714 19.9492 10.5 19.8391 10.445C19.2046 10.1252 18.4098 9.75922 17.6249 9.52954C17.1308 9.38413 16.7576 9.27865 16.5054 9.21311C16.2806 9.15417 16.1242 9.14619 16.0361 9.18915C15.8865 9.26268 15.8229 9.4304 15.6965 9.54772L15.1 9.41222C15.1138 9.3263 15.1201 9.26323 15.119 9.22302C15.1052 8.73446 15.1006 8.02669 15.105 7.0997C15.1099 5.98488 15.4897 5.03613 16.2443 4.25345C16.7706 3.70816 17.4125 3.43552 18.1999 3.3909C19.2238 3.33307 20.1227 3.58588 20.8966 4.14935C21.3394 4.47157 21.5355 4.9257 21.4849 5.51175Z\" fill=\"#FCC17B\"/><path d=\"M21.4849 5.51173C21.4723 5.64557 21.4778 5.78382 21.5015 5.92648C21.5141 6.00359 21.5447 6.06445 21.5932 6.10907C21.6521 6.1636 21.7174 6.19747 21.789 6.21069C22.7275 6.38254 23.3626 6.91543 23.6942 7.80938C23.8622 8.26213 23.8795 8.71599 23.7462 9.17095C23.5364 9.88892 22.9919 10.2582 22.3045 10.4532C21.9482 10.554 21.5607 10.6358 21.1421 10.6986L19.6549 10.6416C19.0507 10.4681 18.4379 10.2747 17.8166 10.0616C17.452 9.93711 16.7453 9.76581 15.6966 9.5477C15.823 9.43038 15.8866 9.26266 16.0362 9.18913C16.1243 9.14616 16.2807 9.15415 16.5054 9.21309C16.7577 9.27863 17.1309 9.38411 17.6249 9.52952C18.4098 9.7592 19.2046 10.1252 19.8391 10.4449C19.9493 10.5 20.0305 10.4714 20.0829 10.359C20.2266 10.05 20.4533 9.82943 20.7628 9.69724C21.1627 9.52594 21.4703 9.37172 21.6857 9.23457C21.9049 9.09411 22.0165 8.8771 22.0203 8.58353C22.0291 7.85152 21.6794 7.48992 20.971 7.49873C20.5789 7.50314 20.2151 7.59897 19.8796 7.78625C19.8639 7.79499 19.8459 7.79893 19.8279 7.7976C19.8099 7.79627 19.7927 7.78972 19.7784 7.77875C19.7641 7.76778 19.7534 7.75287 19.7474 7.73586C19.7415 7.71884 19.7406 7.70046 19.745 7.68297C19.9455 6.88376 20.3558 6.20793 20.976 5.65548C21.1357 5.51283 21.3054 5.46491 21.4849 5.51173Z\" fill=\"#EEA45E\"/><path d=\"M15.1003 9.41219L15.6968 9.54769C16.7455 9.76581 17.4522 9.9371 17.8168 10.0616C18.4381 10.2747 19.0509 10.4681 19.6551 10.6416C19.5923 10.6664 19.5267 10.7509 19.4585 10.8952C19.4094 10.9988 19.3855 11.0894 19.3866 11.167C19.3899 11.3455 19.402 11.5231 19.4229 11.6999C19.4236 11.7062 19.4226 11.7125 19.4202 11.7183C19.4177 11.7241 19.4138 11.7292 19.4089 11.733C19.4039 11.7369 19.3981 11.7395 19.3918 11.7405C19.3856 11.7415 19.3793 11.7409 19.3734 11.7388C18.7135 11.508 18.0396 11.316 17.3516 11.1629C17.1809 11.1249 17.0162 11.0825 16.8576 11.0357C16.6373 10.9701 16.4731 10.9239 16.3652 10.8969C15.9609 10.7955 15.2694 10.6314 14.2906 10.4045C14.328 9.85972 14.5979 9.52896 15.1003 9.41219Z\" fill=\"#D14030\"/><path d=\"M19.6551 10.6415L21.1422 10.6985C21.0073 10.9987 21.0073 11.3611 21.1422 11.7858C21.178 11.8993 21.2378 11.9717 21.3215 12.0031C21.4152 12.0378 21.5754 12.1017 21.8024 12.1948C21.934 12.2487 22.0783 12.3333 22.2353 12.4484C22.7013 12.7904 22.983 12.9953 23.3044 13.3655C23.3545 13.4239 23.4242 13.4872 23.5134 13.5555C23.5624 13.5935 23.6051 13.6395 23.6415 13.6935C23.758 13.8662 23.9711 13.9984 24.067 14.1173C24.4834 14.6318 24.7299 14.9435 24.8064 15.0526C24.9171 15.2118 24.9573 15.382 24.927 15.5632C24.9094 15.6689 24.8406 15.7807 24.7205 15.8986C24.5668 16.049 24.4195 16.2026 24.2785 16.3596C24.1639 16.3541 24.0929 16.3233 24.0653 16.2671C23.4936 15.0873 22.6947 14.0804 21.6685 13.2465L21.1117 12.7351C20.9497 12.5858 20.9059 12.6147 20.9803 12.8218C21.0222 12.9375 21.0475 13.0105 21.0563 13.0408C21.123 13.2672 21.0894 13.2829 20.9555 13.0879C20.858 12.9458 20.7622 12.7334 20.6333 12.5963C20.348 12.2923 20.0092 12.1725 19.6171 12.2369C19.2536 11.9345 18.868 11.7315 18.4604 11.628C17.8044 11.4622 17.1498 11.2901 16.4965 11.1116C15.7777 10.915 15.0884 10.8018 14.4286 10.7721C14.3597 10.6944 14.3137 10.5718 14.2906 10.4044C15.2694 10.6313 15.9609 10.7955 16.3652 10.8968C16.4731 10.9238 16.6373 10.9701 16.8576 11.0356C17.0162 11.0824 17.1809 11.1248 17.3516 11.1628C18.0396 11.316 18.7135 11.5079 19.3734 11.7387C19.3793 11.7408 19.3856 11.7414 19.3918 11.7404C19.3981 11.7394 19.4039 11.7369 19.4089 11.733C19.4138 11.7291 19.4177 11.724 19.4202 11.7182C19.4226 11.7125 19.4236 11.7061 19.4229 11.6999C19.402 11.5231 19.3899 11.3454 19.3866 11.167C19.3855 11.0893 19.4094 10.9987 19.4585 10.8952C19.5267 10.7508 19.5923 10.6663 19.6551 10.6415Z\" fill=\"#B42C28\"/><path d=\"M19.6171 12.2369C19.8016 12.4303 19.9759 12.6663 20.1401 12.945C20.5956 13.7188 20.8765 14.4993 20.9828 15.2864C21.0307 15.6417 21.0759 15.9975 21.1183 16.3539C21.1662 16.7496 21.3876 16.6868 21.7115 16.6488C21.9247 16.624 22.1398 16.5855 22.3568 16.5331C22.592 17.0839 22.7558 17.6017 22.8484 18.0864C23.1474 19.6551 22.8563 21.0618 21.9751 22.3066C21.6765 22.7285 21.2968 23.124 20.8357 23.493C19.7887 24.3308 18.6108 24.8777 17.3021 25.1339C16.5635 25.2782 15.9281 25.3779 15.3961 25.4329C14.658 25.5089 13.921 25.4759 13.1852 25.3338C12.5528 25.2115 12.0673 25.0981 11.7286 24.9934C11.5011 24.9229 10.9475 24.7398 10.0679 24.444C9.37998 24.2132 8.61822 23.8353 7.78266 23.3104C7.78046 23.3088 7.66452 23.2237 7.43483 23.0551C7.23875 22.9108 7.03248 22.8321 6.81601 22.8189C6.61001 22.3942 6.49655 21.9516 6.47562 21.4912C6.38309 19.3967 6.95647 17.2288 8.12719 15.4492C9.11146 13.9532 10.3819 12.7599 11.9384 11.8693C12.2381 11.698 12.6476 11.5038 13.167 11.2868C13.5696 11.1188 13.9902 10.9472 14.4286 10.7721C15.0884 10.8018 15.7778 10.915 16.4966 11.1116C17.1498 11.2901 17.8044 11.4622 18.4604 11.628C18.868 11.7316 19.2536 11.9345 19.6171 12.2369ZM12.3234 21.1475C12.5085 21.0648 12.6771 21.1169 12.8439 21.2326C13.8905 21.9607 14.6833 22.5005 15.2226 22.8519C15.309 22.9086 15.3787 22.9406 15.4316 22.9477C15.4523 22.9505 15.4734 22.949 15.4936 22.9435C15.5137 22.9379 15.5325 22.9283 15.5489 22.9152C15.5653 22.9022 15.5788 22.886 15.5888 22.8676C15.5987 22.8492 15.6048 22.8289 15.6067 22.8081C15.6861 21.907 15.7343 20.9954 15.7513 20.0734C15.7541 19.917 15.7929 19.8043 15.8678 19.7355C15.9978 19.6165 16.0782 19.5452 16.1091 19.5215C17.1716 18.7047 17.7758 18.2417 17.9217 18.1327C18.0787 18.0153 18.2145 17.884 18.3291 17.7386C18.3362 17.7293 18.3414 17.7188 18.3443 17.7075C18.3472 17.6962 18.3478 17.6845 18.346 17.6729C18.3442 17.6614 18.3401 17.6504 18.3339 17.6405C18.3277 17.6306 18.3196 17.6221 18.3101 17.6155C18.1867 17.5301 18.0449 17.453 17.8846 17.3841C17.2071 17.0939 16.4453 16.7661 15.5993 16.401C15.417 16.3222 15.2832 16.166 15.1978 15.9325C14.7213 14.6222 14.4793 13.9571 14.4716 13.9372C14.411 13.7869 14.3137 13.7511 14.1799 13.8298C14.1292 13.8601 14.0854 13.8935 14.0485 13.9298C12.8831 15.0925 12.2199 15.751 12.0591 15.9052C11.9192 16.0407 11.7525 16.1173 11.5592 16.1349C10.2836 16.2528 9.49895 16.3249 9.20537 16.3514C9.06602 16.3641 9.01397 16.4384 9.04922 16.5745C9.05418 16.5926 9.07704 16.6428 9.1178 16.7248C9.44993 17.3896 9.76801 18.0522 10.0721 18.7127C10.1216 18.8195 10.1307 18.9388 10.0993 19.0704C9.738 20.5856 9.51272 21.5239 9.42349 21.8853C9.39099 22.0163 9.40091 22.1317 9.45323 22.2314C9.4659 22.2557 9.48545 22.2708 9.51189 22.2769C9.59947 22.2978 9.73497 22.2692 9.91838 22.1909C10.7732 21.828 11.5749 21.4801 12.3234 21.1475Z\" fill=\"#FCC17B\"/><path d=\"M21.6686 13.2465C21.6317 13.3253 21.6284 13.3941 21.6587 13.453C22.1159 14.3442 22.3951 15.2754 22.4965 16.2464C22.5086 16.3654 22.462 16.4609 22.3568 16.5331C22.1398 16.5854 21.9247 16.624 21.7116 16.6488C21.3877 16.6868 21.1663 16.7496 21.1184 16.3538C21.076 15.9975 21.0308 15.6416 20.9829 15.2864C20.8766 14.4993 20.5957 13.7188 20.1402 12.9449C19.976 12.6662 19.8017 12.4302 19.6172 12.2369C20.0093 12.1724 20.3481 12.2922 20.6334 12.5963C20.7623 12.7334 20.8581 12.9458 20.9556 13.0879C21.0895 13.2828 21.123 13.2671 21.0564 13.0408C21.0476 13.0105 21.0223 12.9375 20.9804 12.8218C20.906 12.6147 20.9498 12.5858 21.1118 12.7351L21.6686 13.2465Z\" fill=\"#D14030\"/><path d=\"M24.2784 16.3598C24.334 16.3735 24.3714 16.3983 24.3907 16.4341C25.0104 17.5996 25.3802 18.821 25.5003 20.0983C25.6848 22.0625 25.1337 23.695 23.8471 24.996C23.4929 25.3546 23.0583 25.6908 22.5433 26.0048C21.0727 26.9031 19.4682 27.4239 17.7299 27.5671C17.3389 27.5991 16.5603 27.6192 15.3943 27.6274C13.9996 27.6368 12.6441 27.4146 11.3277 26.9607C9.66267 26.3862 8.33607 25.3727 7.34794 23.9203C7.19206 23.6917 7.01471 23.3246 6.81587 22.819C7.03233 22.8322 7.23861 22.911 7.43469 23.0553C7.66437 23.2238 7.78032 23.3089 7.78252 23.3106C8.61808 23.8355 9.37983 24.2133 10.0678 24.4441C10.9474 24.7399 11.501 24.923 11.7284 24.9935C12.0672 25.0982 12.5527 25.2116 13.185 25.3339C13.9209 25.476 14.6579 25.5091 15.3959 25.4331C15.928 25.378 16.5633 25.2783 17.302 25.134C18.6107 24.8779 19.7885 24.3309 20.8356 23.4931C21.2966 23.1241 21.6764 22.7286 21.9749 22.3067C22.8562 21.0619 23.1473 19.6552 22.8482 18.0865C22.7557 17.6018 22.5918 17.0841 22.3566 16.5333C22.4618 16.4611 22.5084 16.3656 22.4963 16.2466C22.3949 15.2755 22.1157 14.3444 21.6585 13.4532C21.6282 13.3943 21.6315 13.3254 21.6684 13.2467C22.6945 14.0806 23.4935 15.0874 24.0652 16.2672C24.0927 16.3234 24.1638 16.3543 24.2784 16.3598Z\" fill=\"#EEA45E\"/><path d=\"M12.8439 21.2326C12.677 21.117 12.5084 21.0649 12.3234 21.1475C11.5748 21.4802 10.7732 21.828 9.91832 22.191C9.7349 22.2692 9.59941 22.2979 9.51183 22.2769C9.48539 22.2709 9.46584 22.2557 9.45317 22.2315C9.40084 22.1318 9.39093 22.0164 9.42343 21.8853C9.51266 21.524 9.73793 20.5857 10.0993 19.0705C10.1307 18.9388 10.1216 18.8196 10.072 18.7127C9.76795 18.0523 9.44986 17.3897 9.11773 16.7249C9.07697 16.6428 9.05412 16.5927 9.04916 16.5745C9.01391 16.4385 9.06596 16.3641 9.20531 16.3515C9.49889 16.325 10.2835 16.2529 11.5591 16.135C11.7525 16.1174 11.9191 16.0408 12.059 15.9053C12.2198 15.7511 12.883 15.0926 14.0485 13.9299C14.0854 13.8935 14.1292 13.8602 14.1798 13.8299C14.3137 13.7512 14.4109 13.787 14.4715 13.9373C14.4792 13.9571 14.7213 14.6222 15.1977 15.9326C15.2831 16.1661 15.4169 16.3223 15.5992 16.401C16.4453 16.7662 17.207 17.0939 17.8845 17.3842C18.0448 17.4531 18.1866 17.5302 18.31 17.6155C18.3196 17.6222 18.3277 17.6307 18.3339 17.6406C18.34 17.6505 18.3441 17.6615 18.3459 17.673C18.3477 17.6845 18.3471 17.6963 18.3442 17.7076C18.3413 17.7189 18.3361 17.7294 18.329 17.7387C18.2144 17.8841 18.0787 18.0154 17.9217 18.1327C17.7757 18.2418 17.1715 18.7048 16.109 19.5216C16.0782 19.5453 15.9977 19.6166 15.8678 19.7356C15.7929 19.8044 15.754 19.9171 15.7513 20.0735C15.7342 20.9955 15.686 21.9071 15.6067 22.8082C15.6048 22.829 15.5986 22.8492 15.5887 22.8677C15.5788 22.8861 15.5652 22.9023 15.5488 22.9153C15.5325 22.9283 15.5137 22.9379 15.4935 22.9435C15.4733 22.9491 15.4523 22.9506 15.4315 22.9478C15.3787 22.9407 15.309 22.9087 15.2225 22.852C14.6833 22.5006 13.8904 21.9608 12.8439 21.2326Z\" fill=\"#694B3E\"/></g><defs><clipPath id=\"emcd-coin-bel-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "btc": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-btc-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#FF8724\"/><path d=\"M16.8061 8.3457L16.2739 10.5771C16.6294 10.662 16.9871 10.7481 17.3354 10.8389L17.8637 8.62109L19.1889 8.9668L18.6469 11.2441C20.3201 11.8471 21.5436 12.7515 21.3032 14.4326C21.1291 15.6631 20.4766 16.2589 19.6108 16.4678C20.7998 17.1153 21.4049 18.1086 20.8286 19.8301C20.1132 21.9678 18.4135 22.1485 16.1538 21.7012L15.6059 24L14.2807 23.6543L14.8217 21.3857C14.4784 21.2966 14.1275 21.2022 13.7661 21.0996L13.2221 23.3789L11.8989 23.0332L12.4467 20.7295C12.1374 20.6466 11.8231 20.5587 11.5024 20.4746L9.77779 20.0244L10.436 18.4375C10.4503 18.4415 11.412 18.7094 11.3989 18.6895C11.7739 18.7865 11.9406 18.5309 12.0063 18.3604L12.8725 14.7256C12.9212 14.7378 12.969 14.7503 13.0131 14.7617C12.9604 14.7397 12.9124 14.7257 12.8754 14.7158L13.4936 12.1211C13.5098 11.8267 13.4126 11.4557 12.8764 11.3154C12.8944 11.3003 11.9168 11.0652 11.9135 11.0645L12.2661 9.58398L14.0932 10.0615L14.0922 10.0684C14.3669 10.1398 14.6497 10.2077 14.9379 10.2764L15.4819 8L16.8061 8.3457ZM14.2221 19.0889C15.1908 19.3251 18.179 20.2671 18.6206 18.5244C19.0813 16.7076 15.9762 16.2374 15.0073 16L14.2221 19.0889ZM15.1108 15.5752C15.8773 15.7958 18.2406 16.6962 18.6235 14.9248C19.0221 13.0773 16.5545 12.665 15.7875 12.4443L15.1108 15.5752Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-btc-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "bch": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-bch-2)\"><mask id=\"emcd-coin-bch-1\" style=\"mask-type:luminance\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"32\" height=\"32\"><path d=\"M32 0H0V32H32V0Z\" fill=\"white\"/></mask><g mask=\"url(#emcd-coin-bch-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#2FB459\"/><path d=\"M19.978 11.7776C19.3829 10.1762 17.7573 9.9846 15.8559 10.272L15.2608 8L13.8093 8.34217L14.3899 10.5595C14.2012 10.6074 14.0089 10.6553 13.8166 10.7032C13.6243 10.7511 13.432 10.799 13.2433 10.8469L12.6627 8.61591L11.2112 8.95808L11.8063 11.2301C11.5015 11.3122 11.1822 11.3944 10.8919 11.4628V11.4491L8.88889 11.9281L9.28078 13.4063C9.28078 13.4063 10.3403 13.1326 10.3258 13.16C10.9064 13.0231 11.1822 13.2968 11.3128 13.5706L11.995 16.1711L12.0238 16.1641C12.0684 16.1531 12.1066 16.1437 12.1547 16.1437L11.995 16.1848L12.9385 19.8255C12.953 20.0034 12.9239 20.3182 12.5175 20.414C12.5466 20.4277 11.458 20.6604 11.458 20.6604L11.6031 22.3849L13.49 21.9333C13.8384 21.8512 14.1867 21.769 14.5205 21.7006L15.1156 24L16.5671 23.6578L15.972 21.3721C16.2154 21.3229 16.4483 21.2689 16.6771 21.2157C16.8303 21.1802 16.9818 21.145 17.1332 21.1121L17.7283 23.3841L19.1797 23.0419L18.5846 20.7425C20.9795 20.0308 22.5326 19.0317 22.1697 16.787C21.8794 14.9803 20.8054 14.4055 19.3394 14.4192C20.0796 13.8033 20.4135 12.9547 19.978 11.7776ZM19.2379 17.1839C19.6501 18.7639 17.0532 19.3444 15.8671 19.6095C15.7586 19.6338 15.6617 19.6554 15.5802 19.6749L14.7819 16.6227C14.8928 16.5981 15.0291 16.5637 15.1844 16.5245C16.4118 16.2144 18.8256 15.6045 19.2379 17.1839ZM14.6546 15.1905C15.6361 14.9735 17.8272 14.4889 17.4525 13.0505C17.0568 11.558 14.9593 12.1337 13.9697 12.4054C13.8702 12.4326 13.7819 12.4569 13.7077 12.4756L14.4335 15.2404C14.497 15.2254 14.5714 15.2089 14.6546 15.1905Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"white\"/></g></g><defs><clipPath id=\"emcd-coin-bch-2\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "bonk": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-bonk-1)\"><path d=\"M21.0728 0.823049C23.2308 1.54467 25.1501 2.67656 26.8307 4.21872C26.8426 4.25002 26.8536 4.25955 26.8636 4.24732C28.0723 5.3704 29.0903 6.65392 29.9177 8.09787L30.025 8.29321C30.7301 9.5778 31.251 10.932 31.5877 12.3558C31.7211 12.9494 31.8258 13.5507 31.9017 14.1597C31.9298 14.3831 31.9508 14.6486 31.9648 14.9561C31.9655 14.9723 31.9726 14.9845 31.9859 14.9928L31.9783 15.0085C31.9737 15.018 31.9717 15.0286 31.9724 15.0392C32.0209 15.8893 32.0055 16.7364 31.926 17.5807C31.6918 19.8801 31.0013 22.0257 29.8545 24.0176C27.1226 28.7083 22.165 31.764 16.7173 31.9858C14.0349 32.0948 11.4962 31.5784 9.10116 30.4366C6.81693 29.347 4.8926 27.7872 3.32818 25.7572C1.68569 23.6262 0.644661 21.2221 0.205083 18.545C-0.0722621 16.8582 -0.0683052 15.1471 0.216953 13.4118C0.589624 11.1441 1.40781 9.05817 2.67151 7.15412C5.6133 2.72081 10.5996 0.0239086 15.9296 0.000166452C17.6674 -0.00774761 19.3818 0.266547 21.0728 0.823049ZM30.8797 16.0046C30.8797 14.0515 30.4951 12.1176 29.7477 10.3132C29.0003 8.50878 27.9048 6.86926 26.5238 5.48824C25.1428 4.10722 23.5034 3.01173 21.699 2.26433C19.8947 1.51692 17.9608 1.13224 16.0078 1.13224C12.0635 1.13224 8.28078 2.69914 5.49175 5.48824C2.70272 8.27734 1.13586 12.0602 1.13586 16.0046C1.13586 19.9489 2.70272 23.7318 5.49175 26.5209C8.28078 29.31 12.0635 30.8769 16.0078 30.8769C19.9521 30.8769 23.7348 29.31 26.5238 26.5209C29.3129 23.7318 30.8797 19.9489 30.8797 16.0046Z\" fill=\"#CD6800\"/><path d=\"M30.8797 16.0046C30.8797 19.9489 29.3129 23.7318 26.5238 26.5209C23.7348 29.31 19.9521 30.8769 16.0078 30.8769C12.0635 30.8769 8.28077 29.31 5.49174 26.5209C2.70272 23.7318 1.13586 19.9489 1.13586 16.0046C1.13586 12.0602 2.70272 8.27734 5.49174 5.48824C8.28077 2.69914 12.0635 1.13224 16.0078 1.13224C17.9608 1.13224 19.8947 1.51692 21.699 2.26433C23.5034 3.01173 25.1428 4.10722 26.5238 5.48824C27.9048 6.86927 29.0003 8.50878 29.7477 10.3132C30.4951 12.1176 30.8797 14.0515 30.8797 16.0046ZM30.6466 16.0062C30.6466 14.0839 30.268 12.1805 29.5324 10.4046C28.7968 8.6287 27.7187 7.01506 26.3595 5.65584C25.0003 4.29661 23.3867 3.21841 21.6108 2.4828C19.835 1.7472 17.9316 1.36858 16.0094 1.36858C12.1274 1.36858 8.40434 2.91075 5.65933 5.65584C2.91432 8.40092 1.37219 12.124 1.37219 16.0062C1.37219 19.8883 2.91432 23.6114 5.65933 26.3565C8.40434 29.1016 12.1274 30.6438 16.0094 30.6438C19.8914 30.6438 23.6145 29.1016 26.3595 26.3565C29.1045 23.6114 30.6466 19.8883 30.6466 16.0062Z\" fill=\"#3F2300\"/><path d=\"M30.6466 16.0062C30.6466 19.8883 29.1045 23.6114 26.3595 26.3565C23.6145 29.1016 19.8915 30.6438 16.0094 30.6438C12.1274 30.6438 8.40437 29.1016 5.65936 26.3565C2.91435 23.6114 1.37222 19.8883 1.37222 16.0062C1.37222 12.124 2.91435 8.40091 5.65936 5.65583C8.40437 2.91075 12.1274 1.36858 16.0094 1.36858C17.9316 1.36858 19.835 1.74719 21.6108 2.4828C23.3867 3.21841 25.0003 4.2966 26.3595 5.65583C27.7187 7.01506 28.7969 8.62869 29.5324 10.4046C30.268 12.1805 30.6466 14.0839 30.6466 16.0062ZM9.32942 9.32923C8.32148 10.2708 7.46732 11.4784 7.05455 12.7913C6.9326 13.1791 6.78997 13.6131 6.62666 14.0933C6.48529 14.5092 6.24571 14.8581 5.90794 15.1401C5.45361 15.5195 4.87734 15.9662 4.44297 16.481C3.81922 17.2197 3.47335 18.1257 3.41885 19.0846C3.36489 20.0305 3.62497 21.0309 4.20987 21.7863C4.89694 22.6738 5.86063 23.0997 7.10095 23.0641C7.12253 23.0634 7.14356 23.0703 7.1603 23.0835C7.61193 23.4423 7.97345 23.7294 8.3749 24.1589C8.72131 24.5287 9.07006 24.8976 9.42115 25.2656C10.1674 26.047 10.9881 26.7193 11.9906 26.9637C12.6327 27.1206 13.3133 27.1628 14.0324 27.0905C15.322 26.961 16.5967 26.7209 17.8564 26.3702C18.6232 26.1565 19.3975 26.0151 20.1572 25.7939C20.7036 25.6345 21.4311 25.362 22.3398 24.9764C23.6909 24.4028 24.9465 23.4995 25.8584 22.3292C26.1368 21.9716 26.405 21.5469 26.6629 21.0552C26.9273 20.5508 27.1386 20.0945 27.2969 19.6862C27.7509 18.5124 27.9392 17.2681 27.8619 15.9533C27.827 15.3615 27.7798 14.9212 27.7205 14.6324C27.4842 13.4852 27.3313 12.7386 27.2618 12.3925C27.16 11.8878 27.0354 11.3851 26.8879 10.8843C26.6746 10.1602 26.4581 9.41376 26.2383 8.64502C26.2109 8.54933 26.1706 8.42235 26.1174 8.26406C26.0785 8.14823 26.0451 8.01963 26.017 7.87825C25.9278 7.42859 25.7737 7.04458 25.5546 6.72622C25.1542 6.14453 24.6111 5.86826 23.9251 5.8974C23.2323 5.92708 22.54 6.3021 21.9534 6.66416C21.9363 6.67467 21.9164 6.67922 21.8968 6.67711C21.5175 6.64204 21.1948 6.57027 20.871 6.51416C20.3401 6.42279 20.0725 6.37656 20.0725 6.37656C19.0473 6.18734 17.9989 6.12277 16.9273 6.18285C16.8803 6.18565 16.8341 6.17146 16.7972 6.14292C16.3069 5.76808 15.8979 5.46392 15.5702 5.23046C15.0182 4.83709 14.3982 4.4869 13.7653 4.36549C12.2615 4.07627 10.9989 5.23154 10.3206 6.45534C9.94544 7.13271 9.65137 7.86351 9.43841 8.64772C9.42798 8.68513 9.39813 8.82291 9.34884 9.06105C9.3332 9.13713 9.35208 9.19648 9.35478 9.26717C9.35528 9.27883 9.35327 9.29042 9.34889 9.30114C9.34451 9.31186 9.33787 9.32144 9.32942 9.32923Z\" fill=\"#DA7900\"/><path d=\"M26.8636 4.24732C26.8536 4.25956 26.8426 4.25002 26.8307 4.21872L26.8507 4.19282C26.8607 4.21117 26.8651 4.22934 26.8636 4.24732Z\" fill=\"#3F2300\"/><path d=\"M9.35477 9.26717C9.35207 9.19649 9.33318 9.13713 9.34883 9.06105C9.39811 8.82291 9.42797 8.68513 9.4384 8.64772C9.65136 7.86351 9.94543 7.13272 10.3206 6.45534C10.9989 5.23154 12.2615 4.07627 13.7653 4.36549C14.3982 4.4869 15.0182 4.8371 15.5702 5.23046C15.8979 5.46393 16.3069 5.76808 16.7972 6.14292C16.8341 6.17146 16.8803 6.18565 16.9272 6.18285C17.9989 6.12277 19.0473 6.18735 20.0725 6.37656C20.0725 6.37656 20.3401 6.42279 20.871 6.51416C21.1948 6.57028 21.5175 6.64204 21.8968 6.67712C21.9164 6.67922 21.9363 6.67467 21.9534 6.66417C22.54 6.3021 23.2323 5.92708 23.9251 5.8974C24.6111 5.86827 25.1542 6.14454 25.5546 6.72622C25.7737 7.04458 25.9278 7.42859 26.017 7.87826C26.0451 8.01963 26.0785 8.14823 26.1174 8.26407C26.1706 8.42235 26.2109 8.54933 26.2383 8.64502C26.458 9.41376 26.6746 10.1602 26.8879 10.8843C27.0354 11.3851 27.16 11.8878 27.2618 12.3925C27.3313 12.7386 27.4842 13.4852 27.7205 14.6324C27.7798 14.9212 27.827 15.3615 27.8619 15.9533C27.9392 17.2681 27.7509 18.5124 27.2969 19.6862C27.1386 20.0945 26.9273 20.5508 26.6629 21.0552C26.405 21.5469 26.1368 21.9716 25.8584 22.3292C24.9465 23.4995 23.6909 24.4028 22.3398 24.9764C21.4311 25.362 20.7036 25.6345 20.1572 25.7939C19.3974 26.0151 18.6231 26.1565 17.8564 26.3702C16.5967 26.7209 15.322 26.961 14.0324 27.0905C13.3133 27.1629 12.6327 27.1206 11.9906 26.9637C10.9881 26.7193 10.1674 26.047 9.42113 25.2656C9.07005 24.8976 8.7213 24.5287 8.37489 24.1589C7.97344 23.7294 7.61192 23.4423 7.16029 23.0835C7.14354 23.0703 7.12252 23.0634 7.10094 23.0641C5.86062 23.0997 4.89693 22.6738 4.20986 21.7863C3.62496 21.0309 3.36488 20.0305 3.41884 19.0846C3.47333 18.1257 3.8192 17.2197 4.44296 16.481C4.87732 15.9663 5.45359 15.5195 5.90792 15.1401C6.2457 14.8581 6.48527 14.5092 6.62664 14.0933C6.78996 13.6131 6.93259 13.1791 7.05453 12.7913C7.46731 11.4784 8.32147 10.2708 9.32941 9.32923C9.33785 9.32144 9.3445 9.31186 9.34888 9.30114C9.35326 9.29042 9.35527 9.27883 9.35477 9.26717ZM10.9082 8.05686C11.9687 7.36654 13.1201 6.86669 14.3626 6.55733C14.563 6.50732 14.8108 6.45229 15.1062 6.39221C15.1092 6.39167 15.112 6.39026 15.1142 6.38815C15.1164 6.38603 15.118 6.38331 15.1187 6.38032C15.1194 6.37733 15.1192 6.37421 15.1181 6.37133C15.117 6.36846 15.1151 6.36596 15.1126 6.36415C14.627 5.99831 14.0853 5.64541 13.5371 5.53587C12.8502 5.39936 12.2194 5.88553 11.7937 6.40516C11.389 6.89889 11.1224 7.45036 10.8888 8.04121C10.8877 8.04381 10.8874 8.0467 10.8881 8.04945C10.8888 8.05219 10.8904 8.05463 10.8926 8.05641C10.8948 8.05818 10.8975 8.05919 10.9003 8.05927C10.9031 8.05935 10.9059 8.05851 10.9082 8.05686ZM12.8809 11.4407C12.7908 12.0671 11.9 12.0013 11.4651 11.9112C11.1456 11.8446 10.8289 11.761 10.5149 11.6603C10.1496 11.5426 9.90352 11.3446 9.52527 11.1007C9.50784 11.0895 9.48687 11.0852 9.46644 11.0886C9.446 11.092 9.42755 11.1029 9.41466 11.1191C9.14343 11.459 8.90368 11.8115 8.6954 12.1767C8.55834 12.4179 8.43802 12.7254 8.34089 12.9958C8.33981 12.9988 8.33948 13.0021 8.33993 13.0053C8.34038 13.0084 8.3416 13.0115 8.34347 13.014C8.34535 13.0166 8.34782 13.0186 8.35067 13.02C8.35351 13.0213 8.35665 13.0219 8.35978 13.0217C8.69702 13.0039 8.9544 12.9747 9.26466 12.9213C9.97798 12.7994 10.6481 12.9458 11.2751 13.3605C11.5152 13.5192 11.7052 13.8079 11.5228 14.0879C11.3771 14.3124 11.0636 14.3717 10.81 14.2514C10.4107 14.0622 10.1341 13.9478 9.98014 13.9082C9.49937 13.7836 9.06231 13.81 8.50223 13.8079C8.38676 13.8072 8.2596 13.7906 8.12074 13.7582C8.10996 13.7555 8.09855 13.7571 8.08883 13.7626C8.07911 13.7682 8.07181 13.7772 8.06841 13.7879C7.98963 14.043 7.88783 14.3401 7.763 14.6793C7.65077 14.9847 7.49015 15.2736 7.28116 15.5459C7.10705 15.7625 6.98187 15.9015 6.90561 15.963C6.63258 16.1817 6.31728 16.4465 5.95972 16.7573C5.56367 17.1012 5.2374 17.5039 4.98092 17.9655C4.97902 17.9688 4.97814 17.9727 4.97838 17.9765C4.97863 17.9804 4.97998 17.9841 4.9823 17.9873C4.98461 17.9904 4.98778 17.9929 4.99145 17.9944C4.99512 17.9959 4.99914 17.9963 5.00305 17.9957C5.64011 17.8723 6.28851 17.85 6.94824 17.9288C7.84664 18.0367 8.72508 18.5218 8.76123 19.5265C8.75295 19.7423 8.72993 19.9096 8.69216 20.0283C8.51572 20.5846 8.03873 21.1636 7.58818 21.5284C7.51408 21.5881 7.42433 21.6653 7.31893 21.7599C7.31648 21.7621 7.31479 21.7651 7.31408 21.7684C7.31338 21.7716 7.3137 21.775 7.315 21.7781C7.3163 21.7812 7.31851 21.7838 7.32134 21.7855C7.32417 21.7873 7.32747 21.7881 7.3308 21.7879C7.91786 21.7507 8.55888 21.6304 9.17293 21.5219C10.2062 21.339 11.2298 20.9931 12.2221 20.5911C13.2581 20.1713 14.0078 19.853 14.4711 19.636C14.4795 19.632 14.4865 19.6257 14.4915 19.6179C14.4965 19.61 14.4991 19.601 14.4991 19.5918C14.4986 19.3749 14.47 19.2465 14.674 19.111C14.9486 18.9286 15.2206 19.3441 15.2956 19.5459C15.4882 20.0639 15.5799 20.4497 16.011 20.7023C16.0384 20.7181 16.045 20.7413 16.031 20.7719C16.0263 20.782 16.0154 20.7881 15.9981 20.7902C15.9103 20.801 15.8204 20.8016 15.7283 20.7918L15.3231 20.665C15.3046 20.6592 15.2848 20.6603 15.2675 20.6683C14.5304 20.9982 13.6209 21.3841 12.5388 21.8263C12.2147 21.9586 11.8577 22.0964 11.4678 22.2396C10.6588 22.5371 9.82906 22.7412 8.97868 22.852C8.97535 22.8525 8.97221 22.8539 8.9696 22.856C8.967 22.8581 8.96503 22.8609 8.96392 22.8641C8.96281 22.8673 8.96259 22.8707 8.96329 22.874C8.96399 22.8773 8.96558 22.8803 8.96789 22.8828L10.1318 24.0936C10.7615 24.8226 11.5676 25.454 12.5043 25.6844C12.9856 25.8027 13.4903 25.8371 14.0184 25.7874C14.7853 25.7155 15.6148 25.5811 16.5069 25.3843C17.2443 25.2217 18.2273 24.9786 19.4557 24.6548C20.0597 24.4955 20.775 24.2391 21.6016 23.8859C23.3553 23.1895 24.6711 22.0201 25.5492 20.378C26.3025 18.9696 26.6958 17.4458 26.5523 15.8594C26.5009 15.2896 26.4152 14.7281 26.2955 14.1748C26.1276 13.3962 25.9582 12.4886 25.8433 11.9533C25.8426 11.9504 25.8409 11.9478 25.8385 11.946C25.8361 11.9442 25.8331 11.9433 25.8302 11.9435C25.8272 11.9436 25.8243 11.9447 25.8221 11.9467C25.8199 11.9487 25.8184 11.9514 25.8179 11.9544C25.7694 12.3619 25.6938 12.9479 25.5913 13.7124C25.5618 13.9296 25.5274 14.069 25.4882 14.1305C25.3958 14.2744 25.2881 14.3662 25.165 14.4057C24.8326 14.5115 24.4981 14.3421 24.395 14.0151C24.3717 13.9399 24.3718 13.8156 24.3956 13.6422C24.565 12.4136 24.6789 11.4196 24.8316 10.2341C24.9154 9.5841 24.9328 8.95223 24.8839 8.33853C24.8456 7.86099 24.6708 7.35485 24.2337 7.11473C24.2145 7.10439 24.1934 7.09797 24.1717 7.09584C23.6779 7.05106 23.1891 7.30251 22.8027 7.5518C21.872 8.15129 20.9433 8.79449 20.1205 9.34865C19.7088 9.62601 18.8897 10.0949 18.2632 10.546C18.1064 10.659 17.9832 10.7212 17.8936 10.7327C17.5828 10.7721 17.2834 10.5795 17.2159 10.273C17.1409 9.93465 17.3487 9.69615 17.6255 9.5224C18.6384 8.88712 19.5606 8.29285 20.3919 7.73958C20.3942 7.73814 20.3961 7.73602 20.3972 7.7335C20.3983 7.73098 20.3986 7.72818 20.3981 7.72548C20.3976 7.72278 20.3962 7.7203 20.3943 7.71839C20.3923 7.71647 20.3898 7.7152 20.387 7.71476C19.1852 7.48885 17.9571 7.40575 16.7028 7.46547C14.2105 7.58418 11.7559 8.67416 9.98608 10.4618C9.98163 10.4662 9.97843 10.4716 9.97678 10.4776C9.97513 10.4836 9.97509 10.49 9.97667 10.496C9.97826 10.5021 9.9814 10.5076 9.9858 10.5121C9.99019 10.5167 9.99568 10.52 10.0017 10.5217C10.0661 10.5404 10.153 10.573 10.2623 10.6194C10.5318 10.7338 10.8733 10.8316 11.287 10.9129C11.7381 11.002 12.2507 10.9146 12.6737 11.1228C12.8176 11.1937 12.8867 11.2996 12.8809 11.4407Z\" fill=\"black\"/><path d=\"M10.9082 8.05686C10.9059 8.0585 10.9031 8.05935 10.9003 8.05927C10.8975 8.05919 10.8948 8.05818 10.8926 8.05641C10.8904 8.05463 10.8888 8.05219 10.8881 8.04945C10.8874 8.0467 10.8877 8.04381 10.8888 8.04121C11.1224 7.45036 11.389 6.89889 11.7937 6.40516C12.2194 5.88553 12.8502 5.39936 13.5371 5.53587C14.0853 5.64541 14.627 5.99831 15.1126 6.36415C15.1151 6.36596 15.117 6.36845 15.1181 6.37133C15.1192 6.3742 15.1194 6.37733 15.1187 6.38032C15.118 6.38331 15.1164 6.38603 15.1142 6.38815C15.112 6.39026 15.1092 6.39167 15.1062 6.39221C14.8108 6.45229 14.563 6.50732 14.3626 6.55733C13.1201 6.86669 11.9687 7.36654 10.9082 8.05686Z\" fill=\"#CC7000\"/><path d=\"M21.6016 23.8859C22.1157 23.2837 22.5259 22.665 22.8324 22.0297C23.0936 21.4879 23.2072 20.908 23.1734 20.29C23.133 19.5513 22.7898 18.9389 22.2669 18.4452C21.5757 17.7922 21.0049 17.3115 20.7324 16.5118C20.7097 16.4449 20.6924 16.367 20.6806 16.2781C20.6122 15.7519 20.5601 15.3765 20.5241 15.152C20.4457 14.6635 20.2935 14.178 20.0676 13.6956C19.7158 12.9449 19.175 12.3797 18.4451 12.0002L18.908 11.6803C18.9126 11.677 18.9162 11.6725 18.9184 11.6673C18.9205 11.6621 18.9212 11.6564 18.9202 11.6509C18.9192 11.6454 18.9167 11.6402 18.913 11.636C18.9092 11.6319 18.9043 11.6289 18.8989 11.6274C18.314 11.4612 17.796 11.3139 17.1906 11.4596C16.8771 11.5351 16.4422 11.6177 16.2452 11.6106C16.1002 11.6056 15.8947 11.5632 15.6285 11.4833C15.4078 11.4169 15.1747 11.3694 14.995 11.411C14.8979 11.4333 14.795 11.4977 14.6864 11.6042C14.0784 11.5822 13.4766 11.5277 12.8809 11.4407C12.8867 11.2997 12.8176 11.1937 12.6737 11.1228C12.2507 10.9146 11.7381 11.002 11.287 10.9129C10.8733 10.8316 10.5318 10.7338 10.2623 10.6194C10.153 10.573 10.0661 10.5404 10.0017 10.5217C9.99569 10.52 9.9902 10.5167 9.98581 10.5121C9.98142 10.5076 9.97827 10.5021 9.97669 10.496C9.97511 10.49 9.97514 10.4836 9.97679 10.4776C9.97844 10.4716 9.98165 10.4662 9.98609 10.4618C11.7559 8.67417 14.2105 7.58418 16.7028 7.46547C17.9571 7.40576 19.1852 7.48885 20.387 7.71477C20.3898 7.71521 20.3923 7.71648 20.3942 7.71839C20.3962 7.72031 20.3976 7.72278 20.3981 7.72549C20.3986 7.72819 20.3983 7.73099 20.3972 7.73351C20.3961 7.73603 20.3942 7.73815 20.3919 7.73959C19.5606 8.29285 18.6384 8.88713 17.6255 9.52241C17.3487 9.69616 17.1409 9.93466 17.2159 10.273C17.2834 10.5795 17.5828 10.7721 17.8936 10.7327C17.9832 10.7212 18.1064 10.659 18.2632 10.546C18.8897 10.0949 19.7088 9.62601 20.1205 9.34866C20.9433 8.7945 21.872 8.1513 22.8027 7.55181C23.1891 7.30252 23.6779 7.05106 24.1717 7.09585C24.1934 7.09798 24.2145 7.1044 24.2337 7.11474C24.6708 7.35486 24.8456 7.861 24.8839 8.33854C24.9328 8.95224 24.9154 9.5841 24.8316 10.2341C24.6789 11.4196 24.565 12.4136 24.3956 13.6422C24.3718 13.8156 24.3717 13.9399 24.395 14.0151C24.4981 14.3421 24.8326 14.5115 25.165 14.4057C25.2881 14.3662 25.3958 14.2744 25.4882 14.1306C25.5274 14.069 25.5618 13.9296 25.5913 13.7124C25.6938 12.9479 25.7694 12.3619 25.8179 11.9544C25.8184 11.9514 25.8199 11.9487 25.8221 11.9467C25.8243 11.9447 25.8272 11.9436 25.8302 11.9435C25.8331 11.9433 25.8361 11.9442 25.8385 11.946C25.8409 11.9478 25.8426 11.9504 25.8433 11.9533C25.9582 12.4886 26.1276 13.3962 26.2954 14.1748C26.4152 14.7281 26.5009 15.2896 26.5523 15.8594C26.6958 17.4458 26.3025 18.9696 25.5492 20.378C24.6711 22.0202 23.3553 23.1895 21.6016 23.8859ZM23.1011 12.5965C23.6175 12.31 23.7421 11.6954 23.7772 11.1342C23.7941 10.8644 23.8085 10.4473 23.8204 9.88286C23.8306 9.37888 23.645 8.87651 23.0693 8.81878C22.6786 8.77993 22.2432 9.01789 21.9351 9.23265C21.3315 9.65173 20.8227 10.0518 20.4086 10.4327C20.1658 10.6561 20.0293 11.0052 20.2521 11.2998C20.2892 11.3488 20.3856 11.4227 20.5414 11.5216C21.2356 11.963 21.7872 12.292 22.1963 12.5085C22.4644 12.6504 22.8238 12.7503 23.1011 12.5965Z\" fill=\"#CC7000\"/><path d=\"M23.1011 12.5965C22.8238 12.7503 22.4644 12.6504 22.1962 12.5085C21.7872 12.292 21.2356 11.963 20.5414 11.5216C20.3856 11.4227 20.2892 11.3488 20.2521 11.2998C20.0293 11.0052 20.1658 10.6561 20.4086 10.4327C20.8227 10.0517 21.3315 9.65172 21.9351 9.23264C22.2432 9.01788 22.6786 8.77992 23.0693 8.81877C23.645 8.8765 23.8306 9.37887 23.8204 9.88285C23.8085 10.4473 23.7941 10.8644 23.7772 11.1342C23.7421 11.6954 23.6175 12.3099 23.1011 12.5965Z\" fill=\"black\"/><path d=\"M12.8809 11.4407C13.4766 11.5277 14.0784 11.5822 14.6864 11.6042C14.5295 11.8553 14.5527 12.0603 14.756 12.2193C14.9437 12.3666 15.261 12.4082 15.4536 12.4659C15.8745 12.5932 16.4238 12.5835 16.7691 12.5204C17.2206 12.4377 17.4861 12.3857 17.5656 12.3645C17.8767 12.2814 18.1699 12.1599 18.4451 12.0002C19.1749 12.3797 19.7158 12.9449 20.0676 13.6956C20.2935 14.178 20.4457 14.6635 20.5241 15.152C20.5601 15.3765 20.6122 15.7519 20.6806 16.2781C20.6924 16.367 20.7097 16.4449 20.7324 16.5118C21.0048 17.3115 21.5757 17.7922 22.2669 18.4452C22.7898 18.9389 23.133 19.5513 23.1734 20.29C23.2072 20.908 23.0936 21.4879 22.8324 22.0297C22.5259 22.665 22.1157 23.2837 21.6016 23.8859C20.775 24.2391 20.0597 24.4955 19.4557 24.6548C18.2273 24.9786 17.2443 25.2218 16.5069 25.3843C15.6148 25.5811 14.7853 25.7155 14.0184 25.7874C13.4903 25.8371 12.9856 25.8027 12.5043 25.6844C11.5676 25.454 10.7614 24.8226 10.1318 24.0936C10.4548 24.1073 10.7298 24.0967 10.9568 24.0618C12.0678 23.8929 13.1653 23.3722 14.082 22.7355C14.8331 22.2139 15.3819 21.566 15.7283 20.7919C15.8204 20.8016 15.9103 20.801 15.9981 20.7902C16.0153 20.7881 16.0263 20.782 16.031 20.7719C16.045 20.7413 16.0384 20.7181 16.011 20.7023C15.5799 20.4497 15.4882 20.0639 15.2955 19.5459C15.2205 19.3441 14.9486 18.9286 14.6739 19.111C14.47 19.2465 14.4986 19.3749 14.4991 19.5918C14.4991 19.601 14.4964 19.6101 14.4915 19.6179C14.4865 19.6257 14.4794 19.632 14.4711 19.636C14.0077 19.853 13.2581 20.1713 12.2221 20.5911C11.2298 20.9931 10.2062 21.339 9.17291 21.5219C8.55886 21.6304 7.91784 21.7507 7.33078 21.7879C7.32745 21.7881 7.32414 21.7873 7.32132 21.7855C7.31849 21.7838 7.31627 21.7812 7.31498 21.7781C7.31368 21.775 7.31336 21.7716 7.31406 21.7684C7.31476 21.7651 7.31646 21.7621 7.31891 21.7599C7.4243 21.6653 7.51405 21.5881 7.58816 21.5284C8.03871 21.1636 8.5157 20.5846 8.69214 20.0283C8.72991 19.9096 8.75293 19.7423 8.76121 19.5265C9.23136 19.0358 9.72957 18.5747 10.2559 18.143C10.4107 18.0156 10.5861 17.8921 10.7625 17.7841C11.0856 17.5863 11.4809 17.3518 11.9485 17.0805C11.9539 17.0773 12.1147 16.9947 12.4309 16.8328C12.655 16.7184 12.8638 16.5826 13.0574 16.4254C13.2491 16.27 13.3457 16.0735 13.3471 15.8357C13.3482 15.7051 13.3239 15.6049 13.2743 15.5351C12.9836 15.1232 12.5834 14.8597 12.0737 14.7446C11.5719 14.6308 11.2212 14.5736 10.7145 14.6248C10.2271 14.6741 9.75583 14.7586 9.30079 14.8784C8.99287 14.9597 8.49357 15.1194 7.80291 15.3576C7.63528 15.4151 7.46135 15.4779 7.28113 15.5459C7.49013 15.2736 7.65075 14.9847 7.76298 14.6793C7.8878 14.3401 7.9896 14.043 8.06838 13.7879C8.07178 13.7772 8.07909 13.7682 8.08881 13.7626C8.09853 13.7571 8.10994 13.7556 8.12072 13.7582C8.25957 13.7906 8.38674 13.8072 8.50221 13.8079C9.06229 13.81 9.49935 13.7836 9.98012 13.9082C10.1341 13.9478 10.4107 14.0622 10.81 14.2514C11.0636 14.3717 11.3771 14.3124 11.5228 14.0879C11.7052 13.8079 11.5152 13.5192 11.2751 13.3605C10.6481 12.9458 9.97796 12.7994 9.26463 12.9213C8.95438 12.9747 8.69699 13.0039 8.35976 13.0217C8.35662 13.0219 8.35349 13.0213 8.35065 13.02C8.3478 13.0187 8.34533 13.0166 8.34345 13.014C8.34158 13.0115 8.34036 13.0084 8.33991 13.0053C8.33946 13.0021 8.33979 12.9988 8.34087 12.9958C8.438 12.7254 8.55832 12.4179 8.69538 12.1767C8.90365 11.8115 9.14341 11.459 9.41464 11.1191C9.42753 11.1029 9.44598 11.092 9.46642 11.0886C9.48685 11.0852 9.50782 11.0895 9.52525 11.1007C9.9035 11.3446 10.1496 11.5426 10.5149 11.6603C10.8289 11.761 11.1456 11.8446 11.4651 11.9112C11.9 12.0013 12.7908 12.0671 12.8809 11.4407ZM18.7893 13.8586C18.5622 13.6557 18.3129 13.7151 17.9951 13.8122C17.6265 13.9244 17.2623 13.8964 16.8787 13.7582C16.6542 13.6773 16.485 13.6217 16.3709 13.5915C16.0731 13.5127 15.8689 13.4717 15.7585 13.4685C15.3247 13.4559 14.9139 13.5007 14.5261 13.6028C14.1759 13.6946 13.8797 13.8742 13.6962 14.1813C13.5808 14.375 13.5592 14.6361 13.7151 14.8056C13.8576 14.9594 14.0912 14.92 14.2741 14.8574C14.3464 14.8329 14.5862 14.7459 14.9934 14.5962C15.4053 14.4451 15.8499 14.3967 16.3272 14.4511C16.6578 14.4892 16.881 14.5104 16.9968 14.5147C17.6535 14.5406 18.274 14.314 18.7872 13.9179C18.7917 13.9145 18.7954 13.9101 18.798 13.9051C18.8007 13.9 18.8021 13.8945 18.8023 13.8888C18.8026 13.8831 18.8015 13.8774 18.7992 13.8722C18.797 13.867 18.7936 13.8623 18.7893 13.8586Z\" fill=\"#F6DDA9\"/><path d=\"M18.4451 12.0002C18.1699 12.16 17.8767 12.2814 17.5656 12.3645C17.4861 12.3857 17.2206 12.4377 16.7691 12.5204C16.4238 12.5835 15.8745 12.5932 15.4536 12.4659C15.261 12.4082 14.9437 12.3666 14.756 12.2193C14.5527 12.0603 14.5295 11.8553 14.6864 11.6042C14.795 11.4977 14.8979 11.4333 14.995 11.411C15.1747 11.3694 15.4078 11.4169 15.6285 11.4833C15.8947 11.5632 16.1002 11.6056 16.2452 11.6106C16.4422 11.6177 16.8771 11.5351 17.1906 11.4596C17.796 11.3139 18.314 11.4612 18.8989 11.6274C18.9043 11.6289 18.9092 11.6319 18.913 11.636C18.9167 11.6402 18.9193 11.6454 18.9202 11.6509C18.9212 11.6564 18.9205 11.6621 18.9184 11.6673C18.9162 11.6725 18.9126 11.677 18.908 11.6803L18.4451 12.0002Z\" fill=\"black\"/><path d=\"M18.7893 13.8586C18.7936 13.8623 18.797 13.867 18.7992 13.8722C18.8015 13.8774 18.8026 13.8831 18.8023 13.8888C18.8021 13.8945 18.8007 13.9 18.798 13.9051C18.7954 13.9101 18.7917 13.9145 18.7872 13.9179C18.274 14.314 17.6535 14.5406 16.9968 14.5147C16.881 14.5104 16.6578 14.4892 16.3272 14.4511C15.8499 14.3967 15.4053 14.4451 14.9934 14.5962C14.5862 14.7459 14.3464 14.8329 14.2741 14.8574C14.0912 14.92 13.8576 14.9594 13.7151 14.8056C13.5592 14.6361 13.5807 14.375 13.6962 14.1813C13.8797 13.8742 14.1759 13.6946 14.5261 13.6028C14.9139 13.5007 15.3247 13.4559 15.7585 13.4685C15.8689 13.4717 16.0731 13.5127 16.3709 13.5915C16.485 13.6217 16.6542 13.6773 16.8787 13.7582C17.2623 13.8964 17.6265 13.9244 17.9951 13.8122C18.3129 13.7151 18.5622 13.6557 18.7893 13.8586Z\" fill=\"black\"/><path d=\"M8.76121 19.5265C8.72506 18.5218 7.84662 18.0367 6.94822 17.9288C6.28849 17.85 5.64009 17.8723 5.00303 17.9957C4.99913 17.9963 4.99511 17.9959 4.99144 17.9944C4.98776 17.9929 4.98459 17.9904 4.98228 17.9873C4.97997 17.9841 4.97861 17.9804 4.97837 17.9765C4.97812 17.9727 4.979 17.9688 4.9809 17.9655C5.23739 17.5039 5.56365 17.1012 5.9597 16.7573C6.31727 16.4465 6.63256 16.1817 6.90559 15.963C6.98185 15.9015 7.10703 15.7625 7.28114 15.5459C7.46136 15.4779 7.63528 15.4151 7.80291 15.3576C8.49358 15.1194 8.99287 14.9597 9.30079 14.8784C9.75584 14.7586 10.2271 14.6741 10.7145 14.6248C11.2212 14.5736 11.5719 14.6308 12.0737 14.7446C12.5834 14.8597 12.9836 15.1232 13.2743 15.5351C13.3239 15.6049 13.3482 15.7051 13.3471 15.8357C13.3457 16.0735 13.2491 16.27 13.0574 16.4254C12.8638 16.5826 12.655 16.7184 12.4309 16.8328C12.1147 16.9947 11.9539 17.0773 11.9485 17.0805C11.4809 17.3518 11.0855 17.5863 10.7625 17.7841C10.5861 17.8921 10.4107 18.0156 10.2558 18.143C9.72958 18.5747 9.23136 19.0358 8.76121 19.5265Z\" fill=\"#CC7000\"/><path d=\"M15.7283 20.7918C15.3819 21.566 14.8331 22.2139 14.082 22.7355C13.1653 23.3722 12.0678 23.8929 10.9568 24.0618C10.7298 24.0967 10.4548 24.1073 10.1318 24.0936L8.96789 22.8828C8.96558 22.8803 8.96399 22.8773 8.96329 22.874C8.96259 22.8707 8.96281 22.8673 8.96392 22.8641C8.96504 22.8609 8.967 22.8581 8.96961 22.856C8.97221 22.8539 8.97535 22.8525 8.97868 22.852C9.82906 22.7412 10.6588 22.5371 11.4678 22.2396C11.8577 22.0964 12.2147 21.9586 12.5388 21.8263C13.6209 21.3841 14.5304 20.9982 15.2675 20.6683C15.2848 20.6603 15.3046 20.6592 15.3231 20.665L15.7283 20.7918Z\" fill=\"#CC7000\"/></g><defs><clipPath id=\"emcd-coin-bonk-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "cau": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-cau-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#232323\"/><path d=\"M19.0815 10.2531C18.6377 10.6968 18.0686 10.9389 17.488 10.9792C16.5391 11.0452 15.4515 11.0546 14.7789 11.7272L12.6541 13.852C12.0533 14.4528 12.0355 15.4138 12.0355 16.2635C12.0355 17.1132 12.0533 18.0741 12.6541 18.6749L14.7789 20.7997C15.4515 21.4723 16.5391 21.4818 17.488 21.5477C18.0686 21.588 18.6377 21.8301 19.0815 22.2739C20.0578 23.2502 20.0578 24.8331 19.0815 25.8094C18.1052 26.7857 16.5222 26.7857 15.5459 25.8094C15.1021 25.3656 14.8601 24.7965 14.8197 24.216C14.7538 23.2671 14.7444 22.1794 14.0718 21.5068L12.0704 19.5054C11.3978 18.8328 10.3101 18.8234 9.36117 18.7574C8.78066 18.7171 8.21154 18.475 7.76776 18.0312C6.79144 17.0549 6.79144 15.472 7.76776 14.4957C8.21154 14.0519 8.78066 13.8099 9.36117 13.7695C10.3101 13.7036 11.3978 13.6941 12.0704 13.0215L14.0718 11.0201C14.7444 10.3475 14.7538 9.25985 14.8197 8.31094C14.8601 7.73043 15.1021 7.16131 15.5459 6.71752C16.5222 5.74121 18.1052 5.74121 19.0815 6.71752C20.0578 7.69383 20.0578 9.27675 19.0815 10.2531Z\" fill=\"white\"/><path d=\"M19.0814 18.0312C20.0578 19.0075 21.6407 19.0075 22.617 18.0312C23.5933 17.0549 23.5933 15.4719 22.617 14.4956C21.6407 13.5193 20.0578 13.5193 19.0814 14.4956C18.1051 15.4719 18.1051 17.0549 19.0814 18.0312Z\" fill=\"#AD3FED\"/></g><defs><clipPath id=\"emcd-coin-cau-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "atom": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-atom-10)\"><path d=\"M16 32.0026C24.8366 32.0026 32 24.8391 32 16.0026C32 7.16601 24.8366 0.00256348 16 0.00256348C7.16344 0.00256348 0 7.16601 0 16.0026C0 24.8391 7.16344 32.0026 16 32.0026Z\" fill=\"#232323\"/><path d=\"M17.2058 24.2012C17.6034 22.4663 17.8798 20.0373 17.9466 17.291L18.5558 17.3058C18.4884 20.0786 18.2092 22.5507 17.7998 24.3373C17.5956 25.2282 17.3554 25.9648 17.084 26.486C16.9486 26.7462 16.7976 26.9678 16.6272 27.128C16.4556 27.2893 16.2447 27.4055 16 27.4055C15.7192 27.4055 15.4841 27.2533 15.2985 27.053C15.1123 26.852 14.9468 26.5729 14.7982 26.2421C14.4999 25.5784 14.24 24.6396 14.0289 23.5093L14.628 23.3975C14.8353 24.5075 15.0844 25.3924 15.354 25.9923C15.4893 26.2933 15.6224 26.506 15.7455 26.6389C15.8693 26.7724 15.9541 26.7961 16 26.7961C16.0403 26.7961 16.1093 26.7784 16.2098 26.684C16.3115 26.5884 16.425 26.4322 16.5436 26.2046C16.7802 25.7502 17.0064 25.0711 17.2058 24.2012Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-1)\"/><path d=\"M14.985 7.05231C14.6203 8.32755 14.3307 10.1435 14.1719 12.2759L13.5642 12.2306C13.7247 10.0758 14.0187 8.21477 14.3991 6.88478C14.5886 6.22206 14.8043 5.67388 15.046 5.28467C15.2758 4.91449 15.5889 4.59453 15.9999 4.59453C16.2446 4.59453 16.4555 4.7107 16.6271 4.87203C16.7976 5.03224 16.9485 5.25385 17.084 5.514C17.3554 6.03518 17.5955 6.77187 17.7997 7.6627C18.2092 9.44928 18.4883 11.9214 18.5557 14.6942L17.9466 14.709C17.8798 11.9627 17.6033 9.53368 17.2057 7.79884C17.0063 6.92896 16.7801 6.24986 16.5435 5.79545C16.4249 5.56779 16.3115 5.41166 16.2098 5.31606C16.1093 5.22159 16.0402 5.2039 15.9999 5.2039C15.9287 5.2039 15.7741 5.2673 15.5636 5.60613C15.3651 5.92593 15.168 6.41241 14.985 7.05231Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-2)\"/><path d=\"M14.1719 12.2759C14.0853 13.4386 14.0378 14.6924 14.0378 16C14.0378 18.8545 14.2643 21.4498 14.628 23.3974L14.0289 23.5092C13.6569 21.5166 13.4284 18.8828 13.4284 16C13.4284 14.6779 13.4765 13.4089 13.5642 12.2306L14.1719 12.2759Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-3)\"/><path d=\"M13.8875 17.0351C11.9108 15.8284 10.203 14.6047 8.93464 13.5234L8.53928 13.9871C9.83735 15.0937 11.5725 16.3358 13.57 17.5552L13.8875 17.0351Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-4)\"/><path d=\"M22.4872 21.1449C20.7861 20.6219 18.5444 19.647 16.1329 18.3318L15.8411 18.8668C18.2759 20.1946 20.5562 21.1888 22.3081 21.7274C23.1816 21.996 23.9396 22.1563 24.5266 22.1818C24.8196 22.1946 25.087 22.1747 25.3109 22.1072C25.5364 22.0392 25.7425 21.9146 25.8648 21.7028C26.0711 21.3453 25.9489 20.9122 25.7413 20.5263C25.523 20.1204 25.1529 19.657 24.6696 19.1587C23.6997 18.1586 22.2233 16.9667 20.4243 15.7445L20.0819 16.2485C21.8622 17.458 23.3018 18.6236 24.2321 19.5829C24.6989 20.0642 25.0249 20.4809 25.2046 20.815C25.3951 21.1692 25.3729 21.3361 25.3371 21.3981C25.3169 21.433 25.2671 21.4839 25.135 21.5237C25.0014 21.564 24.8095 21.5842 24.5531 21.573C24.0413 21.5508 23.3401 21.4072 22.4872 21.1449Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-5)\"/><path d=\"M16.9685 14.3007C18.0834 14.9444 19.1302 15.6019 20.0819 16.2485L20.4243 15.7444C19.4599 15.0892 18.4004 14.4238 17.2731 13.7729C14.6058 12.233 12.0534 11.0605 10.0825 10.4058C9.09947 10.0792 8.24592 9.87628 7.58835 9.82659C7.26038 9.80181 6.96354 9.81362 6.71717 9.87788C6.47035 9.94227 6.24181 10.0688 6.10993 10.2973C5.96843 10.5424 5.98397 10.8244 6.06636 11.0872C6.14908 11.351 6.3108 11.6364 6.52649 11.9335C6.95927 12.5296 7.65299 13.2315 8.53925 13.9871L8.93459 13.5234C8.06392 12.7811 7.41148 12.1152 7.0196 11.5755C6.823 11.3047 6.7028 11.0802 6.64781 10.9049C6.59248 10.7284 6.61457 10.642 6.63765 10.6019C6.65926 10.5645 6.71578 10.508 6.87099 10.4675C7.02666 10.4269 7.24888 10.412 7.54242 10.4342C8.12788 10.4785 8.92717 10.6641 9.89044 10.9841C11.8122 11.6224 14.3264 12.7753 16.9685 14.3007Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-6)\"/><path d=\"M16.2153 13.6372C18.2622 12.5242 20.1855 11.6568 21.757 11.1046L21.555 10.5297C19.946 11.0951 17.9926 11.9771 15.9243 13.1018L16.2153 13.6372Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-7)\"/><path d=\"M8.29333 19.0694C9.58741 17.8638 11.5395 16.4167 13.8707 14.9906L13.5527 14.4708C11.1991 15.9107 9.21092 17.3817 7.87793 18.6235C7.21328 19.2427 6.6992 19.8162 6.38606 20.3096C6.22973 20.5559 6.11425 20.7964 6.06136 21.0233C6.00809 21.2518 6.01335 21.4916 6.13522 21.7027C6.34129 22.0596 6.77657 22.1704 7.21361 22.1839C7.67331 22.1981 8.25834 22.1099 8.92989 21.9413C10.2776 21.6029 12.0438 20.9227 13.9976 19.9789L13.7325 19.4302C11.7991 20.3642 10.0741 21.0257 8.78154 21.3502C8.13296 21.513 7.61055 21.5865 7.2324 21.5748C6.83166 21.5625 6.69869 21.4599 6.66297 21.398C6.64286 21.3632 6.62374 21.295 6.65484 21.1616C6.6863 21.0266 6.76392 20.8514 6.90055 20.6361C7.17327 20.2064 7.64442 19.6739 8.29333 19.0694Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-8)\"/><path d=\"M16.9937 17.6993C15.8725 18.3467 14.7735 18.9274 13.7325 19.4303L13.9976 19.9789C15.0525 19.4693 16.1647 18.8816 17.2984 18.227C19.9657 16.6871 22.2573 15.0629 23.8098 13.6834C24.5841 12.9953 25.1866 12.3576 25.5584 11.8129C25.7439 11.5413 25.8821 11.2783 25.9496 11.0328C26.0173 10.7869 26.0219 10.5257 25.89 10.2973C25.7502 10.055 25.5021 9.92751 25.2371 9.8667C24.9713 9.80568 24.6486 9.80142 24.2899 9.83732C23.5702 9.90933 22.6329 10.1509 21.5549 10.5297L21.757 11.1046C22.8155 10.7327 23.7006 10.5087 24.3506 10.4437C24.6766 10.411 24.9256 10.4204 25.1008 10.4606C25.2769 10.5011 25.3395 10.5624 25.3623 10.602C25.3839 10.6394 25.4046 10.7166 25.3621 10.8712C25.3194 11.0264 25.2212 11.2262 25.0552 11.4694C24.7241 11.9542 24.1638 12.5537 23.405 13.2279C21.8913 14.573 19.6358 16.1739 16.9937 17.6993Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-atom-9)\"/><path d=\"M14.4252 24.2226C14.8648 24.2226 15.2212 23.8662 15.2212 23.4266C15.2212 22.987 14.8648 22.6306 14.4252 22.6306C13.9855 22.6306 13.6292 22.987 13.6292 23.4266C13.6292 23.8662 13.9855 24.2226 14.4252 24.2226Z\" fill=\"white\"/><path d=\"M8.07889 13.2525C8.29871 12.8718 8.78554 12.7413 9.16626 12.9611C9.54699 13.1809 9.67743 13.6678 9.45762 14.0485C9.23781 14.4292 8.75098 14.5597 8.37025 14.3399C7.98953 14.1201 7.85908 13.6332 8.07889 13.2525Z\" fill=\"white\"/><path d=\"M22.3462 10.5249C22.566 10.9056 22.4356 11.3924 22.0549 11.6122C21.6742 11.832 21.1873 11.7016 20.9675 11.3209C20.7477 10.9401 20.8781 10.4533 21.2589 10.2335C21.6396 10.0137 22.1264 10.1441 22.3462 10.5249Z\" fill=\"white\"/><path d=\"M16.0003 14.6145C16.7657 14.6145 17.3861 15.235 17.3861 16.0003C17.3861 16.7657 16.7657 17.3861 16.0003 17.3861C15.235 17.3861 14.6145 16.7657 14.6145 16.0003C14.6145 15.235 15.235 14.6145 16.0003 14.6145Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"white\"/></g><defs><linearGradient id=\"emcd-coin-atom-1\" x1=\"16.2924\" y1=\"27.4055\" x2=\"19.2365\" y2=\"17.4932\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.377307\" stop-color=\"white\" stop-opacity=\"0.6\"/><stop offset=\"0.992239\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emcd-coin-atom-2\" x1=\"16.06\" y1=\"4.59453\" x2=\"19.8575\" y2=\"14.1973\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.634963\" stop-color=\"white\" stop-opacity=\"0.81\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emcd-coin-atom-3\" x1=\"14.6162\" y1=\"12.2306\" x2=\"14.6162\" y2=\"23.5222\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"white\" stop-opacity=\"0.81\"/><stop offset=\"0.646422\" stop-color=\"white\"/></linearGradient><linearGradient id=\"emcd-coin-atom-4\" x1=\"8.95117\" y1=\"13.4445\" x2=\"13.9307\" y2=\"16.9571\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"white\" stop-opacity=\"0.6\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emcd-coin-atom-5\" x1=\"26.4455\" y1=\"21.6631\" x2=\"15.4042\" y2=\"19.8256\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.60731\" stop-color=\"white\" stop-opacity=\"0.81\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emcd-coin-atom-6\" x1=\"20.129\" y1=\"15.6396\" x2=\"5.7962\" y2=\"10.3252\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"white\" stop-opacity=\"0.81\"/><stop offset=\"0.478389\" stop-color=\"white\"/></linearGradient><linearGradient id=\"emcd-coin-atom-7\" x1=\"21.871\" y1=\"11.1473\" x2=\"15.8997\" y2=\"13.9219\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"white\" stop-opacity=\"0.6\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emcd-coin-atom-8\" x1=\"5.80365\" y1=\"21.7432\" x2=\"13.2786\" y2=\"13.9479\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.54518\" stop-color=\"white\" stop-opacity=\"0.81\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emcd-coin-atom-9\" x1=\"26.197\" y1=\"10.0149\" x2=\"14.1278\" y2=\"20.0535\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.518582\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0.81\"/></linearGradient><clipPath id=\"emcd-coin-atom-10\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "usdc": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-usdc-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#005FBB\"/><path d=\"M13 27.125C13 27.5 12.7 27.7125 12.35 27.6C7.5 26.05 4 21.525 4 16.1625C4 10.8125 7.5 6.275 12.35 4.725C12.7125 4.6125 13 4.825 13 5.2V6.1375C13 6.3875 12.8125 6.675 12.575 6.7625C8.7375 8.175 6 11.8625 6 16.1625C6 20.475 8.7375 24.15 12.575 25.55C12.8125 25.6375 13 25.925 13 26.175V27.125Z\" fill=\"white\"/><path d=\"M17 23.6625C17 23.9375 16.775 24.1625 16.5 24.1625H15.5C15.225 24.1625 15 23.9375 15 23.6625V22.0875C12.8125 21.7875 11.75 20.575 11.4625 18.9C11.4125 18.6125 11.6375 18.3625 11.925 18.3625H13.0625C13.3 18.3625 13.5 18.5375 13.55 18.7625C13.7625 19.75 14.3375 20.5125 16.0875 20.5125C17.375 20.5125 18.3 19.7875 18.3 18.7125C18.3 17.6375 17.7625 17.225 15.8625 16.9125C13.0625 16.5375 11.7375 15.6875 11.7375 13.5C11.7375 11.8125 13.025 10.4875 15 10.2125V8.6625C15 8.3875 15.225 8.1625 15.5 8.1625H16.5C16.775 8.1625 17 8.3875 17 8.6625V10.25C18.6125 10.5375 19.6375 11.45 19.975 12.975C20.0375 13.2625 19.8125 13.525 19.5125 13.525H18.4625C18.2375 13.525 18.05 13.375 17.9875 13.1625C17.7 12.2 17.0125 11.775 15.8125 11.775C14.4875 11.775 13.8 12.4125 13.8 13.3125C13.8 14.2625 14.1875 14.7375 16.225 15.025C18.975 15.4 20.4 16.1875 20.4 18.525C20.4 20.3 19.075 21.7375 17.0125 22.0625V23.6625H17Z\" fill=\"white\"/><path d=\"M19.65 27.6C19.2875 27.7125 19 27.5 19 27.125V26.1875C19 25.9125 19.1625 25.65 19.425 25.5625C23.25 24.1625 26 20.475 26 16.175C26 11.8625 23.2625 8.1875 19.425 6.7875C19.1875 6.7 19 6.4125 19 6.1625V5.225C19 4.85 19.3 4.6375 19.65 4.75C24.5 6.275 28 10.8125 28 16.1625C28 21.525 24.5 26.05 19.65 27.6Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-usdc-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "dash": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-dash-1)\"><path d=\"M32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32C24.8366 32 32 24.8366 32 16Z\" fill=\"#2992FA\"/><path d=\"M18.9583 7.16319H10.9722L10.3125 10.8611L17.5174 10.8785C21.0764 10.8785 22.1181 12.1632 22.0833 14.2986C22.066 15.3924 21.5972 17.25 21.3889 17.8576C20.8333 19.4549 19.7222 21.2778 15.5035 21.2778H8.48958L7.82986 24.9757H15.7986C18.6111 24.9757 19.809 24.6458 21.0764 24.0556C23.8889 22.7535 25.5556 19.9931 26.2153 16.3646C27.2222 11 25.9722 7.16319 18.9583 7.16319Z\" fill=\"white\"/><path d=\"M7.51737 14.2118C5.41668 14.2118 5.12154 15.5833 4.93057 16.3993C4.67015 17.4757 4.58334 17.9097 4.58334 17.9097H12.7604C14.8611 17.9097 15.1562 16.5382 15.3472 15.7222C15.6076 14.6458 15.6944 14.2118 15.6944 14.2118H7.51737Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-dash-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "dingo": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-dingo-1)\"><path d=\"M16.4562 0C16.6662 0.0366667 16.8779 0.0366667 17.0912 0H17.2663L17.465 0.02625C17.4408 0.10125 17.4458 0.155833 17.48 0.19C17.4843 0.194352 17.4895 0.197806 17.4953 0.200166C17.5011 0.202526 17.5074 0.203744 17.5138 0.20375C17.6013 0.205417 17.7158 0.227083 17.8575 0.26875C18.4308 0.43875 19.08 0.634167 19.805 0.855C20.4233 1.04333 21.3296 1.45958 22.5238 2.10375C22.8313 2.26958 23.1592 2.50333 23.5075 2.805C23.71 2.9825 24.0313 3.14625 24.28 3.37125C25.0458 4.05958 25.6046 4.59625 25.9562 4.98125C26.3487 5.41125 26.7742 5.9725 27.2325 6.665C27.3125 6.78375 27.4212 6.87125 27.4875 6.98125C28.1 7.99875 28.6258 9.04208 29.065 10.1112C29.2363 10.5275 29.31 10.8588 29.4737 11.4213C29.9446 13.0479 30.1562 14.8154 30.1087 16.7237C30.095 17.305 29.96 17.8375 29.9363 18.4075C29.92 18.7912 29.7888 19.0888 29.7288 19.5138C29.6988 19.7229 29.6363 19.9975 29.5413 20.3375C29.1521 21.7258 28.6512 22.9875 28.0387 24.1225C27.7975 24.57 27.3812 25.135 27.14 25.5238C26.9467 25.8354 26.695 26.1658 26.385 26.515C25.7963 27.1762 25.3775 27.6763 24.7537 28.1038C24.7109 28.1326 24.6751 28.1697 24.6488 28.2125C24.5954 28.2983 24.495 28.405 24.3475 28.5325C23.0575 29.6533 21.6138 30.49 20.0163 31.0425C19.3988 31.255 19 31.3975 18.4862 31.5112C18.4346 31.5229 18.3096 31.5879 18.1112 31.7062C18.1099 31.7064 18.1087 31.7071 18.1079 31.7082C18.1071 31.7092 18.1067 31.7105 18.1069 31.7119C18.107 31.7132 18.1077 31.7144 18.1088 31.7152C18.1098 31.716 18.1112 31.7164 18.1125 31.7162C18.1258 31.7196 18.1342 31.7233 18.1375 31.7275C18.1442 31.7369 18.1473 31.7485 18.1461 31.7602C18.145 31.7719 18.1397 31.7829 18.1313 31.7913C18.1021 31.8188 18.0804 31.8567 18.0662 31.905L16.2437 31.9662C16.2396 31.9537 16.2362 31.9392 16.2337 31.9225C16.2305 31.8916 16.2371 31.8602 16.2525 31.8325C16.4125 31.5533 16.5188 31.3408 16.5713 31.195C16.9288 30.2058 17.2546 29.1275 17.5487 27.96C17.5525 27.9451 17.5592 27.9311 17.5685 27.9188C17.5778 27.9066 17.5895 27.8963 17.6029 27.8886C17.6163 27.8809 17.6311 27.876 17.6465 27.8741C17.6619 27.8721 17.6775 27.8733 17.6925 27.8775C18.5908 28.1333 19.505 28.1788 20.435 28.0138C20.7025 27.9671 20.975 27.9225 21.2525 27.88C21.5742 27.8692 21.825 27.7337 22.005 27.4737C22.465 26.8062 22.6654 26.0037 22.6063 25.0662C22.8721 24.5671 22.8575 24.1858 22.5625 23.9225L20.885 20.2062L20.8913 19.9325C20.8913 19.9225 20.8925 19.9129 20.895 19.9037C21.1608 19.0854 21.3596 18.3883 21.4912 17.8125C21.7296 16.7625 21.7621 15.6979 21.5888 14.6187C21.5479 14.3621 21.5317 14.1587 21.54 14.0087C21.5575 13.6721 21.5812 13.4696 21.6112 13.4012C21.7612 13.0529 21.8692 12.7192 21.935 12.4C22.3258 10.6317 22.6258 8.86542 22.835 7.10125C22.88 6.7175 22.8687 6.47125 22.9175 6.16375C23.0262 5.4725 23.01 4.77125 23.0037 4.04375C23.8621 4.66458 24.5513 5.27208 25.0713 5.86625C25.7079 6.59375 26.3162 7.45208 26.8962 8.44125C27.3196 9.16208 27.6329 9.83875 27.8363 10.4712C27.9938 10.9612 28.2363 11.49 28.3838 12.1062C29.2596 15.7546 28.9333 19.2579 27.405 22.6162C27.0233 23.4529 26.6125 24.1696 26.1725 24.7663C25.7067 25.3971 25.1712 26.0292 24.5662 26.6625C23.6446 27.6258 22.6008 28.4404 21.435 29.1063C20.8825 29.4225 20.5725 29.5325 19.8913 29.8325C19.3513 30.0713 18.8337 30.1938 18.3025 30.37C18.2552 30.3858 18.2098 30.408 18.1675 30.4363C17.8725 30.6325 17.3013 31.0587 17.1525 31.3962C17.1454 31.4116 17.1426 31.4286 17.1445 31.4454C17.1464 31.4622 17.1528 31.4782 17.1631 31.4916C17.1734 31.505 17.1872 31.5153 17.203 31.5214C17.2187 31.5275 17.2359 31.5292 17.2525 31.5263L18.7663 31.2663C18.788 31.263 18.8081 31.2514 18.8225 31.2337C18.8625 31.1846 18.9129 31.1521 18.9737 31.1362C20.1875 30.82 21.3025 30.245 22.3913 29.61C23.2171 29.1275 23.8546 28.6708 24.3037 28.24C24.6121 27.945 24.8008 27.77 24.87 27.715C25.1505 27.4901 25.4017 27.2301 25.6175 26.9412C25.7025 26.8279 25.9083 26.585 26.235 26.2125C26.3992 26.025 26.59 25.7762 26.8075 25.4662C27.1925 24.9196 27.4488 24.5317 27.5763 24.3025C28.115 23.3337 28.645 22.1913 29.0025 21.0613C29.955 18.0513 30.0475 15.0217 29.28 11.9725C29.2208 11.74 29.0908 11.2975 28.89 10.645C28.6683 9.92333 28.3904 9.30417 28.0562 8.7875C28.0272 8.74347 28.0033 8.6965 27.985 8.6475C27.7333 7.98583 27.3925 7.38833 26.9625 6.855C26.9 6.7775 26.8375 6.67458 26.775 6.54625C26.7584 6.51386 26.7383 6.48366 26.715 6.45625C26.3783 6.06458 26.1583 5.79917 26.055 5.66C25.6075 5.05625 25.2525 4.75875 24.6162 4.10375C24.5848 4.07069 24.5476 4.04358 24.5063 4.02375C24.4088 3.97625 24.3179 3.8975 24.2337 3.7875C24.2089 3.75517 24.1794 3.72655 24.1462 3.7025C23.7987 3.44875 23.5175 3.1575 23.2113 2.9875C22.8138 2.76625 22.3863 2.40375 21.905 2.16875C20.8075 1.63292 20.0962 1.30958 19.7712 1.19875C19.2187 1.01292 18.3112 0.784167 17.0487 0.5125C16.6925 0.43625 16.3825 0.4525 15.9712 0.41875C15.7404 0.399583 15.4692 0.399167 15.1575 0.4175C14.135 0.4775 13.0813 0.63375 11.9963 0.88625C11.7388 0.94625 11.4088 1.05292 11.0063 1.20625C10.7904 1.28792 10.4637 1.40583 10.0262 1.56C9.64792 1.69333 8.93917 2.04958 7.9 2.62875C7.85774 2.65196 7.81899 2.68145 7.785 2.71625C7.56667 2.94458 7.31 3.11958 7.015 3.24125C6.973 3.25854 6.93509 3.28452 6.90375 3.3175C6.73125 3.49667 6.50792 3.66583 6.23375 3.825C6.19637 3.8466 6.16158 3.87217 6.13 3.90125C5.72917 4.26542 5.28917 4.68292 4.81 5.15375C4.32583 5.62875 3.95167 6.04792 3.6875 6.41125C3.28167 6.97125 3.08 7.24333 3.0825 7.2275C3.08274 7.22773 3.0825 7.22717 3.0825 7.2275C3.08227 7.22726 3.08158 7.22625 3.08125 7.22625L2.43375 8.1975C2.42053 8.21651 2.41079 8.23811 2.405 8.26125L2.325 8.5575C2.32336 8.56327 2.32037 8.56881 2.31625 8.57375C1.89958 9.13875 1.61083 9.76333 1.45 10.4475C1.42083 10.5733 1.36 10.6975 1.2675 10.82C1.24267 10.8523 1.22365 10.8882 1.21125 10.9263C0.78875 12.2154 0.517083 13.5621 0.39625 14.9663C0.38125 15.1413 0.377917 15.3737 0.38625 15.6637C0.386831 15.6803 0.392811 15.6963 0.403282 15.7092C0.413753 15.7221 0.428143 15.7312 0.444266 15.7351C0.460389 15.7391 0.477364 15.7377 0.492612 15.7311C0.50786 15.7245 0.520549 15.7132 0.52875 15.6987C0.702917 15.3846 0.962083 14.8133 1.30625 13.985C1.59375 13.2925 1.67875 12.475 1.91375 11.7388C2.89042 8.67458 4.63583 6.18333 7.15 4.265C7.5325 3.9725 7.95375 3.765 8.30625 3.43125C8.31953 3.41962 8.33422 3.40955 8.35 3.40125L9.695 2.7375C9.70473 2.73325 9.71562 2.73248 9.72586 2.73531C9.73609 2.73815 9.74503 2.74441 9.75119 2.75306C9.75735 2.76171 9.76034 2.77222 9.75967 2.78281C9.759 2.79341 9.7547 2.80345 9.7475 2.81125C9.43 3.13875 9.2025 3.4225 8.81125 3.7875C8.53042 4.04833 8.28042 4.3375 8.06125 4.655C7.30958 5.36333 6.69875 6.07583 6.22875 6.7925C5.81792 7.4175 5.43458 8.15375 5.07875 9.00125L4.6425 9.855C4.63917 9.86248 4.63498 9.86961 4.63 9.87625C3.89417 10.8846 3.33667 11.6313 2.9575 12.1163C2.59667 12.5771 2.34042 12.9754 2.18875 13.3112C1.87458 14.0062 1.68958 14.445 1.63375 14.6275C1.38375 15.4483 1.11542 16.1508 0.82875 16.735C0.74125 16.9133 0.502083 17.3229 0.11125 17.9638L0 17.0112V15.0013C0.61875 6.83875 6.80375 0.635 14.9675 0H16.4562ZM23.5325 11.22L23.4538 11.215C23.4464 11.2141 23.439 11.2156 23.4327 11.2193C23.4263 11.223 23.4213 11.2287 23.4185 11.2355C23.4157 11.2423 23.4151 11.2499 23.417 11.257C23.4188 11.2641 23.423 11.2704 23.4287 11.275C24.0871 11.8442 24.8112 11.9229 25.6012 11.5112C26.3012 11.1471 26.6179 10.5783 26.5513 9.805C26.4946 9.01 26.1017 8.54333 25.3725 8.405C24.5792 8.255 23.9112 8.46125 23.3687 9.02375C23.1087 9.29458 22.9771 9.60417 22.9737 9.9525C22.9687 10.41 23.0462 11.065 23.5325 11.22ZM24.1125 14.4775C24.4558 15.0033 24.9496 15.2583 25.5938 15.2425C26.5754 15.2183 27.2 14.7637 27.4675 13.8787C27.515 13.3337 27.4067 12.8858 27.1425 12.535C27.1417 12.2867 27.1021 12.0542 27.0238 11.8375C27.0138 11.8108 26.9979 11.7979 26.9762 11.7987C26.9579 11.7996 26.9367 11.8063 26.9125 11.8188C26.8975 11.7663 26.8621 11.7325 26.8062 11.7175C26.7997 11.7159 26.7932 11.7159 26.7875 11.7175L25.1225 12.1325C25.0988 12.1385 25.0768 12.1497 25.0581 12.1653C25.0394 12.181 25.0244 12.2006 25.0144 12.2229C25.0043 12.2451 24.9993 12.2693 24.9999 12.2937C25.0004 12.3181 25.0064 12.342 25.0175 12.3638C25.0617 12.4513 25.0908 12.5396 25.105 12.6287C25.1059 12.6355 25.1047 12.6423 25.1015 12.6483C25.0983 12.6543 25.0934 12.6591 25.0873 12.6621C25.0813 12.6652 25.0744 12.6662 25.0677 12.6652C25.061 12.6641 25.0548 12.661 25.05 12.6562L24.7388 12.345C24.7026 12.309 24.6549 12.2869 24.604 12.2826C24.553 12.2782 24.5021 12.2919 24.46 12.3212C24.0133 12.6346 23.815 13.0583 23.865 13.5925C23.9017 13.9875 23.9842 14.2825 24.1125 14.4775ZM24.2375 16.2738C24.2383 16.2904 24.24 16.3054 24.2425 16.3188C24.2457 16.3385 24.2556 16.3567 24.2705 16.3705C24.2854 16.3843 24.3045 16.3929 24.325 16.395L25.8825 16.5662L25.1437 16.9562C25.1296 16.9637 25.1154 16.97 25.1012 16.975C24.7587 17.0942 24.435 17.2508 24.13 17.445C24.094 17.4679 24.0647 17.5003 24.045 17.5387C23.95 17.7254 23.9483 17.9337 24.04 18.1637C24.0583 18.2537 24.1933 18.3092 24.445 18.33C25.4017 18.41 26.3446 18.4963 27.2738 18.5888C27.3019 18.5913 27.33 18.5839 27.3533 18.568C27.3765 18.552 27.3935 18.5284 27.4013 18.5012C27.4646 18.2754 27.4725 18.0787 27.425 17.9112C27.4508 17.8829 27.4663 17.8504 27.4713 17.8137C27.4725 17.8048 27.4719 17.7957 27.4695 17.7869C27.4671 17.7782 27.463 17.77 27.4574 17.7629C27.4518 17.7558 27.4448 17.7499 27.4369 17.7455C27.429 17.7411 27.4203 17.7384 27.4112 17.7375L25.7437 17.5575L27.4638 16.705C27.5018 16.6864 27.533 16.6557 27.5525 16.6175C27.6542 16.4208 27.6733 16.1988 27.61 15.9513C27.6108 15.8688 27.5738 15.8246 27.4988 15.8188C26.4988 15.7438 25.4879 15.6529 24.4662 15.5463C24.3979 15.5392 24.3296 15.5592 24.2758 15.6019C24.2221 15.6447 24.1872 15.7068 24.1787 15.775C24.1612 15.9183 24.145 16.0625 24.13 16.2075C24.1258 16.2508 24.1325 16.2779 24.15 16.2887C24.17 16.2996 24.1992 16.2946 24.2375 16.2738ZM24.1225 19.62L23.7237 19.6437C23.7144 19.6448 23.7058 19.649 23.6992 19.6556C23.6926 19.6623 23.6884 19.6709 23.6874 19.6803C23.6864 19.6896 23.6886 19.6989 23.6936 19.7068C23.6986 19.7147 23.7061 19.7207 23.715 19.7237L26.8438 20.5688C26.8756 20.5774 26.9095 20.5742 26.9394 20.5597C26.9692 20.5453 26.9929 20.5205 27.0063 20.49C27.0896 20.295 27.14 20.0746 27.1575 19.8288C27.1825 19.7521 27.135 19.6979 27.015 19.6663C26.5825 19.5529 25.5992 19.2867 24.065 18.8675C24.0362 18.8596 24.0061 18.8574 23.9764 18.8612C23.9468 18.8649 23.9182 18.8745 23.8923 18.8894C23.8664 18.9043 23.8436 18.9241 23.8254 18.9478C23.8072 18.9715 23.7939 18.9986 23.7862 19.0275L23.6725 19.4475C23.6674 19.4664 23.6666 19.4861 23.6703 19.5053C23.6739 19.5245 23.6819 19.5426 23.6935 19.5583C23.7052 19.5739 23.7203 19.5867 23.7377 19.5957C23.755 19.6047 23.7742 19.6095 23.7938 19.61L24.1225 19.62ZM22.59 22.4813C22.555 22.4913 22.5363 22.4983 22.5338 22.5025C22.5276 22.5145 22.5239 22.5276 22.5227 22.541C22.5216 22.5544 22.5231 22.5679 22.5272 22.5807C22.5313 22.5935 22.5378 22.6053 22.5464 22.6154C22.5551 22.6256 22.5656 22.634 22.5775 22.64L25.3375 24.0863C25.354 24.095 25.372 24.1003 25.3906 24.102C25.4091 24.1037 25.4278 24.1017 25.4455 24.0961C25.4632 24.0905 25.4795 24.0814 25.4936 24.0695C25.5077 24.0575 25.5192 24.0428 25.5275 24.0263L25.935 23.2175C26.2508 22.7792 26.3517 22.285 26.2375 21.735C26.18 21.4575 26.0579 21.2337 25.8713 21.0637C25.3454 20.5837 24.7575 20.3833 24.1075 20.4625C23.29 20.5625 22.7038 21.6037 22.5088 22.32C22.4896 22.3892 22.5167 22.4429 22.59 22.4813Z\" fill=\"#CAA11F\"/><path d=\"M17.0913 0C16.8779 0.0366667 16.6663 0.0366667 16.4563 0H17.0913Z\" fill=\"black\"/><path d=\"M32 14.7288V17.4313C31.8825 18.3388 31.7671 19.0383 31.6537 19.53C30.2912 25.46 25.82 30.0338 19.9375 31.565C19.325 31.725 18.7012 31.8383 18.0662 31.905C18.0804 31.8567 18.1021 31.8188 18.1313 31.7913C18.1397 31.7829 18.145 31.7719 18.1461 31.7602C18.1473 31.7485 18.1442 31.7369 18.1375 31.7275C18.1342 31.7233 18.1258 31.7196 18.1125 31.7163L18.1088 31.7152L18.1069 31.7119L18.1079 31.7082L18.1112 31.7063C18.3096 31.5879 18.4346 31.5229 18.4862 31.5113C19 31.3975 19.3988 31.255 20.0163 31.0425C21.6138 30.49 23.0575 29.6533 24.3475 28.5325C24.495 28.405 24.5954 28.2983 24.6487 28.2125C24.6751 28.1697 24.7109 28.1326 24.7537 28.1038C25.3775 27.6763 25.7963 27.1763 26.385 26.515C26.695 26.1658 26.9467 25.8354 27.14 25.5238C27.3812 25.135 27.7975 24.57 28.0387 24.1225C28.6512 22.9875 29.1521 21.7258 29.5413 20.3375C29.6363 19.9975 29.6988 19.7229 29.7288 19.5138C29.7888 19.0888 29.92 18.7913 29.9363 18.4075C29.96 17.8375 30.095 17.305 30.1087 16.7238C30.1562 14.8154 29.9446 13.0479 29.4737 11.4213C29.31 10.8588 29.2363 10.5275 29.065 10.1113C28.6258 9.04209 28.1 7.99875 27.4875 6.98125C27.4212 6.87125 27.3125 6.78375 27.2325 6.665C26.7742 5.9725 26.3487 5.41125 25.9562 4.98125C25.6046 4.59625 25.0458 4.05959 24.28 3.37125C24.0313 3.14625 23.71 2.9825 23.5075 2.805C23.1592 2.50334 22.8312 2.26959 22.5237 2.10375C21.3296 1.45959 20.4233 1.04334 19.805 0.855003C19.08 0.634169 18.4308 0.438753 17.8575 0.268753C17.7158 0.227086 17.6012 0.205419 17.5137 0.203753C17.5074 0.203746 17.5011 0.202528 17.4953 0.200169C17.4895 0.197809 17.4843 0.194354 17.48 0.190003C17.4458 0.155836 17.4408 0.101253 17.465 0.0262527C21.56 0.368753 25.3462 2.35125 28.0562 5.41125C30.3662 8.01959 31.6808 11.1254 32 14.7288ZM26.0641 4.0959C26.0732 4.08105 26.0667 4.05695 26.0452 4.02496C26.0237 3.99298 25.9874 3.95374 25.9385 3.9095C25.8897 3.86525 25.8291 3.81686 25.7604 3.76708C25.6916 3.71731 25.616 3.66713 25.5378 3.6194C25.4596 3.57168 25.3804 3.52735 25.3047 3.48894C25.229 3.45053 25.1583 3.4188 25.0966 3.39556C25.0349 3.37231 24.9834 3.35802 24.9451 3.35348C24.9068 3.34894 24.8825 3.35425 24.8734 3.3691C24.8643 3.38395 24.8708 3.40806 24.8923 3.44004C24.9138 3.47203 24.9501 3.51126 24.999 3.55551C25.0478 3.59976 25.1084 3.64815 25.1771 3.69792C25.2459 3.7477 25.3215 3.79788 25.3997 3.8456C25.4779 3.89333 25.5571 3.93766 25.6328 3.97607C25.7085 4.01447 25.7792 4.04621 25.8409 4.06945C25.9026 4.09269 25.9541 4.10699 25.9924 4.11153C26.0307 4.11607 26.055 4.11076 26.0641 4.0959ZM27.1887 5.71375C27.1794 5.71393 27.1702 5.71664 27.1622 5.72158C27.1542 5.72652 27.1477 5.73351 27.1434 5.74178C27.1392 5.75004 27.1373 5.75926 27.138 5.76843C27.1387 5.7776 27.142 5.78636 27.1475 5.79375C27.255 5.94375 27.3608 6.1075 27.465 6.285C27.635 6.57375 28.06 6.54 28.3438 6.53625C28.3575 6.53601 28.3709 6.53229 28.3828 6.52545C28.3947 6.51861 28.4047 6.50888 28.4118 6.49714C28.4189 6.48541 28.4229 6.47207 28.4235 6.45836C28.424 6.44466 28.4211 6.43103 28.415 6.41875C28.2908 6.17542 28.09 5.94792 27.8125 5.73625C27.7939 5.7217 27.7706 5.71378 27.7463 5.71375H27.1887ZM29.2437 7.60375C29.1637 7.51875 29.0833 7.38334 29.0025 7.1975C28.9818 7.15032 28.9487 7.10968 28.9069 7.07994C28.865 7.05021 28.816 7.03252 28.765 7.02875L28.0562 6.97375C28.0428 6.97268 28.0293 6.97574 28.0176 6.98254C28.006 6.98934 27.9967 6.99954 27.9909 7.01178C27.9852 7.02402 27.9834 7.03771 27.9857 7.05102C27.988 7.06433 27.9943 7.07662 28.0037 7.08625C28.1571 7.24459 28.2583 7.39917 28.3075 7.55C28.3223 7.59447 28.3499 7.63358 28.3868 7.66248C28.4237 7.69138 28.4683 7.70877 28.515 7.7125L29.1675 7.76375C29.1866 7.76521 29.2057 7.76085 29.2223 7.75124C29.2389 7.74162 29.2522 7.72721 29.2605 7.7099C29.2687 7.69258 29.2716 7.67318 29.2686 7.65423C29.2656 7.63529 29.2569 7.61769 29.2437 7.60375ZM28.6513 8.295L28.9312 8.87125C28.9485 8.90635 28.9751 8.93594 29.0083 8.9567C29.0414 8.97746 29.0797 8.98856 29.1187 8.98875L29.8713 8.99C29.8875 8.99001 29.9036 8.98593 29.9178 8.97816C29.9321 8.97038 29.9442 8.95917 29.953 8.94555C29.9617 8.93194 29.9668 8.91638 29.9678 8.90033C29.9688 8.88427 29.9657 8.86825 29.9587 8.85375L29.7125 8.34625C29.6919 8.30396 29.6598 8.2683 29.6198 8.24332C29.5798 8.21835 29.5335 8.20508 29.4862 8.205L28.7087 8.2025C28.6978 8.2024 28.687 8.20511 28.6774 8.21038C28.6679 8.21565 28.6598 8.2233 28.654 8.23259C28.6482 8.24189 28.6449 8.25251 28.6445 8.26344C28.644 8.27437 28.6463 8.28524 28.6513 8.295ZM29.1663 9.50875L29.4638 10.1175C29.4822 10.1547 29.5105 10.186 29.5456 10.2078C29.5808 10.2297 29.6212 10.2413 29.6625 10.2413H30.4587C30.476 10.2413 30.493 10.2369 30.5082 10.2286C30.5233 10.2203 30.536 10.2083 30.5452 10.1937C30.5543 10.1792 30.5596 10.1626 30.5604 10.1455C30.5613 10.1285 30.5577 10.1115 30.55 10.0963L30.2887 9.56125C30.2671 9.51635 30.2331 9.47846 30.1907 9.45193C30.1482 9.42539 30.099 9.4113 30.0487 9.41125H29.2275C29.2159 9.41112 29.2045 9.41395 29.1944 9.41948C29.1843 9.42501 29.1757 9.43306 29.1696 9.44284C29.1634 9.45263 29.1599 9.46383 29.1593 9.47537C29.1587 9.48691 29.1611 9.4984 29.1663 9.50875ZM30.3237 11.4275C30.5496 11.4292 30.7396 11.42 30.8937 11.4C30.9068 11.3983 30.9192 11.3936 30.9302 11.3863C30.9411 11.3791 30.9502 11.3694 30.9568 11.3581C30.9635 11.3467 30.9674 11.334 30.9684 11.3209C30.9694 11.3078 30.9674 11.2947 30.9625 11.2825L30.7612 10.775C30.7476 10.7403 30.7249 10.7098 30.6954 10.6868C30.666 10.6637 30.6309 10.6489 30.5938 10.6438C30.5613 10.6379 30.4571 10.6346 30.2812 10.6338C30.0554 10.6313 29.865 10.6404 29.71 10.6613C29.6971 10.663 29.6848 10.6677 29.674 10.6749C29.6632 10.6821 29.6542 10.6916 29.6476 10.7028C29.641 10.714 29.637 10.7265 29.6359 10.7394C29.6348 10.7524 29.6366 10.7654 29.6413 10.7775L29.8425 11.285C29.8562 11.3197 29.8789 11.3502 29.9083 11.3732C29.9378 11.3963 29.9729 11.4111 30.01 11.4163C30.0433 11.4221 30.1479 11.4258 30.3237 11.4275ZM31.1413 12.0413C31.1238 11.9898 31.0906 11.9452 31.0464 11.9136C31.0023 11.882 30.9493 11.865 30.895 11.865H30.105C30.0842 11.8651 30.0636 11.8702 30.0451 11.8797C30.0266 11.8893 30.0106 11.903 29.9985 11.9199C29.9864 11.9368 29.9786 11.9562 29.9756 11.9767C29.9726 11.9971 29.9745 12.018 29.9813 12.0375L30.12 12.4438C30.1409 12.5047 30.1803 12.5576 30.2328 12.5951C30.2852 12.6325 30.3481 12.6526 30.4125 12.6525H31.1213C31.1472 12.6526 31.1728 12.6466 31.196 12.6349C31.2191 12.6232 31.2391 12.6062 31.2543 12.5852C31.2694 12.5643 31.2794 12.5401 31.2832 12.5146C31.287 12.4891 31.2846 12.4631 31.2763 12.4388L31.1413 12.0413ZM30.3025 13.8925L31.4412 13.8588C31.4493 13.8584 31.457 13.855 31.4625 13.8492C31.4681 13.8433 31.4713 13.8356 31.4713 13.8275L31.455 13.26C31.4535 13.2101 31.4308 13.1628 31.3919 13.1286C31.353 13.0944 31.3011 13.076 31.2475 13.0775L30.45 13.1013C30.3964 13.1027 30.3455 13.1239 30.3084 13.1602C30.2714 13.1965 30.2513 13.245 30.2525 13.295L30.27 13.8625C30.2702 13.8666 30.2711 13.8706 30.2729 13.8744C30.2746 13.8781 30.277 13.8815 30.28 13.8842C30.283 13.887 30.2866 13.8892 30.2904 13.8906C30.2943 13.892 30.2984 13.8927 30.3025 13.8925ZM31.6185 14.4145C31.6174 14.3816 31.6034 14.3506 31.5795 14.3281C31.5556 14.3057 31.5237 14.2936 31.4909 14.2947L30.5014 14.3258C30.4686 14.3268 30.4375 14.3408 30.4151 14.3647C30.3926 14.3887 30.3806 14.4205 30.3816 14.4533L30.399 15.0081C30.4001 15.0409 30.4141 15.0719 30.438 15.0944C30.4619 15.1168 30.4938 15.1289 30.5266 15.1279L31.5161 15.0968C31.5489 15.0957 31.58 15.0817 31.6024 15.0578C31.6249 15.0339 31.6369 15.002 31.6359 14.9692L31.6185 14.4145ZM31.668 15.6323C31.668 15.6195 31.6655 15.6068 31.6607 15.595C31.6558 15.5832 31.6486 15.5724 31.6396 15.5633C31.6306 15.5543 31.6198 15.5471 31.608 15.5421C31.5962 15.5372 31.5835 15.5347 31.5707 15.5347L30.5332 15.5329C30.5204 15.5328 30.5077 15.5353 30.4959 15.5402C30.484 15.5451 30.4733 15.5522 30.4642 15.5613C30.4551 15.5703 30.4479 15.5811 30.443 15.5929C30.4381 15.6047 30.4355 15.6174 30.4355 15.6302L30.4345 16.2352C30.4345 16.248 30.437 16.2607 30.4418 16.2725C30.4467 16.2843 30.4539 16.2951 30.4629 16.3042C30.4719 16.3132 30.4827 16.3204 30.4945 16.3254C30.5063 16.3303 30.519 16.3328 30.5318 16.3329L31.5693 16.3347C31.5821 16.3347 31.5948 16.3322 31.6066 16.3273C31.6185 16.3224 31.6292 16.3153 31.6383 16.3062C31.6474 16.2972 31.6546 16.2864 31.6595 16.2746C31.6644 16.2628 31.667 16.2501 31.667 16.2373L31.668 15.6323ZM31.6435 16.9004C31.6438 16.862 31.6289 16.825 31.6019 16.7975C31.575 16.7701 31.5382 16.7545 31.4998 16.7542L30.5498 16.7459C30.5114 16.7455 30.4744 16.7605 30.4469 16.7874C30.4195 16.8144 30.4039 16.8511 30.4036 16.8896L30.399 17.4146C30.3987 17.453 30.4136 17.49 30.4406 17.5175C30.4675 17.5449 30.5043 17.5605 30.5427 17.5608L31.4927 17.5691C31.5311 17.5695 31.5681 17.5545 31.5956 17.5276C31.623 17.5006 31.6386 17.4639 31.6389 17.4254L31.6435 16.9004ZM30.3188 18.7463H31.3213C31.3441 18.7463 31.3667 18.7418 31.3877 18.7331C31.4088 18.7245 31.428 18.7117 31.4441 18.6957C31.4602 18.6797 31.473 18.6607 31.4818 18.6398C31.4905 18.6188 31.495 18.5964 31.495 18.5738V18.1288C31.495 18.11 31.4913 18.0915 31.4841 18.0742C31.4768 18.0569 31.4662 18.0412 31.4529 18.028C31.4395 18.0148 31.4237 18.0043 31.4063 17.9971C31.3888 17.9899 31.3701 17.9863 31.3512 17.9863H30.4963C30.463 17.9862 30.4308 17.9976 30.4051 18.0185C30.3793 18.0395 30.3616 18.0687 30.355 18.1013L30.2412 18.6513C30.239 18.6629 30.2394 18.6748 30.2422 18.6862C30.2451 18.6977 30.2504 18.7083 30.2579 18.7174C30.2653 18.7265 30.2746 18.7338 30.2851 18.7388C30.2956 18.7438 30.3071 18.7463 30.3188 18.7463ZM31.3113 19.3375C31.3133 19.3273 31.3131 19.3168 31.3106 19.3067C31.3082 19.2966 31.3036 19.2873 31.2971 19.2792C31.2906 19.2712 31.2825 19.2648 31.2733 19.2604C31.264 19.2559 31.254 19.2537 31.2437 19.2538H30.335C30.2897 19.2538 30.2457 19.2688 30.2098 19.2964C30.1739 19.3239 30.148 19.3625 30.1362 19.4063L30.0138 19.8575C30.0095 19.8731 30.0089 19.8894 30.012 19.9052C30.0152 19.921 30.0219 19.9359 30.0317 19.9488C30.0414 19.9616 30.0541 19.972 30.0685 19.9791C30.083 19.9863 30.0989 19.99 30.115 19.99H31.1262C31.1407 19.99 31.1546 19.985 31.1658 19.9759C31.1769 19.9668 31.1846 19.9541 31.1875 19.94L31.3113 19.3375ZM30.8375 21.0513L30.9675 20.6563C30.9755 20.632 30.9775 20.6062 30.9734 20.581C30.9693 20.5558 30.9591 20.5319 30.9438 20.5114C30.9285 20.4908 30.9085 20.4742 30.8855 20.4629C30.8624 20.4515 30.837 20.4458 30.8113 20.4463L30.1087 20.4538C30.0449 20.4543 29.9829 20.4748 29.9314 20.5122C29.8798 20.5496 29.8413 20.6022 29.8213 20.6625L29.6887 21.0675C29.6824 21.0868 29.6808 21.1073 29.6841 21.1274C29.6873 21.1475 29.6953 21.1665 29.7074 21.183C29.7194 21.1994 29.7352 21.2128 29.7535 21.2221C29.7718 21.2314 29.792 21.2362 29.8125 21.2363L30.595 21.2288C30.6489 21.2283 30.7013 21.2109 30.7448 21.179C30.7883 21.1472 30.8208 21.1025 30.8375 21.0513ZM29.245 22.39C29.2403 22.4003 29.2383 22.4116 29.2392 22.4228C29.2401 22.4341 29.2439 22.4449 29.2501 22.4543C29.2564 22.4637 29.2649 22.4713 29.275 22.4765C29.285 22.4816 29.2962 22.4841 29.3075 22.4838L30.1075 22.4675C30.1563 22.4663 30.2037 22.4515 30.2444 22.4248C30.2851 22.3981 30.3173 22.3604 30.3375 22.3163L30.5825 21.79C30.5895 21.775 30.5925 21.7584 30.5912 21.7418C30.59 21.7253 30.5844 21.7093 30.5752 21.6954C30.5659 21.6815 30.5532 21.6702 30.5383 21.6624C30.5234 21.6547 30.5068 21.6509 30.49 21.6513L29.715 21.6663C29.6746 21.6672 29.6353 21.6793 29.6015 21.7014C29.5677 21.7235 29.5408 21.7546 29.5238 21.7913L29.245 22.39ZM28.6963 23.57C28.6914 23.5798 28.6891 23.5906 28.6896 23.6014C28.69 23.6123 28.6932 23.6229 28.6988 23.6322C28.7044 23.6416 28.7122 23.6493 28.7216 23.6548C28.731 23.6603 28.7416 23.6634 28.7525 23.6638L29.5338 23.675C29.5814 23.6757 29.6282 23.6631 29.6688 23.6386C29.7095 23.614 29.7424 23.5786 29.7638 23.5363L30.02 23.0313C30.0271 23.0168 30.0305 23.0007 30.0298 22.9846C30.0291 22.9685 30.0244 22.9528 30.0161 22.939C30.0077 22.9252 29.996 22.9137 29.9821 22.9055C29.9681 22.8974 29.9524 22.8929 29.9363 22.8925L29.1787 22.8813C29.1395 22.8804 29.1008 22.8906 29.067 22.9107C29.0332 22.9308 29.0057 22.96 28.9875 22.995L28.6963 23.57ZM28.0725 24.7538C28.059 24.768 28.05 24.786 28.0467 24.8053C28.0433 24.8247 28.0458 24.8446 28.0537 24.8624C28.0616 24.8803 28.0746 24.8953 28.0911 24.9056C28.1076 24.9158 28.1268 24.9208 28.1462 24.92L28.8213 24.8863C28.8695 24.8838 28.916 24.8672 28.9549 24.8385C28.9938 24.8099 29.0234 24.7704 29.04 24.725C29.095 24.5708 29.2037 24.4142 29.3662 24.255C29.3761 24.2452 29.3828 24.2327 29.3854 24.2191C29.388 24.2055 29.3864 24.1914 29.3808 24.1787C29.3753 24.166 29.3661 24.1553 29.3543 24.1479C29.3426 24.1406 29.3289 24.1369 29.315 24.1375L28.5825 24.1738C28.5298 24.1761 28.4787 24.193 28.4347 24.2225C28.3907 24.252 28.3553 24.2931 28.3325 24.3413C28.2442 24.5304 28.1575 24.6679 28.0725 24.7538ZM27.255 26.155L27.8125 26.1513C27.8368 26.1512 27.8601 26.1433 27.8787 26.1288C28.1554 25.9154 28.355 25.6867 28.4775 25.4425C28.4833 25.4303 28.486 25.4168 28.4853 25.4032C28.4846 25.3897 28.4805 25.3766 28.4735 25.365C28.4664 25.3535 28.4565 25.3439 28.4448 25.3371C28.433 25.3303 28.4198 25.3266 28.4062 25.3263C28.1225 25.3238 27.6975 25.2925 27.5287 25.5813C27.4254 25.7596 27.3204 25.9242 27.2138 26.075C27.2083 26.0824 27.205 26.0912 27.2042 26.1003C27.2035 26.1095 27.2054 26.1187 27.2097 26.127C27.2139 26.1353 27.2204 26.1422 27.2284 26.1472C27.2364 26.1521 27.2456 26.1548 27.255 26.155ZM27.0462 27.2225C27.1746 27.0333 27.3687 26.8438 27.6287 26.6538C27.6377 26.6473 27.6443 26.6382 27.6478 26.6277C27.6512 26.6172 27.6513 26.6059 27.648 26.5954C27.6447 26.5849 27.6381 26.5757 27.6293 26.5691C27.6205 26.5626 27.6098 26.5589 27.5987 26.5588H26.8725C26.8519 26.5588 26.8314 26.5635 26.8128 26.5726C26.7942 26.5817 26.7778 26.5949 26.765 26.6113L26.2288 27.2825C26.2223 27.2904 26.2183 27.3 26.2172 27.3102C26.216 27.3203 26.2178 27.3306 26.2222 27.3397C26.2267 27.3489 26.2337 27.3566 26.2423 27.362C26.251 27.3674 26.261 27.3701 26.2712 27.37H26.7687C26.8234 27.37 26.8773 27.3565 26.9257 27.3308C26.9741 27.3051 27.0155 27.2679 27.0462 27.2225Z\" fill=\"#9E792B\"/><path d=\"M23.0037 4.04375C22.9312 3.78458 22.8617 3.455 22.795 3.055C22.77 2.9025 22.7025 2.77416 22.5925 2.67C22.5642 2.64259 22.5264 2.62656 22.4862 2.625C22.0087 2.60333 21.5642 2.73916 21.1525 3.0325C21.22 2.90666 21.2096 2.82375 21.1212 2.78375C20.1387 2.34208 19.6375 2.11666 19.6175 2.1075C19.5576 2.08089 19.4953 2.05996 19.4312 2.045C18.9762 1.94125 18.5712 1.7475 18.1225 1.6625C17.175 1.48166 16.6029 1.38333 16.4062 1.3675C15.3446 1.28166 14.2962 1.345 13.2612 1.5575C13.2542 1.55873 13.2476 1.56172 13.242 1.56619C13.2364 1.57066 13.232 1.57646 13.2293 1.58307C13.2266 1.58968 13.2255 1.59687 13.2263 1.60398C13.2271 1.61109 13.2296 1.61789 13.2337 1.62375L13.3437 1.78625C12.8921 1.30041 12.29 1.23833 11.5375 1.6C11.3992 1.66666 11.0354 1.885 10.4462 2.255C10.27 2.365 10.1675 2.49125 10.0925 2.66625C10.0874 2.67659 10.086 2.68838 10.0886 2.69963C10.0912 2.71087 10.0976 2.72087 10.1067 2.72794C10.1158 2.735 10.1271 2.73869 10.1387 2.73838C10.1502 2.73808 10.1613 2.73379 10.17 2.72625C10.3533 2.58041 10.5512 2.48166 10.7637 2.43C11.2875 2.30125 11.8625 2.06 12.345 1.9575C12.3646 1.95341 12.3848 1.95515 12.4033 1.96249C12.4218 1.96983 12.4376 1.98245 12.4487 1.99875C12.5971 2.21625 12.7054 2.45791 12.7737 2.72375C12.595 2.43 12.1462 2.49375 11.8512 2.58C11.3896 2.71333 11.02 2.89541 10.7425 3.12625C9.70832 3.99125 8.87082 5.03291 8.22999 6.25125C8.16624 5.60875 8.51874 5.08125 8.78749 4.5575C8.79418 4.54495 8.79696 4.5307 8.79548 4.51656C8.794 4.50242 8.78833 4.48905 8.77919 4.47816C8.77005 4.46727 8.75786 4.45937 8.74419 4.45546C8.73052 4.45156 8.716 4.45183 8.70249 4.45625L8.06124 4.655C8.2804 4.3375 8.5304 4.04833 8.81124 3.7875C9.20249 3.4225 9.42999 3.13875 9.74749 2.81125C9.75469 2.80344 9.75898 2.7934 9.75966 2.78281C9.76033 2.77221 9.75733 2.76171 9.75118 2.75306C9.74502 2.74441 9.73607 2.73814 9.72584 2.73531C9.71561 2.73248 9.70472 2.73325 9.69499 2.7375L8.34999 3.40125C8.3342 3.40955 8.31952 3.41962 8.30624 3.43125C7.95374 3.765 7.53249 3.9725 7.14999 4.265C4.63582 6.18333 2.8904 8.67458 1.91374 11.7387C1.67874 12.475 1.59374 13.2925 1.30624 13.985C0.962072 14.8133 0.702905 15.3846 0.528739 15.6987C0.520537 15.7132 0.507849 15.7245 0.492601 15.7311C0.477352 15.7377 0.460378 15.7391 0.444255 15.7351C0.428132 15.7312 0.413742 15.7221 0.403271 15.7092C0.3928 15.6963 0.38682 15.6803 0.386239 15.6637C0.377905 15.3737 0.381239 15.1412 0.396239 14.9662C0.517072 13.5621 0.788739 12.2154 1.21124 10.9262C1.22364 10.8882 1.24266 10.8523 1.26749 10.82C1.35999 10.6975 1.42082 10.5733 1.44999 10.4475C1.61082 9.76333 1.89957 9.13875 2.31624 8.57375C2.32036 8.56881 2.32334 8.56327 2.32499 8.5575L2.40499 8.26125C2.41078 8.23811 2.42052 8.2165 2.43374 8.1975L3.08124 7.22625C3.08101 7.22602 3.08157 7.22625 3.08124 7.22625C3.08148 7.22649 3.08249 7.22717 3.08249 7.2275C3.07999 7.24333 3.28165 6.97125 3.68749 6.41125C3.95165 6.04791 4.32582 5.62875 4.80999 5.15375C5.28915 4.68291 5.72915 4.26541 6.12999 3.90125C6.16156 3.87216 6.19636 3.84659 6.23374 3.825C6.5079 3.66583 6.73124 3.49666 6.90374 3.3175C6.93507 3.28452 6.97298 3.25853 7.01499 3.24125C7.30999 3.11958 7.56665 2.94458 7.78499 2.71625C7.81897 2.68144 7.85773 2.65196 7.89999 2.62875C8.93915 2.04958 9.6479 1.69333 10.0262 1.56C10.4637 1.40583 10.7904 1.28791 11.0062 1.20625C11.4087 1.05291 11.7387 0.946247 11.9962 0.886247C13.0812 0.633747 14.135 0.477497 15.1575 0.417497C15.4692 0.399164 15.7404 0.399581 15.9712 0.418747C16.3825 0.452497 16.6925 0.436247 17.0487 0.512497C18.3112 0.784164 19.2187 1.01291 19.7712 1.19875C20.0962 1.30958 20.8075 1.63291 21.905 2.16875C22.3862 2.40375 22.8137 2.76625 23.2112 2.9875C23.5175 3.1575 23.7987 3.44875 24.1462 3.7025C24.1794 3.72654 24.2089 3.75517 24.2337 3.7875C24.3179 3.8975 24.4087 3.97625 24.5062 4.02375C24.5476 4.04357 24.5848 4.07068 24.6162 4.10375C25.2525 4.75875 25.6075 5.05625 26.055 5.66C26.1583 5.79916 26.3783 6.06458 26.715 6.45625C26.7383 6.48365 26.7584 6.51385 26.775 6.54625C26.8375 6.67458 26.9 6.7775 26.9625 6.855C27.3925 7.38833 27.7333 7.98583 27.985 8.6475C28.0033 8.6965 28.0272 8.74347 28.0562 8.7875C28.3904 9.30416 28.6683 9.92333 28.89 10.645C29.0908 11.2975 29.2208 11.74 29.28 11.9725C30.0475 15.0217 29.955 18.0512 29.0025 21.0612C28.645 22.1912 28.115 23.3337 27.5762 24.3025C27.4487 24.5317 27.1925 24.9196 26.8075 25.4662C26.59 25.7762 26.3992 26.025 26.235 26.2125C25.9083 26.585 25.7025 26.8279 25.6175 26.9412C25.4017 27.2301 25.1505 27.4901 24.87 27.715C24.8008 27.77 24.6121 27.945 24.3037 28.24C23.8546 28.6708 23.2171 29.1275 22.3912 29.61C21.3025 30.245 20.1875 30.82 18.9737 31.1362C18.9129 31.1521 18.8625 31.1846 18.8225 31.2337C18.808 31.2514 18.788 31.263 18.7662 31.2662L17.2525 31.5262C17.2358 31.5292 17.2187 31.5275 17.2029 31.5214C17.1872 31.5153 17.1734 31.505 17.1631 31.4916C17.1528 31.4782 17.1464 31.4622 17.1445 31.4454C17.1426 31.4286 17.1454 31.4116 17.1525 31.3962C17.3012 31.0587 17.8725 30.6325 18.1675 30.4362C18.2098 30.408 18.2552 30.3858 18.3025 30.37C18.8337 30.1937 19.3512 30.0712 19.8912 29.8325C20.5725 29.5325 20.8825 29.4225 21.435 29.1062C22.6008 28.4404 23.6446 27.6258 24.5662 26.6625C25.1712 26.0292 25.7067 25.3971 26.1725 24.7662C26.6125 24.1696 27.0233 23.4529 27.405 22.6162C28.9333 19.2579 29.2596 15.7546 28.3837 12.1062C28.2362 11.49 27.9937 10.9612 27.8362 10.4712C27.6329 9.83875 27.3196 9.16208 26.8962 8.44125C26.3162 7.45208 25.7079 6.59375 25.0712 5.86625C24.5512 5.27208 23.8621 4.66458 23.0037 4.04375Z\" fill=\"#EAC56C\"/><path d=\"M21.1525 3.0325L20.8712 3.15125C20.02 3.49625 19.3988 3.97375 18.6725 4.4225C18.3758 4.60667 17.9371 4.98042 17.3563 5.54375C17.2463 5.64959 16.8333 6.04625 16.1175 6.73375C16.1098 6.74117 16.1048 6.7509 16.1032 6.76144C16.1016 6.77198 16.1035 6.78276 16.1086 6.79213C16.1137 6.80149 16.1218 6.80892 16.1315 6.81328C16.1412 6.81763 16.1521 6.81868 16.1625 6.81625C16.3517 6.76959 16.5496 6.76709 16.7562 6.80875C16.792 6.81609 16.8291 6.81216 16.8625 6.7975C16.9658 6.75334 17.0429 6.78625 17.0937 6.89625C17.0994 6.9085 17.1074 6.91949 17.1173 6.9286C17.1273 6.9377 17.1389 6.94473 17.1516 6.94927C17.1643 6.95381 17.1778 6.95577 17.1912 6.95504C17.2047 6.95431 17.2179 6.95089 17.23 6.945C17.2658 6.9275 17.3525 6.86625 17.49 6.76125C17.5283 6.73209 17.5687 6.72084 17.6112 6.7275C17.725 6.745 17.7775 6.84875 17.9088 6.85375C17.9554 6.85542 18.0425 6.86209 18.17 6.87375C18.1873 6.87541 18.2039 6.88138 18.2182 6.89111C18.2326 6.90084 18.2443 6.91402 18.2523 6.92944C18.2602 6.94486 18.2642 6.96203 18.2638 6.97938C18.2634 6.99673 18.2587 7.01371 18.25 7.02875C18.2025 7.11292 18.1787 7.18875 18.1787 7.25625C18.1791 7.28145 18.1882 7.30575 18.2043 7.32509C18.2205 7.34443 18.2428 7.35764 18.2675 7.3625C18.4667 7.40334 18.6625 7.40375 18.855 7.36375C18.4258 8.07959 18.0729 8.81834 17.7962 9.58L16.405 8.04375L16.0762 7.12C16.061 7.07706 16.0325 7.04004 15.9947 7.01422C15.957 6.98841 15.9121 6.97512 15.8662 6.97625L14.8812 6.9925C14.6621 6.90834 14.4183 6.92667 14.15 7.0475C14.1184 7.0614 14.0925 7.0856 14.0766 7.11607C14.0607 7.14654 14.0557 7.18145 14.0625 7.215L14.4375 9.14875C14.4405 9.1649 14.4386 9.18157 14.4321 9.19665C14.4256 9.21172 14.4147 9.22451 14.4009 9.23337C14.3871 9.24223 14.3709 9.24676 14.3545 9.24639C14.3381 9.24601 14.3222 9.24074 14.3087 9.23125C14.2637 9.19959 14.23 9.15834 14.2075 9.1075C14.055 8.75917 13.8842 8.28709 13.695 7.69125C13.6767 7.6348 13.6654 7.57603 13.6612 7.51625C13.6462 7.29459 13.6067 7.08375 13.5425 6.88375C13.5359 6.86299 13.5317 6.84117 13.53 6.81875L13.4737 5.93375C13.3404 5.05709 13.3212 4.31084 13.4162 3.695C13.5362 2.91417 13.5121 2.27792 13.3437 1.78625L13.2337 1.62375C13.2296 1.61789 13.2271 1.61109 13.2263 1.60398C13.2255 1.59687 13.2266 1.58968 13.2293 1.58308C13.232 1.57647 13.2364 1.57066 13.242 1.56619C13.2476 1.56172 13.2542 1.55873 13.2612 1.5575C14.2962 1.345 15.3446 1.28167 16.4062 1.3675C16.6029 1.38334 17.175 1.48167 18.1225 1.6625C18.5712 1.7475 18.9762 1.94125 19.4312 2.045C19.4953 2.05997 19.5576 2.08089 19.6175 2.1075C19.6375 2.11667 20.1387 2.34209 21.1212 2.78375C21.2096 2.82375 21.22 2.90667 21.1525 3.0325Z\" fill=\"#CAA11F\"/><path d=\"M13.3438 1.78625C13.5121 2.27792 13.5363 2.91417 13.4163 3.695C13.3213 4.31083 13.3404 5.05708 13.4738 5.93375L13.4638 6.45125C13.4635 6.47116 13.4562 6.49035 13.4432 6.50545C13.4302 6.52055 13.4124 6.53062 13.3927 6.5339C13.3731 6.53717 13.3529 6.53344 13.3357 6.52336C13.3186 6.51329 13.3055 6.4975 13.2988 6.47875L12.71 4.9L12.7738 2.72375C12.7054 2.45792 12.5971 2.21625 12.4488 1.99875C12.4376 1.98245 12.4218 1.96984 12.4033 1.9625C12.3849 1.95516 12.3646 1.95342 12.345 1.9575C11.8625 2.06 11.2875 2.30125 10.7638 2.43C10.5513 2.48167 10.3533 2.58042 10.17 2.72625C10.1613 2.73379 10.1502 2.73808 10.1387 2.73839C10.1271 2.7387 10.1158 2.73501 10.1067 2.72794C10.0976 2.72088 10.0912 2.71088 10.0886 2.69963C10.086 2.68839 10.0874 2.6766 10.0925 2.66625C10.1675 2.49125 10.27 2.365 10.4463 2.255C11.0354 1.885 11.3992 1.66667 11.5375 1.6C12.29 1.23833 12.8921 1.30042 13.3438 1.78625Z\" fill=\"#FCDF98\"/><path d=\"M12.7738 2.72375L12.71 4.9C12.6783 5.52 12.6954 6.06208 12.7612 6.52625C12.9046 7.53375 13.1567 8.5525 13.5175 9.5825C13.2167 10.4192 12.6838 10.9279 11.9188 11.1088C11.6163 11.1804 11.1571 11.1958 10.5413 11.155C10.5182 11.1535 10.496 11.1464 10.4766 11.1344C10.4572 11.1224 10.4412 11.1058 10.43 11.0863C10.4117 11.0546 10.3775 10.9917 10.3275 10.8975C10.3152 10.8739 10.2971 10.8537 10.2749 10.8389C10.2527 10.8241 10.2271 10.815 10.2003 10.8125C10.1736 10.81 10.1465 10.8142 10.1216 10.8247C10.0967 10.8352 10.0747 10.8516 10.0575 10.8725C10.0233 10.9142 9.98875 10.9271 9.95375 10.9113C9.9316 10.9014 9.91223 10.8859 9.8975 10.8663C9.71083 10.6179 9.625 10.3167 9.64 9.9625C9.64072 9.94858 9.63712 9.93477 9.62968 9.92298C9.62224 9.91119 9.61134 9.90199 9.59846 9.89665C9.58558 9.89131 9.57137 9.89008 9.55777 9.89314C9.54416 9.89621 9.53185 9.9034 9.5225 9.91375C9.48 9.95958 9.43083 9.98292 9.375 9.98375C9.35003 9.98401 9.32577 9.97568 9.30638 9.96016C9.28699 9.94465 9.27369 9.92294 9.26875 9.89875L9.17125 9.395C9.1688 9.38372 9.16287 9.37349 9.15428 9.36577C9.1457 9.35805 9.13491 9.35323 9.12343 9.35198C9.11195 9.35074 9.10038 9.35314 9.09034 9.35884C9.0803 9.36454 9.07231 9.37326 9.0675 9.38375L9.01125 9.515C9.004 9.53104 8.99165 9.54425 8.97613 9.55256C8.96061 9.56088 8.94279 9.56384 8.92541 9.56099C8.90804 9.55814 8.89209 9.54964 8.88003 9.53681C8.86798 9.52397 8.8605 9.50752 8.85875 9.49C8.65042 7.14167 9.27833 5.02042 10.7425 3.12625C11.02 2.89542 11.3896 2.71333 11.8512 2.58C12.1462 2.49375 12.595 2.43 12.7738 2.72375Z\" fill=\"#9E792B\"/><path d=\"M23.0037 4.04375C23.01 4.77125 23.0262 5.4725 22.9175 6.16375C22.8687 6.47125 22.88 6.7175 22.835 7.10125C22.6258 8.86542 22.3258 10.6317 21.935 12.4L21.5487 10.6975C22.0829 8.52917 22.3196 6.3175 22.2588 4.0625C22.2571 4.02083 22.2204 3.85125 22.1488 3.55375C22.1445 3.53484 22.134 3.51789 22.1188 3.50565C22.1036 3.4934 22.0846 3.48657 22.065 3.48625C21.8363 3.47875 21.43 3.93125 21.2563 4.12625L20.57 4.90875C20.3125 4.89958 20.0792 4.92833 19.87 4.995C19.8546 4.99988 19.8381 4.99984 19.8228 4.9949C19.8074 4.98996 19.794 4.98035 19.7844 4.96742C19.7748 4.95449 19.7694 4.93888 19.7691 4.92276C19.7687 4.90665 19.7734 4.89082 19.7825 4.8775C20.1862 4.3025 20.6325 3.8825 20.8713 3.15125L21.1525 3.0325C21.5642 2.73917 22.0087 2.60333 22.4862 2.625C22.5264 2.62656 22.5642 2.64259 22.5925 2.67C22.7025 2.77417 22.77 2.9025 22.795 3.055C22.8617 3.455 22.9312 3.78458 23.0037 4.04375Z\" fill=\"#FCDF98\"/><path d=\"M10.7425 3.12625C9.27831 5.02042 8.65039 7.14167 8.85872 9.49C8.86047 9.50752 8.86796 9.52397 8.88001 9.53681C8.89206 9.54964 8.90801 9.55814 8.92538 9.56099C8.94276 9.56384 8.96059 9.56088 8.97611 9.55256C8.99163 9.54425 9.00397 9.53104 9.01122 9.515L9.06747 9.38375C9.07228 9.37326 9.08027 9.36454 9.09031 9.35884C9.10035 9.35314 9.11193 9.35074 9.1234 9.35198C9.13488 9.35323 9.14567 9.35805 9.15426 9.36577C9.16284 9.37349 9.16878 9.38372 9.17122 9.395L9.26872 9.89875C9.27366 9.92294 9.28696 9.94465 9.30635 9.96017C9.32574 9.97568 9.35 9.98402 9.37497 9.98375C9.43081 9.98292 9.47997 9.95958 9.52247 9.91375C9.53182 9.9034 9.54414 9.89621 9.55774 9.89314C9.57134 9.89008 9.58555 9.89131 9.59843 9.89665C9.61131 9.90199 9.62222 9.91119 9.62965 9.92298C9.63709 9.93477 9.6407 9.94858 9.63997 9.9625C9.62497 10.3167 9.71081 10.6179 9.89747 10.8663C9.91221 10.8859 9.93157 10.9014 9.95372 10.9113C9.98872 10.9271 10.0233 10.9142 10.0575 10.8725C10.0747 10.8516 10.0967 10.8352 10.1216 10.8247C10.1465 10.8142 10.1736 10.81 10.2003 10.8125C10.2271 10.815 10.2527 10.8241 10.2749 10.8389C10.2971 10.8537 10.3152 10.8739 10.3275 10.8975C10.3775 10.9917 10.4117 11.0546 10.43 11.0863C10.4412 11.1058 10.4572 11.1224 10.4766 11.1344C10.496 11.1464 10.5182 11.1535 10.5413 11.155C11.1571 11.1958 11.6163 11.1804 11.9188 11.1088C12.6838 10.9279 13.2167 10.4192 13.5175 9.5825C13.7133 9.905 13.6646 10.2221 13.3713 10.5338C12.7988 11.1438 12.13 11.2988 11.1963 11.665C10.07 12.1063 8.96622 13.205 8.05997 13.9013C7.34747 14.4475 6.30622 14.9663 6.25872 13.4675C6.17872 10.9675 6.81747 8.77625 7.99997 6.58875L8.22997 6.25125C8.87081 5.03292 9.70831 3.99125 10.7425 3.12625Z\" fill=\"#624F24\"/><path d=\"M20.8712 3.15125C20.6325 3.8825 20.1862 4.3025 19.7825 4.8775C19.7734 4.89083 19.7687 4.90665 19.7691 4.92277C19.7694 4.93888 19.7748 4.95449 19.7844 4.96742C19.794 4.98035 19.8074 4.98996 19.8228 4.9949C19.8381 4.99985 19.8546 4.99988 19.87 4.995C20.0792 4.92834 20.3125 4.89959 20.57 4.90875C19.9512 5.7075 19.4062 6.39875 18.855 7.36375C18.6625 7.40375 18.4667 7.40334 18.2675 7.3625C18.2428 7.35764 18.2205 7.34443 18.2043 7.32509C18.1882 7.30575 18.1791 7.28145 18.1787 7.25625C18.1787 7.18875 18.2025 7.11292 18.25 7.02875C18.2587 7.01371 18.2634 6.99674 18.2638 6.97939C18.2642 6.96204 18.2602 6.94486 18.2523 6.92944C18.2443 6.91402 18.2326 6.90084 18.2182 6.89111C18.2039 6.88138 18.1873 6.87542 18.17 6.87375C18.0425 6.86209 17.9554 6.85542 17.9087 6.85375C17.7775 6.84875 17.725 6.745 17.6112 6.7275C17.5687 6.72084 17.5283 6.73209 17.49 6.76125C17.3525 6.86625 17.2658 6.9275 17.23 6.945C17.2179 6.9509 17.2047 6.95431 17.1912 6.95504C17.1778 6.95577 17.1643 6.95381 17.1516 6.94927C17.1389 6.94473 17.1273 6.9377 17.1173 6.9286C17.1074 6.91949 17.0994 6.9085 17.0937 6.89625C17.0429 6.78625 16.9658 6.75334 16.8625 6.7975C16.8291 6.81216 16.792 6.81609 16.7562 6.80875C16.5496 6.76709 16.3517 6.76959 16.1625 6.81625C16.1521 6.81868 16.1412 6.81764 16.1315 6.81328C16.1217 6.80892 16.1137 6.80149 16.1086 6.79213C16.1035 6.78276 16.1016 6.77198 16.1032 6.76144C16.1048 6.7509 16.1098 6.74117 16.1175 6.73375C16.8333 6.04625 17.2463 5.64959 17.3563 5.54375C17.9371 4.98042 18.3758 4.60667 18.6725 4.4225C19.3987 3.97375 20.02 3.49625 20.8712 3.15125Z\" fill=\"#EAC56C\"/><path d=\"M25.3997 3.84559C25.7285 4.04629 26.026 4.15836 26.0641 4.0959C26.1022 4.03344 25.8666 3.8201 25.5378 3.6194C25.209 3.4187 24.9115 3.30663 24.8734 3.36909C24.8353 3.43155 25.0709 3.64489 25.3997 3.84559Z\" fill=\"#CAA11F\"/><path d=\"M21.5488 10.6975C21.5154 10.8875 21.4604 11.0433 21.3838 11.165C21.3538 11.115 21.3104 11.0817 21.2538 11.065C21.2285 11.0575 21.2016 11.057 21.176 11.0636C21.1505 11.0702 21.1272 11.0836 21.1088 11.1025L21.0713 11.14C21.0517 11.1599 21.0267 11.1736 20.9994 11.1792C20.9721 11.1848 20.9438 11.1821 20.918 11.1715C20.8922 11.1609 20.8702 11.1428 20.8547 11.1196C20.8393 11.0964 20.8311 11.0691 20.8313 11.0413V10.67C20.8313 10.6554 20.8272 10.6411 20.8195 10.6287C20.8117 10.6163 20.8007 10.6064 20.7875 10.6C20.7283 10.5708 20.6742 10.5721 20.625 10.6038C20.6098 10.613 20.5924 10.6177 20.5746 10.6175C20.5568 10.6172 20.5393 10.612 20.5238 10.6024C20.5083 10.5927 20.4953 10.5789 20.4863 10.5625C20.4773 10.546 20.4726 10.5275 20.4725 10.5088C20.4733 10.3946 20.465 10.2583 20.4475 10.1C20.445 10.0781 20.4347 10.0578 20.4185 10.0433C20.4023 10.0287 20.3815 10.0209 20.36 10.0213C20.1933 10.0221 20.0817 9.89459 20.025 9.63875C19.6938 8.16 20.135 6.535 20.8575 5.24125C21.0567 4.88375 21.2246 4.54042 21.3613 4.21125C21.3639 4.20475 21.3652 4.19774 21.3649 4.19069C21.3646 4.18364 21.3629 4.1767 21.3597 4.17033C21.3565 4.16395 21.352 4.15829 21.3464 4.15372C21.3409 4.14914 21.3344 4.14574 21.3275 4.14375L21.2563 4.12625C21.43 3.93125 21.8363 3.47875 22.065 3.48625C22.0847 3.48657 22.1036 3.49341 22.1188 3.50565C22.134 3.5179 22.1445 3.53484 22.1488 3.55375C22.2204 3.85125 22.2571 4.02084 22.2588 4.0625C22.3196 6.3175 22.0829 8.52917 21.5488 10.6975Z\" fill=\"#9E792B\"/><path d=\"M21.3838 11.165L20.9988 12.855C20.9941 12.8746 20.9838 12.8924 20.969 12.9062C20.9543 12.9199 20.9359 12.9291 20.916 12.9324C20.8961 12.9357 20.8757 12.9331 20.8573 12.9249C20.8389 12.9167 20.8233 12.9033 20.8125 12.8863C20.49 12.3754 20.1654 11.9375 19.8388 11.5725C19.3925 11.075 18.755 10.5413 18.1787 9.9475C18.0629 9.82917 17.9354 9.70667 17.7962 9.58C18.0729 8.81833 18.4258 8.07958 18.855 7.36375C19.4062 6.39875 19.9512 5.7075 20.57 4.90875L21.2563 4.12625L21.3275 4.14375C21.3344 4.14574 21.3409 4.14914 21.3464 4.15371C21.352 4.15829 21.3565 4.16395 21.3597 4.17032C21.3628 4.1767 21.3646 4.18363 21.3649 4.19069C21.3652 4.19774 21.3639 4.20475 21.3612 4.21125C21.2246 4.54042 21.0567 4.88375 20.8575 5.24125C20.135 6.535 19.6937 8.16 20.025 9.63875C20.0817 9.89458 20.1933 10.0221 20.36 10.0213C20.3815 10.0209 20.4023 10.0287 20.4185 10.0433C20.4347 10.0578 20.445 10.0781 20.4475 10.1C20.465 10.2583 20.4733 10.3946 20.4725 10.5088C20.4725 10.5275 20.4773 10.546 20.4863 10.5625C20.4953 10.5789 20.5083 10.5927 20.5238 10.6024C20.5393 10.612 20.5568 10.6172 20.5746 10.6175C20.5924 10.6177 20.6098 10.613 20.625 10.6038C20.6742 10.5721 20.7283 10.5708 20.7875 10.6C20.8006 10.6064 20.8117 10.6163 20.8195 10.6287C20.8272 10.6411 20.8313 10.6554 20.8312 10.67V11.0413C20.8311 11.0691 20.8393 11.0964 20.8547 11.1196C20.8702 11.1428 20.8922 11.1609 20.918 11.1715C20.9438 11.1821 20.9721 11.1848 20.9994 11.1792C21.0267 11.1735 21.0517 11.1599 21.0713 11.14L21.1087 11.1025C21.1272 11.0836 21.1505 11.0702 21.176 11.0636C21.2016 11.057 21.2285 11.0575 21.2537 11.065C21.3104 11.0817 21.3538 11.115 21.3838 11.165Z\" fill=\"#624F24\"/><path d=\"M8.22997 6.25125L7.99997 6.58875C7.83914 6.59209 7.71872 6.66167 7.63872 6.7975C7.54956 6.94917 7.4458 7.09 7.32747 7.22C7.3042 7.24577 7.28367 7.27383 7.26622 7.30375C6.80372 8.11959 6.4158 8.83458 6.10247 9.44875C6.00247 9.64375 5.9658 9.89584 5.99247 10.205C6.00073 10.3049 5.98969 10.4051 5.95997 10.5C5.83831 10.8858 5.77081 11.1167 5.75747 11.1925C5.54997 12.3708 5.41831 13.1367 5.36247 13.49C5.36082 13.4992 5.35597 13.5076 5.34877 13.5136C5.34157 13.5197 5.33248 13.523 5.3231 13.523C5.31371 13.523 5.30462 13.5197 5.29742 13.5136C5.29022 13.5076 5.28537 13.4992 5.28372 13.49L4.97372 11.7888C4.97207 11.7829 4.97122 11.7771 4.97122 11.7713L4.94497 11.3875C4.94349 11.3696 4.9374 11.3525 4.92731 11.3378C4.91722 11.3231 4.90348 11.3114 4.88747 11.3038C4.84164 11.2813 4.80581 11.2463 4.77997 11.1988C4.76377 11.1687 4.75764 11.1337 4.76247 11.0988L5.07872 9.00125C5.43456 8.15375 5.81789 7.4175 6.22872 6.7925C6.69872 6.07584 7.30955 5.36334 8.06122 4.655L8.70247 4.45625C8.71598 4.45184 8.73051 4.45156 8.74418 4.45547C8.75784 4.45937 8.77003 4.46728 8.77917 4.47817C8.78831 4.48905 8.79398 4.50243 8.79546 4.51656C8.79694 4.5307 8.79416 4.54496 8.78747 4.5575C8.51872 5.08125 8.16622 5.60875 8.22997 6.25125Z\" fill=\"#FCDF98\"/><path d=\"M13.4738 5.93375L13.53 6.81875C13.5317 6.84117 13.5359 6.86299 13.5425 6.88375C13.6067 7.08375 13.6463 7.29458 13.6613 7.51625C13.6654 7.57603 13.6767 7.6348 13.695 7.69125C13.8842 8.28708 14.055 8.75917 14.2075 9.1075C14.23 9.15833 14.2638 9.19958 14.3088 9.23125C14.3222 9.24074 14.3381 9.24601 14.3545 9.24638C14.3709 9.24676 14.3871 9.24223 14.4009 9.23337C14.4147 9.22451 14.4256 9.21172 14.4321 9.19665C14.4386 9.18157 14.4405 9.1649 14.4375 9.14875L14.0625 7.215C14.0557 7.18145 14.0607 7.14654 14.0766 7.11607C14.0925 7.0856 14.1184 7.0614 14.15 7.0475C14.4183 6.92667 14.6621 6.90833 14.8813 6.9925L14.2725 7.04875C14.2564 7.05012 14.2408 7.05476 14.2265 7.06239C14.2123 7.07001 14.1997 7.08046 14.1897 7.0931C14.1796 7.10574 14.1722 7.1203 14.168 7.13588C14.1638 7.15147 14.1627 7.16776 14.165 7.18375C14.2158 7.53958 14.2867 7.89042 14.3775 8.23625C14.395 8.30125 14.4971 8.42834 14.6838 8.6175C14.7214 8.65601 14.7481 8.70344 14.7613 8.755L14.93 9.43C14.9331 9.44572 14.9419 9.45974 14.9547 9.46936C14.9675 9.47898 14.9835 9.48354 14.9994 9.48214C15.0154 9.48075 15.0303 9.4735 15.0412 9.4618C15.0522 9.4501 15.0584 9.43477 15.0588 9.41875L15.19 7.74125C15.1917 7.71381 15.2024 7.68769 15.2203 7.66686C15.2382 7.64602 15.2625 7.63161 15.2894 7.62581C15.3162 7.62001 15.3443 7.62314 15.3692 7.63473C15.3941 7.64631 15.4146 7.66572 15.4275 7.69L15.6213 8.04875C15.6312 8.06783 15.6438 8.0855 15.6588 8.10125L16.3813 8.87125C16.3879 8.87827 16.3964 8.88334 16.4058 8.88593C16.4151 8.88853 16.425 8.88854 16.4343 8.88598C16.4437 8.88342 16.4522 8.87837 16.4589 8.87138C16.4656 8.86438 16.4703 8.8557 16.4725 8.84625C16.5358 8.55792 16.5133 8.29042 16.405 8.04375L17.7963 9.58C17.9354 9.70667 18.0629 9.82917 18.1788 9.9475C18.755 10.5413 19.3925 11.075 19.8388 11.5725C20.1654 11.9375 20.49 12.3754 20.8125 12.8863C20.8233 12.9033 20.8389 12.9167 20.8573 12.9249C20.8757 12.9331 20.8961 12.9357 20.916 12.9324C20.9359 12.9291 20.9543 12.9199 20.969 12.9062C20.9838 12.8924 20.9941 12.8746 20.9988 12.855L21.3838 11.165C21.4604 11.0433 21.5154 10.8875 21.5488 10.6975L21.935 12.4C21.8692 12.7192 21.7613 13.0529 21.6113 13.4013C21.5813 13.4696 21.5575 13.6721 21.54 14.0088C21.5317 14.1588 21.5479 14.3621 21.5888 14.6188C21.7621 15.6979 21.7296 16.7625 21.4913 17.8125C21.3596 18.3883 21.1608 19.0854 20.895 19.9038C20.8925 19.9129 20.8913 19.9225 20.8913 19.9325L20.885 20.2063L20.2188 18.6013C20.2863 18.5838 20.3192 18.5663 20.3175 18.5488C20.3158 18.5388 20.3158 18.5329 20.3175 18.5313C20.7558 17.9404 20.9554 17.2779 20.9163 16.5438C20.9158 16.5344 20.9134 16.5253 20.9094 16.5169C20.9054 16.5085 20.8997 16.501 20.8927 16.4949C20.8857 16.4887 20.8776 16.484 20.8687 16.481C20.8599 16.478 20.8505 16.4768 20.8413 16.4775C20.3363 16.5083 19.9388 16.7592 19.6488 17.23C19.4654 16.7608 19.4421 16.3046 19.5788 15.8613C19.6713 15.5588 19.8463 15.2133 20.1038 14.825C20.3804 14.545 20.6021 14.2371 20.7688 13.9013C20.7756 13.8879 20.7789 13.873 20.7782 13.858C20.7775 13.843 20.7729 13.8283 20.7649 13.8155C20.7569 13.8027 20.7456 13.7922 20.7323 13.7848C20.719 13.7775 20.704 13.7737 20.6888 13.7738C20.285 13.7775 20.2663 13.48 20.2038 13.1488C20.1999 13.1284 20.1914 13.1093 20.1789 13.0928C20.1664 13.0762 20.1503 13.0628 20.1318 13.0535C20.1134 13.0442 20.093 13.0393 20.0723 13.0391C20.0516 13.0389 20.0311 13.0435 20.0125 13.0525L19.8 13.1563C19.7784 13.1667 19.7545 13.1715 19.7306 13.1702C19.7067 13.1689 19.6835 13.1616 19.6632 13.149C19.643 13.1364 19.6263 13.1188 19.6148 13.098C19.6033 13.0772 19.5974 13.0538 19.5975 13.03V12.2075C19.5974 12.1819 19.5904 12.1567 19.5773 12.1348C19.5641 12.1128 19.5453 12.0948 19.5228 12.0827C19.5004 12.0707 19.4751 12.0649 19.4497 12.0662C19.4243 12.0675 19.3998 12.0757 19.3788 12.09C19.2796 12.1567 19.1854 12.29 19.0963 12.49C19.0907 12.5019 19.0815 12.5119 19.0701 12.5186C19.0587 12.5252 19.0455 12.5282 19.0325 12.5271C19.0194 12.526 19.0071 12.5209 18.9973 12.5124C18.9874 12.504 18.9805 12.4927 18.9775 12.48L18.8988 12.1663C18.8933 12.1444 18.8811 12.1249 18.8639 12.1103C18.8466 12.0957 18.8251 12.0869 18.8025 12.085C18.6917 12.0758 18.5988 12.1104 18.5238 12.1888C18.5074 12.2056 18.4877 12.2187 18.4658 12.2273C18.444 12.2358 18.4206 12.2397 18.3972 12.2385C18.3738 12.2373 18.3509 12.2311 18.33 12.2204C18.3092 12.2097 18.2908 12.1946 18.2763 12.1763C17.9121 11.7204 17.6108 11.2283 17.3725 10.7C17.3647 10.683 17.3529 10.6681 17.3382 10.6566C17.3235 10.6451 17.3062 10.6373 17.288 10.6339C17.2697 10.6305 17.2509 10.6315 17.2332 10.6369C17.2155 10.6423 17.1994 10.652 17.1863 10.665C17.1596 10.6908 17.1367 10.7379 17.1175 10.8063C17.1138 10.8197 17.1068 10.832 17.0971 10.842C17.0874 10.8521 17.0754 10.8595 17.0621 10.8637C17.0489 10.868 17.0347 10.8688 17.021 10.8662C17.0074 10.8636 16.9945 10.8576 16.9838 10.8488C16.7721 10.6746 16.6058 10.4692 16.485 10.2325C16.4759 10.214 16.46 10.1996 16.4406 10.1922C16.4212 10.1848 16.3995 10.1849 16.38 10.1925L16.3713 10.195C16.3625 10.1982 16.3545 10.2031 16.3477 10.2095C16.3409 10.2158 16.3354 10.2235 16.3317 10.232C16.3279 10.2406 16.326 10.2498 16.3259 10.2591C16.3258 10.2684 16.3276 10.2777 16.3313 10.2863C16.3929 10.4338 16.4242 10.5921 16.425 10.7613C16.3617 10.6871 16.3221 10.6033 16.3063 10.51C16.3049 10.5022 16.302 10.4947 16.2977 10.488C16.2935 10.4813 16.2879 10.4756 16.2814 10.471C16.2749 10.4665 16.2676 10.4633 16.2598 10.4616C16.2521 10.4599 16.2441 10.4598 16.2363 10.4613L16.2 10.4688C16.1932 10.47 16.1871 10.4737 16.1829 10.479C16.1788 10.4843 16.1768 10.4909 16.1775 10.4975L16.2575 11.2488C16.1942 11.1954 16.1438 11.1654 16.1063 11.1588C16.087 11.1555 16.0672 11.1568 16.0485 11.1625C16.0298 11.1683 16.0127 11.1782 15.9986 11.1917C15.9844 11.2051 15.9735 11.2217 15.9668 11.2401C15.9601 11.2584 15.9578 11.2781 15.96 11.2975L16.0225 11.8713C16.0247 11.8906 16.0208 11.9102 16.0113 11.9273C16.0018 11.9443 15.9873 11.958 15.9697 11.9664C15.9521 11.9748 15.9323 11.9775 15.9131 11.9741C15.8939 11.9707 15.8762 11.9614 15.8625 11.9475L14.7638 10.8488C14.7563 10.8412 14.7465 10.8364 14.736 10.8352C14.7254 10.834 14.7148 10.8365 14.7059 10.8422C14.6969 10.8479 14.6902 10.8565 14.6869 10.8666C14.6835 10.8767 14.6838 10.8876 14.6875 10.8975C14.905 11.5208 15.1463 12.0371 15.4113 12.4463C15.4215 12.462 15.4269 12.4804 15.4267 12.4991C15.4265 12.5179 15.4208 12.5362 15.4102 12.5517C15.3997 12.5672 15.3848 12.5792 15.3674 12.5863C15.35 12.5933 15.3309 12.595 15.3125 12.5913L14.9038 12.5063C14.8924 12.504 14.8807 12.5046 14.8697 12.508C14.8587 12.5114 14.8488 12.5176 14.8409 12.5259C14.833 12.5342 14.8273 12.5443 14.8246 12.5553C14.8218 12.5663 14.8219 12.5778 14.825 12.5888C14.9088 12.9175 15.1013 13.0475 15.3338 13.2675C15.3366 13.2702 15.3386 13.2735 15.3397 13.2772C15.3407 13.281 15.3407 13.2849 15.3397 13.2886C15.3387 13.2924 15.3366 13.2958 15.3338 13.2984C15.331 13.3011 15.3275 13.3029 15.3238 13.3038L14.2025 13.5213C14.195 13.5225 14.1881 13.526 14.1826 13.5313C14.1771 13.5366 14.1734 13.5434 14.1719 13.5509C14.1704 13.5583 14.1712 13.5661 14.1742 13.5731C14.1772 13.5801 14.1823 13.586 14.1888 13.59L14.46 13.7713C14.4709 13.7785 14.479 13.7891 14.4832 13.8015C14.4874 13.8138 14.4873 13.8272 14.483 13.8396C14.4787 13.8519 14.4704 13.8624 14.4595 13.8695C14.4485 13.8766 14.4355 13.8799 14.4225 13.8788L14.0913 13.8525C14.0755 13.8513 14.0597 13.8547 14.0457 13.8621C14.0318 13.8695 14.0202 13.8807 14.0124 13.8945C14.0045 13.9082 14.0007 13.9239 14.0014 13.9397C14.0021 13.9555 14.0072 13.9708 14.0163 13.9838C14.2913 14.3825 14.7788 14.2888 15.0813 14.7C15.0917 14.7144 15.0988 14.731 15.1018 14.7486C15.1048 14.7661 15.1038 14.7842 15.0988 14.8013C15.0554 14.9421 15.0929 15.0392 15.2113 15.0925C16.2738 16.28 17.1088 17.5875 17.0125 19.2213C16.98 19.7825 16.7225 19.9488 16.1875 19.97C15.8058 19.985 15.4667 19.9496 15.17 19.8638C14.3292 19.6188 13.6125 19.3725 13.02 19.125C12.9793 19.1084 12.9399 19.0874 12.9025 19.0625L10.7288 17.6113C10.7201 17.6053 10.7099 17.6017 10.6994 17.6009C10.6889 17.6001 10.6784 17.6021 10.6689 17.6067C10.6594 17.6112 10.6512 17.6182 10.6453 17.6269C10.6393 17.6356 10.6358 17.6457 10.635 17.6563L10.615 17.92C10.6145 17.9241 10.6128 17.928 10.6103 17.9312C10.6077 17.9344 10.6043 17.9369 10.6004 17.9383C10.5966 17.9397 10.5924 17.94 10.5883 17.9392C10.5843 17.9384 10.5805 17.9365 10.5775 17.9338L10.005 17.36C9.98941 17.3442 9.97026 17.3324 9.94915 17.3254C9.92805 17.3185 9.90555 17.3166 9.88352 17.32C9.86148 17.3235 9.84052 17.332 9.82232 17.345C9.80412 17.3581 9.7892 17.3752 9.77877 17.395L9.63127 17.6763C9.62184 17.6946 9.60741 17.7101 9.58955 17.7209C9.57168 17.7317 9.5511 17.7374 9.53001 17.7375C9.43001 17.7358 9.29335 17.6867 9.12002 17.59C9.1117 17.5853 9.10236 17.5826 9.09278 17.5822C9.08321 17.5818 9.07368 17.5837 9.06499 17.5877C9.0563 17.5917 9.04871 17.5978 9.04284 17.6054C9.03697 17.613 9.03301 17.6218 9.03127 17.6313C8.95376 18.0613 8.67502 17.99 8.29127 18.0025C8.26445 18.0037 8.23872 18.0132 8.21782 18.0299C8.19691 18.0465 8.18192 18.0693 8.17502 18.095L8.16502 18.1338C8.15971 18.153 8.1492 18.1704 8.13465 18.1841C8.1201 18.1978 8.10206 18.2072 8.08252 18.2113L6.85752 18.4488C6.84323 18.4516 6.83031 18.4592 6.82085 18.4703C6.81139 18.4814 6.80592 18.4953 6.80536 18.5099C6.80478 18.5245 6.80911 18.5388 6.81767 18.5506C6.82623 18.5624 6.8385 18.571 6.85252 18.575L6.92377 18.5938C6.94099 18.5985 6.95643 18.6082 6.96817 18.6217C6.97992 18.6351 6.98746 18.6518 6.98985 18.6695C6.99225 18.6872 6.9894 18.7052 6.98165 18.7213C6.9739 18.7374 6.9616 18.7508 6.94627 18.76C6.50294 19.0217 6.14669 19.3138 5.87752 19.6363C5.87075 19.6444 5.86706 19.6547 5.86714 19.6653C5.8672 19.6759 5.87101 19.6861 5.87788 19.6942C5.88475 19.7023 5.89425 19.7076 5.90471 19.7094C5.91515 19.7111 5.9259 19.7091 5.93502 19.7038C5.98502 19.6738 6.03711 19.6696 6.09127 19.6913C6.09567 19.693 6.09967 19.6957 6.10299 19.6991C6.10631 19.7025 6.10888 19.7065 6.11054 19.7108C6.11219 19.7152 6.11288 19.7198 6.11258 19.7244C6.11228 19.729 6.11098 19.7335 6.10877 19.7375L5.56377 20.7788C5.5576 20.7904 5.55479 20.8036 5.55565 20.8167C5.55652 20.8299 5.56103 20.8426 5.56868 20.8534C5.57632 20.8641 5.58681 20.8725 5.59897 20.8777C5.61112 20.8828 5.62446 20.8845 5.63752 20.8825C5.70502 20.8717 5.74669 20.8871 5.76252 20.9288C5.76577 20.9367 5.76577 20.9461 5.76252 20.955L5.54252 21.6588C5.54026 21.6658 5.54013 21.6733 5.54214 21.6804C5.54415 21.6875 5.54821 21.6939 5.55382 21.6987C5.55943 21.7035 5.56633 21.7065 5.57366 21.7074C5.58099 21.7083 5.58842 21.7071 5.59502 21.7038L5.90002 21.555C5.90817 21.551 5.91743 21.5498 5.92635 21.5515C5.93526 21.5533 5.94335 21.558 5.94933 21.5648C5.95532 21.5717 5.95888 21.5803 5.95946 21.5894C5.96003 21.5984 5.9576 21.6075 5.95252 21.615C5.68502 22.0267 5.6121 22.4375 5.73377 22.8475C5.79627 23.0575 5.84127 23.2429 5.86877 23.4038C6.02294 24.3296 6.14711 25.0375 6.24127 25.5275C6.24278 25.5359 6.2462 25.5439 6.25128 25.5509C6.25635 25.5578 6.26294 25.5634 6.27054 25.5674C6.27814 25.5714 6.28655 25.5736 6.29513 25.5738C6.3037 25.5741 6.31222 25.5723 6.32002 25.5688C6.40919 25.5279 6.48211 25.56 6.53877 25.665C6.81544 26.1842 7.01461 26.5513 7.13627 26.7663C7.14289 26.7786 7.1518 26.7897 7.16252 26.7988L7.50502 27.0938C7.5645 27.145 7.61365 27.206 7.65002 27.2738C7.76419 27.4838 7.90919 27.685 8.08502 27.8775C8.15717 27.9571 8.21774 28.0459 8.26502 28.1413C8.45086 28.5146 8.61835 28.8717 8.76752 29.2125C8.77448 29.2287 8.78609 29.2427 8.80085 29.2525C8.81561 29.2623 8.83284 29.2675 8.85034 29.2675C8.86783 29.2675 8.88477 29.2623 8.89898 29.2525C8.91318 29.2427 8.92399 29.2287 8.93002 29.2125C8.93586 29.1975 8.96669 29.1554 9.02252 29.0863C9.02617 29.0821 9.0308 29.0789 9.03596 29.0769C9.04115 29.075 9.04669 29.0743 9.05208 29.0751C9.05747 29.0758 9.06252 29.0779 9.06676 29.0812C9.07098 29.0845 9.07427 29.0888 9.07627 29.0938L9.56377 30.1925C9.57357 30.2138 9.58867 30.2319 9.60752 30.245C9.83751 30.4025 9.9621 30.6079 9.98127 30.8613C6.92251 29.7013 4.26002 27.38 2.49377 24.6663C2.54794 24.3571 2.54752 23.9871 2.49252 23.5563C2.49039 23.539 2.4843 23.5226 2.47475 23.5081C2.46519 23.4936 2.45244 23.4816 2.43751 23.473C2.42256 23.4644 2.40585 23.4594 2.38872 23.4584C2.37157 23.4575 2.35447 23.4606 2.33876 23.4675C2.30543 23.4817 2.26835 23.4825 2.22751 23.47C2.20759 23.4639 2.18975 23.4524 2.17605 23.4367C2.16235 23.421 2.15334 23.4018 2.15002 23.3813C2.06086 22.8813 2.01669 22.5888 2.01752 22.5038C2.02169 22.0721 1.95252 21.7658 1.81002 21.585C1.77821 21.545 1.75906 21.4967 1.75502 21.4463C1.70627 20.9063 1.75377 20.4988 1.66002 20.0638C1.58669 19.7204 1.60002 19.3238 1.70002 18.8738C1.72252 18.7775 1.71002 18.6225 1.70502 18.5125C1.70461 18.4989 1.69983 18.4858 1.69136 18.4752C1.6829 18.4646 1.67119 18.457 1.65795 18.4536C1.64471 18.4501 1.63062 18.4509 1.61773 18.4559C1.60484 18.4608 1.59382 18.4697 1.58627 18.4813C1.54544 18.5446 1.50711 18.6171 1.47127 18.6988C1.46706 18.7085 1.46034 18.7169 1.45181 18.7232C1.44327 18.7295 1.43322 18.7334 1.42267 18.7346C1.41213 18.7357 1.40147 18.7341 1.39178 18.7297C1.38209 18.7254 1.37372 18.7186 1.36752 18.71C1.35169 18.6883 1.34461 18.66 1.34627 18.625C1.38211 18.0025 1.47294 17.4017 1.61877 16.8225C1.61942 16.8174 1.61832 16.8123 1.61566 16.8079C1.613 16.8036 1.60894 16.8003 1.60414 16.7985C1.59934 16.7968 1.59409 16.7967 1.58926 16.7983C1.58442 16.8 1.58028 16.8032 1.57752 16.8075C1.37169 17.2383 1.11419 17.7588 0.805017 18.3688C0.61335 18.7471 0.492933 19.2525 0.443767 19.885C0.255433 19.1908 0.1446 18.5504 0.111267 17.9638C0.5021 17.3229 0.741267 16.9133 0.828767 16.735C1.11544 16.1508 1.38377 15.4483 1.63377 14.6275C1.68961 14.445 1.87461 14.0063 2.18877 13.3113C2.34044 12.9754 2.59668 12.5771 2.95752 12.1163C3.33668 11.6313 3.89419 10.8846 4.63002 9.87625C4.635 9.86961 4.63918 9.86249 4.64252 9.855L5.07877 9.00125L4.76252 11.0988C4.75769 11.1337 4.76382 11.1687 4.78002 11.1988C4.80586 11.2463 4.84169 11.2813 4.88752 11.3038C4.90352 11.3114 4.91727 11.3231 4.92736 11.3378C4.93745 11.3525 4.94354 11.3696 4.94502 11.3875L4.97127 11.7713C4.97127 11.7771 4.97212 11.7829 4.97377 11.7888L5.28377 13.49C5.28542 13.4992 5.29028 13.5076 5.29747 13.5136C5.30467 13.5197 5.31376 13.523 5.32315 13.523C5.33253 13.523 5.34162 13.5197 5.34882 13.5136C5.35602 13.5076 5.36087 13.4992 5.36252 13.49C5.41836 13.1367 5.55002 12.3708 5.75752 11.1925C5.77086 11.1167 5.83836 10.8858 5.96002 10.5C5.98974 10.4051 6.00077 10.3049 5.99252 10.205C5.96586 9.89583 6.00252 9.64375 6.10252 9.44875C6.41586 8.83458 6.80377 8.11958 7.26627 7.30375C7.28372 7.27383 7.30424 7.24577 7.32752 7.22C7.44586 7.09 7.54961 6.94917 7.63877 6.7975C7.71877 6.66167 7.83919 6.59208 8.00002 6.58875C6.81752 8.77625 6.17877 10.9675 6.25877 13.4675C6.30627 14.9663 7.34752 14.4475 8.06002 13.9013C8.96627 13.205 10.07 12.1063 11.1963 11.665C12.13 11.2988 12.7988 11.1438 13.3713 10.5338C13.6646 10.2221 13.7133 9.905 13.5175 9.5825C13.1567 8.5525 12.9046 7.53375 12.7613 6.52625C12.6954 6.06208 12.6783 5.52 12.71 4.9L13.2988 6.47875C13.3055 6.4975 13.3186 6.51329 13.3357 6.52336C13.3529 6.53344 13.3731 6.53717 13.3927 6.5339C13.4124 6.53062 13.4302 6.52055 13.4432 6.50545C13.4562 6.49035 13.4635 6.47116 13.4638 6.45125L13.4738 5.93375ZM4.10377 12.7063L4.01377 12.7963C4.00542 12.8045 3.99451 12.8096 3.98285 12.8107C3.97118 12.8119 3.95949 12.809 3.9497 12.8026C3.9399 12.7961 3.93261 12.7865 3.92902 12.7754C3.92544 12.7642 3.9258 12.7522 3.93002 12.7413C4.01002 12.5488 4.04293 12.3804 4.02876 12.2363C3.99876 11.935 4.04252 11.86 4.12627 11.56C4.13037 11.547 4.12973 11.533 4.12444 11.5204C4.11916 11.5078 4.10958 11.4975 4.09741 11.4914C4.08524 11.4852 4.07128 11.4836 4.05803 11.4868C4.04477 11.49 4.03307 11.4977 4.02502 11.5088C3.61127 12.0363 2.82876 13.09 2.89126 13.7138C2.91043 13.9113 2.89043 14.0821 2.83126 14.2263C2.76876 14.3779 2.72085 14.6854 2.68752 15.1488C2.68674 15.159 2.68867 15.1693 2.69313 15.1786C2.69757 15.1878 2.70437 15.1958 2.71285 15.2016C2.72133 15.2074 2.73118 15.2109 2.74144 15.2117C2.75169 15.2125 2.76198 15.2107 2.77127 15.2063L2.85377 15.165C2.86548 15.1593 2.87846 15.1568 2.89144 15.1577C2.90442 15.1586 2.91695 15.1628 2.92779 15.17C2.93863 15.1772 2.94742 15.1871 2.95329 15.1987C2.95917 15.2103 2.96191 15.2233 2.96127 15.2363C2.93877 15.6313 2.88751 16.015 3.05876 16.2763C3.1196 16.3688 3.16085 16.4713 3.18251 16.5838C3.31001 17.2413 3.37376 17.5713 3.37376 17.5738C3.37271 17.5813 3.3742 17.5888 3.37806 17.5955C3.38193 17.6022 3.38804 17.6078 3.39582 17.6118C3.40361 17.6158 3.4128 17.6181 3.42251 17.6184C3.43222 17.6188 3.44213 17.6172 3.45127 17.6138C3.46961 17.6063 3.48211 17.5971 3.48877 17.5863C3.4996 17.5679 3.50502 17.5525 3.50502 17.54C3.49127 16.7675 3.62376 16.3875 3.99501 15.485C4.00412 15.4618 4.0096 15.4374 4.01127 15.4125C4.02127 15.2238 3.79127 15.225 3.82377 15.0163C3.88376 14.6254 3.99752 14.2454 4.16502 13.8763C4.16618 13.8737 4.16657 13.8708 4.16612 13.8681C4.16567 13.8654 4.16441 13.863 4.16252 13.8613L4.12377 13.8225C4.11833 13.8169 4.1116 13.8127 4.10418 13.8102C4.09677 13.8077 4.08887 13.8071 4.08115 13.8083C4.07343 13.8095 4.06612 13.8126 4.05983 13.8172C4.05354 13.8219 4.04845 13.828 4.04502 13.835C3.98085 13.9592 3.89336 14.0317 3.78252 14.0525C3.77014 14.0546 3.75743 14.0534 3.7457 14.0489C3.73398 14.0444 3.72368 14.0368 3.71587 14.027C3.70808 14.0171 3.70307 14.0054 3.70139 13.9929C3.6997 13.9805 3.70138 13.9678 3.70626 13.9563L4.21377 12.7813C4.22046 12.7668 4.22179 12.7504 4.21752 12.735C4.21326 12.7196 4.20369 12.7062 4.1905 12.6972C4.17731 12.6882 4.16136 12.6842 4.14548 12.6859C4.1296 12.6875 4.11483 12.6947 4.10377 12.7063ZM5.07377 18.6063C5.07382 18.6149 5.07666 18.6233 5.08188 18.6302C5.08709 18.6371 5.09439 18.6421 5.1027 18.6445C5.111 18.6469 5.11985 18.6465 5.12793 18.6434C5.13601 18.6404 5.14288 18.6348 5.14752 18.6275C5.37919 18.2125 5.71794 17.8188 6.16377 17.4463C6.17289 17.4387 6.18341 17.433 6.19474 17.4296C6.20605 17.4262 6.21791 17.4251 6.2296 17.4264C6.24129 17.4277 6.25256 17.4313 6.26273 17.4371C6.2729 17.4429 6.28176 17.4507 6.28877 17.46L6.33002 17.5138C6.33775 17.5241 6.3475 17.5328 6.35867 17.5394C6.36984 17.5459 6.38222 17.5501 6.39505 17.5517C6.40789 17.5534 6.42092 17.5524 6.43337 17.5489C6.44582 17.5454 6.45744 17.5394 6.46752 17.5313L6.78627 17.27C6.81284 17.2484 6.84181 17.2304 6.87252 17.2163C7.16336 17.0779 7.33294 16.9729 7.38127 16.9013C7.61877 16.5496 7.88377 16.2683 8.17627 16.0575C8.23861 16.0126 8.2964 15.9615 8.34877 15.905C8.90044 15.3033 9.36794 14.8558 9.75127 14.5625C9.95294 14.4083 10.0996 14.2908 10.1913 14.21C10.2261 14.1793 10.2564 14.1435 10.2813 14.1038C10.5013 13.7546 10.7554 13.38 11.0438 12.98C11.0538 12.9667 11.0563 12.9421 11.0513 12.9063C11.0494 12.8924 11.0439 12.8793 11.0354 12.8683C11.0268 12.8573 11.0155 12.8487 11.0025 12.8434C10.9895 12.8381 10.9752 12.8362 10.9612 12.8381C10.9472 12.8399 10.9338 12.8453 10.9225 12.8538L9.54127 13.9013C9.51809 13.9186 9.49235 13.9321 9.46502 13.9413C9.13169 14.0438 8.86086 14.1963 8.65252 14.3988C8.29502 14.745 7.83126 14.8463 7.50377 15.2738C7.33877 15.4875 7.05627 15.5063 6.91627 15.7125C6.83961 15.825 6.70544 15.9508 6.51377 16.09C6.15127 16.3525 5.86794 16.6992 5.66377 17.13C5.38377 17.7213 5.09127 18.225 5.07377 18.6063ZM13.1413 15.6538L14.3988 16.1975C14.427 16.2099 14.453 16.2259 14.4763 16.245C14.7738 16.4883 15.0358 16.6567 15.2625 16.75C15.3236 16.7756 15.3788 16.8125 15.425 16.8588L15.875 17.3088C15.8873 17.3215 15.9036 17.3297 15.9212 17.3319C15.9388 17.3341 15.9567 17.3302 15.9717 17.3208C15.9868 17.3115 15.9982 17.2972 16.004 17.2805C16.0099 17.2637 16.0098 17.2454 16.0038 17.2288L15.6025 16.0488C15.594 16.0236 15.5797 16.0009 15.5608 15.9824C15.5419 15.964 15.5189 15.9503 15.4938 15.9425L15.2513 15.8675C15.2175 15.8568 15.1863 15.8384 15.16 15.8138L14.535 15.2163C14.5057 15.1878 14.4677 15.169 14.4263 15.1625L13.1588 14.9575C13.1371 14.9538 13.1148 14.9578 13.0958 14.9686C13.0767 14.9794 13.062 14.9965 13.0539 15.0171C13.0459 15.0377 13.0451 15.0604 13.0517 15.0816C13.0582 15.1028 13.0718 15.1212 13.09 15.1338L13.37 15.3213C13.3814 15.3287 13.3909 15.3387 13.3979 15.3503C13.4049 15.362 13.4093 15.3751 13.4106 15.3886C13.4119 15.4021 13.4102 15.4158 13.4055 15.4286C13.4009 15.4414 13.3935 15.453 13.3838 15.4625C13.3304 15.5142 13.2538 15.5475 13.1538 15.5625C13.1432 15.5637 13.1334 15.5683 13.1259 15.5757C13.1183 15.5831 13.1134 15.5928 13.112 15.6033C13.1105 15.6137 13.1126 15.6244 13.1179 15.6335C13.1232 15.6427 13.1314 15.6498 13.1413 15.6538ZM15.73 18.5625C15.6263 18.2575 15.3925 17.5713 15.1575 17.225C14.5467 16.3217 13.6563 16.035 12.4863 16.365C12.4611 16.372 12.4392 16.3876 12.4245 16.4089C12.4098 16.4302 12.4034 16.4558 12.4063 16.4813C12.4696 17.0471 12.6908 17.5304 13.07 17.9313C13.6438 18.5388 14.1638 18.4313 14.8413 18.4688C14.9084 18.4721 14.9753 18.4847 15.04 18.5063C15.2733 18.5829 15.4846 18.6267 15.6738 18.6375C15.683 18.638 15.6923 18.6363 15.7007 18.6324C15.7091 18.6285 15.7164 18.6225 15.722 18.6151C15.7276 18.6077 15.7312 18.599 15.7326 18.5898C15.734 18.5806 15.7331 18.5712 15.73 18.5625ZM3.23127 20.1113C3.22211 20.1271 3.21626 20.1354 3.21376 20.1363C3.20459 20.1371 3.19535 20.1361 3.18659 20.1332C3.17783 20.1304 3.16976 20.1258 3.16285 20.1197C3.15595 20.1136 3.15036 20.1062 3.14643 20.0978C3.14249 20.0895 3.14032 20.0805 3.14002 20.0713L3.10251 18.8538C3.10222 18.8404 3.09765 18.8275 3.08946 18.8169C3.08127 18.8063 3.06991 18.7986 3.05702 18.795C3.04415 18.7914 3.03047 18.7919 3.01795 18.7967C3.00543 18.8014 2.99477 18.81 2.98751 18.8213C2.95752 18.8654 2.91627 18.8775 2.86377 18.8575C2.85811 18.8552 2.85316 18.8514 2.84942 18.8463C2.84567 18.8413 2.8433 18.8352 2.84251 18.8288L2.60126 16.6675C2.59938 16.6518 2.59255 16.637 2.58176 16.6254C2.57098 16.6138 2.5568 16.6059 2.54127 16.6029C2.52572 16.5998 2.5096 16.6018 2.49523 16.6084C2.48085 16.6151 2.46898 16.6262 2.46127 16.64C2.43044 16.6958 2.40835 16.7592 2.39502 16.83C2.28668 17.4333 2.21418 18.2188 2.17752 19.1863C2.16501 19.4813 2.42002 19.7763 2.45002 20.0425C2.50127 20.49 2.53377 20.8125 2.72751 21.3125C2.77731 21.4428 2.8105 21.5785 2.82627 21.7163C2.86252 22.0188 2.87876 22.5225 2.98751 22.72C2.99498 22.7339 3.00679 22.745 3.02113 22.7516C3.03547 22.7582 3.05157 22.7599 3.06699 22.7565C3.0824 22.7531 3.09628 22.7448 3.10653 22.7328C3.11679 22.7208 3.12283 22.7058 3.12376 22.69L3.32252 20.14C3.32378 20.1288 3.32108 20.1175 3.31492 20.108C3.30875 20.0985 3.2995 20.0915 3.28872 20.0881C3.27795 20.0847 3.26632 20.0852 3.25585 20.0894C3.24537 20.0936 3.23668 20.1013 3.23127 20.1113Z\" fill=\"#EAC56C\"/><path d=\"M27.1887 5.71375H27.7462C27.7706 5.71378 27.7939 5.7217 27.8125 5.73625C28.09 5.94792 28.2908 6.17542 28.415 6.41875C28.4211 6.43103 28.424 6.44466 28.4235 6.45836C28.4229 6.47207 28.4189 6.48541 28.4118 6.49714C28.4046 6.50888 28.3947 6.51861 28.3828 6.52545C28.3709 6.53229 28.3575 6.53601 28.3437 6.53625C28.06 6.54 27.635 6.57375 27.465 6.285C27.3608 6.1075 27.255 5.94375 27.1475 5.79375C27.142 5.78636 27.1387 5.7776 27.138 5.76843C27.1373 5.75926 27.1392 5.75004 27.1434 5.74178C27.1477 5.73351 27.1542 5.72652 27.1622 5.72158C27.1702 5.71664 27.1794 5.71393 27.1887 5.71375Z\" fill=\"#CAA11F\"/><path d=\"M29.2437 7.60375C29.2569 7.61769 29.2656 7.63528 29.2686 7.65423C29.2716 7.67318 29.2687 7.69258 29.2605 7.7099C29.2522 7.72721 29.2389 7.74162 29.2223 7.75123C29.2057 7.76085 29.1866 7.76521 29.1675 7.76375L28.515 7.7125C28.4683 7.70877 28.4237 7.69137 28.3868 7.66248C28.3499 7.63358 28.3223 7.59446 28.3075 7.55C28.2583 7.39917 28.1571 7.24458 28.0037 7.08625C27.9943 7.07662 27.988 7.06433 27.9857 7.05102C27.9834 7.03771 27.9852 7.02401 27.9909 7.01177C27.9967 6.99954 28.006 6.98933 28.0176 6.98254C28.0293 6.97574 28.0428 6.97268 28.0562 6.97375L28.765 7.02875C28.816 7.03251 28.865 7.05021 28.9069 7.07994C28.9487 7.10967 28.9818 7.15032 29.0025 7.1975C29.0833 7.38333 29.1637 7.51875 29.2437 7.60375Z\" fill=\"#CAA11F\"/><path d=\"M14.8813 6.9925L15.8663 6.97625C15.9121 6.97511 15.957 6.9884 15.9947 7.01422C16.0325 7.04003 16.061 7.07705 16.0763 7.12L16.405 8.04375C16.5133 8.29041 16.5358 8.55791 16.4725 8.84625C16.4703 8.8557 16.4656 8.86438 16.4589 8.87137C16.4522 8.87837 16.4437 8.88341 16.4343 8.88598C16.425 8.88854 16.4151 8.88852 16.4058 8.88593C16.3964 8.88334 16.3879 8.87826 16.3813 8.87125L15.6588 8.10125C15.6438 8.0855 15.6312 8.06783 15.6213 8.04875L15.4275 7.69C15.4146 7.66572 15.3941 7.64631 15.3692 7.63472C15.3443 7.62314 15.3162 7.62 15.2894 7.6258C15.2625 7.6316 15.2383 7.64602 15.2203 7.66685C15.2024 7.68769 15.1917 7.71381 15.19 7.74125L15.0588 9.41875C15.0584 9.43477 15.0522 9.4501 15.0412 9.4618C15.0303 9.4735 15.0154 9.48074 14.9994 9.48214C14.9835 9.48353 14.9675 9.47898 14.9547 9.46936C14.9419 9.45974 14.9331 9.44572 14.93 9.43L14.7613 8.755C14.7482 8.70344 14.7214 8.656 14.6838 8.6175C14.4971 8.42833 14.395 8.30125 14.3775 8.23625C14.2867 7.89041 14.2158 7.53958 14.165 7.18375C14.1627 7.16775 14.1638 7.15147 14.168 7.13588C14.1722 7.12029 14.1796 7.10573 14.1897 7.0931C14.1997 7.08046 14.2123 7.07001 14.2265 7.06238C14.2408 7.05476 14.2564 7.05012 14.2725 7.04875L14.8813 6.9925Z\" fill=\"#FCDF98\"/><path d=\"M28.6512 8.295C28.6463 8.28524 28.644 8.27437 28.6445 8.26344C28.6449 8.25251 28.6482 8.24189 28.654 8.23259C28.6598 8.2233 28.6678 8.21565 28.6774 8.21038C28.687 8.20511 28.6978 8.2024 28.7087 8.2025L29.4862 8.205C29.5335 8.20507 29.5798 8.21835 29.6198 8.24332C29.6598 8.26829 29.6919 8.30396 29.7125 8.34625L29.9587 8.85375C29.9657 8.86825 29.9688 8.88427 29.9678 8.90032C29.9668 8.91638 29.9617 8.93194 29.9529 8.94555C29.9442 8.95917 29.9321 8.97038 29.9178 8.97816C29.9035 8.98593 29.8875 8.99001 29.8712 8.99L29.1187 8.98875C29.0797 8.98856 29.0414 8.97746 29.0083 8.9567C28.9751 8.93594 28.9485 8.90635 28.9312 8.87125L28.6512 8.295Z\" fill=\"#CAA11F\"/><path d=\"M26.5512 9.805C26.3412 10.2692 26.1846 10.5708 26.0812 10.71C25.4525 11.56 24.4512 11.6363 23.5325 11.22C23.0462 11.065 22.9687 10.41 22.9737 9.9525C22.9771 9.60417 23.1087 9.29459 23.3687 9.02375C23.9112 8.46125 24.5792 8.255 25.3725 8.405C26.1017 8.54334 26.4946 9.01 26.5512 9.805ZM23.7787 10.28C23.8261 10.4085 23.9111 10.5211 24.0261 10.6079C24.1412 10.6946 24.2829 10.7528 24.4387 10.7775C24.5862 10.8011 24.7422 10.794 24.8947 10.7569C25.0471 10.7197 25.1918 10.6534 25.3173 10.5632C25.4429 10.473 25.546 10.3613 25.6184 10.2369C25.6909 10.1125 25.7308 9.97882 25.735 9.84625C25.7391 9.72191 25.7115 9.60165 25.6544 9.49383C25.5972 9.38601 25.5117 9.29321 25.4038 9.22186C25.296 9.15051 25.1683 9.10232 25.0297 9.08063C24.8911 9.05894 24.7449 9.06427 24.6012 9.09625C24.4084 9.13901 24.2274 9.22802 24.0804 9.35235C23.9334 9.47669 23.8269 9.63096 23.7737 9.79625C23.7206 9.96107 23.7224 10.1291 23.7787 10.28Z\" fill=\"#EAC56C\"/><path d=\"M25.735 9.84625C25.5658 9.47042 25.3013 9.29 24.9413 9.305C24.3088 9.33167 23.9213 9.65667 23.7788 10.28C23.7224 10.1291 23.7207 9.96106 23.7738 9.79625C23.8269 9.63095 23.9335 9.47669 24.0804 9.35235C24.2274 9.22801 24.4084 9.13901 24.6013 9.09625C24.7449 9.06427 24.8911 9.05893 25.0297 9.08062C25.1683 9.10231 25.296 9.1505 25.4038 9.22186C25.5117 9.29321 25.5972 9.38601 25.6544 9.49383C25.7116 9.60165 25.7391 9.7219 25.735 9.84625Z\" fill=\"#624F24\"/><path d=\"M25.735 9.84625C25.7308 9.97881 25.6909 10.1125 25.6184 10.2369C25.546 10.3613 25.4429 10.473 25.3173 10.5632C25.1918 10.6534 25.0471 10.7197 24.8947 10.7569C24.7422 10.794 24.5862 10.8011 24.4387 10.7775C24.2829 10.7528 24.1412 10.6946 24.0261 10.6079C23.9111 10.5211 23.8261 10.4085 23.7787 10.28C23.9212 9.65667 24.3087 9.33167 24.9412 9.305C25.3012 9.29 25.5658 9.47042 25.735 9.84625Z\" fill=\"#CAA11F\"/><path d=\"M29.1662 9.50875C29.1611 9.4984 29.1587 9.48691 29.1593 9.47536C29.1599 9.46382 29.1634 9.45262 29.1696 9.44284C29.1757 9.43306 29.1843 9.42501 29.1944 9.41948C29.2045 9.41395 29.2159 9.41112 29.2275 9.41125H30.0487C30.099 9.4113 30.1482 9.42539 30.1906 9.45193C30.2331 9.47846 30.2671 9.51635 30.2887 9.56125L30.55 10.0963C30.5577 10.1115 30.5612 10.1285 30.5604 10.1455C30.5596 10.1626 30.5543 10.1792 30.5452 10.1937C30.536 10.2083 30.5233 10.2203 30.5081 10.2286C30.493 10.2369 30.476 10.2413 30.4587 10.2413H29.6625C29.6212 10.2413 29.5807 10.2297 29.5456 10.2078C29.5105 10.186 29.4821 10.1547 29.4637 10.1175L29.1662 9.50875Z\" fill=\"#CAA11F\"/><path d=\"M23.5325 11.22C24.4512 11.6363 25.4525 11.56 26.0812 10.71C26.1846 10.5708 26.3412 10.2692 26.5512 9.805C26.6179 10.5783 26.3012 11.1471 25.6012 11.5112C24.8112 11.9229 24.0871 11.8442 23.4287 11.275C23.423 11.2704 23.4188 11.2641 23.417 11.257C23.4151 11.2499 23.4157 11.2423 23.4185 11.2355C23.4213 11.2287 23.4263 11.223 23.4327 11.2193C23.439 11.2156 23.4464 11.2141 23.4537 11.215L23.5325 11.22Z\" fill=\"#624F24\"/><path d=\"M20.1038 14.825L20.1725 14.0825C20.1745 14.0625 20.1702 14.0424 20.1602 14.0251C20.1502 14.0077 20.135 13.9938 20.1167 13.9853C20.0984 13.9768 20.0778 13.9742 20.0579 13.9777C20.0379 13.9812 20.0194 13.9908 20.005 14.005L19.6 14.4087C19.585 14.4241 19.5669 14.4362 19.5469 14.4441C19.5268 14.4521 19.5053 14.4558 19.4837 14.455C18.9387 14.4362 18.4725 14.8375 18.1375 15.2425C18.1223 15.2608 18.1037 15.2758 18.0826 15.2867C18.0616 15.2976 18.0385 15.3042 18.0149 15.3061C17.9912 15.308 17.9674 15.3051 17.9449 15.2976C17.9224 15.2901 17.9016 15.2782 17.8838 15.2625L17.45 14.8837C17.4205 14.8584 17.3852 14.8411 17.3475 14.8337L15.47 14.4475C15.4512 14.4436 15.4318 14.4442 15.4133 14.4493C15.3948 14.4544 15.3778 14.4638 15.3637 14.4767C15.3495 14.4897 15.3386 14.5058 15.3319 14.5237C15.3252 14.5417 15.3228 14.561 15.325 14.58C15.3375 14.6892 15.3321 14.7912 15.3088 14.8862C15.3064 14.8962 15.302 14.9055 15.296 14.9136C15.29 14.9218 15.2824 14.9286 15.2738 14.9337C15.2204 14.9671 15.1996 15.02 15.2113 15.0925C15.0929 15.0392 15.0554 14.9421 15.0988 14.8012C15.1038 14.7842 15.1048 14.7661 15.1018 14.7486C15.0988 14.731 15.0917 14.7144 15.0813 14.7C14.7788 14.2887 14.2913 14.3825 14.0163 13.9837C14.0072 13.9708 14.0021 13.9555 14.0014 13.9397C14.0007 13.9239 14.0045 13.9082 14.0124 13.8945C14.0202 13.8807 14.0318 13.8695 14.0457 13.8621C14.0597 13.8547 14.0755 13.8513 14.0913 13.8525L14.4225 13.8787C14.4355 13.8799 14.4485 13.8766 14.4595 13.8695C14.4704 13.8624 14.4787 13.8519 14.483 13.8396C14.4873 13.8272 14.4874 13.8138 14.4832 13.8015C14.479 13.7891 14.4709 13.7785 14.46 13.7712L14.1888 13.59C14.1823 13.586 14.1772 13.58 14.1742 13.5731C14.1712 13.5661 14.1704 13.5583 14.1719 13.5509C14.1734 13.5434 14.1771 13.5366 14.1826 13.5313C14.1881 13.526 14.195 13.5225 14.2025 13.5212L15.3238 13.3037C15.3275 13.3029 15.331 13.3011 15.3338 13.2984C15.3366 13.2958 15.3387 13.2924 15.3397 13.2886C15.3407 13.2849 15.3407 13.281 15.3397 13.2772C15.3386 13.2735 15.3366 13.2701 15.3338 13.2675C15.1013 13.0475 14.9088 12.9175 14.825 12.5887C14.8219 12.5778 14.8218 12.5663 14.8246 12.5553C14.8273 12.5443 14.833 12.5342 14.8409 12.5259C14.8488 12.5176 14.8587 12.5114 14.8697 12.508C14.8807 12.5046 14.8924 12.504 14.9038 12.5062L15.3125 12.5912C15.3309 12.595 15.35 12.5933 15.3674 12.5863C15.3848 12.5792 15.3997 12.5672 15.4102 12.5517C15.4208 12.5362 15.4265 12.5179 15.4267 12.4991C15.4269 12.4804 15.4215 12.462 15.4113 12.4462C15.1463 12.0371 14.905 11.5208 14.6875 10.8975C14.6838 10.8876 14.6835 10.8767 14.6869 10.8666C14.6902 10.8565 14.6969 10.8479 14.7059 10.8422C14.7148 10.8365 14.7254 10.834 14.736 10.8352C14.7465 10.8364 14.7563 10.8412 14.7638 10.8487L15.8625 11.9475C15.8762 11.9614 15.8939 11.9707 15.9131 11.9741C15.9323 11.9775 15.9521 11.9748 15.9697 11.9664C15.9873 11.958 16.0018 11.9443 16.0113 11.9273C16.0208 11.9102 16.0247 11.8906 16.0225 11.8712L15.96 11.2975C15.9578 11.2781 15.9601 11.2584 15.9668 11.2401C15.9735 11.2217 15.9844 11.2051 15.9986 11.1917C16.0127 11.1782 16.0298 11.1683 16.0485 11.1625C16.0672 11.1568 16.087 11.1555 16.1063 11.1587C16.1438 11.1654 16.1942 11.1954 16.2575 11.2487C16.3375 11.5871 16.4063 11.9317 16.4638 12.2825C16.4779 12.365 16.4329 12.4725 16.3288 12.605C16.3261 12.6079 16.3244 12.6116 16.3237 12.6155C16.3231 12.6195 16.3235 12.6236 16.325 12.6275L16.4638 13.035C16.4672 13.0455 16.4682 13.0567 16.4667 13.0677C16.4653 13.0787 16.4615 13.0892 16.4555 13.0985C16.4495 13.1078 16.4416 13.1157 16.4322 13.1216C16.4228 13.1275 16.4122 13.1312 16.4013 13.1325C16.2671 13.1458 16.1254 13.125 15.9763 13.07C15.9639 13.065 15.9502 13.0643 15.9374 13.068C15.9246 13.0716 15.9134 13.0794 15.9055 13.0902C15.8976 13.1009 15.8935 13.114 15.8939 13.1273C15.8943 13.1406 15.899 13.1535 15.9075 13.1637L16.0788 13.39C16.0827 13.3951 16.0853 13.4012 16.0862 13.4077C16.0871 13.4141 16.0864 13.4207 16.084 13.4268C16.0816 13.4328 16.0776 13.4381 16.0726 13.4422C16.0675 13.4463 16.0614 13.449 16.055 13.45C15.995 13.46 15.8463 13.4625 15.6088 13.4575C15.6003 13.4573 15.592 13.4589 15.5842 13.4622C15.5764 13.4655 15.5694 13.4704 15.5636 13.4767C15.5578 13.4829 15.5534 13.4903 15.5506 13.4984C15.5479 13.5066 15.5468 13.5152 15.5475 13.5237C15.55 13.5571 15.5783 13.5862 15.6325 13.6112C15.6479 13.6181 15.6599 13.6307 15.666 13.6464C15.6721 13.6621 15.6717 13.6796 15.665 13.695C15.65 13.73 15.6225 13.7529 15.5825 13.7637C15.5682 13.7673 15.5554 13.7754 15.5462 13.7869C15.5369 13.7984 15.5317 13.8126 15.5312 13.8273C15.5308 13.8421 15.5352 13.8565 15.5438 13.8685C15.5524 13.8805 15.5647 13.8894 15.5788 13.8937L16.2337 14.1212C16.2626 14.1319 16.2933 14.1362 16.3238 14.1337L17.0812 14.0825C17.0975 14.0817 17.1137 14.0861 17.1275 14.095L17.8275 14.5625C17.8331 14.5662 17.8395 14.5684 17.8462 14.5689C17.8529 14.5693 17.8596 14.568 17.8657 14.5651C17.8717 14.5623 17.8769 14.5578 17.8807 14.5523C17.8846 14.5468 17.8869 14.5404 17.8875 14.5337L17.9387 13.87C17.9396 13.8585 17.9438 13.8476 17.9508 13.8384C17.9577 13.8292 17.9672 13.8223 17.978 13.8183C17.9888 13.8144 18.0005 13.8136 18.0117 13.8161C18.0229 13.8186 18.0332 13.8243 18.0413 13.8325L18.26 14.05C18.2702 14.0606 18.2829 14.0684 18.297 14.0728C18.311 14.0773 18.326 14.0782 18.3405 14.0755C18.3551 14.0728 18.3688 14.0665 18.3805 14.0573C18.3921 14.048 18.4014 14.0361 18.4075 14.0225C18.4583 13.9083 18.5133 13.8375 18.5725 13.81C18.5992 13.7975 18.6333 13.8017 18.675 13.8225C18.6917 13.8308 18.7067 13.8375 18.72 13.8425C18.7529 13.855 18.789 13.856 18.8224 13.8453C18.8558 13.8346 18.8845 13.8129 18.9037 13.7837L19.1675 13.39C19.1736 13.3807 19.1774 13.37 19.1786 13.3589C19.1798 13.3479 19.1783 13.3366 19.1742 13.3263C19.1702 13.3159 19.1637 13.3066 19.1554 13.2992C19.147 13.2918 19.1371 13.2865 19.1262 13.2837C19.0571 13.2646 19.0062 13.1904 18.9737 13.0612C18.9708 13.0487 18.9652 13.0369 18.9574 13.0266C18.9496 13.0163 18.9397 13.0078 18.9284 13.0015C18.9171 12.9953 18.9046 12.9915 18.8918 12.9904C18.8789 12.9892 18.866 12.9908 18.8538 12.995L18.6113 13.0775C18.5988 13.0817 18.5856 13.0831 18.5725 13.0817C18.5594 13.0804 18.5468 13.0763 18.5354 13.0696C18.5241 13.063 18.5143 13.054 18.5066 13.0433C18.499 13.0326 18.4938 13.0204 18.4912 13.0075L18.4013 12.5462C18.3988 12.5331 18.3924 12.5209 18.383 12.5113C18.3736 12.5018 18.3616 12.4952 18.3484 12.4926C18.3353 12.4899 18.3216 12.4912 18.3092 12.4963C18.2968 12.5014 18.2862 12.5101 18.2787 12.5212L18.125 12.7525C18.1172 12.7643 18.1063 12.7737 18.0936 12.7799C18.0809 12.7861 18.0668 12.7889 18.0527 12.7879C18.0386 12.7869 18.025 12.7821 18.0134 12.7741C18.0017 12.7662 17.9923 12.7553 17.9863 12.7425L17.6825 12.12C17.6761 12.107 17.6658 12.0962 17.653 12.0893C17.6402 12.0824 17.6255 12.0797 17.6111 12.0814C17.5967 12.0832 17.5831 12.0895 17.5724 12.0993C17.5617 12.1091 17.5543 12.122 17.5513 12.1362L17.4825 12.4725C17.4793 12.4874 17.4717 12.5011 17.4609 12.5118C17.45 12.5226 17.4362 12.5299 17.4213 12.5329C17.4063 12.536 17.3907 12.5346 17.3765 12.529C17.3623 12.5234 17.3501 12.5137 17.3412 12.5012C16.9646 11.9562 16.6592 11.3762 16.425 10.7612C16.4242 10.5921 16.3929 10.4337 16.3312 10.2862C16.3276 10.2777 16.3258 10.2684 16.3259 10.2591C16.326 10.2498 16.3279 10.2406 16.3317 10.232C16.3354 10.2235 16.3409 10.2158 16.3477 10.2095C16.3545 10.2031 16.3625 10.1982 16.3713 10.195L16.38 10.1925C16.3995 10.1849 16.4211 10.1848 16.4406 10.1922C16.46 10.1996 16.4759 10.214 16.485 10.2325C16.6058 10.4692 16.7721 10.6746 16.9837 10.8487C16.9945 10.8576 17.0074 10.8636 17.021 10.8662C17.0347 10.8688 17.0489 10.868 17.0621 10.8637C17.0754 10.8595 17.0874 10.8521 17.0971 10.842C17.1068 10.832 17.1138 10.8197 17.1175 10.8062C17.1367 10.7379 17.1596 10.6908 17.1863 10.665C17.1994 10.652 17.2155 10.6423 17.2332 10.6369C17.2509 10.6315 17.2697 10.6304 17.288 10.6339C17.3062 10.6373 17.3235 10.6451 17.3382 10.6566C17.3529 10.6681 17.3647 10.683 17.3725 10.7C17.6108 11.2283 17.9121 11.7204 18.2763 12.1762C18.2908 12.1946 18.3092 12.2097 18.33 12.2204C18.3509 12.2311 18.3738 12.2373 18.3972 12.2385C18.4206 12.2397 18.444 12.2358 18.4658 12.2273C18.4876 12.2187 18.5074 12.2056 18.5238 12.1887C18.5988 12.1104 18.6917 12.0758 18.8025 12.085C18.8251 12.0869 18.8466 12.0957 18.8639 12.1103C18.8811 12.1249 18.8933 12.1444 18.8988 12.1662L18.9775 12.48C18.9805 12.4927 18.9874 12.504 18.9973 12.5124C19.0071 12.5209 19.0194 12.526 19.0325 12.5271C19.0455 12.5282 19.0587 12.5252 19.0701 12.5186C19.0815 12.5119 19.0907 12.5019 19.0963 12.49C19.1854 12.29 19.2796 12.1567 19.3788 12.09C19.3998 12.0757 19.4243 12.0675 19.4497 12.0662C19.4751 12.0649 19.5004 12.0706 19.5228 12.0827C19.5453 12.0948 19.5641 12.1128 19.5773 12.1348C19.5904 12.1567 19.5974 12.1819 19.5975 12.2075V13.03C19.5974 13.0538 19.6033 13.0772 19.6148 13.098C19.6263 13.1188 19.643 13.1364 19.6632 13.149C19.6835 13.1616 19.7067 13.1689 19.7306 13.1702C19.7545 13.1715 19.7784 13.1667 19.8 13.1562L20.0125 13.0525C20.0311 13.0435 20.0516 13.0389 20.0723 13.0391C20.093 13.0393 20.1134 13.0442 20.1318 13.0535C20.1503 13.0628 20.1664 13.0762 20.1789 13.0927C20.1914 13.1093 20.1999 13.1284 20.2038 13.1487C20.2663 13.48 20.285 13.7775 20.6887 13.7737C20.704 13.7737 20.719 13.7775 20.7323 13.7848C20.7456 13.7922 20.7568 13.8027 20.7649 13.8155C20.7729 13.8283 20.7775 13.843 20.7782 13.858C20.7788 13.873 20.7756 13.8879 20.7687 13.9012C20.6021 14.2371 20.3804 14.545 20.1038 14.825Z\" fill=\"#FCDF98\"/><path d=\"M16.425 10.7612C16.6592 11.3762 16.9646 11.9562 17.3412 12.5012C17.3501 12.5137 17.3623 12.5234 17.3765 12.529C17.3907 12.5346 17.4063 12.536 17.4213 12.5329C17.4362 12.5299 17.45 12.5226 17.4609 12.5118C17.4717 12.5011 17.4793 12.4874 17.4825 12.4725L17.5512 12.1362C17.5543 12.122 17.5617 12.1091 17.5724 12.0993C17.5831 12.0895 17.5967 12.0832 17.6111 12.0814C17.6255 12.0797 17.6402 12.0824 17.653 12.0893C17.6657 12.0962 17.6761 12.1069 17.6825 12.12L17.9862 12.7425C17.9923 12.7553 18.0017 12.7662 18.0134 12.7741C18.025 12.7821 18.0386 12.7869 18.0527 12.7879C18.0668 12.7889 18.0809 12.7861 18.0936 12.7799C18.1063 12.7737 18.1171 12.7643 18.125 12.7525L18.2787 12.5212C18.2862 12.5101 18.2968 12.5014 18.3092 12.4963C18.3216 12.4912 18.3353 12.4899 18.3484 12.4926C18.3616 12.4952 18.3736 12.5018 18.383 12.5113C18.3924 12.5209 18.3988 12.5331 18.4012 12.5462L18.4912 13.0075C18.4938 13.0204 18.499 13.0326 18.5066 13.0433C18.5143 13.054 18.5241 13.063 18.5354 13.0696C18.5468 13.0763 18.5594 13.0804 18.5725 13.0817C18.5856 13.0831 18.5988 13.0816 18.6112 13.0775L18.8537 12.995C18.866 12.9908 18.8789 12.9892 18.8918 12.9904C18.9046 12.9915 18.9171 12.9953 18.9284 13.0015C18.9397 13.0078 18.9496 13.0163 18.9574 13.0266C18.9652 13.0369 18.9708 13.0487 18.9737 13.0612C19.0062 13.1904 19.0571 13.2646 19.1262 13.2837C19.1371 13.2865 19.147 13.2918 19.1554 13.2992C19.1637 13.3066 19.1702 13.3159 19.1742 13.3262C19.1783 13.3366 19.1798 13.3479 19.1786 13.3589C19.1774 13.37 19.1736 13.3807 19.1675 13.39L18.9037 13.7837C18.8845 13.8129 18.8558 13.8346 18.8224 13.8453C18.789 13.8559 18.7529 13.855 18.72 13.8425C18.7067 13.8375 18.6917 13.8308 18.675 13.8225C18.6333 13.8017 18.5992 13.7975 18.5725 13.81C18.5133 13.8375 18.4583 13.9083 18.4075 14.0225C18.4014 14.0361 18.3921 14.048 18.3804 14.0573C18.3688 14.0665 18.3551 14.0728 18.3405 14.0755C18.3259 14.0782 18.311 14.0773 18.297 14.0728C18.2829 14.0684 18.2702 14.0606 18.26 14.05L18.0412 13.8325C18.0332 13.8243 18.0229 13.8186 18.0117 13.8161C18.0005 13.8136 17.9888 13.8144 17.978 13.8183C17.9672 13.8223 17.9577 13.8292 17.9508 13.8384C17.9438 13.8476 17.9396 13.8585 17.9387 13.87L17.8875 14.5337C17.8869 14.5404 17.8845 14.5468 17.8807 14.5523C17.8769 14.5578 17.8717 14.5622 17.8657 14.5651C17.8596 14.568 17.8529 14.5693 17.8462 14.5689C17.8395 14.5684 17.8331 14.5662 17.8275 14.5625L17.1275 14.095C17.1137 14.0861 17.0975 14.0817 17.0812 14.0825L16.3237 14.1337C16.2933 14.1362 16.2626 14.1319 16.2337 14.1212L15.5787 13.8937C15.5647 13.8894 15.5524 13.8805 15.5438 13.8685C15.5352 13.8565 15.5308 13.8421 15.5312 13.8273C15.5317 13.8126 15.5369 13.7984 15.5462 13.7869C15.5554 13.7754 15.5682 13.7673 15.5825 13.7637C15.6225 13.7529 15.65 13.73 15.665 13.695C15.6717 13.6796 15.6721 13.6621 15.666 13.6464C15.6599 13.6307 15.6479 13.6181 15.6325 13.6112C15.5783 13.5862 15.55 13.5571 15.5475 13.5237C15.5468 13.5152 15.5479 13.5066 15.5506 13.4984C15.5534 13.4903 15.5578 13.4829 15.5636 13.4767C15.5694 13.4704 15.5764 13.4655 15.5842 13.4622C15.592 13.4589 15.6003 13.4573 15.6087 13.4575C15.8462 13.4625 15.995 13.46 16.055 13.45C16.0614 13.449 16.0675 13.4463 16.0726 13.4422C16.0776 13.4381 16.0816 13.4328 16.084 13.4268C16.0864 13.4207 16.0871 13.4141 16.0862 13.4077C16.0853 13.4012 16.0827 13.3951 16.0787 13.39L15.9075 13.1637C15.899 13.1534 15.8943 13.1406 15.8939 13.1273C15.8935 13.114 15.8976 13.1009 15.9055 13.0902C15.9134 13.0794 15.9246 13.0716 15.9374 13.068C15.9502 13.0643 15.9639 13.065 15.9762 13.07C16.1254 13.125 16.2671 13.1458 16.4012 13.1325C16.4122 13.1312 16.4228 13.1275 16.4322 13.1216C16.4416 13.1157 16.4495 13.1078 16.4555 13.0985C16.4615 13.0892 16.4653 13.0787 16.4667 13.0677C16.4682 13.0567 16.4671 13.0455 16.4637 13.035L16.325 12.6275C16.3235 12.6236 16.3231 12.6195 16.3237 12.6155C16.3244 12.6116 16.3261 12.6079 16.3287 12.605C16.4329 12.4725 16.4779 12.365 16.4637 12.2825C16.4062 11.9317 16.3375 11.5871 16.2575 11.2487L16.1775 10.4975C16.1768 10.4909 16.1788 10.4843 16.1829 10.479C16.1871 10.4737 16.1932 10.47 16.2 10.4687L16.2362 10.4612C16.244 10.4598 16.2521 10.4599 16.2598 10.4616C16.2676 10.4633 16.2749 10.4665 16.2814 10.471C16.2879 10.4755 16.2935 10.4813 16.2977 10.488C16.302 10.4947 16.3049 10.5022 16.3062 10.51C16.3221 10.6033 16.3617 10.6871 16.425 10.7612Z\" fill=\"#CAA11F\"/><path d=\"M30.2812 10.6337C30.4571 10.6346 30.5612 10.6379 30.5937 10.6437C30.6309 10.6489 30.666 10.6637 30.6954 10.6868C30.7249 10.7098 30.7476 10.7403 30.7612 10.775L30.9625 11.2825C30.9674 11.2947 30.9694 11.3078 30.9684 11.3209C30.9674 11.334 30.9635 11.3467 30.9568 11.3581C30.9502 11.3694 30.9411 11.3791 30.9302 11.3863C30.9192 11.3936 30.9068 11.3983 30.8937 11.4C30.7396 11.42 30.5496 11.4292 30.3237 11.4275C30.1479 11.4258 30.0433 11.4221 30.01 11.4162C29.9729 11.4111 29.9378 11.3963 29.9083 11.3732C29.8789 11.3502 29.8562 11.3197 29.8425 11.285L29.6413 10.7775C29.6366 10.7654 29.6348 10.7524 29.6359 10.7394C29.637 10.7265 29.641 10.714 29.6476 10.7028C29.6542 10.6916 29.6632 10.6821 29.674 10.6749C29.6848 10.6677 29.6971 10.663 29.71 10.6612C29.865 10.6404 30.0554 10.6312 30.2812 10.6337Z\" fill=\"#CAA11F\"/><path d=\"M4.10379 12.7063C4.11484 12.6947 4.12962 12.6875 4.1455 12.6859C4.16138 12.6842 4.17733 12.6882 4.19051 12.6972C4.2037 12.7062 4.21328 12.7196 4.21754 12.735C4.2218 12.7504 4.22047 12.7668 4.21379 12.7813L3.70629 13.9563C3.7014 13.9678 3.69971 13.9805 3.70141 13.9929C3.7031 14.0054 3.7081 14.0171 3.7159 14.027C3.7237 14.0368 3.734 14.0444 3.74572 14.0489C3.75744 14.0534 3.77016 14.0546 3.78254 14.0525C3.89337 14.0317 3.98087 13.9592 4.04504 13.835C4.04848 13.828 4.05356 13.8219 4.05985 13.8172C4.06613 13.8126 4.07345 13.8095 4.08117 13.8083C4.08889 13.8071 4.09679 13.8077 4.10421 13.8102C4.11163 13.8127 4.11834 13.8169 4.12379 13.8225L4.16254 13.8612C4.16443 13.863 4.16569 13.8654 4.16614 13.8681C4.16658 13.8708 4.1662 13.8737 4.16504 13.8763C3.99754 14.2454 3.88379 14.6254 3.82379 15.0162C3.79129 15.225 4.02129 15.2238 4.01129 15.4125C4.00963 15.4374 4.00415 15.4618 3.99504 15.485C3.62379 16.3875 3.49129 16.7675 3.50504 17.54C3.50504 17.5525 3.49962 17.5679 3.48879 17.5863C3.48212 17.5971 3.46962 17.6063 3.45129 17.6138C3.44215 17.6172 3.43225 17.6188 3.42254 17.6184C3.41283 17.6181 3.40364 17.6158 3.39585 17.6118C3.38806 17.6078 3.38194 17.6022 3.37808 17.5955C3.37422 17.5888 3.37274 17.5813 3.37379 17.5737C3.37379 17.5712 3.31004 17.2412 3.18254 16.5837C3.16087 16.4712 3.11962 16.3688 3.05879 16.2763C2.88754 16.015 2.93879 15.6312 2.96129 15.2362C2.96193 15.2233 2.95918 15.2103 2.95331 15.1987C2.94744 15.1871 2.93866 15.1772 2.92781 15.17C2.91697 15.1628 2.90445 15.1586 2.89147 15.1577C2.87849 15.1568 2.8655 15.1593 2.85379 15.165L2.77129 15.2063C2.762 15.2107 2.75171 15.2125 2.74146 15.2117C2.73121 15.2109 2.72135 15.2074 2.71287 15.2016C2.70439 15.1958 2.69759 15.1878 2.69314 15.1786C2.6887 15.1693 2.68677 15.159 2.68754 15.1488C2.72087 14.6854 2.76879 14.3779 2.83129 14.2262C2.89045 14.0821 2.91045 13.9112 2.89129 13.7137C2.82879 13.09 3.61129 12.0363 4.02504 11.5088C4.03309 11.4977 4.04478 11.49 4.05804 11.4868C4.0713 11.4836 4.08526 11.4852 4.09743 11.4914C4.10959 11.4975 4.11917 11.5078 4.12446 11.5204C4.12975 11.533 4.13039 11.547 4.12629 11.56C4.04254 11.86 3.99879 11.935 4.02879 12.2362C4.04295 12.3804 4.01004 12.5488 3.93004 12.7413C3.92582 12.7522 3.92547 12.7642 3.92905 12.7754C3.93263 12.7865 3.93992 12.7961 3.94971 12.8026C3.95951 12.809 3.97121 12.8119 3.98286 12.8107C3.99452 12.8096 4.00544 12.8045 4.01379 12.7963L4.10379 12.7063Z\" fill=\"#CAA11F\"/><path d=\"M26.9125 11.8188C26.91 12.0096 26.8367 12.1596 26.6925 12.2688C26.6867 12.2733 26.6821 12.2792 26.6793 12.286C26.6764 12.2928 26.6754 12.3002 26.6763 12.3075C26.6772 12.3148 26.6799 12.3218 26.6843 12.3277C26.6887 12.3336 26.6945 12.3383 26.7013 12.3413L27.1425 12.535C27.4067 12.8858 27.515 13.3338 27.4675 13.8788C27.365 13.9746 27.2692 14.0792 27.18 14.1925C27.0558 14.35 26.9625 14.4567 26.9 14.5125C26.1613 15.1663 25.2738 15.195 24.4363 14.655C24.3346 14.5892 24.2267 14.53 24.1125 14.4775C23.9842 14.2825 23.9017 13.9875 23.865 13.5925C23.815 13.0583 24.0133 12.6346 24.46 12.3213C24.5021 12.2919 24.553 12.2782 24.604 12.2826C24.6549 12.2869 24.7026 12.309 24.7388 12.345L25.05 12.6563C25.0548 12.661 25.061 12.6641 25.0677 12.6652C25.0744 12.6662 25.0813 12.6652 25.0873 12.6622C25.0934 12.6591 25.0983 12.6543 25.1015 12.6483C25.1047 12.6423 25.1059 12.6355 25.105 12.6288C25.0908 12.5396 25.0617 12.4513 25.0175 12.3638C25.0064 12.342 25.0004 12.3181 24.9999 12.2937C24.9993 12.2693 25.0043 12.2451 25.0144 12.2229C25.0244 12.2007 25.0394 12.181 25.0581 12.1654C25.0768 12.1497 25.0989 12.1385 25.1225 12.1325L26.7875 11.7175C26.7932 11.7159 26.7997 11.7159 26.8063 11.7175C26.8621 11.7325 26.8975 11.7663 26.9125 11.8188ZM25.4688 13.5638C25.3404 13.5863 25.2742 13.5546 25.27 13.4688C25.2633 13.3163 25.2442 13.165 25.2125 13.015C25.2085 12.9967 25.1988 12.9802 25.1849 12.9676C25.1711 12.9551 25.1536 12.9472 25.135 12.945C25.0608 12.9367 24.9871 12.9425 24.9138 12.9625C24.6654 13.1142 24.5771 13.32 24.6488 13.58C24.6046 13.6725 24.6429 13.7867 24.7638 13.9225C25.1179 14.32 25.5375 14.4138 26.0225 14.2038C26.2608 14.1004 26.4317 13.9429 26.535 13.7313C26.7063 13.38 26.4988 12.9913 26.1138 12.9225C26.0746 12.8425 26.0208 12.7796 25.9525 12.7338C25.9467 12.7296 25.9398 12.7273 25.9327 12.7269C25.9256 12.7265 25.9185 12.7282 25.9122 12.7317C25.9059 12.7352 25.9006 12.7403 25.8969 12.7467C25.8932 12.753 25.8912 12.7602 25.8913 12.7675V13.3213C25.8912 13.35 25.8821 13.378 25.8653 13.4013C25.8485 13.4246 25.8248 13.4421 25.7975 13.4513L25.4688 13.5638Z\" fill=\"#EAC56C\"/><path d=\"M27.1425 12.535L26.7012 12.3413C26.6945 12.3383 26.6887 12.3336 26.6843 12.3277C26.6799 12.3218 26.6772 12.3148 26.6763 12.3075C26.6754 12.3002 26.6764 12.2928 26.6793 12.286C26.6821 12.2792 26.6867 12.2733 26.6925 12.2688C26.8367 12.1596 26.91 12.0096 26.9125 11.8188C26.9367 11.8063 26.9579 11.7996 26.9762 11.7988C26.9979 11.7979 27.0137 11.8108 27.0237 11.8375C27.1021 12.0542 27.1417 12.2867 27.1425 12.535Z\" fill=\"#624F24\"/><path d=\"M31.1212 12.6525H30.4125C30.3481 12.6526 30.2852 12.6325 30.2327 12.5951C30.1803 12.5576 30.1409 12.5047 30.12 12.4437L29.9812 12.0375C29.9745 12.018 29.9725 11.9971 29.9756 11.9767C29.9786 11.9562 29.9864 11.9368 29.9985 11.9199C30.0106 11.903 30.0266 11.8893 30.0451 11.8797C30.0636 11.8702 30.0842 11.8651 30.105 11.865H30.895C30.9493 11.865 31.0023 11.882 31.0464 11.9136C31.0906 11.9452 31.1238 11.9898 31.1412 12.0412L31.2762 12.4387C31.2846 12.4631 31.287 12.4891 31.2832 12.5146C31.2794 12.5401 31.2694 12.5643 31.2543 12.5852C31.2391 12.6062 31.2191 12.6232 31.1959 12.6349C31.1728 12.6466 31.1472 12.6526 31.1212 12.6525Z\" fill=\"#CAA11F\"/><path d=\"M26.1138 12.9225L26.1613 13.3737C26.1669 13.4293 26.1525 13.4851 26.1205 13.5307C26.0886 13.5764 26.0414 13.609 25.9875 13.6225C25.8708 13.6525 25.74 13.6829 25.595 13.7137C25.5383 13.7262 25.5 13.7179 25.48 13.6888C25.46 13.6621 25.4563 13.6204 25.4688 13.5638L25.7975 13.4512C25.8248 13.4421 25.8485 13.4246 25.8653 13.4013C25.8821 13.378 25.8912 13.35 25.8913 13.3212V12.7675C25.8913 12.7602 25.8932 12.753 25.8969 12.7467C25.9006 12.7403 25.9059 12.7352 25.9122 12.7317C25.9185 12.7282 25.9256 12.7265 25.9327 12.7269C25.9399 12.7273 25.9467 12.7296 25.9525 12.7338C26.0208 12.7796 26.0746 12.8425 26.1138 12.9225Z\" fill=\"#624F24\"/><path d=\"M5.07373 18.6063C5.09123 18.225 5.38373 17.7212 5.66373 17.13C5.8679 16.6992 6.15123 16.3525 6.51373 16.09C6.7054 15.9508 6.83957 15.825 6.91623 15.7125C7.05623 15.5062 7.33873 15.4875 7.50373 15.2738C7.83123 14.8463 8.29498 14.745 8.65248 14.3988C8.86082 14.1963 9.13165 14.0437 9.46498 13.9412C9.49231 13.9321 9.51806 13.9186 9.54123 13.9012L10.9225 12.8538C10.9338 12.8453 10.9472 12.8399 10.9612 12.8381C10.9752 12.8362 10.9895 12.8381 11.0025 12.8434C11.0155 12.8487 11.0268 12.8573 11.0354 12.8683C11.0439 12.8793 11.0494 12.8924 11.0513 12.9062C11.0563 12.9421 11.0538 12.9667 11.0438 12.98C10.7554 13.38 10.5013 13.7546 10.2813 14.1038C10.2564 14.1435 10.2261 14.1793 10.1913 14.21C10.0996 14.2908 9.9529 14.4083 9.75123 14.5625C9.3679 14.8558 8.9004 15.3033 8.34873 15.905C8.29636 15.9615 8.23857 16.0126 8.17623 16.0575C7.88373 16.2683 7.61873 16.5496 7.38123 16.9013C7.3329 16.9729 7.16332 17.0779 6.87248 17.2162C6.84178 17.2304 6.8128 17.2484 6.78623 17.27L6.46748 17.5312C6.4574 17.5394 6.44579 17.5454 6.43333 17.5489C6.42088 17.5524 6.40785 17.5534 6.39501 17.5517C6.38218 17.5501 6.3698 17.5459 6.35863 17.5394C6.34746 17.5328 6.33771 17.5241 6.32998 17.5138L6.28873 17.46C6.28172 17.4507 6.27286 17.4429 6.26269 17.4371C6.25252 17.4313 6.24125 17.4277 6.22956 17.4264C6.21788 17.4251 6.20602 17.4262 6.1947 17.4296C6.18338 17.433 6.17285 17.4387 6.16373 17.4463C5.7179 17.8188 5.37915 18.2125 5.14748 18.6275C5.14285 18.6348 5.13597 18.6404 5.12789 18.6434C5.11981 18.6465 5.11096 18.6469 5.10266 18.6445C5.09436 18.6421 5.08705 18.6371 5.08184 18.6302C5.07662 18.6233 5.07378 18.6149 5.07373 18.6063Z\" fill=\"#CAA11F\"/><path d=\"M25.4687 13.5638C25.4562 13.6204 25.46 13.6621 25.48 13.6888C25.5 13.7179 25.5383 13.7263 25.595 13.7138C25.74 13.6829 25.8708 13.6525 25.9875 13.6225C26.0414 13.609 26.0886 13.5764 26.1205 13.5307C26.1524 13.4851 26.1669 13.4293 26.1612 13.3738L26.1137 12.9225C26.4987 12.9913 26.7062 13.38 26.535 13.7313C26.4317 13.9429 26.2608 14.1004 26.0225 14.2038C25.5375 14.4138 25.1179 14.32 24.7637 13.9225C24.6429 13.7867 24.6046 13.6725 24.6487 13.58C24.7579 13.3092 24.8904 13.1463 25.0462 13.0913C25.057 13.0874 25.0665 13.0805 25.0734 13.0714C25.0803 13.0623 25.0844 13.0514 25.0852 13.04C25.086 13.0285 25.0835 13.0171 25.0779 13.0072C25.0723 12.9972 25.0639 12.989 25.0537 12.9838C25.0229 12.9671 24.9762 12.96 24.9137 12.9625C24.9871 12.9425 25.0608 12.9367 25.135 12.945C25.1536 12.9472 25.171 12.9551 25.1849 12.9676C25.1988 12.9802 25.2085 12.9967 25.2125 13.015C25.2442 13.165 25.2633 13.3163 25.27 13.4688C25.2742 13.5546 25.3404 13.5863 25.4687 13.5638Z\" fill=\"#CAA11F\"/><path d=\"M24.9137 12.9625C24.9762 12.96 25.0229 12.9671 25.0537 12.9838C25.0639 12.989 25.0723 12.9972 25.0779 13.0072C25.0835 13.0171 25.086 13.0285 25.0852 13.04C25.0844 13.0514 25.0803 13.0623 25.0734 13.0714C25.0665 13.0805 25.057 13.0874 25.0462 13.0913C24.8904 13.1463 24.7579 13.3092 24.6487 13.58C24.5771 13.32 24.6654 13.1142 24.9137 12.9625Z\" fill=\"#9E792B\"/><path d=\"M30.3025 13.8925C30.2984 13.8927 30.2943 13.892 30.2904 13.8906C30.2866 13.8892 30.283 13.887 30.28 13.8842C30.277 13.8815 30.2746 13.8781 30.2728 13.8744C30.2711 13.8706 30.2702 13.8666 30.27 13.8625L30.2525 13.295C30.2513 13.245 30.2714 13.1965 30.3084 13.1602C30.3454 13.1239 30.3964 13.1027 30.45 13.1013L31.2475 13.0775C31.3011 13.076 31.353 13.0944 31.3919 13.1286C31.4308 13.1628 31.4535 13.2101 31.455 13.26L31.4712 13.8275C31.4712 13.8356 31.4681 13.8433 31.4625 13.8492C31.4569 13.855 31.4493 13.8584 31.4412 13.8588L30.3025 13.8925Z\" fill=\"#CAA11F\"/><path d=\"M24.1125 14.4775C24.2267 14.53 24.3346 14.5892 24.4363 14.655C25.2738 15.195 26.1613 15.1663 26.9 14.5125C26.9625 14.4567 27.0558 14.35 27.18 14.1925C27.2692 14.0792 27.365 13.9746 27.4675 13.8788C27.2 14.7638 26.5754 15.2183 25.5938 15.2425C24.9496 15.2583 24.4558 15.0033 24.1125 14.4775Z\" fill=\"#624F24\"/><path d=\"M20.1038 14.825C19.8463 15.2133 19.6713 15.5588 19.5788 15.8613C19.4421 16.3046 19.4654 16.7608 19.6488 17.23L20.2188 18.6013L20.885 20.2063L22.5625 23.9225C22.32 23.8092 22.0671 23.7246 21.8038 23.6688C20.9404 23.4854 20.1538 23.5042 19.4438 23.725C19.3613 23.5808 19.2888 23.3942 19.2263 23.165C19.2 23.0663 19.14 23.0138 19.0813 22.9525C19.0746 22.9459 19.0691 22.9379 19.065 22.9288L18.2338 21.325C18.2302 21.3174 18.224 21.3114 18.2163 21.308C18.2087 21.3047 18.2 21.3041 18.192 21.3065C18.184 21.309 18.1771 21.3142 18.1726 21.3212C18.1681 21.3283 18.1663 21.3367 18.1675 21.345C18.2667 22.5492 18.5283 23.6783 18.9525 24.7325C19.3267 25.3575 19.7821 25.8792 20.3188 26.2975C20.8363 26.7 21.3163 26.8025 21.7588 26.2638C22.1204 25.8246 22.4029 25.4254 22.6063 25.0663C22.6654 26.0038 22.465 26.8063 22.005 27.4738C21.825 27.7338 21.5742 27.8692 21.2525 27.88C21.2658 27.5875 21.2371 27.2904 21.1663 26.9888C21.1279 26.8246 21.0429 26.7471 20.9113 26.7563C20.8916 26.7574 20.8725 26.7627 20.855 26.7717C20.8376 26.7808 20.8222 26.7934 20.81 26.8088C20.71 26.9304 20.5213 27.0658 20.2438 27.215C19.4188 27.6583 18.5542 27.8325 17.65 27.7375C17.6143 27.7342 17.5786 27.7258 17.5438 27.7125C16.4788 27.3008 15.5046 26.7238 14.6213 25.9813C13.9238 25.395 13.55 24.7425 12.75 24.3925C12.7325 24.3846 12.713 24.3822 12.6941 24.3854C12.6752 24.3887 12.6577 24.3976 12.6438 24.4109C12.63 24.4242 12.6204 24.4413 12.6164 24.4601C12.6124 24.4789 12.6141 24.4984 12.6213 24.5163C12.7438 24.8313 12.76 24.9163 13.0013 25.14C13.4621 25.565 13.9558 25.9554 14.4825 26.3113C14.4916 26.3176 14.4984 26.327 14.5016 26.3377C14.5048 26.3484 14.5044 26.3599 14.5003 26.3702C14.4961 26.3805 14.4887 26.3889 14.479 26.3941C14.4694 26.3993 14.4583 26.401 14.4475 26.3988C13.1613 26.155 11.8525 25.2 12.0013 23.7563C12.0054 23.7141 11.9989 23.6715 11.9823 23.6326C11.9657 23.5937 11.9395 23.5597 11.9063 23.5338C11.5388 23.2421 11.4329 22.8054 11.5888 22.2238C11.5921 22.2107 11.5919 22.197 11.5882 22.184C11.5844 22.1711 11.5772 22.1594 11.5674 22.1501C11.5575 22.1409 11.5454 22.1345 11.5322 22.1317C11.519 22.1288 11.5053 22.1295 11.4925 22.1338L11.15 22.25C11.1285 22.2573 11.1054 22.258 11.0835 22.252C11.0616 22.246 11.042 22.2336 11.0273 22.2164C11.0125 22.1992 11.0032 22.178 11.0006 22.1555C10.9979 22.1329 11.0021 22.1101 11.0125 22.09L11.1775 21.775C11.1814 21.7673 11.1829 21.7586 11.1818 21.7501C11.1808 21.7415 11.1772 21.7335 11.1716 21.7269C11.166 21.7204 11.1586 21.7156 11.1503 21.7133C11.142 21.711 11.1332 21.7111 11.125 21.7138L10.3575 21.9738C10.3456 21.9777 10.3328 21.9784 10.3205 21.9758C10.3082 21.9731 10.2968 21.9672 10.2876 21.9586C10.2784 21.95 10.2717 21.9391 10.2681 21.9271C10.2646 21.915 10.2644 21.9022 10.2675 21.89L10.3288 21.6638C10.3325 21.6495 10.3323 21.6346 10.3282 21.6204C10.3241 21.6063 10.3162 21.5936 10.3055 21.5835C10.2947 21.5735 10.2814 21.5666 10.267 21.5636C10.2526 21.5606 10.2377 21.5615 10.2238 21.5663L9.58126 21.7838C9.56816 21.7883 9.55404 21.789 9.54056 21.7858C9.52708 21.7825 9.51481 21.7755 9.5052 21.7655C9.4956 21.7555 9.48907 21.7429 9.48637 21.7293C9.48368 21.7157 9.48494 21.7017 9.49001 21.6888C9.57251 21.4821 9.70918 21.2975 9.90001 21.135C9.90458 21.131 9.90754 21.1255 9.90834 21.1195C9.90914 21.1135 9.90773 21.1074 9.90436 21.1023C9.90099 21.0973 9.89591 21.0936 9.89005 21.092C9.88419 21.0905 9.87795 21.0911 9.87251 21.0938L8.88751 21.575C8.8785 21.5794 8.86864 21.5819 8.8586 21.5822C8.84856 21.5825 8.83858 21.5806 8.82933 21.5767C8.82009 21.5727 8.81179 21.5669 8.805 21.5595C8.79822 21.5521 8.7931 21.5433 8.79001 21.5338L8.67376 21.1925C8.67005 21.1812 8.66271 21.1715 8.65289 21.1648C8.64307 21.1582 8.63132 21.155 8.61948 21.1557C8.60763 21.1564 8.59636 21.161 8.58741 21.1688C8.57846 21.1766 8.57234 21.1871 8.57001 21.1988C8.54334 21.3254 8.47084 21.4546 8.35251 21.5863C8.31063 21.6326 8.25333 21.6618 8.19254 21.6676C8.13176 21.6734 8.07219 21.6555 8.02626 21.6175C7.97543 21.5758 7.93084 21.5654 7.89251 21.5863C7.88685 21.5897 7.88223 21.5945 7.87914 21.6002C7.87606 21.6059 7.87463 21.6124 7.87501 21.6188L7.91501 21.9738C7.91695 21.9889 7.91537 22.0043 7.91038 22.0188C7.9054 22.0334 7.89715 22.0466 7.88626 22.0575L7.37251 22.57C7.36675 22.5766 7.35992 22.5817 7.35251 22.585L7.20751 22.655C7.19595 22.6608 7.1868 22.6705 7.18169 22.6824C7.17657 22.6943 7.17582 22.7076 7.17955 22.72C7.18328 22.7324 7.19127 22.7431 7.2021 22.7502C7.21293 22.7573 7.22591 22.7603 7.23876 22.7588C7.30709 22.7504 7.37418 22.7246 7.44001 22.6813C7.45144 22.6737 7.4649 22.6698 7.4786 22.67C7.49231 22.6703 7.50561 22.6747 7.51674 22.6827C7.52787 22.6907 7.5363 22.7019 7.5409 22.7148C7.5455 22.7278 7.54606 22.7418 7.54251 22.755L7.31251 23.61C7.31129 23.6144 7.31089 23.6188 7.31132 23.6231C7.31175 23.6274 7.313 23.6315 7.31501 23.635C7.35584 23.7083 7.41293 23.6817 7.48626 23.555C7.49387 23.542 7.50474 23.5313 7.51779 23.5238C7.53083 23.5164 7.5456 23.5124 7.56064 23.5124C7.57567 23.5124 7.59044 23.5164 7.60349 23.5238C7.61653 23.5313 7.6274 23.542 7.63501 23.555L7.93751 24.0713C7.94399 24.0824 7.95271 24.092 7.96313 24.0996C7.97356 24.1072 7.98544 24.1125 7.99803 24.1152C8.01062 24.1179 8.02364 24.1179 8.03625 24.1153C8.04886 24.1127 8.06078 24.1075 8.07126 24.1C8.09126 24.085 8.11751 24.0625 8.15001 24.0325C8.16685 24.0164 8.18932 24.0074 8.21279 24.0074C8.23627 24.0074 8.25898 24.0164 8.27626 24.0325C8.86793 24.5858 9.53501 25.0146 10.2775 25.3188C10.75 25.5121 11.7021 25.87 13.1338 26.3925C13.8088 26.6388 14.23 26.8213 14.7763 26.9938C15.1546 27.1138 15.5246 27.2771 15.8863 27.4838C15.9505 27.5206 16.0052 27.5719 16.0458 27.6336C16.0865 27.6953 16.1119 27.7656 16.12 27.8388L16.19 28.4738C16.1917 28.4828 16.1946 28.4913 16.1988 28.4988C16.4263 28.8796 16.4696 29.205 16.3288 29.475C16.0879 29.935 15.9671 30.3971 15.9663 30.8613C15.9663 30.9295 15.9509 30.997 15.9213 31.0588L15.4625 32H14.575C12.9238 31.7788 11.4838 31.5138 9.98126 30.8613C9.96209 30.6079 9.83751 30.4025 9.60751 30.245C9.58866 30.2319 9.57356 30.2138 9.56376 30.1925L9.07626 29.0938C9.07426 29.0888 9.07098 29.0845 9.06675 29.0812C9.06251 29.0779 9.05746 29.0758 9.05207 29.0751C9.04668 29.0743 9.04114 29.0749 9.03596 29.0769C9.03079 29.0789 9.02616 29.0821 9.02251 29.0863C8.96668 29.1554 8.93584 29.1975 8.93001 29.2125C8.92398 29.2287 8.91317 29.2427 8.89897 29.2525C8.88476 29.2623 8.86782 29.2675 8.85033 29.2675C8.83284 29.2675 8.8156 29.2623 8.80084 29.2525C8.78608 29.2427 8.77447 29.2287 8.76751 29.2125C8.61834 28.8717 8.45084 28.5146 8.26501 28.1413C8.21773 28.0459 8.15716 27.9571 8.08501 27.8775C7.90918 27.685 7.76418 27.4838 7.65001 27.2738C7.61364 27.206 7.56449 27.145 7.50501 27.0938L7.16251 26.7988C7.15179 26.7897 7.14288 26.7786 7.13626 26.7663C7.01459 26.5513 6.81543 26.1842 6.53876 25.665C6.48209 25.56 6.40918 25.5279 6.32001 25.5688C6.31221 25.5723 6.30369 25.5741 6.29512 25.5738C6.28654 25.5736 6.27813 25.5714 6.27053 25.5674C6.26293 25.5634 6.25634 25.5578 6.25127 25.5509C6.2462 25.5439 6.24277 25.5359 6.24126 25.5275C6.14709 25.0375 6.02293 24.3296 5.86876 23.4038C5.84126 23.2429 5.79626 23.0575 5.73376 22.8475C5.61209 22.4375 5.68501 22.0267 5.95251 21.615C5.95758 21.6075 5.96002 21.5984 5.95945 21.5894C5.95887 21.5803 5.95531 21.5717 5.94932 21.5648C5.94334 21.558 5.93525 21.5533 5.92634 21.5515C5.91742 21.5498 5.90816 21.551 5.90001 21.555L5.59501 21.7038C5.58841 21.7071 5.58098 21.7083 5.57365 21.7074C5.56632 21.7065 5.55942 21.7035 5.55381 21.6987C5.5482 21.6939 5.54414 21.6875 5.54213 21.6804C5.54012 21.6733 5.54025 21.6658 5.54251 21.6588L5.76251 20.955C5.76576 20.9461 5.76576 20.9367 5.76251 20.9288C5.74668 20.8871 5.70501 20.8717 5.63751 20.8825C5.62446 20.8845 5.61111 20.8828 5.59896 20.8777C5.5868 20.8725 5.57632 20.8641 5.56867 20.8534C5.56102 20.8426 5.55651 20.8299 5.55564 20.8167C5.55478 20.8036 5.55759 20.7904 5.56376 20.7788L6.10876 19.7375C6.11097 19.7335 6.11227 19.729 6.11257 19.7244C6.11288 19.7198 6.11218 19.7152 6.11053 19.7108C6.10887 19.7065 6.1063 19.7025 6.10298 19.6991C6.09966 19.6957 6.09567 19.693 6.09126 19.6913C6.03709 19.6696 5.98501 19.6738 5.93501 19.7038C5.92589 19.7091 5.91515 19.7111 5.9047 19.7094C5.89424 19.7076 5.88474 19.7023 5.87787 19.6942C5.871 19.6861 5.86719 19.6759 5.86713 19.6653C5.86706 19.6547 5.87074 19.6444 5.87751 19.6363C6.14668 19.3138 6.50293 19.0217 6.94626 18.76C6.96159 18.7508 6.97389 18.7374 6.98164 18.7213C6.98938 18.7052 6.99224 18.6872 6.98984 18.6695C6.98745 18.6518 6.97991 18.6351 6.96816 18.6217C6.95641 18.6082 6.94098 18.5985 6.92376 18.5938L6.85251 18.575C6.83849 18.571 6.82621 18.5624 6.81766 18.5506C6.80911 18.5388 6.80477 18.5245 6.80535 18.5099C6.80592 18.4953 6.81138 18.4814 6.82084 18.4703C6.8303 18.4592 6.84322 18.4516 6.85751 18.4488L8.08251 18.2113C8.10205 18.2072 8.12009 18.1978 8.13464 18.1841C8.14919 18.1704 8.1597 18.153 8.16501 18.1338L8.17501 18.095C8.18191 18.0693 8.1969 18.0465 8.21781 18.0299C8.23871 18.0132 8.26444 18.0037 8.29126 18.0025C8.67501 17.99 8.95376 18.0613 9.03126 17.6313C9.033 17.6218 9.03696 17.613 9.04283 17.6054C9.04869 17.5978 9.05629 17.5917 9.06498 17.5877C9.07367 17.5837 9.0832 17.5818 9.09277 17.5822C9.10235 17.5826 9.11169 17.5853 9.12001 17.59C9.29334 17.6867 9.43001 17.7358 9.53001 17.7375C9.55109 17.7374 9.57168 17.7317 9.58954 17.7209C9.6074 17.7101 9.62183 17.6946 9.63126 17.6763L9.77876 17.395C9.78919 17.3752 9.8041 17.3581 9.82231 17.345C9.84051 17.332 9.86148 17.3235 9.88351 17.32C9.90555 17.3166 9.92804 17.3185 9.94915 17.3254C9.97026 17.3324 9.9894 17.3442 10.005 17.36L10.5775 17.9338C10.5805 17.9365 10.5843 17.9384 10.5883 17.9392C10.5924 17.94 10.5966 17.9397 10.6004 17.9383C10.6043 17.9369 10.6077 17.9344 10.6103 17.9312C10.6128 17.928 10.6145 17.9241 10.615 17.92L10.635 17.6563C10.6358 17.6457 10.6393 17.6356 10.6453 17.6269C10.6512 17.6182 10.6594 17.6112 10.6689 17.6067C10.6784 17.6021 10.6889 17.6001 10.6994 17.6009C10.7099 17.6017 10.7201 17.6053 10.7288 17.6113L12.9025 19.0625C12.9399 19.0874 12.9793 19.1084 13.02 19.125C13.6125 19.3725 14.3292 19.6188 15.17 19.8638C15.4667 19.9496 15.8058 19.985 16.1875 19.97C16.7225 19.9488 16.98 19.7825 17.0125 19.2213C17.1088 17.5875 16.2738 16.28 15.2113 15.0925C15.1996 15.02 15.2204 14.9671 15.2738 14.9338C15.2824 14.9286 15.29 14.9218 15.296 14.9136C15.302 14.9055 15.3064 14.8962 15.3088 14.8863C15.3321 14.7913 15.3375 14.6892 15.325 14.58C15.3228 14.561 15.3252 14.5417 15.3319 14.5237C15.3386 14.5058 15.3495 14.4897 15.3637 14.4767C15.3778 14.4638 15.3948 14.4544 15.4133 14.4493C15.4318 14.4442 15.4512 14.4436 15.47 14.4475L17.3475 14.8338C17.3852 14.8411 17.4205 14.8584 17.45 14.8838L17.8838 15.2625C17.9016 15.2782 17.9224 15.2901 17.9449 15.2976C17.9674 15.3051 17.9912 15.308 18.0149 15.3061C18.0385 15.3042 18.0616 15.2977 18.0826 15.2867C18.1037 15.2758 18.1223 15.2608 18.1375 15.2425C18.4725 14.8375 18.9388 14.4363 19.4838 14.455C19.5053 14.4558 19.5268 14.4521 19.5469 14.4441C19.5669 14.4362 19.585 14.4241 19.6 14.4088L20.005 14.005C20.0194 13.9908 20.0379 13.9812 20.0579 13.9777C20.0778 13.9742 20.0984 13.9768 20.1167 13.9853C20.135 13.9938 20.1502 14.0077 20.1602 14.0251C20.1702 14.0424 20.1745 14.0625 20.1725 14.0825L20.1038 14.825ZM9.23001 25.375C9.26668 25.8125 9.28501 26.1329 9.28501 26.3363C9.28751 27.0963 9.51751 27.8 9.80376 28.5075C9.81029 28.5239 9.82063 28.5381 9.83376 28.5488C9.88376 28.5888 9.92459 28.5929 9.95626 28.5613C9.96631 28.5513 9.97883 28.5444 9.99283 28.5412C10.0068 28.5379 10.0219 28.5384 10.0369 28.5425C10.0518 28.5466 10.0662 28.5543 10.0789 28.565C10.0916 28.5756 10.1023 28.5889 10.11 28.6038C10.2483 28.8679 10.4017 29.1492 10.57 29.4475C10.5862 29.4763 10.6093 29.5008 10.6375 29.5187C10.6656 29.5365 10.6978 29.5473 10.7313 29.55L10.8038 29.5563C10.8353 29.5585 10.8658 29.569 10.8921 29.5868C10.9184 29.6046 10.9397 29.6289 10.9538 29.6575L11.3325 30.435C11.3427 30.4558 11.3575 30.4742 11.3758 30.4888C11.3942 30.5035 11.4156 30.5141 11.4388 30.52C11.6646 30.5758 11.8071 30.6233 11.8663 30.6625C12.285 30.9375 12.5863 31.4463 13.185 31.605C13.1987 31.6089 13.2133 31.6088 13.227 31.6045C13.2406 31.6003 13.2528 31.5922 13.2619 31.5812C13.2711 31.5702 13.2768 31.5568 13.2785 31.5426C13.2801 31.5284 13.2776 31.5141 13.2713 31.5013L12.4088 29.7363C12.4003 29.7183 12.3868 29.7031 12.3699 29.6926C12.353 29.682 12.3335 29.6766 12.3136 29.6768C12.2937 29.6771 12.2743 29.6831 12.2577 29.6941C12.2411 29.705 12.228 29.7205 12.22 29.7388C12.19 29.8054 12.1417 29.8313 12.075 29.8163C12.0593 29.8128 12.0447 29.8054 12.0325 29.7947C12.0202 29.784 12.0108 29.7704 12.005 29.755C11.8838 29.4175 11.6088 28.76 11.2675 28.5663C11.2344 28.5477 11.2087 28.5176 11.195 28.4813L10.7838 27.4025C10.78 27.3932 10.7744 27.3847 10.7673 27.3777C10.7603 27.3706 10.7518 27.3652 10.7426 27.3616C10.7334 27.3581 10.7236 27.3565 10.7139 27.3571C10.7042 27.3577 10.6948 27.3604 10.6863 27.365C10.6146 27.4025 10.5679 27.4713 10.5463 27.5713C10.544 27.5814 10.5387 27.5906 10.531 27.5976C10.5234 27.6047 10.5138 27.6092 10.5036 27.6106C10.4934 27.612 10.4832 27.6101 10.4742 27.6053C10.4653 27.6005 10.4581 27.593 10.4538 27.5838C10.3213 27.3221 10.2171 27.07 10.1413 26.8275C10.0779 26.6258 9.96418 26.4983 9.80001 26.445C9.77929 26.4383 9.76028 26.4273 9.74431 26.4126C9.72833 26.3979 9.71578 26.38 9.70751 26.36L9.29626 25.3588C9.2927 25.3517 9.28684 25.346 9.27965 25.3427C9.27246 25.3394 9.26436 25.3386 9.25667 25.3405C9.24898 25.3424 9.24216 25.3468 9.23732 25.3531C9.23247 25.3594 9.2299 25.3671 9.23001 25.375Z\" fill=\"#F9F8DE\"/><path d=\"M31.4909 14.2947L30.5014 14.3257C30.4331 14.3279 30.3794 14.385 30.3816 14.4533L30.399 15.0081C30.4012 15.0764 30.4583 15.13 30.5266 15.1279L31.5161 15.0968C31.5844 15.0946 31.6381 15.0375 31.6359 14.9692L31.6185 14.4145C31.6163 14.3461 31.5592 14.2925 31.4909 14.2947Z\" fill=\"#CAA11F\"/><path d=\"M13.1413 15.6538C13.1314 15.6498 13.1232 15.6427 13.1179 15.6335C13.1126 15.6244 13.1105 15.6137 13.112 15.6033C13.1134 15.5928 13.1183 15.5831 13.1259 15.5757C13.1334 15.5683 13.1432 15.5637 13.1538 15.5625C13.2538 15.5475 13.3304 15.5142 13.3838 15.4625C13.3935 15.453 13.4009 15.4414 13.4055 15.4286C13.4102 15.4158 13.4119 15.4021 13.4106 15.3886C13.4093 15.3751 13.4049 15.362 13.3979 15.3503C13.3909 15.3387 13.3814 15.3287 13.37 15.3213L13.09 15.1338C13.0718 15.1212 13.0582 15.1028 13.0517 15.0816C13.0451 15.0604 13.0459 15.0377 13.0539 15.0171C13.062 14.9965 13.0767 14.9794 13.0958 14.9686C13.1148 14.9578 13.1371 14.9538 13.1587 14.9575L14.4263 15.1625C14.4677 15.169 14.5057 15.1878 14.535 15.2163L15.16 15.8138C15.1863 15.8384 15.2175 15.8568 15.2513 15.8675L15.4938 15.9425C15.5189 15.9503 15.5419 15.964 15.5608 15.9824C15.5797 16.0009 15.594 16.0236 15.6025 16.0488L16.0038 17.2288C16.0098 17.2454 16.0099 17.2637 16.004 17.2805C15.9982 17.2972 15.9868 17.3115 15.9717 17.3208C15.9567 17.3302 15.9388 17.3341 15.9212 17.3319C15.9036 17.3297 15.8873 17.3215 15.875 17.3088L15.425 16.8588C15.3788 16.8125 15.3236 16.7756 15.2625 16.75C15.0358 16.6567 14.7738 16.4883 14.4763 16.245C14.453 16.2259 14.427 16.2099 14.3988 16.1975L13.1413 15.6538Z\" fill=\"#FCDF98\"/><path d=\"M31.5707 15.5347L30.5332 15.5328C30.4794 15.5328 30.4356 15.5763 30.4355 15.6302L30.4345 16.2352C30.4344 16.289 30.478 16.3328 30.5318 16.3328L31.5693 16.3347C31.6231 16.3348 31.6669 16.2912 31.667 16.2373L31.668 15.6323C31.6681 15.5785 31.6245 15.5348 31.5707 15.5347Z\" fill=\"#CAA11F\"/><path d=\"M27.61 15.9513L27.39 16.4763C27.3759 16.5096 27.3548 16.5395 27.3283 16.5639C27.3017 16.5883 27.2704 16.6065 27.2362 16.6175C26.6446 16.8108 26.0608 17.0729 25.485 17.4038C25.476 17.4091 25.4688 17.417 25.4643 17.4265C25.4599 17.436 25.4584 17.4466 25.46 17.4569C25.4616 17.4673 25.4663 17.4769 25.4734 17.4846C25.4805 17.4923 25.4898 17.4976 25.5 17.5L25.7437 17.5575L27.4112 17.7375C27.4202 17.7384 27.429 17.7412 27.4369 17.7455C27.4448 17.7499 27.4518 17.7558 27.4574 17.7629C27.463 17.77 27.4671 17.7782 27.4695 17.7869C27.4719 17.7957 27.4725 17.8048 27.4712 17.8138C27.4662 17.8504 27.4508 17.8829 27.425 17.9113L27.2062 18.2788C27.1883 18.3091 27.162 18.3338 27.1303 18.3499C27.0987 18.3661 27.0631 18.373 27.0275 18.37C26.1058 18.295 25.2012 18.1871 24.3137 18.0463C24.2404 18.0346 24.1492 18.0738 24.04 18.1638C23.9483 17.9338 23.95 17.7254 24.045 17.5388C24.0647 17.5003 24.094 17.4679 24.13 17.445C24.435 17.2508 24.7587 17.0942 25.1012 16.975C25.1154 16.97 25.1296 16.9637 25.1437 16.9563L25.8825 16.5663L26.3512 16.48C26.3622 16.4781 26.372 16.4724 26.3789 16.4638C26.3858 16.4552 26.3894 16.4444 26.3889 16.4332C26.3885 16.4221 26.3841 16.4113 26.3765 16.403C26.3689 16.3946 26.3586 16.3891 26.3475 16.3875C25.7058 16.3183 25.0525 16.2583 24.3875 16.2075C24.3212 16.2025 24.2762 16.2275 24.2375 16.2738C24.1992 16.2946 24.17 16.2996 24.15 16.2888C24.1325 16.2779 24.1258 16.2508 24.13 16.2075C24.145 16.0625 24.1612 15.9183 24.1787 15.775C24.1872 15.7068 24.2221 15.6447 24.2758 15.6019C24.3296 15.5592 24.3979 15.5392 24.4662 15.5463C25.4879 15.6529 26.4987 15.7438 27.4987 15.8188C27.5737 15.8246 27.6108 15.8688 27.61 15.9513Z\" fill=\"#EAC56C\"/><path d=\"M25.7438 17.5575L25.5 17.5C25.4898 17.4976 25.4805 17.4923 25.4734 17.4846C25.4663 17.4769 25.4616 17.4673 25.46 17.4569C25.4584 17.4466 25.4599 17.436 25.4644 17.4265C25.4688 17.417 25.476 17.4091 25.485 17.4037C26.0608 17.0729 26.6446 16.8108 27.2363 16.6175C27.2704 16.6065 27.3018 16.5883 27.3283 16.5639C27.3548 16.5395 27.3759 16.5096 27.39 16.4762L27.61 15.9512C27.6733 16.1987 27.6542 16.4208 27.5525 16.6175C27.533 16.6557 27.5018 16.6864 27.4638 16.705L25.7438 17.5575Z\" fill=\"#624F24\"/><path d=\"M25.8825 16.5663L24.325 16.395C24.3046 16.3929 24.2854 16.3843 24.2705 16.3705C24.2556 16.3567 24.2457 16.3385 24.2425 16.3188C24.24 16.3054 24.2383 16.2904 24.2375 16.2738C24.2763 16.2275 24.3213 16.2025 24.3875 16.2075C25.0525 16.2583 25.7058 16.3183 26.3475 16.3875C26.3586 16.3891 26.3689 16.3946 26.3765 16.4029C26.3841 16.4113 26.3885 16.4221 26.3889 16.4332C26.3894 16.4444 26.3858 16.4552 26.3789 16.4638C26.372 16.4723 26.3622 16.4781 26.3513 16.48L25.8825 16.5663Z\" fill=\"#624F24\"/><path d=\"M15.73 18.5625C15.7331 18.5712 15.734 18.5806 15.7326 18.5898C15.7312 18.599 15.7276 18.6077 15.722 18.6151C15.7164 18.6225 15.7091 18.6285 15.7007 18.6324C15.6923 18.6363 15.683 18.638 15.6737 18.6375C15.4846 18.6267 15.2733 18.5829 15.04 18.5062C14.9753 18.4847 14.9084 18.4721 14.8412 18.4687C14.1637 18.4312 13.6437 18.5387 13.07 17.9312C12.6908 17.5304 12.4696 17.0471 12.4062 16.4812C12.4034 16.4558 12.4098 16.4302 12.4245 16.4089C12.4392 16.3876 12.4611 16.372 12.4862 16.365C13.6562 16.035 14.5467 16.3217 15.1575 17.225C15.3925 17.5712 15.6262 18.2575 15.73 18.5625ZM13.31 16.8625L13.3975 16.9887C13.4095 17.0062 13.4255 17.0205 13.4442 17.0305C13.4629 17.0405 13.4837 17.0459 13.505 17.0462C13.6892 17.0496 13.7821 16.9446 13.7837 16.7312C13.7842 16.7131 13.7808 16.695 13.774 16.6781C13.7671 16.6611 13.7568 16.6456 13.7437 16.6325C13.6162 16.5067 13.4742 16.5279 13.3175 16.6962C13.2558 16.6546 13.2258 16.6175 13.2275 16.585C13.229 16.5631 13.2229 16.5418 13.2101 16.5245C13.1972 16.5072 13.1784 16.4949 13.1567 16.4895C13.135 16.4842 13.1116 16.4862 13.0902 16.4951C13.0688 16.504 13.0507 16.5194 13.0387 16.5387C12.8296 16.8696 12.83 17.1725 13.04 17.4475C13.0513 17.4629 13.0672 17.4743 13.0855 17.48C13.1037 17.4858 13.1233 17.4856 13.1414 17.4794C13.1595 17.4733 13.1751 17.4616 13.1861 17.446C13.1971 17.4303 13.2029 17.4116 13.2025 17.3925L13.2037 16.9562C13.2038 16.9439 13.2063 16.932 13.2112 16.9212C13.2329 16.8779 13.2658 16.8583 13.31 16.8625ZM14.2233 16.9819C14.2449 16.9627 14.2554 16.9328 14.2524 16.8988C14.2495 16.8647 14.2333 16.8293 14.2076 16.8003C14.1948 16.7859 14.1801 16.7736 14.1642 16.7639C14.1484 16.7543 14.1317 16.7476 14.1151 16.7441C14.0985 16.7407 14.0824 16.7406 14.0677 16.7438C14.0529 16.7471 14.0398 16.7537 14.0291 16.7631C14.0076 16.7823 13.9971 16.8122 14.0001 16.8462C14.003 16.8803 14.0192 16.9157 14.0449 16.9447C14.0577 16.9591 14.0724 16.9714 14.0883 16.9811C14.1041 16.9907 14.1208 16.9974 14.1374 17.0009C14.154 17.0043 14.1701 17.0044 14.1848 17.0012C14.1996 16.9979 14.2127 16.9913 14.2233 16.9819ZM14.98 17.4762L14.6187 18.2037L14.6185 18.2053L14.6189 18.2068L14.6199 18.208L14.6212 18.2087L14.6237 18.21C14.6561 18.2262 14.6926 18.2332 14.7312 18.2307C14.7698 18.2283 14.8097 18.2163 14.8486 18.1955C14.8875 18.1747 14.9246 18.1455 14.9579 18.1096C14.9912 18.0737 15.0199 18.0318 15.0425 17.9862L15.0637 17.9437C15.1091 17.852 15.1267 17.7513 15.1126 17.6637C15.0985 17.576 15.054 17.5086 14.9887 17.4762L14.985 17.4737L14.9835 17.4735L14.9819 17.4739L14.9807 17.4749L14.98 17.4762Z\" fill=\"#624F24\"/><path d=\"M20.2188 18.6013L19.6488 17.23C19.9388 16.7592 20.3362 16.5083 20.8412 16.4775C20.8505 16.4768 20.8599 16.478 20.8687 16.481C20.8775 16.484 20.8857 16.4887 20.8927 16.4949C20.8997 16.501 20.9054 16.5085 20.9094 16.5169C20.9134 16.5253 20.9158 16.5344 20.9163 16.5438C20.9554 17.2779 20.7558 17.9404 20.3175 18.5313C20.3158 18.5329 20.3158 18.5388 20.3175 18.5488C20.3192 18.5663 20.2863 18.5838 20.2188 18.6013ZM20.05 17.3686C20.0837 17.3833 20.1244 17.3783 20.163 17.3547C20.2017 17.3311 20.2351 17.2909 20.256 17.2428C20.2663 17.219 20.2733 17.1941 20.2764 17.1693C20.2796 17.1445 20.2789 17.1205 20.2744 17.0985C20.2699 17.0766 20.2617 17.0572 20.2502 17.0413C20.2387 17.0255 20.2242 17.0136 20.2075 17.0064C20.1738 16.9917 20.1331 16.9967 20.0945 17.0203C20.0558 17.0439 20.0224 17.0841 20.0015 17.1322C19.9912 17.156 19.9842 17.1809 19.9811 17.2057C19.9779 17.2305 19.9786 17.2545 19.9831 17.2765C19.9876 17.2984 19.9958 17.3179 20.0073 17.3337C20.0188 17.3495 20.0333 17.3614 20.05 17.3686ZM20.4338 17.1638L20.2838 18.0613L20.2837 18.0663L20.2856 18.0709L20.2891 18.0744L20.2938 18.0763L20.3 18.0775C20.3284 18.0823 20.3584 18.0755 20.3883 18.0576C20.4183 18.0396 20.4476 18.0109 20.4745 17.9731C20.5014 17.9352 20.5255 17.889 20.5453 17.837C20.5651 17.785 20.5803 17.7282 20.59 17.67L20.5963 17.6338C20.6159 17.5165 20.612 17.4002 20.5856 17.3105C20.5591 17.2207 20.5121 17.1648 20.455 17.155L20.4487 17.1538L20.4438 17.1537L20.4391 17.1556L20.4356 17.1591L20.4338 17.1638Z\" fill=\"#624F24\"/><path d=\"M13.3175 16.6963C13.2892 16.7388 13.2867 16.7942 13.31 16.8625C13.2658 16.8583 13.2329 16.8779 13.2113 16.9213C13.2063 16.932 13.2038 16.9439 13.2037 16.9563L13.2025 17.3925C13.2029 17.4116 13.1971 17.4303 13.1861 17.446C13.1751 17.4616 13.1595 17.4733 13.1414 17.4794C13.1233 17.4856 13.1037 17.4858 13.0855 17.48C13.0672 17.4743 13.0513 17.4629 13.04 17.4475C12.83 17.1725 12.8296 16.8696 13.0387 16.5388C13.0507 16.5194 13.0688 16.504 13.0902 16.4951C13.1116 16.4862 13.135 16.4842 13.1567 16.4895C13.1784 16.4949 13.1972 16.5072 13.2101 16.5245C13.2229 16.5418 13.229 16.5631 13.2275 16.585C13.2258 16.6175 13.2558 16.6546 13.3175 16.6963Z\" fill=\"#9E792B\"/><path d=\"M13.31 16.8625C13.2867 16.7942 13.2892 16.7387 13.3175 16.6962C13.4742 16.5279 13.6163 16.5067 13.7438 16.6325C13.7568 16.6456 13.7671 16.6611 13.774 16.6781C13.7808 16.695 13.7842 16.7131 13.7838 16.7312C13.7821 16.9446 13.6892 17.0496 13.505 17.0462C13.4837 17.0459 13.4629 17.0405 13.4442 17.0305C13.4255 17.0205 13.4095 17.0062 13.3975 16.9887L13.31 16.8625Z\" fill=\"#F9F8DE\"/><path d=\"M3.23126 20.1113C3.23667 20.1013 3.24536 20.0936 3.25583 20.0894C3.26631 20.0852 3.27793 20.0847 3.28871 20.0881C3.29949 20.0915 3.30875 20.0985 3.31492 20.108C3.32108 20.1175 3.32376 20.1288 3.32251 20.14L3.12376 22.69C3.12283 22.7058 3.11677 22.7208 3.10653 22.7328C3.09628 22.7448 3.08239 22.7531 3.06698 22.7565C3.05156 22.7599 3.03546 22.7582 3.02112 22.7516C3.00678 22.745 2.99498 22.7339 2.98751 22.72C2.87876 22.5225 2.86251 22.0188 2.82626 21.7163C2.81049 21.5785 2.77731 21.4428 2.72751 21.3125C2.53376 20.8125 2.50126 20.49 2.45001 20.0425C2.42001 19.7763 2.16501 19.4813 2.17751 19.1863C2.21418 18.2188 2.28668 17.4333 2.39501 16.83C2.40834 16.7592 2.43043 16.6958 2.46126 16.64C2.46896 16.6262 2.48085 16.6151 2.49522 16.6084C2.50959 16.6018 2.52571 16.5998 2.54125 16.6029C2.5568 16.6059 2.57098 16.6138 2.58176 16.6254C2.59254 16.637 2.59937 16.6518 2.60126 16.6675L2.84251 18.8288C2.84328 18.8352 2.84567 18.8413 2.84941 18.8463C2.85315 18.8514 2.8581 18.8552 2.86376 18.8575C2.91626 18.8775 2.95751 18.8654 2.98751 18.8213C2.99476 18.81 3.00543 18.8014 3.01794 18.7967C3.03045 18.7919 3.04415 18.7914 3.05702 18.795C3.06989 18.7986 3.08126 18.8063 3.08945 18.8169C3.09763 18.8275 3.10221 18.8404 3.10251 18.8538L3.14001 20.0713C3.14031 20.0805 3.14249 20.0895 3.14642 20.0978C3.15035 20.1062 3.15593 20.1136 3.16284 20.1197C3.16975 20.1258 3.17783 20.1304 3.18659 20.1332C3.19534 20.1361 3.20459 20.1371 3.21376 20.1363C3.21626 20.1354 3.22209 20.1271 3.23126 20.1113Z\" fill=\"#FCDF98\"/><path d=\"M14.0449 16.9447C14.0986 17.0051 14.1784 17.0217 14.2233 16.9819C14.2683 16.942 14.2612 16.8607 14.2076 16.8003C14.1539 16.7399 14.0741 16.7233 14.0292 16.7631C13.9842 16.803 13.9913 16.8843 14.0449 16.9447Z\" fill=\"#F9F8DE\"/><path d=\"M31.4998 16.7542L30.5498 16.7459C30.4697 16.7452 30.4043 16.8095 30.4036 16.8896L30.399 17.4146C30.3983 17.4947 30.4626 17.5601 30.5427 17.5608L31.4927 17.5691C31.5728 17.5698 31.6382 17.5055 31.6389 17.4254L31.6435 16.9004C31.6442 16.8203 31.5799 16.7549 31.4998 16.7542Z\" fill=\"#CAA11F\"/><path d=\"M2.49373 24.6663C1.5079 23.1571 0.82456 21.5633 0.443726 19.885C0.492893 19.2525 0.61331 18.7471 0.804976 18.3688C1.11415 17.7588 1.37165 17.2383 1.57748 16.8075C1.58024 16.8032 1.58438 16.8 1.58921 16.7983C1.59405 16.7967 1.5993 16.7968 1.6041 16.7985C1.6089 16.8003 1.61296 16.8036 1.61562 16.8079C1.61827 16.8123 1.61937 16.8174 1.61873 16.8225C1.4729 17.4017 1.38206 18.0025 1.34623 18.625C1.34456 18.66 1.35165 18.6883 1.36748 18.71C1.37368 18.7186 1.38205 18.7254 1.39174 18.7297C1.40142 18.7341 1.41208 18.7357 1.42263 18.7346C1.43317 18.7334 1.44323 18.7295 1.45176 18.7232C1.4603 18.7169 1.46702 18.7085 1.47123 18.6988C1.50706 18.6171 1.5454 18.5446 1.58623 18.4813C1.59378 18.4697 1.6048 18.4608 1.61769 18.4559C1.63058 18.4509 1.64467 18.4501 1.65791 18.4536C1.67115 18.457 1.68285 18.4646 1.69132 18.4752C1.69978 18.4858 1.70457 18.4989 1.70498 18.5125C1.70998 18.6225 1.72248 18.7775 1.69998 18.8738C1.59998 19.3238 1.58665 19.7204 1.65998 20.0638C1.75373 20.4988 1.70623 20.9063 1.75498 21.4463C1.75902 21.4967 1.77817 21.545 1.80998 21.585C1.95248 21.7658 2.02165 22.0721 2.01748 22.5038C2.01665 22.5888 2.06081 22.8813 2.14998 23.3813C2.15329 23.4018 2.16231 23.421 2.17601 23.4367C2.18972 23.4524 2.20755 23.4639 2.22748 23.47C2.26831 23.4825 2.3054 23.4817 2.33873 23.4675C2.35443 23.4606 2.37153 23.4575 2.38867 23.4584C2.40582 23.4594 2.42253 23.4644 2.43746 23.473C2.4524 23.4816 2.46516 23.4936 2.47471 23.5081C2.48426 23.5226 2.49035 23.539 2.49248 23.5563C2.54748 23.9871 2.5479 24.3571 2.49373 24.6663Z\" fill=\"#CAA11F\"/><path d=\"M20.0015 17.1322C19.958 17.2322 19.9797 17.3381 20.05 17.3686C20.1203 17.3992 20.2125 17.3429 20.256 17.2428C20.2995 17.1428 20.2778 17.0369 20.2075 17.0064C20.1372 16.9758 20.045 17.0321 20.0015 17.1322Z\" fill=\"#F9F8DE\"/><path d=\"M20.4337 17.1638L20.4356 17.1591L20.4391 17.1556L20.4437 17.1537L20.4487 17.1538L20.455 17.155C20.5121 17.1648 20.5591 17.2207 20.5856 17.3105C20.612 17.4002 20.6159 17.5165 20.5962 17.6338L20.59 17.67C20.5803 17.7282 20.5651 17.785 20.5453 17.837C20.5255 17.889 20.5014 17.9352 20.4745 17.9731C20.4476 18.0109 20.4183 18.0396 20.3883 18.0576C20.3584 18.0755 20.3284 18.0823 20.3 18.0775L20.2937 18.0763L20.2891 18.0744L20.2856 18.0709L20.2837 18.0663V18.0613L20.4337 17.1638Z\" fill=\"#9E792B\"/><path d=\"M14.98 17.4763L14.9807 17.4749L14.9819 17.4739L14.9835 17.4735L14.985 17.4738L14.9887 17.4763C15.054 17.5086 15.0985 17.576 15.1126 17.6637C15.1267 17.7513 15.1091 17.852 15.0637 17.9438L15.0425 17.9863C15.0199 18.0318 14.9912 18.0737 14.9579 18.1096C14.9246 18.1455 14.8875 18.1747 14.8486 18.1955C14.8097 18.2163 14.7698 18.2283 14.7312 18.2307C14.6926 18.2332 14.6561 18.2262 14.6237 18.21L14.6212 18.2088L14.6199 18.208L14.6189 18.2068L14.6185 18.2053L14.6187 18.2038L14.98 17.4763Z\" fill=\"#9E792B\"/><path d=\"M27.425 17.9112C27.4725 18.0787 27.4646 18.2754 27.4013 18.5012C27.3935 18.5284 27.3765 18.552 27.3533 18.568C27.33 18.5839 27.3019 18.5913 27.2738 18.5887C26.3446 18.4962 25.4017 18.41 24.445 18.33C24.1933 18.3092 24.0583 18.2537 24.04 18.1637C24.1492 18.0737 24.2404 18.0346 24.3138 18.0462C25.2013 18.1871 26.1058 18.295 27.0275 18.37C27.0631 18.373 27.0987 18.3661 27.1304 18.3499C27.162 18.3338 27.1883 18.3091 27.2063 18.2787L27.425 17.9112Z\" fill=\"#624F24\"/><path d=\"M30.3188 18.7463C30.3071 18.7463 30.2956 18.7438 30.2851 18.7388C30.2746 18.7338 30.2653 18.7265 30.2579 18.7174C30.2504 18.7083 30.2451 18.6977 30.2422 18.6862C30.2394 18.6748 30.239 18.6629 30.2413 18.6513L30.355 18.1013C30.3616 18.0687 30.3793 18.0395 30.4051 18.0185C30.4308 17.9976 30.4631 17.9862 30.4963 17.9863H31.3513C31.3701 17.9863 31.3888 17.9899 31.4063 17.9971C31.4237 18.0043 31.4396 18.0148 31.4529 18.028C31.4662 18.0412 31.4768 18.0569 31.4841 18.0742C31.4913 18.0915 31.495 18.11 31.495 18.1288V18.5738C31.495 18.5964 31.4905 18.6188 31.4818 18.6398C31.473 18.6607 31.4602 18.6797 31.4441 18.6957C31.428 18.7117 31.4088 18.7245 31.3877 18.7331C31.3667 18.7418 31.3441 18.7463 31.3213 18.7463H30.3188Z\" fill=\"#CAA11F\"/><path d=\"M27.1575 19.8288C27.0158 19.9529 26.93 20.0933 26.9 20.25C26.8964 20.2687 26.8889 20.2865 26.8781 20.3021C26.8673 20.3178 26.8533 20.331 26.8371 20.341C26.8209 20.351 26.8028 20.3575 26.7839 20.3602C26.765 20.3628 26.7458 20.3614 26.7275 20.3563L24.1225 19.62L23.7938 19.61C23.7742 19.6095 23.7551 19.6047 23.7377 19.5957C23.7203 19.5867 23.7052 19.5739 23.6936 19.5583C23.6819 19.5426 23.6739 19.5245 23.6703 19.5053C23.6666 19.4861 23.6674 19.4664 23.6725 19.4475L23.7863 19.0275C23.7939 18.9986 23.8073 18.9715 23.8255 18.9478C23.8437 18.9241 23.8664 18.9043 23.8923 18.8894C23.9182 18.8745 23.9468 18.8649 23.9765 18.8612C24.0061 18.8574 24.0362 18.8596 24.065 18.8675C25.5992 19.2867 26.5825 19.5529 27.015 19.6663C27.135 19.6979 27.1825 19.7521 27.1575 19.8288Z\" fill=\"#EAC56C\"/><path d=\"M31.3113 19.3375L31.1875 19.94C31.1846 19.9541 31.1769 19.9668 31.1658 19.9759C31.1546 19.985 31.1407 19.99 31.1263 19.99H30.115C30.0989 19.99 30.083 19.9863 30.0685 19.9791C30.0541 19.972 30.0414 19.9616 30.0317 19.9488C30.0219 19.9359 30.0152 19.921 30.0121 19.9052C30.0089 19.8894 30.0095 19.8731 30.0138 19.8575L30.1363 19.4062C30.148 19.3625 30.1739 19.3239 30.2098 19.2964C30.2457 19.2688 30.2897 19.2538 30.335 19.2537H31.2438C31.254 19.2537 31.264 19.2559 31.2733 19.2604C31.2825 19.2648 31.2906 19.2712 31.2971 19.2792C31.3036 19.2872 31.3082 19.2966 31.3106 19.3067C31.3131 19.3168 31.3133 19.3273 31.3113 19.3375Z\" fill=\"#CAA11F\"/><path d=\"M24.1225 19.62L26.7275 20.3563C26.7458 20.3614 26.765 20.3628 26.7839 20.3602C26.8028 20.3575 26.8209 20.351 26.8371 20.341C26.8533 20.331 26.8673 20.3178 26.8781 20.3021C26.8889 20.2865 26.8964 20.2687 26.9 20.25C26.93 20.0933 27.0158 19.9529 27.1575 19.8288C27.14 20.0746 27.0896 20.295 27.0062 20.49C26.9929 20.5205 26.9692 20.5453 26.9394 20.5597C26.9095 20.5742 26.8756 20.5774 26.8437 20.5688L23.715 19.7238C23.7061 19.7207 23.6986 19.7147 23.6936 19.7068C23.6886 19.6989 23.6864 19.6896 23.6874 19.6803C23.6884 19.6709 23.6926 19.6623 23.6992 19.6556C23.7058 19.649 23.7144 19.6448 23.7237 19.6438L24.1225 19.62Z\" fill=\"#624F24\"/><path d=\"M25.935 23.2175L25.3762 23.635C25.3576 23.6486 25.3356 23.657 25.3125 23.6592C25.2894 23.6614 25.2661 23.6574 25.245 23.6475C24.4742 23.2833 23.7087 22.9179 22.9487 22.5512C22.8654 22.5121 22.7458 22.4888 22.59 22.4813C22.5167 22.4429 22.4896 22.3892 22.5087 22.32C22.7037 21.6037 23.29 20.5625 24.1075 20.4625C24.7575 20.3833 25.3454 20.5837 25.8712 21.0637C26.0579 21.2337 26.18 21.4575 26.2375 21.735C26.3517 22.285 26.2508 22.7792 25.935 23.2175ZM23.425 22.0112C23.39 22.0154 23.3729 22.0321 23.3737 22.0612C23.3741 22.0684 23.3768 22.0753 23.3813 22.0807C23.3858 22.0862 23.392 22.0899 23.3987 22.0912L23.6275 22.1387C23.6349 22.1396 23.6421 22.1417 23.6487 22.145L25.1437 22.9162L25.2525 23.0112C25.2595 23.0174 25.2677 23.022 25.2767 23.0245C25.2857 23.027 25.2951 23.0274 25.3043 23.0257C25.3134 23.024 25.3221 23.0203 25.3296 23.0147C25.3371 23.0092 25.3432 23.002 25.3475 22.9937C25.7487 22.2137 25.8187 21.7062 24.9112 21.3087C24.2425 21.0162 23.6537 21.3637 23.425 22.0112Z\" fill=\"#EAC56C\"/><path d=\"M30.8375 21.0512C30.8208 21.1025 30.7883 21.1472 30.7448 21.179C30.7013 21.2109 30.6489 21.2283 30.595 21.2287L29.8125 21.2362C29.792 21.2362 29.7718 21.2313 29.7535 21.2221C29.7352 21.2128 29.7194 21.1994 29.7074 21.183C29.6953 21.1665 29.6873 21.1475 29.6841 21.1274C29.6808 21.1073 29.6824 21.0868 29.6888 21.0675L29.8213 20.6625C29.8413 20.6022 29.8798 20.5496 29.9314 20.5122C29.9829 20.4748 30.0449 20.4543 30.1088 20.4537L30.8113 20.4462C30.837 20.4458 30.8624 20.4515 30.8855 20.4629C30.9085 20.4742 30.9285 20.4908 30.9438 20.5114C30.9591 20.5319 30.9693 20.5558 30.9734 20.581C30.9775 20.6062 30.9755 20.632 30.9675 20.6562L30.8375 21.0512Z\" fill=\"#CAA11F\"/><path d=\"M21.2525 27.88C20.975 27.9225 20.7025 27.9671 20.435 28.0138C19.505 28.1788 18.5908 28.1333 17.6925 27.8775C17.6775 27.8733 17.6619 27.8721 17.6465 27.8741C17.6311 27.876 17.6163 27.8809 17.6029 27.8886C17.5895 27.8963 17.5778 27.9066 17.5685 27.9188C17.5592 27.9311 17.5525 27.9451 17.5487 27.96C17.2546 29.1275 16.9288 30.2058 16.5713 31.195C16.5188 31.3408 16.4125 31.5533 16.2525 31.8325C16.2371 31.8602 16.2305 31.8916 16.2337 31.9225C16.2362 31.9392 16.2396 31.9538 16.2437 31.9663C16.1929 31.9679 16.1571 31.9792 16.1362 32H15.4625L15.9213 31.0588C15.9509 30.997 15.9663 30.9295 15.9663 30.8613C15.9671 30.3971 16.0879 29.935 16.3288 29.475C16.4696 29.205 16.4262 28.8796 16.1987 28.4988C16.1946 28.4913 16.1917 28.4829 16.19 28.4738L16.12 27.8388C16.1119 27.7656 16.0865 27.6953 16.0458 27.6336C16.0052 27.5719 15.9505 27.5206 15.8862 27.4838C15.5246 27.2771 15.1546 27.1138 14.7762 26.9938C14.23 26.8213 13.8087 26.6388 13.1337 26.3925C11.7021 25.87 10.75 25.5121 10.2775 25.3188C9.53499 25.0146 8.86791 24.5858 8.27624 24.0325C8.25896 24.0164 8.23625 24.0074 8.21277 24.0074C8.18929 24.0074 8.16683 24.0164 8.14999 24.0325C8.11749 24.0625 8.09124 24.085 8.07124 24.1C8.06076 24.1075 8.04884 24.1127 8.03623 24.1153C8.02362 24.1179 8.0106 24.1179 7.99801 24.1152C7.98542 24.1125 7.97353 24.1072 7.96311 24.0996C7.95269 24.092 7.94396 24.0824 7.93749 24.0713L7.63499 23.555C7.62738 23.542 7.61651 23.5313 7.60346 23.5238C7.59042 23.5164 7.57565 23.5124 7.56061 23.5124C7.54558 23.5124 7.53081 23.5164 7.51777 23.5238C7.50472 23.5313 7.49385 23.542 7.48624 23.555C7.41291 23.6817 7.35582 23.7083 7.31499 23.635C7.31298 23.6315 7.31173 23.6274 7.3113 23.6231C7.31087 23.6188 7.31127 23.6144 7.31249 23.61L7.54249 22.755C7.54604 22.7418 7.54548 22.7278 7.54088 22.7148C7.53627 22.7019 7.52785 22.6907 7.51672 22.6827C7.50559 22.6747 7.49229 22.6703 7.47858 22.67C7.46488 22.6698 7.45141 22.6737 7.43999 22.6813C7.37416 22.7246 7.30707 22.7504 7.23874 22.7588C7.22589 22.7603 7.21291 22.7573 7.20208 22.7502C7.19124 22.7431 7.18326 22.7324 7.17953 22.72C7.17579 22.7076 7.17655 22.6943 7.18167 22.6824C7.18678 22.6705 7.19593 22.6608 7.20749 22.655L7.35249 22.585C7.3599 22.5817 7.36673 22.5766 7.37249 22.57L7.88624 22.0575C7.89713 22.0466 7.90538 22.0334 7.91036 22.0188C7.91535 22.0043 7.91693 21.9889 7.91499 21.9738L7.87499 21.6188C7.87461 21.6124 7.87603 21.6059 7.87912 21.6002C7.8822 21.5945 7.88683 21.5897 7.89249 21.5863C7.93082 21.5654 7.97541 21.5758 8.02624 21.6175C8.07217 21.6555 8.13174 21.6734 8.19252 21.6676C8.25331 21.6618 8.31061 21.6326 8.35249 21.5863C8.47082 21.4546 8.54332 21.3254 8.56999 21.1988C8.57232 21.1871 8.57844 21.1766 8.58739 21.1688C8.59634 21.161 8.60761 21.1564 8.61946 21.1557C8.6313 21.155 8.64305 21.1582 8.65287 21.1648C8.66269 21.1715 8.67003 21.1812 8.67374 21.1925L8.78999 21.5338C8.79308 21.5433 8.7982 21.5521 8.80498 21.5595C8.81177 21.5669 8.82006 21.5727 8.82931 21.5767C8.83856 21.5806 8.84854 21.5825 8.85858 21.5822C8.86862 21.5819 8.87848 21.5794 8.88749 21.575L9.87249 21.0938C9.87793 21.0911 9.88417 21.0905 9.89003 21.092C9.89589 21.0936 9.90097 21.0973 9.90434 21.1023C9.9077 21.1074 9.90912 21.1135 9.90832 21.1195C9.90752 21.1255 9.90456 21.131 9.89999 21.135C9.70916 21.2975 9.57249 21.4821 9.48999 21.6888C9.48492 21.7017 9.48366 21.7157 9.48635 21.7293C9.48904 21.7429 9.49558 21.7555 9.50518 21.7655C9.51479 21.7755 9.52706 21.7825 9.54054 21.7858C9.55402 21.789 9.56814 21.7883 9.58124 21.7838L10.2237 21.5663C10.2377 21.5615 10.2526 21.5606 10.267 21.5636C10.2814 21.5666 10.2947 21.5735 10.3055 21.5835C10.3162 21.5936 10.3241 21.6063 10.3282 21.6204C10.3323 21.6346 10.3325 21.6495 10.3287 21.6638L10.2675 21.89C10.2644 21.9022 10.2646 21.915 10.2681 21.9271C10.2717 21.9391 10.2784 21.95 10.2876 21.9586C10.2968 21.9672 10.3082 21.9731 10.3205 21.9758C10.3328 21.9784 10.3456 21.9777 10.3575 21.9738L11.125 21.7138C11.1332 21.7111 11.142 21.711 11.1503 21.7133C11.1586 21.7156 11.166 21.7204 11.1716 21.7269C11.1772 21.7335 11.1808 21.7415 11.1818 21.7501C11.1829 21.7586 11.1814 21.7673 11.1775 21.775L11.0125 22.09C11.0021 22.1101 10.9979 22.1329 11.0006 22.1555C11.0032 22.178 11.0125 22.1992 11.0273 22.2164C11.042 22.2336 11.0616 22.246 11.0835 22.252C11.1054 22.258 11.1285 22.2573 11.15 22.25L11.4925 22.1338C11.5053 22.1295 11.519 22.1288 11.5322 22.1317C11.5454 22.1345 11.5575 22.1409 11.5674 22.1501C11.5772 22.1594 11.5844 22.1711 11.5882 22.184C11.5919 22.197 11.5921 22.2107 11.5887 22.2238C11.4329 22.8054 11.5387 23.2421 11.9062 23.5338C11.9395 23.5597 11.9657 23.5937 11.9823 23.6326C11.9989 23.6715 12.0054 23.7141 12.0012 23.7563C11.8525 25.2 13.1612 26.155 14.4475 26.3988C14.4583 26.401 14.4694 26.3993 14.479 26.3941C14.4887 26.3889 14.4961 26.3805 14.5003 26.3702C14.5044 26.3599 14.5048 26.3484 14.5016 26.3377C14.4984 26.327 14.4916 26.3176 14.4825 26.3113C13.9558 25.9554 13.4621 25.565 13.0012 25.14C12.76 24.9163 12.7437 24.8313 12.6212 24.5163C12.6141 24.4984 12.6124 24.4789 12.6164 24.4601C12.6204 24.4413 12.63 24.4242 12.6438 24.4109C12.6577 24.3976 12.6752 24.3887 12.6941 24.3854C12.713 24.3822 12.7325 24.3846 12.75 24.3925C13.55 24.7425 13.9237 25.395 14.6212 25.9813C15.5046 26.7238 16.4788 27.3008 17.5438 27.7125C17.5786 27.7258 17.6143 27.7342 17.65 27.7375C18.5542 27.8325 19.4187 27.6583 20.2437 27.215C20.5212 27.0658 20.71 26.9304 20.81 26.8088C20.8222 26.7934 20.8376 26.7808 20.855 26.7717C20.8725 26.7627 20.8916 26.7574 20.9112 26.7563C21.0429 26.7471 21.1279 26.8246 21.1663 26.9888C21.2371 27.2904 21.2658 27.5875 21.2525 27.88Z\" fill=\"#DBD6B9\"/><path d=\"M25.1438 22.9163C25.3513 22.6113 25.57 21.9925 25.1988 21.7375C24.6313 21.3475 23.99 21.1375 23.6688 21.92C23.6413 21.985 23.6046 22.0321 23.5588 22.0613C23.4888 22.1038 23.4442 22.0871 23.425 22.0112C23.6538 21.3637 24.2425 21.0163 24.9113 21.3088C25.8188 21.7063 25.7488 22.2137 25.3475 22.9937C25.3432 23.002 25.3371 23.0092 25.3296 23.0147C25.3221 23.0203 25.3134 23.024 25.3043 23.0257C25.2951 23.0274 25.2857 23.027 25.2767 23.0245C25.2678 23.022 25.2595 23.0174 25.2525 23.0112L25.1438 22.9163Z\" fill=\"#624F24\"/><path d=\"M19.4437 23.725C19.1712 24.0167 19.0075 24.3525 18.9525 24.7325C18.5283 23.6783 18.2667 22.5492 18.1675 21.345C18.1663 21.3367 18.1681 21.3283 18.1726 21.3212C18.1771 21.3142 18.184 21.309 18.192 21.3065C18.2 21.3041 18.2087 21.3046 18.2163 21.308C18.224 21.3114 18.2302 21.3174 18.2337 21.325L19.065 22.9287C19.0691 22.9378 19.0746 22.9459 19.0812 22.9525C19.14 23.0137 19.2 23.0662 19.2262 23.165C19.2887 23.3942 19.3612 23.5808 19.4437 23.725Z\" fill=\"#DBD6B9\"/><path d=\"M25.1437 22.9162L23.6487 22.145C23.6421 22.1417 23.6349 22.1396 23.6275 22.1387L23.3987 22.0912C23.392 22.0899 23.3858 22.0862 23.3813 22.0807C23.3768 22.0753 23.3741 22.0684 23.3737 22.0612C23.3729 22.0321 23.39 22.0154 23.425 22.0112C23.4442 22.0871 23.4887 22.1037 23.5587 22.0612C23.6046 22.0321 23.6412 21.985 23.6687 21.92C23.99 21.1375 24.6312 21.3475 25.1987 21.7375C25.57 21.9925 25.3512 22.6112 25.1437 22.9162Z\" fill=\"#CAA11F\"/><path d=\"M29.245 22.39L29.5238 21.7912C29.5408 21.7546 29.5677 21.7235 29.6015 21.7014C29.6353 21.6793 29.6746 21.6672 29.715 21.6662L30.49 21.6512C30.5068 21.6509 30.5234 21.6547 30.5383 21.6624C30.5532 21.6702 30.5659 21.6815 30.5752 21.6954C30.5844 21.7093 30.59 21.7253 30.5913 21.7418C30.5925 21.7584 30.5895 21.775 30.5825 21.79L30.3375 22.3162C30.3173 22.3604 30.2851 22.3981 30.2444 22.4248C30.2037 22.4515 30.1563 22.4663 30.1075 22.4675L29.3075 22.4837C29.2962 22.4841 29.285 22.4816 29.275 22.4765C29.265 22.4713 29.2564 22.4637 29.2501 22.4543C29.2439 22.4449 29.2401 22.4341 29.2392 22.4228C29.2383 22.4116 29.2403 22.4003 29.245 22.39Z\" fill=\"#CAA11F\"/><path d=\"M25.935 23.2175L25.5275 24.0262C25.5192 24.0428 25.5077 24.0575 25.4936 24.0695C25.4795 24.0814 25.4632 24.0905 25.4455 24.0961C25.4278 24.1017 25.4091 24.1037 25.3906 24.102C25.372 24.1003 25.354 24.095 25.3375 24.0862L22.5775 22.64C22.5656 22.634 22.5551 22.6256 22.5464 22.6154C22.5378 22.6053 22.5313 22.5934 22.5272 22.5807C22.5231 22.5679 22.5216 22.5544 22.5227 22.541C22.5239 22.5276 22.5276 22.5145 22.5337 22.5025C22.5362 22.4983 22.555 22.4912 22.59 22.4812C22.7458 22.4887 22.8654 22.5121 22.9487 22.5512C23.7087 22.9179 24.4742 23.2833 25.245 23.6475C25.2661 23.6574 25.2894 23.6614 25.3125 23.6592C25.3356 23.657 25.3576 23.6486 25.3762 23.635L25.935 23.2175Z\" fill=\"#624F24\"/><path d=\"M28.6962 23.57L28.9875 22.995C29.0057 22.96 29.0332 22.9308 29.067 22.9107C29.1008 22.8906 29.1395 22.8804 29.1787 22.8813L29.9362 22.8925C29.9524 22.8929 29.9681 22.8974 29.9821 22.9055C29.996 22.9137 30.0077 22.9252 30.0161 22.939C30.0244 22.9528 30.0291 22.9685 30.0298 22.9846C30.0305 23.0007 30.0271 23.0168 30.02 23.0313L29.7637 23.5363C29.7424 23.5786 29.7095 23.614 29.6688 23.6386C29.6282 23.6631 29.5813 23.6757 29.5337 23.675L28.7525 23.6638C28.7416 23.6634 28.731 23.6603 28.7216 23.6548C28.7122 23.6493 28.7044 23.6416 28.6988 23.6322C28.6932 23.6229 28.69 23.6123 28.6896 23.6014C28.6891 23.5906 28.6914 23.5798 28.6962 23.57Z\" fill=\"#CAA11F\"/><path d=\"M22.5625 23.9225C22.8575 24.1858 22.8721 24.5671 22.6063 25.0662C22.4029 25.4254 22.1204 25.8246 21.7588 26.2637C21.3163 26.8025 20.8363 26.7 20.3188 26.2975C19.7821 25.8792 19.3267 25.3575 18.9525 24.7325C19.0075 24.3525 19.1713 24.0167 19.4438 23.725C20.1538 23.5042 20.9404 23.4854 21.8037 23.6687C22.0671 23.7246 22.32 23.8092 22.5625 23.9225ZM21.295 25.3475C21.3288 25.385 21.31 25.4937 21.4088 25.5775C21.7313 25.8525 22.085 25.6562 22.1975 25.2987C22.2003 25.29 22.2008 25.2807 22.1991 25.2717C22.1973 25.2627 22.1933 25.2542 22.1875 25.2471C22.1817 25.2401 22.1741 25.2346 22.1656 25.2311C22.1571 25.2277 22.1479 25.2264 22.1388 25.2275C22.0146 25.2425 21.9342 25.2092 21.8975 25.1275C21.8891 25.1092 21.8878 25.0885 21.8938 25.0692C21.8998 25.0498 21.9127 25.0332 21.93 25.0225C22.01 24.9717 22.0771 24.9458 22.1313 24.945C22.1827 24.9446 22.2332 24.9278 22.2751 24.8971C22.317 24.8665 22.3481 24.8236 22.3635 24.7751C22.3789 24.7266 22.3779 24.6751 22.3605 24.6284C22.3432 24.5817 22.3105 24.5423 22.2675 24.5162C22.1267 24.4312 21.9617 24.4033 21.7725 24.4325C21.2608 24.51 20.6963 24.5212 20.0788 24.4662C19.9496 24.4546 19.8467 24.5046 19.77 24.6162C19.7642 24.6249 19.7603 24.6346 19.7586 24.6448C19.7569 24.655 19.7573 24.6655 19.7599 24.6754C19.7625 24.6854 19.7672 24.6946 19.7737 24.7025C19.7802 24.7104 19.7883 24.7168 19.7975 24.7212C19.8925 24.7679 20.1217 24.8537 20.485 24.9787C20.5174 24.9898 20.5472 25.0074 20.5722 25.0303C20.5973 25.0531 20.6168 25.0805 20.6294 25.1105C20.6419 25.1404 20.6472 25.1721 20.6447 25.203C20.6422 25.2339 20.632 25.2632 20.615 25.2887C20.53 25.4162 20.4042 25.4279 20.2375 25.3237C20.0358 25.1962 19.8433 25.0408 19.66 24.8575C19.6458 24.8429 19.6273 24.8334 19.6072 24.8306C19.5871 24.8277 19.5665 24.8316 19.5488 24.8417C19.531 24.8518 19.517 24.8675 19.5088 24.8864C19.5007 24.9053 19.4989 24.9263 19.5037 24.9462C19.6837 25.6862 20.7887 26.3912 21.2162 25.3625C21.2192 25.3551 21.224 25.3485 21.2301 25.3434C21.2363 25.3383 21.2437 25.3349 21.2515 25.3334C21.2594 25.3319 21.2675 25.3324 21.2751 25.3349C21.2827 25.3373 21.2895 25.3417 21.295 25.3475Z\" fill=\"#624F24\"/><path d=\"M28.0725 24.7538C28.1575 24.6679 28.2442 24.5304 28.3325 24.3413C28.3553 24.2931 28.3907 24.252 28.4347 24.2225C28.4787 24.193 28.5298 24.1761 28.5825 24.1738L29.315 24.1375C29.3289 24.1369 29.3425 24.1406 29.3543 24.1479C29.3661 24.1553 29.3753 24.166 29.3808 24.1787C29.3864 24.1914 29.388 24.2055 29.3854 24.2191C29.3828 24.2327 29.3761 24.2452 29.3662 24.255C29.2037 24.4142 29.095 24.5708 29.04 24.725C29.0234 24.7704 28.9938 24.8099 28.9549 24.8385C28.916 24.8672 28.8695 24.8838 28.8213 24.8863L28.1462 24.92C28.1268 24.9208 28.1076 24.9158 28.0911 24.9056C28.0746 24.8953 28.0616 24.8803 28.0537 24.8624C28.0458 24.8446 28.0433 24.8247 28.0467 24.8053C28.05 24.786 28.059 24.768 28.0725 24.7538Z\" fill=\"#CAA11F\"/><path d=\"M21.2162 25.3625C20.7887 26.3913 19.6837 25.6863 19.5037 24.9463C19.4989 24.9263 19.5007 24.9053 19.5088 24.8864C19.517 24.8675 19.531 24.8518 19.5488 24.8417C19.5665 24.8316 19.587 24.8277 19.6072 24.8306C19.6273 24.8334 19.6458 24.8429 19.66 24.8575C19.8433 25.0408 20.0358 25.1963 20.2375 25.3238C20.4042 25.4279 20.53 25.4163 20.615 25.2888C20.632 25.2632 20.6422 25.2339 20.6447 25.203C20.6471 25.1721 20.6419 25.1404 20.6294 25.1105C20.6168 25.0805 20.5973 25.0531 20.5722 25.0303C20.5472 25.0074 20.5174 24.9898 20.485 24.9788C20.1217 24.8538 19.8925 24.7679 19.7975 24.7213C19.7883 24.7168 19.7802 24.7104 19.7737 24.7025C19.7672 24.6946 19.7625 24.6854 19.7599 24.6754C19.7573 24.6655 19.7569 24.655 19.7586 24.6448C19.7603 24.6346 19.7642 24.6249 19.77 24.6163C19.8467 24.5046 19.9496 24.4546 20.0787 24.4663C20.6962 24.5213 21.2608 24.51 21.7725 24.4325C21.9617 24.4033 22.1267 24.4313 22.2675 24.5163C22.3105 24.5423 22.3432 24.5817 22.3605 24.6284C22.3779 24.6751 22.3789 24.7266 22.3635 24.7751C22.3481 24.8236 22.317 24.8665 22.2751 24.8971C22.2332 24.9278 22.1827 24.9446 22.1312 24.945C22.0771 24.9458 22.01 24.9717 21.93 25.0225C21.9127 25.0332 21.8998 25.0498 21.8938 25.0692C21.8878 25.0885 21.8891 25.1092 21.8975 25.1275C21.9342 25.2092 22.0146 25.2425 22.1387 25.2275C22.1479 25.2264 22.1571 25.2277 22.1656 25.2311C22.1741 25.2346 22.1817 25.2401 22.1875 25.2471C22.1933 25.2542 22.1973 25.2627 22.1991 25.2717C22.2008 25.2807 22.2003 25.29 22.1975 25.2988C22.085 25.6563 21.7312 25.8525 21.4087 25.5775C21.31 25.4938 21.3287 25.385 21.295 25.3475C21.2895 25.3417 21.2827 25.3373 21.2751 25.3349C21.2675 25.3324 21.2594 25.3319 21.2515 25.3334C21.2437 25.3349 21.2363 25.3383 21.2301 25.3434C21.224 25.3485 21.2192 25.3551 21.2162 25.3625Z\" fill=\"#9E792B\"/><path d=\"M9.22998 25.375C9.22987 25.3671 9.23244 25.3594 9.23729 25.3531C9.24213 25.3468 9.24895 25.3424 9.25664 25.3405C9.26433 25.3386 9.27243 25.3394 9.27962 25.3427C9.28681 25.346 9.29267 25.3517 9.29623 25.3588L9.70748 26.36C9.71575 26.38 9.7283 26.3979 9.74427 26.4126C9.76025 26.4273 9.77926 26.4383 9.79998 26.445C9.96415 26.4983 10.0779 26.6258 10.1412 26.8275C10.2171 27.07 10.3212 27.3221 10.4537 27.5838C10.4581 27.593 10.4653 27.6005 10.4742 27.6053C10.4832 27.6101 10.4934 27.612 10.5036 27.6106C10.5138 27.6092 10.5234 27.6047 10.531 27.5976C10.5387 27.5906 10.544 27.5814 10.5462 27.5713C10.5679 27.4713 10.6146 27.4025 10.6862 27.365C10.6948 27.3604 10.7042 27.3577 10.7139 27.3571C10.7236 27.3565 10.7334 27.3581 10.7426 27.3616C10.7518 27.3652 10.7602 27.3706 10.7673 27.3777C10.7744 27.3847 10.78 27.3932 10.7837 27.4025L11.195 28.4813C11.2087 28.5176 11.2344 28.5477 11.2675 28.5663C11.6087 28.76 11.8837 29.4175 12.005 29.755C12.0108 29.7704 12.0202 29.784 12.0325 29.7947C12.0447 29.8054 12.0593 29.8128 12.075 29.8163C12.1417 29.8313 12.19 29.8054 12.22 29.7388C12.228 29.7205 12.2411 29.705 12.2577 29.6941C12.2743 29.6831 12.2937 29.6771 12.3136 29.6768C12.3335 29.6766 12.353 29.682 12.3699 29.6926C12.3868 29.7031 12.4003 29.7183 12.4087 29.7363L13.2712 31.5013C13.2776 31.5141 13.2801 31.5284 13.2785 31.5426C13.2768 31.5568 13.2711 31.5702 13.2619 31.5812C13.2528 31.5922 13.2406 31.6003 13.227 31.6045C13.2133 31.6088 13.1987 31.6089 13.185 31.605C12.5863 31.4463 12.285 30.9375 11.8662 30.6625C11.8071 30.6233 11.6646 30.5758 11.4388 30.52C11.4156 30.5141 11.3942 30.5035 11.3758 30.4888C11.3575 30.4742 11.3427 30.4558 11.3325 30.435L10.9537 29.6575C10.9397 29.6289 10.9184 29.6046 10.8921 29.5868C10.8658 29.569 10.8353 29.5585 10.8037 29.5563L10.7312 29.55C10.6978 29.5473 10.6656 29.5365 10.6375 29.5187C10.6093 29.5008 10.5862 29.4763 10.57 29.4475C10.4017 29.1492 10.2483 28.8679 10.11 28.6038C10.1023 28.5889 10.0916 28.5756 10.0789 28.565C10.0662 28.5543 10.0518 28.5466 10.0369 28.5425C10.0219 28.5384 10.0068 28.5379 9.9928 28.5412C9.9788 28.5444 9.96628 28.5513 9.95623 28.5613C9.92456 28.5929 9.88373 28.5888 9.83373 28.5488C9.82059 28.5381 9.81026 28.5239 9.80373 28.5075C9.51748 27.8 9.28748 27.0963 9.28498 26.3363C9.28498 26.1329 9.26665 25.8125 9.22998 25.375Z\" fill=\"#DBD6B9\"/><path d=\"M27.255 26.155C27.2456 26.1548 27.2364 26.1521 27.2284 26.1472C27.2204 26.1422 27.2139 26.1352 27.2097 26.127C27.2054 26.1187 27.2035 26.1095 27.2043 26.1003C27.205 26.0912 27.2083 26.0824 27.2138 26.075C27.3204 25.9242 27.4254 25.7596 27.5288 25.5812C27.6975 25.2925 28.1225 25.3237 28.4063 25.3262C28.4198 25.3266 28.4331 25.3303 28.4448 25.3371C28.4565 25.3439 28.4664 25.3535 28.4735 25.365C28.4806 25.3766 28.4846 25.3897 28.4853 25.4032C28.486 25.4168 28.4834 25.4303 28.4775 25.4425C28.355 25.6867 28.1554 25.9154 27.8788 26.1287C27.8601 26.1433 27.8368 26.1512 27.8125 26.1512L27.255 26.155Z\" fill=\"#CAA11F\"/><path d=\"M27.0462 27.2225C27.0155 27.2679 26.9741 27.3051 26.9257 27.3308C26.8773 27.3565 26.8234 27.37 26.7687 27.37H26.2712C26.261 27.3701 26.251 27.3673 26.2423 27.362C26.2337 27.3566 26.2267 27.3489 26.2222 27.3397C26.2178 27.3306 26.216 27.3203 26.2172 27.3102C26.2183 27.3 26.2223 27.2904 26.2287 27.2825L26.765 26.6112C26.7778 26.5949 26.7942 26.5817 26.8128 26.5726C26.8314 26.5635 26.8518 26.5588 26.8725 26.5587H27.5987C27.6098 26.5589 27.6205 26.5626 27.6293 26.5691C27.6381 26.5757 27.6447 26.5849 27.648 26.5954C27.6513 26.6059 27.6512 26.6172 27.6478 26.6277C27.6443 26.6382 27.6377 26.6473 27.6287 26.6537C27.3687 26.8437 27.1746 27.0333 27.0462 27.2225Z\" fill=\"#CAA11F\"/></g><defs><clipPath id=\"emcd-coin-dingo-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "doge": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-doge-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#C2A633\"/><path d=\"M18.3555 7.11111C19.0968 7.11111 19.7459 7.3056 20.3945 7.5574C21.7034 8.0496 22.8505 8.81644 23.7656 9.89236C24.5765 10.8539 25.1323 11.9651 25.4219 13.1785C25.9083 15.2846 25.9204 17.4136 25.3066 19.4969C24.4958 22.2099 22.7574 24.0762 19.873 24.7058C19.3751 24.8203 18.8424 24.8884 18.3213 24.8885H8.40527C8.27792 24.877 8.15051 24.8777 8 24.8777V20.6873H10.4785V11.1404H8.01172V7.12283H8.37109C11.7069 7.12283 15.0196 7.134 18.3555 7.11111ZM17.7305 11.1746C17.0354 11.0487 16.2822 11.1404 15.5293 11.1404V20.6765C16.0967 20.6765 16.6413 20.7106 17.1855 20.6648C17.8921 20.5961 18.53 20.3789 19.0049 19.7722C19.4103 19.2571 19.7696 18.7413 19.9434 18.1345C20.3254 16.8068 20.1746 15.4561 19.9082 14.117C19.7576 13.3157 19.3749 12.5831 18.8652 11.9763C18.5641 11.633 18.1474 11.2433 17.7305 11.1746Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-doge-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "etc": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-etc-1)\"><path d=\"M32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32C24.8366 32 32 24.8366 32 16Z\" fill=\"#1D7D3B\"/><path d=\"M16.0013 25.7779V20.6158L22.223 16.8892L16.0013 25.7779ZM16.0013 19.5552L9.77863 16.0386L16.0013 13.3335V19.5552ZM22.223 15.9996L16.0013 13.3199V6.22221L22.223 15.9996Z\" fill=\"white\" fill-opacity=\"0.602\"/><path d=\"M16.0013 20.6148V25.7779L9.77863 16.8892L16.0013 20.6148ZM16.0013 13.3199L9.77863 15.9996L16.0013 6.22221V13.3199Z\" fill=\"white\"/><path d=\"M16.0004 19.5555L22.2227 16.0384L16.0004 13.3333V19.5555Z\" fill=\"white\" fill-opacity=\"0.2\"/></g><defs><clipPath id=\"emcd-coin-etc-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "eth": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-eth-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#4664F5\"/><path d=\"M16.0715 25.7396V20.3529L22.5422 16.4642L16.0715 25.7396ZM16.0715 19.2464L9.59985 15.5765L16.0715 12.7533V19.2464ZM22.5422 15.5365L16.0715 12.7396V5.33333L22.5422 15.5365Z\" fill=\"white\" fill-opacity=\"0.602\"/><path d=\"M16.0715 20.3519V25.7396L9.59985 16.4642L16.0715 20.3519ZM16.0705 12.7396L9.59985 15.5365L16.0705 5.33333V12.7396Z\" fill=\"white\"/><path d=\"M16.0714 19.2464L22.5425 15.5764L16.0714 12.7537V19.2464Z\" fill=\"white\" fill-opacity=\"0.2\"/></g><defs><clipPath id=\"emcd-coin-eth-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "fb": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-fb-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#FB9402\"/><path d=\"M21.3971 19.603L23.1828 21.4318L28.5 15.9864L23.1429 10.5L19.5048 14.2258L15.9334 10.5682L8.84382 17.8288L7.0581 16L10.6029 12.3697L8.81716 10.5409L3.5 15.9864L8.85714 21.4727L12.4019 17.8424L15.9733 21.5L23.1562 14.1439L24.9419 15.9727L21.3971 19.603ZM15.96 17.8561L14.1743 16.0273L15.9467 14.2122L17.7324 16.0409L15.96 17.8561Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-fb-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "gram": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-gram-1)\"><circle cx=\"16\" cy=\"16\" r=\"16\" fill=\"#30A1F5\"/><path d=\"M20.0586 7H11.9422C10.8612 7 10.3207 7 9.83184 7.15115C9.39907 7.28494 8.99755 7.50416 8.65101 7.79583C8.25947 8.12535 7.96719 8.58 7.38265 9.48929L4.80255 13.5028C4.41634 14.1036 4.22323 14.404 4.17082 14.7201C4.12459 14.9989 4.15533 15.285 4.25973 15.5477C4.37811 15.8454 4.63061 16.0979 5.13563 16.603L14.7228 26.1901C15.17 26.6373 15.3936 26.8609 15.6515 26.9447C15.8783 27.0184 16.1226 27.0184 16.3494 26.9447C16.6072 26.8609 16.8308 26.6373 17.278 26.1901L26.8652 16.603C27.3702 16.0979 27.6228 15.8454 27.7411 15.5477C27.8455 15.285 27.8763 14.9989 27.8301 14.7201C27.7776 14.404 27.5845 14.1036 27.1983 13.5028L24.6182 9.48929C24.0336 8.58 23.7414 8.12535 23.3499 7.79583C23.0033 7.50416 22.6018 7.28494 22.169 7.15115C21.6801 7 21.1396 7 20.0586 7Z\" fill=\"white\"/><path d=\"M18.5225 10.1662C18.6544 9.80978 19.1585 9.80978 19.2903 10.1662L20.2016 12.6289C20.2564 12.7768 20.373 12.8934 20.5209 12.9482L22.9836 13.8595C23.34 13.9913 23.34 14.4954 22.9836 14.6273L20.5209 15.5386C20.373 15.5933 20.2564 15.7099 20.2016 15.8578L19.2903 18.3205C19.1585 18.6769 18.6544 18.6769 18.5225 18.3205L17.6112 15.8578C17.5565 15.7099 17.4399 15.5933 17.292 15.5386L14.8292 14.6273C14.4728 14.4954 14.4728 13.9913 14.8292 13.8595L17.292 12.9482C17.4399 12.8934 17.5565 12.7768 17.6112 12.6289L18.5225 10.1662Z\" fill=\"#30A1F5\"/></g><defs><clipPath id=\"emcd-coin-gram-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "jkc": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-jkc-1)\"><path d=\"M20.8958 30.24L23.0296 28.7808L25.3021 27.2355C26.747 26.2738 27.2158 25.4126 28.3497 23.6808C28.9143 22.826 29.3002 22.1194 29.5075 21.5613C30.4102 19.1309 30.7785 16.9908 30.6127 15.1408C30.466 13.4823 29.8456 11.4043 28.7516 8.90695C28.6463 8.66455 28.4614 8.39186 28.1966 8.08885C27.6225 7.43819 27.2589 6.63922 26.6896 6.09381C25.1905 4.64578 23.5065 3.47523 21.6374 2.58217L18.9678 1.72579C17.0923 1.20271 15.3111 1.10065 13.6238 1.41959C12.5808 1.61415 11.8376 1.69549 11.3944 1.66359C12.184 1.40886 12.9937 1.22003 13.8152 1.09905C15.7891 0.81164 17.8004 0.917325 19.7333 1.41003C22.8291 2.20335 25.5924 3.96026 27.6238 6.42681C29.6552 8.89335 30.8493 11.9417 31.0337 15.1313C31.2234 18.4102 30.3355 21.6614 28.5052 24.3891C26.6749 27.1168 24.0026 29.1715 20.8958 30.24Z\" fill=\"#9E793E\"/><path d=\"M18.9678 1.72577L14.8821 1.58224C14.6906 1.57586 14.6093 1.66677 14.638 1.85495C14.6571 1.9889 14.748 2.10054 14.9108 2.18985C14.4993 2.19304 14.2457 2.28553 14.15 2.46733C14.0639 2.63319 14.107 2.75757 14.2792 2.8405C14.4036 2.9011 14.5631 2.94097 14.7576 2.96011C14.6906 3.1451 14.6906 3.28384 14.7576 3.37634C14.8055 3.4465 14.9124 3.48 15.0782 3.47681C17.987 3.45129 20.6726 4.19764 23.1349 5.71584C24.366 6.762 25.1523 7.47963 25.4935 7.86875C29.6989 12.7152 29.474 19.8964 25.0869 24.5658C22.6979 27.044 19.7508 28.3214 16.2455 28.398C16.0574 28.4012 15.9744 28.4968 15.9968 28.6851L16.0398 29.0822C16.0494 29.1555 16.0908 29.1874 16.1642 29.1779L16.2982 29.1635C16.3875 29.1539 16.4465 29.1922 16.4752 29.2783C16.5326 29.4537 16.523 29.5925 16.4465 29.6945C16.3508 29.8221 16.228 29.8588 16.0781 29.8046C15.5965 29.6324 15.2775 29.7057 15.1212 30.0247C15.0951 30.0783 15.0819 30.1373 15.0825 30.197C15.0833 30.2566 15.098 30.3153 15.1254 30.3683C15.1528 30.4213 15.1923 30.4671 15.2406 30.5021C15.2888 30.5371 15.3447 30.5605 15.4035 30.5701C16.5422 30.755 17.5325 30.7375 18.3746 30.5175C19.9629 30.106 21.5146 29.5271 23.0296 28.7807L20.8958 30.2399C19.3466 30.7753 17.7191 31.0534 16.0781 31.0629C12.6675 31.0784 9.35351 29.9383 6.67703 27.8287L4.18443 24.628L4.78246 24.7285C4.84625 24.7381 4.90526 24.7253 4.95948 24.6902C5.02008 24.652 5.05995 24.6056 5.07909 24.5514C5.11736 24.4494 5.09823 24.3585 5.02168 24.2788L4.74419 24.0013C4.58152 23.8386 4.60066 23.6999 4.8016 23.585C4.90367 23.5276 5.01689 23.5133 5.14128 23.542C5.24015 23.5675 5.3486 23.66 5.46661 23.8195C5.59738 23.9981 5.74729 24.1576 5.91633 24.2979C6.02478 24.384 6.1396 24.3936 6.26079 24.3266C6.40432 24.2437 6.47769 24.1959 6.48087 24.1831C6.5032 24.1033 6.46015 23.9917 6.3517 23.8482C4.85583 21.8739 4.00582 19.9666 3.80169 18.1262C3.51145 15.5236 3.82401 12.9911 4.7394 10.5288C4.76662 10.4536 4.77496 10.3726 4.76362 10.2936C4.75228 10.2145 4.72163 10.14 4.67461 10.0772C4.62759 10.0143 4.56576 9.96518 4.49503 9.93459C4.4243 9.90391 4.34701 9.89271 4.27055 9.90202C4.05685 9.92762 3.98509 10.1222 4.05525 10.4857C4.08396 10.6293 4.03293 10.7345 3.90216 10.8015C3.85751 10.8238 3.80807 10.8382 3.75385 10.8445C3.61032 10.8605 3.50666 10.8031 3.44287 10.6724L3.16539 10.127C3.07608 9.94833 2.9772 9.94193 2.86876 10.1078L2.12241 11.2512C3.14305 8.74108 4.68199 6.3665 6.73922 4.12746C8.13496 3.03875 9.71077 2.20471 11.3943 1.66358C11.8376 1.69547 12.5808 1.61414 13.6238 1.41958C15.3111 1.10063 17.0923 1.20269 18.9678 1.72577ZM13.241 2.98881C13.2984 3.02709 13.3591 3.04782 13.4229 3.05101C13.5696 3.06377 13.67 3.00157 13.7242 2.86442C13.7529 2.79107 13.7561 2.71292 13.7338 2.63C13.6796 2.43863 13.56 2.37324 13.375 2.43385L10.9446 3.22325C10.8584 3.25194 10.8106 3.30936 10.801 3.39547L10.7867 3.55814C10.7707 3.68572 10.8265 3.74792 10.9542 3.74473C11.2476 3.74153 11.4565 3.65064 11.5809 3.47203C11.6638 3.34763 11.7786 3.295 11.9254 3.31415C12.2475 3.35241 12.5617 3.24716 12.8679 2.99838C12.9891 2.89951 13.1134 2.89632 13.241 2.98881ZM12.4804 4.50542C11.7276 4.65852 11.0403 4.94238 10.4183 5.35703L6.88275 7.93096C5.51445 9.65647 4.64053 11.5766 4.26098 13.6912C3.48593 18.0353 4.69634 21.7607 7.89223 24.8672C9.22544 26.159 11.0483 27.1079 13.3607 27.7139C15.3509 28.2338 17.3204 28.1636 19.2692 27.5033C20.4493 27.2036 21.6231 26.6518 22.7904 25.848C25.5015 23.8259 27.1505 21.2934 27.7373 18.2506C28.852 12.4904 25.9815 7.13676 20.5705 4.9695C20.0984 4.77813 19.9246 4.92963 20.049 5.424C20.3552 6.63442 20.5848 7.52429 21.0632 8.65337C22.5113 12.0566 23.8382 15.5284 25.0438 19.0687C24.323 19.1867 23.5958 19.3287 22.8622 19.4945C22.3805 19.6061 21.7028 19.8789 20.8289 20.3126C20.0123 20.7176 19.1511 20.984 18.2454 21.1116L18.4941 20.6666C18.555 20.5581 18.5883 20.4363 18.5911 20.312C18.594 20.1877 18.5663 20.0647 18.5104 19.954C18.4546 19.8432 18.3723 19.7481 18.2711 19.6772C18.1697 19.6062 18.0524 19.5615 17.9296 19.5471L16.2216 19.3367C18.4638 18.9603 20.7444 18.8742 23.0631 19.0783C23.229 19.0942 23.3262 19.0193 23.3549 18.8534C23.4091 18.5249 23.3454 18.0752 23.1636 17.5043C23.1094 17.3384 22.9945 17.265 22.8191 17.2841L15.4227 18.1118C15.2919 18.1246 15.1754 18.0879 15.0734 18.0018C15.0224 17.9572 15.0016 17.9205 15.0112 17.8918C15.0554 17.7624 15.1464 17.6456 15.2741 17.5543C15.4016 17.4631 15.5607 17.4009 15.7336 17.3751L22.7234 16.3081C23.2369 16.2284 23.3773 16.0116 23.1445 15.6575C23.103 15.5906 22.969 15.4917 22.7426 15.3609C22.5416 15.2429 22.3678 15.1871 22.2211 15.1934C20.9485 15.2317 19.4893 15.2413 18.3363 15.581C17.3635 15.868 16.3747 16.1375 15.3701 16.3896C15.347 16.3951 15.3232 16.3959 15.2999 16.3918C15.2765 16.3878 15.2543 16.379 15.2345 16.3659C15.2149 16.3529 15.1979 16.336 15.185 16.3161C15.1721 16.2964 15.1635 16.2741 15.1595 16.2507L15.1404 16.1264C15.1085 15.9255 15.1914 15.7962 15.3892 15.7388L21.5752 14.0405C21.7921 13.9831 21.8718 13.8459 21.8144 13.629L21.714 13.2702C21.6821 13.1522 21.6039 13.1012 21.4795 13.1171C19.6998 13.369 18.5499 13.6099 18.0301 13.8395C16.8627 14.3498 15.9123 14.7389 15.1786 15.0069C15.1595 15.0165 15.1435 15.0117 15.1308 14.9925L15.0447 14.8729C14.9713 14.7708 14.9921 14.6911 15.1069 14.6337L19.7142 12.299C20.0331 12.1363 20.0378 11.9656 19.7285 11.7871L19.5132 11.6627C19.2644 11.5192 19.0108 11.5128 18.7525 11.6436L15.3079 13.385C15.2985 13.3896 15.2883 13.3922 15.2779 13.3925C15.2676 13.3928 15.2572 13.3908 15.2476 13.3867C15.2381 13.3826 15.2295 13.3765 15.2226 13.3688C15.2156 13.361 15.2104 13.3519 15.2073 13.3419L15.1212 13.031C15.1053 12.9704 15.1244 12.9241 15.1786 12.8922C16.633 12.0439 18.0795 11.2161 19.518 10.4092C19.6264 10.3454 19.6934 10.2736 19.719 10.1939C19.7445 10.1142 19.7524 10.036 19.7429 9.95944C19.7174 9.78089 19.6152 9.69798 19.4366 9.71068C18.1289 9.8096 16.901 10.2242 15.7527 10.9546C16.8771 8.29934 16.1355 4.15139 12.4804 4.50542ZM13.5042 29.2496C13.5903 29.3644 13.7035 29.4346 13.8439 29.4601C13.8743 29.4659 13.906 29.4632 13.9355 29.4522C13.965 29.4413 13.9911 29.4225 14.0113 29.3979C14.1707 29.2129 14.0464 29.0902 13.6381 29.0296C13.6108 29.0249 13.5827 29.0286 13.5575 29.0402C13.5322 29.0517 13.5111 29.0705 13.4967 29.0942C13.4823 29.1179 13.4752 29.1453 13.4766 29.1731C13.4779 29.2008 13.4875 29.2274 13.5042 29.2496Z\" fill=\"#D7AF73\"/><path d=\"M18.9678 1.72577L21.6374 2.58216C21.5736 2.99679 21.4635 3.31893 21.3073 3.54858C21.7985 4.08442 22.4539 4.50064 23.2736 4.79727L23.1349 5.71584C20.6726 4.19764 17.987 3.4513 15.0782 3.47681C14.9124 3.48 14.8055 3.44652 14.7576 3.37634C14.6906 3.28385 14.6906 3.14511 14.7576 2.96012C15.016 2.86762 15.067 2.61087 14.9108 2.18985C14.748 2.10054 14.6571 1.98891 14.638 1.85495C14.6093 1.66677 14.6906 1.57587 14.8821 1.58225L18.9678 1.72577ZM16.3126 2.31903C15.8947 2.07343 15.6491 2.09736 15.5757 2.39079C15.5577 2.4556 15.5616 2.52466 15.5866 2.58763C15.6117 2.65059 15.6565 2.70407 15.7144 2.74004C15.9824 2.90271 16.204 2.86762 16.3795 2.63479C16.3975 2.61063 16.41 2.58291 16.4163 2.55343C16.4227 2.52395 16.4227 2.49334 16.4164 2.46359C16.4101 2.43384 16.3976 2.40561 16.3797 2.38071C16.3618 2.35581 16.3389 2.3348 16.3126 2.31903ZM16.8627 2.41471C16.8117 2.59651 16.9361 2.75918 17.2359 2.90271C17.2551 2.91277 17.2762 2.91865 17.298 2.91998C17.3196 2.9213 17.3416 2.91806 17.3622 2.91042C17.3829 2.90279 17.4018 2.89095 17.418 2.87563C17.4341 2.86031 17.4471 2.84184 17.456 2.82137C17.5899 2.51518 17.5612 2.30945 17.3699 2.2042C17.3238 2.17835 17.2724 2.1633 17.2196 2.16019C17.1668 2.15709 17.114 2.166 17.0651 2.18627C17.0163 2.20655 16.9727 2.23763 16.9377 2.27721C16.9026 2.31678 16.877 2.3638 16.8627 2.41471ZM18.6951 2.74004C18.7148 2.70807 18.724 2.6709 18.7214 2.63391C18.7189 2.59693 18.7046 2.56205 18.6808 2.53432C18.5914 2.42907 18.467 2.36847 18.3076 2.35251C18.2711 2.34918 18.2343 2.35298 18.1993 2.3637C18.1643 2.37443 18.132 2.39186 18.1039 2.41499C18.0759 2.43812 18.0528 2.4665 18.036 2.49847C18.0193 2.53045 18.0091 2.5654 18.0061 2.60129L17.9774 2.86922C17.9745 2.90137 17.9786 2.93376 17.9896 2.96413C18.0007 2.99449 18.0182 3.02206 18.041 3.04489C18.0638 3.06771 18.0914 3.08524 18.1218 3.09622C18.1521 3.1072 18.1845 3.11137 18.2167 3.10843C18.3953 3.09567 18.5547 2.97287 18.6951 2.74004ZM19.1783 2.74482C19.1442 2.75501 19.1139 2.77484 19.091 2.80201C19.068 2.82918 19.0535 2.86255 19.0489 2.89823C19.0444 2.93389 19.0502 2.97036 19.0654 3.00335C19.0808 3.03634 19.1049 3.0645 19.1352 3.0845C19.3489 3.21847 19.5116 3.2679 19.6232 3.23282C20.0315 3.10205 20.041 2.93779 19.652 2.74004C19.5371 2.67944 19.3792 2.68103 19.1783 2.74482ZM20.8671 3.35721C20.7491 3.06697 20.6072 2.98244 20.4413 3.10365C20.414 3.12351 20.391 3.14863 20.3735 3.17753C20.356 3.20644 20.3444 3.23855 20.3395 3.27198C20.3346 3.30541 20.3365 3.33948 20.3448 3.37218C20.3533 3.4049 20.3682 3.43559 20.3887 3.46246C20.5067 3.61556 20.6391 3.65383 20.7858 3.57728C20.8247 3.55767 20.8547 3.52407 20.8697 3.48324C20.8848 3.44241 20.8839 3.39738 20.8671 3.35721Z\" fill=\"#F4DEBA\"/><path d=\"M14.9108 2.18983C15.067 2.61085 15.016 2.8676 14.7576 2.9601C14.5631 2.94095 14.4036 2.90109 14.2792 2.84048C14.107 2.75756 14.0639 2.63317 14.15 2.46732C14.2457 2.28551 14.4993 2.19302 14.9108 2.18983Z\" fill=\"#C29A5A\"/><path d=\"M16.3126 2.31902C16.3389 2.33478 16.3618 2.3558 16.3797 2.3807C16.3976 2.4056 16.4101 2.43383 16.4164 2.46358C16.4227 2.49333 16.4227 2.52393 16.4163 2.55342C16.41 2.58291 16.3975 2.61062 16.3795 2.63477C16.204 2.86761 15.9824 2.9027 15.7144 2.74003C15.6565 2.70406 15.6117 2.65059 15.5866 2.58762C15.5616 2.52466 15.5577 2.45559 15.5757 2.39078C15.6491 2.09734 15.8947 2.07342 16.3126 2.31902Z\" fill=\"#C29A5A\"/><path d=\"M16.8627 2.41469C16.877 2.36379 16.9026 2.31676 16.9376 2.2772C16.9727 2.23762 17.0163 2.20653 17.0651 2.18626C17.114 2.16599 17.1668 2.15707 17.2196 2.16018C17.2723 2.16329 17.3237 2.17834 17.3698 2.20419C17.5612 2.30944 17.5899 2.51516 17.4559 2.82136C17.447 2.84183 17.4341 2.86029 17.4179 2.87562C17.4018 2.89094 17.3828 2.90278 17.3622 2.91041C17.3416 2.91803 17.3196 2.92129 17.2979 2.91996C17.2762 2.91864 17.2551 2.91275 17.2359 2.90269C16.9361 2.75916 16.8117 2.5965 16.8627 2.41469Z\" fill=\"#C29A5A\"/><path d=\"M13.241 2.98883C13.1134 2.89634 12.9891 2.89952 12.8679 2.9984C12.5617 3.24718 12.2475 3.35243 11.9254 3.31415C11.7786 3.29502 11.6638 3.34765 11.5809 3.47204C11.4565 3.65065 11.2476 3.74155 10.9542 3.74474C10.8266 3.74793 10.7707 3.68574 10.7867 3.55815L10.801 3.39549C10.8106 3.30937 10.8585 3.25196 10.9446 3.22325L13.375 2.43385C13.56 2.37325 13.6796 2.43864 13.7338 2.63001C13.7562 2.71294 13.753 2.79108 13.7242 2.86444C13.67 3.00159 13.5695 3.06378 13.4229 3.05102C13.3591 3.04784 13.2985 3.0271 13.241 2.98883Z\" fill=\"#C29A5A\"/><path d=\"M18.6951 2.74003C18.5547 2.97287 18.3953 3.09566 18.2167 3.10843C18.1845 3.11136 18.1521 3.10719 18.1217 3.09621C18.0914 3.08524 18.0638 3.06771 18.0409 3.04488C18.0182 3.02205 18.0007 2.99448 17.9896 2.96412C17.9786 2.93376 17.9745 2.90136 17.9774 2.86921L18.0061 2.60129C18.0091 2.56539 18.0193 2.53044 18.036 2.49847C18.0528 2.46649 18.0759 2.43811 18.1039 2.41499C18.132 2.39185 18.1643 2.37442 18.1993 2.3637C18.2343 2.35297 18.2711 2.34917 18.3076 2.35251C18.467 2.36845 18.5914 2.42906 18.6808 2.53431C18.7046 2.56204 18.7189 2.59692 18.7214 2.6339C18.724 2.67089 18.7148 2.70806 18.6951 2.74003Z\" fill=\"#C29A5A\"/><path d=\"M19.1783 2.74483C19.3792 2.68104 19.5371 2.67945 19.652 2.74005C20.041 2.93779 20.0314 3.10205 19.6233 3.23282C19.5116 3.26791 19.3489 3.21847 19.1353 3.08451C19.1049 3.0645 19.0808 3.03635 19.0654 3.00335C19.0502 2.97035 19.0444 2.93388 19.049 2.89822C19.0535 2.86256 19.0681 2.82919 19.0909 2.80202C19.1139 2.77484 19.1442 2.755 19.1783 2.74483Z\" fill=\"#C29A5A\"/><path d=\"M25.3021 27.2354C25.4904 26.8463 25.5366 26.4906 25.4408 26.1686C25.3643 25.9165 25.283 25.9165 25.1969 26.1686C25.0948 26.4715 24.897 26.6295 24.6037 26.6422C24.4473 26.6518 24.3293 26.7235 24.2496 26.8575L24.1013 27.1159C24.0088 27.2785 23.8716 27.3375 23.6899 27.2928C23.6069 27.2737 23.532 27.237 23.4649 27.1828C23.4367 27.1589 23.4152 27.1281 23.4023 27.0935C23.3894 27.0588 23.3856 27.0214 23.3913 26.9849C23.3971 26.9483 23.4122 26.9139 23.4352 26.8848C23.4581 26.8558 23.4882 26.8332 23.5224 26.8192C24.2273 26.5385 24.7934 26.0633 25.2208 25.3935C25.2049 25.5625 25.2926 25.671 25.484 25.7188C25.5802 25.7424 25.6815 25.7341 25.7722 25.6953C25.8629 25.6564 25.9381 25.5891 25.9863 25.5035C26.2382 25.0538 26.578 24.6552 27.0054 24.3075C27.1202 24.215 27.2142 24.1049 27.2876 23.9773L28.1392 22.5038C28.1576 22.4715 28.1666 22.4346 28.1649 22.3975C28.1631 22.3602 28.1509 22.3244 28.1295 22.2945C28.1082 22.2645 28.0788 22.2416 28.0448 22.2287C28.0107 22.2157 27.9737 22.2133 27.9383 22.2216C27.5779 22.2917 27.4152 22.5038 27.4503 22.8578C27.4663 22.995 27.412 23.0954 27.2876 23.1593L27.0054 23.3028C26.8618 23.3729 26.7741 23.4861 26.7422 23.6425C26.688 23.9167 26.5445 24.1385 26.3116 24.3075C26.1904 24.3936 26.1203 24.5116 26.1011 24.6615C26.0533 25.0219 25.8619 25.1942 25.527 25.1782L25.0869 24.5658C29.474 19.8964 29.6988 12.7152 25.4935 7.86876C25.1522 7.47964 24.366 6.762 23.1349 5.71584L23.2736 4.79727C23.4458 4.96631 23.6643 5.08751 23.929 5.16087C24.0917 5.20871 24.1922 5.31556 24.2305 5.48141C24.2942 5.77804 24.4728 5.95984 24.7663 6.02682C24.9225 6.0619 25.0374 6.15121 25.1108 6.29474L25.326 6.72053C25.4408 6.9438 25.5605 6.94699 25.6849 6.73011L25.8236 6.48611C25.9256 6.31069 25.8778 6.19906 25.6801 6.15121C25.2878 6.05553 25.047 5.87053 24.9576 5.59623C24.9066 5.43357 24.7966 5.34108 24.6276 5.31875C24.4744 5.29961 24.3389 5.19914 24.2209 5.01734C24.1348 4.8802 24.0168 4.77813 23.8668 4.71115L21.3073 3.54857C21.4635 3.31893 21.5737 2.99679 21.6374 2.58215C23.5065 3.47522 25.1905 4.64577 26.6896 6.0938C27.2589 6.63921 27.6225 7.43817 28.1966 8.08884C28.4614 8.39184 28.6463 8.66454 28.7516 8.90694C29.8456 11.4043 30.466 13.4823 30.6127 15.1408C30.7785 16.9908 30.4102 19.1309 29.5075 21.5613C29.3001 22.1194 28.9143 22.826 28.3497 23.6808C27.2158 25.4126 26.747 26.2738 25.3021 27.2354ZM26.4839 7.61041C26.5017 7.61396 26.5202 7.61367 26.5379 7.60958C26.5556 7.60548 26.5721 7.59768 26.5863 7.58672C26.6005 7.57576 26.6119 7.56192 26.6199 7.54616C26.6278 7.53042 26.632 7.51315 26.6322 7.49558C26.6385 7.26595 26.5509 7.0969 26.369 6.98846C26.3406 6.9716 26.3086 6.962 26.2756 6.96049C26.2426 6.95898 26.2098 6.96562 26.18 6.9798C26.1502 6.99398 26.1244 7.01529 26.1048 7.04183C26.0852 7.06837 26.0724 7.09934 26.0676 7.13198C26.0294 7.38076 26.1681 7.54024 26.4839 7.61041ZM26.6609 7.85919C26.5811 7.84644 26.5509 7.87992 26.57 7.95966C26.637 8.23396 26.7773 8.43171 26.991 8.55291C27.1154 8.62308 27.2461 8.58959 27.3832 8.45244C27.4082 8.4261 27.427 8.39464 27.4384 8.36027C27.4499 8.32591 27.4537 8.28945 27.4496 8.25345C27.4456 8.21746 27.4336 8.18278 27.4147 8.15188C27.3958 8.12096 27.3704 8.09455 27.3402 8.07448C27.1776 7.96923 26.9512 7.89747 26.6609 7.85919ZM27.9814 9.17964C27.9814 9.10986 27.9536 9.04292 27.9043 8.99358C27.8549 8.94423 27.788 8.91651 27.7182 8.91651C27.6484 8.91651 27.5815 8.94423 27.5321 8.99358C27.4827 9.04292 27.4551 9.10986 27.4551 9.17964C27.4551 9.24943 27.4827 9.31637 27.5321 9.36571C27.5815 9.41507 27.6484 9.44274 27.7182 9.44274C27.788 9.44274 27.8549 9.41507 27.9043 9.36571C27.9536 9.31637 27.9814 9.24943 27.9814 9.17964ZM28.3353 10.8589C28.3609 10.9195 28.4088 11.1029 28.4789 11.4091C28.5044 11.5272 28.5411 11.6164 28.5889 11.677C28.6782 11.7886 28.7755 11.8221 28.8808 11.7775C28.9828 11.7328 29.0259 11.6404 29.01 11.5001C29.0004 11.4234 28.9637 11.3341 28.8999 11.2321C28.7308 10.9673 28.6336 10.8047 28.6081 10.7441C28.5825 10.6803 28.5347 10.4953 28.4646 10.1891C28.439 10.0711 28.4024 9.98344 28.3545 9.92603C28.2652 9.81431 28.1679 9.7793 28.0627 9.82071C27.9606 9.86542 27.9176 9.95784 27.9335 10.0983C27.9399 10.1748 27.9766 10.2641 28.0435 10.3661C28.2094 10.6309 28.3066 10.7951 28.3353 10.8589ZM29.3877 12.4825C29.3899 12.4115 29.3543 12.3422 29.2887 12.2899C29.223 12.2376 29.1326 12.2064 29.0375 12.2034C28.9424 12.2005 28.8503 12.2258 28.7815 12.2739C28.7127 12.322 28.6727 12.3889 28.6704 12.46C28.6682 12.5309 28.7038 12.6003 28.7695 12.6526C28.8352 12.7049 28.9256 12.736 29.0206 12.739C29.1158 12.7419 29.2079 12.7166 29.2767 12.6685C29.3455 12.6204 29.3854 12.5535 29.3877 12.4825ZM29.5601 13.5429C29.5601 13.5039 29.5525 13.4653 29.5375 13.4294C29.5226 13.3934 29.5008 13.3607 29.4732 13.3332C29.4457 13.3056 29.413 13.2838 29.377 13.2688C29.341 13.2539 29.3025 13.2462 29.2635 13.2462C29.2246 13.2462 29.186 13.2539 29.15 13.2688C29.114 13.2838 29.0813 13.3056 29.0537 13.3332C29.0262 13.3607 29.0043 13.3934 28.9895 13.4294C28.9746 13.4653 28.9669 13.5039 28.9669 13.5429C28.9669 13.5818 28.9746 13.6204 28.9895 13.6564C29.0043 13.6924 29.0262 13.7251 29.0537 13.7527C29.0813 13.7801 29.114 13.802 29.15 13.8169C29.186 13.8318 29.2246 13.8395 29.2635 13.8395C29.3422 13.8395 29.4176 13.8083 29.4732 13.7527C29.5288 13.697 29.5601 13.6216 29.5601 13.5429ZM29.3879 14.428C29.1869 14.5428 29.0721 14.6592 29.0434 14.7772C28.9956 14.9718 29.0705 15.0723 29.2683 15.0786C29.5585 15.085 29.7403 14.9798 29.8137 14.7628C29.8296 14.715 29.82 14.648 29.7849 14.5619C29.7499 14.4822 29.7132 14.4328 29.6749 14.4137C29.6294 14.3917 29.5792 14.3816 29.529 14.3841C29.4788 14.3865 29.4303 14.4017 29.3879 14.428ZM29.4071 15.6145C29.0339 15.7612 29.0387 15.9287 29.4214 16.1168C29.4783 16.1445 29.5427 16.1529 29.6048 16.1409C29.6669 16.1288 29.7235 16.0969 29.7658 16.0498C29.903 15.8936 29.8759 15.7564 29.6845 15.6384C29.6444 15.6131 29.5984 15.5977 29.5501 15.5935C29.5019 15.5894 29.4529 15.5965 29.4071 15.6145ZM29.0482 17.3081C29.0355 17.4453 29.0961 17.5059 29.23 17.4899L29.6319 17.4469C29.6723 17.4416 29.7112 17.4283 29.7464 17.4078C29.7816 17.3873 29.8123 17.36 29.8368 17.3274C29.8613 17.295 29.8791 17.2579 29.889 17.2184C29.8991 17.1789 29.9011 17.1379 29.8951 17.0976C29.8727 16.9573 29.7802 16.8249 29.6175 16.7005C29.5867 16.6767 29.5514 16.6595 29.5137 16.6497C29.476 16.64 29.4365 16.6379 29.3977 16.6438C29.359 16.6495 29.3216 16.6631 29.2879 16.6835C29.2541 16.7039 29.2248 16.7308 29.2013 16.7627C29.1184 16.8807 29.0674 17.0625 29.0482 17.3081ZM29.0339 18.0688C28.9992 18.1034 28.975 18.1472 28.9642 18.195C28.9534 18.2429 28.9565 18.2928 28.9731 18.339C28.9896 18.3851 29.019 18.4256 29.0577 18.4557C29.0965 18.4858 29.1429 18.5043 29.1917 18.5089C29.332 18.5217 29.4629 18.4739 29.584 18.3654C29.7467 18.2282 29.7291 18.1214 29.5314 18.0449C29.3113 17.9556 29.1455 17.9636 29.0339 18.0688ZM28.5729 20.8053C28.6024 20.8265 28.6364 20.8411 28.6728 20.8483C28.7091 20.8554 28.747 20.855 28.7846 20.847C28.8221 20.8389 28.8584 20.8234 28.8914 20.8014C28.9244 20.7794 28.9534 20.7513 28.9769 20.7186C29.0004 20.6859 29.0178 20.6494 29.0281 20.6111C29.0385 20.5728 29.0416 20.5335 29.0373 20.4953C29.0329 20.4571 29.0213 20.421 29.0029 20.3889C28.9846 20.3567 28.9599 20.3292 28.9303 20.308C28.9007 20.2867 28.8667 20.2721 28.8304 20.2649C28.7942 20.2578 28.7561 20.2583 28.7186 20.2663C28.6811 20.2744 28.6448 20.2898 28.6118 20.3118C28.5788 20.3338 28.5497 20.362 28.5262 20.3946C28.5028 20.4273 28.4854 20.4638 28.475 20.5021C28.4647 20.5404 28.4616 20.5798 28.4659 20.6179C28.4702 20.656 28.4819 20.6922 28.5002 20.7243C28.5186 20.7565 28.5433 20.784 28.5729 20.8053ZM28.5203 21.382C28.4776 21.3334 28.4118 21.3085 28.3371 21.3131C28.2624 21.3177 28.185 21.3513 28.122 21.4064C28.059 21.4616 28.0155 21.5338 28.0011 21.6073C27.9867 21.6807 28.0025 21.7493 28.0452 21.7979C28.0878 21.8467 28.1537 21.8714 28.2283 21.8668C28.3031 21.8623 28.3804 21.8287 28.4434 21.7736C28.5064 21.7184 28.5499 21.6462 28.5643 21.5727C28.5787 21.4993 28.5629 21.4307 28.5203 21.382Z\" fill=\"#E8C98B\"/><path d=\"M20.8671 3.3572C20.8839 3.39738 20.8848 3.4424 20.8698 3.48323C20.8547 3.52406 20.8247 3.55766 20.7858 3.57728C20.6391 3.65383 20.5067 3.61555 20.3887 3.46246C20.3682 3.43559 20.3533 3.40489 20.3449 3.37218C20.3365 3.33947 20.3346 3.30539 20.3395 3.27197C20.3444 3.23854 20.356 3.20643 20.3735 3.17753C20.3909 3.14861 20.414 3.12349 20.4413 3.10363C20.6072 2.98243 20.7491 3.06696 20.8671 3.3572Z\" fill=\"#C29A5A\"/><path d=\"M23.2736 4.79727C22.4539 4.50064 21.7985 4.08441 21.3073 3.54857L23.8668 4.71115C24.0168 4.77812 24.1348 4.8802 24.2209 5.01734C24.3389 5.19914 24.4745 5.29961 24.6276 5.31875C24.7966 5.34108 24.9066 5.43357 24.9577 5.59623C25.047 5.87053 25.2878 6.05553 25.6801 6.15121C25.8778 6.19906 25.9257 6.31068 25.8236 6.48611L25.6849 6.73011C25.5605 6.94699 25.4409 6.9438 25.326 6.72053L25.1108 6.29474C25.0374 6.15121 24.9226 6.0619 24.7663 6.02682C24.4729 5.95984 24.2942 5.77804 24.2305 5.48141C24.1922 5.31555 24.0917 5.20871 23.929 5.16087C23.6643 5.08751 23.4458 4.96631 23.2736 4.79727Z\" fill=\"#C29A5A\"/><path d=\"M15.7528 10.9546C15.7305 11.1619 15.6826 11.3023 15.6092 11.3756C15.2393 11.7392 15.0686 11.6627 15.0973 11.146C15.1132 10.8366 15.0112 10.4171 14.7912 9.88772C14.5774 7.93893 13.8072 6.14484 12.4803 4.50544C16.1355 4.1514 16.8771 8.29935 15.7528 10.9546Z\" fill=\"#E5BC7F\"/><path d=\"M6.73923 4.12749C4.68199 6.36652 3.14306 8.74111 2.12242 11.2512C1.89277 12.2113 1.72053 13.1474 1.60571 14.0596C1.11134 17.9349 1.97091 21.4577 4.18443 24.6281L6.67702 27.8287C4.60875 26.1984 3.00425 24.0543 2.02371 21.6105C1.04316 19.1668 0.720874 16.5087 1.08901 13.9017C1.6324 10.0352 3.65844 6.53041 6.73923 4.12749Z\" fill=\"#9E793E\"/><path d=\"M12.4803 4.50543C13.8071 6.14483 14.5774 7.93893 14.7911 9.88772C14.689 10.9498 14.579 11.921 14.461 12.8013C14.3462 13.6402 14.268 14.4838 14.2265 15.3322C14.2233 15.3992 14.2058 15.4582 14.1739 15.5092C14.1357 15.5635 14.091 15.6129 14.04 15.6575C13.9252 15.7596 13.8726 15.8872 13.8821 16.0403C13.8981 16.4358 13.8438 16.8201 13.7194 17.1933C13.8438 12.8635 12.4134 9.24185 10.4183 5.35703C11.0403 4.94239 11.7276 4.65852 12.4803 4.50543Z\" fill=\"#EBD1B0\"/><path d=\"M22.7904 25.848L21.5657 23.1209C22.7649 23.188 23.7281 22.3443 24.4553 20.5901C24.9481 19.4036 25.7662 20.1116 26.3403 19.3941C26.4584 19.2473 26.4345 19.1277 26.2686 19.0352C25.889 18.8343 25.4808 18.8455 25.0438 19.0687C23.8382 15.5284 22.5113 12.0566 21.0633 8.65337C20.5849 7.52429 20.3552 6.63442 20.049 5.424C19.9246 4.92963 20.0984 4.77813 20.5705 4.9695C25.9816 7.13676 28.852 12.4904 27.7373 18.2506C27.1505 21.2934 25.5015 23.8259 22.7904 25.848Z\" fill=\"#E5BC7F\"/><path d=\"M10.4184 5.35704C12.4134 9.24186 13.8439 12.8635 13.7194 17.1933L13.509 19.1883C13.4866 19.4052 13.5855 19.5025 13.8056 19.4802L14.2984 19.4228C14.4674 19.4036 14.5535 19.4802 14.5567 19.6524L14.5806 21.4609C12.9444 21.5151 11.3401 21.421 9.76764 21.1785C9.6146 21.1562 9.49658 21.102 9.41366 21.0159C9.29243 20.8915 9.22704 20.764 9.21748 20.6331C9.10585 20.4259 9.05162 20.2473 9.05481 20.0973C9.058 19.9347 9.14092 19.8518 9.30359 19.8486L11.9876 19.7816C12.1598 19.7752 12.2618 19.689 12.2938 19.5232C12.3544 19.2298 12.3337 18.9236 12.2315 18.6046C11.9924 16.2571 11.2077 13.9416 9.87766 11.6579C9.74373 11.425 9.6082 11.3278 9.47107 11.366C9.30838 11.1396 9.11541 11.0296 8.89214 11.036C8.71354 11.0392 8.54289 11.1364 8.38023 11.3278C8.22076 11.5192 8.07244 11.7281 7.9353 11.9545C7.83004 12.1364 7.71522 12.1427 7.59083 11.9737C7.39946 11.7026 7.29101 11.3916 7.2655 11.0408C6.76794 10.6134 6.43304 10.1015 6.2608 9.50504C6.21934 9.3519 6.24486 9.20996 6.33736 9.0792C6.61165 8.69327 6.79345 8.31053 6.88276 7.93097L10.4184 5.35704Z\" fill=\"#F9E9D3\"/><path d=\"M26.4838 7.61041C26.1681 7.54024 26.0294 7.38076 26.0676 7.13198C26.0724 7.09933 26.0852 7.06838 26.1047 7.04184C26.1244 7.0153 26.1502 6.99399 26.18 6.9798C26.2098 6.96561 26.2426 6.95899 26.2756 6.96049C26.3085 6.962 26.3406 6.97161 26.369 6.98845C26.5508 7.0969 26.6385 7.26594 26.6322 7.49559C26.6319 7.51315 26.6278 7.53041 26.6198 7.54617C26.6118 7.56191 26.6005 7.57576 26.5862 7.58672C26.5721 7.59768 26.5556 7.60548 26.5379 7.60957C26.5202 7.61367 26.5017 7.61395 26.4838 7.61041Z\" fill=\"#9E793E\"/><path d=\"M26.6609 7.85918C26.9511 7.89745 27.1776 7.96922 27.3402 8.07447C27.3703 8.09454 27.3958 8.12095 27.4147 8.15187C27.4336 8.18278 27.4455 8.21744 27.4496 8.25344C27.4537 8.28944 27.4499 8.3259 27.4385 8.36027C27.427 8.39464 27.4082 8.42609 27.3832 8.45243C27.2461 8.58957 27.1154 8.62307 26.991 8.5529C26.7773 8.4317 26.637 8.23395 26.57 7.95966C26.5509 7.87991 26.5812 7.84642 26.6609 7.85918Z\" fill=\"#9E793E\"/><path d=\"M6.88273 7.93094C6.79342 8.31049 6.61161 8.69323 6.33731 9.07916C6.24482 9.20992 6.21931 9.35186 6.26077 9.50493C6.433 10.1014 6.7679 10.6133 7.26546 11.0407C6.80936 11.0695 6.65467 11.2528 6.80139 11.5909C7.17138 12.4361 7.06611 13.0772 6.48562 13.5142C6.37081 13.6003 6.30702 13.7151 6.29426 13.8586L5.78713 19.1644C5.77951 19.2397 5.78745 19.3159 5.81049 19.3883C5.83352 19.4607 5.87116 19.5278 5.92109 19.5854L6.79661 20.6331L8.60505 22.8004C8.71031 22.928 8.84427 22.9934 9.00693 22.9966L11.5043 23.054L13.3606 27.7139C11.0482 27.1079 9.22542 26.159 7.8922 24.8672C4.69632 21.7607 3.4859 18.0353 4.26095 13.6912C4.6405 11.5766 5.51442 9.65646 6.88273 7.93094Z\" fill=\"#E8C98B\"/><path d=\"M27.7182 9.44282C27.8635 9.44282 27.9814 9.32498 27.9814 9.17965C27.9814 9.03433 27.8635 8.91652 27.7182 8.91652C27.5729 8.91652 27.455 9.03433 27.455 9.17965C27.455 9.32498 27.5729 9.44282 27.7182 9.44282Z\" fill=\"#9E793E\"/><path d=\"M16.2216 19.3367C15.8133 19.2664 15.4832 19.2983 15.2312 19.4323C15.0367 19.5344 14.9522 19.6938 14.9777 19.9107L15.1116 21.1211C15.1308 21.2902 15.2264 21.3763 15.3987 21.3795L16.3029 21.3891C15.7989 21.5326 15.2248 21.5565 14.5806 21.4608L14.5567 19.6524C14.5535 19.4802 14.4674 19.4036 14.2983 19.4228L13.8055 19.4802C13.5855 19.5025 13.4866 19.4052 13.5089 19.1883L13.7194 17.1932C13.8438 16.8201 13.8981 16.4358 13.8821 16.0403C13.8725 15.8871 13.9252 15.7596 14.04 15.6575C14.091 15.6129 14.1357 15.5634 14.1739 15.5092C14.2058 15.4582 14.2233 15.3991 14.2265 15.3322C14.268 14.4838 14.3461 13.6402 14.461 12.8013C14.579 11.921 14.689 10.9498 14.7911 9.88771C15.0112 10.4171 15.1132 10.8366 15.0973 11.146C15.0686 11.6627 15.2392 11.7392 15.6092 11.3756C15.6825 11.3022 15.7304 11.1619 15.7527 10.9546C16.901 10.2242 18.1289 9.8096 19.4366 9.71068C19.6152 9.69797 19.7173 9.78089 19.7428 9.95943C19.7524 10.036 19.7444 10.1142 19.7189 10.1939C19.6933 10.2736 19.6264 10.3454 19.5179 10.4092C18.0795 11.2161 16.633 12.0439 15.1786 12.8922C15.1244 12.9241 15.1053 12.9703 15.1212 13.031L15.2073 13.3419C15.2104 13.3519 15.2156 13.361 15.2226 13.3687C15.2295 13.3765 15.2381 13.3826 15.2476 13.3867C15.2572 13.3908 15.2675 13.3927 15.2779 13.3925C15.2883 13.3922 15.2985 13.3896 15.3078 13.385L18.7525 11.6436C19.0108 11.5127 19.2644 11.5191 19.5132 11.6627L19.7285 11.7871C20.0378 11.9656 20.033 12.1363 19.7141 12.299L15.1069 14.6337C14.9921 14.6911 14.9713 14.7708 15.0447 14.8729L15.1308 14.9925C15.1435 15.0117 15.1595 15.0165 15.1786 15.0069C15.9122 14.7389 16.8627 14.3498 18.03 13.8395C18.5499 13.6099 19.6997 13.369 21.4795 13.1171C21.6038 13.1012 21.6821 13.1522 21.714 13.2702L21.8144 13.629C21.8718 13.8459 21.7921 13.9831 21.5751 14.0405L15.3892 15.7388C15.1914 15.7962 15.1085 15.9255 15.1403 16.1264L15.1595 16.2507C15.1635 16.2741 15.1721 16.2964 15.185 16.3161C15.1979 16.336 15.2148 16.3529 15.2345 16.3659C15.2543 16.379 15.2765 16.3878 15.2998 16.3918C15.3231 16.3959 15.347 16.3951 15.37 16.3895C16.3747 16.1375 17.3635 15.868 18.3363 15.581C19.4892 15.2413 20.9484 15.2317 22.2211 15.1934C22.3678 15.1871 22.5416 15.2429 22.7426 15.3609C22.969 15.4917 23.1029 15.5906 23.1445 15.6575C23.3772 16.0116 23.2369 16.2284 22.7234 16.3081L15.7336 17.3751C15.5607 17.4009 15.4016 17.4631 15.274 17.5543C15.1464 17.6455 15.0554 17.7624 15.0112 17.8918C15.0016 17.9205 15.0224 17.9572 15.0734 18.0018C15.1754 18.0879 15.2918 18.1246 15.4227 18.1118L22.8191 17.2841C22.9945 17.265 23.1093 17.3383 23.1636 17.5043C23.3454 18.0752 23.4091 18.5249 23.3549 18.8534C23.3262 19.0193 23.229 19.0942 23.063 19.0783C20.7443 18.8742 18.4638 18.9603 16.2216 19.3367Z\" fill=\"#C29A5A\"/><path d=\"M28.6081 10.7441C28.6336 10.8047 28.7308 10.9673 28.8998 11.2321C28.9637 11.3341 29.0004 11.4234 29.01 11.5C29.0259 11.6404 28.9829 11.7328 28.8807 11.7775C28.7755 11.8221 28.6782 11.7886 28.5889 11.677C28.5411 11.6164 28.5044 11.5272 28.4789 11.4091C28.4087 11.1029 28.3608 10.9195 28.3353 10.8589C28.3066 10.7951 28.2094 10.6309 28.0435 10.3661C27.9766 10.2641 27.9398 10.1748 27.9334 10.0983C27.9175 9.95783 27.9606 9.86541 28.0627 9.8207C28.1679 9.77929 28.2652 9.8143 28.3545 9.92602C28.4023 9.98343 28.439 10.0711 28.4646 10.1891C28.5347 10.4953 28.5826 10.6803 28.6081 10.7441Z\" fill=\"#C29A5A\"/><path d=\"M4.18442 24.628C1.97091 21.4577 1.11134 17.9349 1.60571 14.0596C1.72054 13.1474 1.89277 12.2113 2.12241 11.2512L2.86875 10.1078C2.97721 9.94193 3.07608 9.94833 3.16538 10.127L3.44287 10.6724C3.50666 10.8031 3.61032 10.8605 3.75385 10.8446C3.80807 10.8382 3.85751 10.8238 3.90216 10.8015C4.03292 10.7345 4.08396 10.6293 4.05526 10.4857C3.98508 10.1222 4.05685 9.92762 4.27054 9.90212C4.347 9.89271 4.42429 9.90391 4.49503 9.93459C4.56576 9.96518 4.6276 10.0143 4.67461 10.0772C4.72163 10.14 4.75227 10.2145 4.76362 10.2936C4.77496 10.3727 4.76663 10.4536 4.7394 10.5288C3.82401 12.9912 3.51145 15.5236 3.80169 18.1262C4.00582 19.9666 4.85582 21.8739 6.3517 23.8482C6.46014 23.9917 6.5032 24.1033 6.48088 24.1831C6.47769 24.1959 6.40432 24.2437 6.26079 24.3266C6.1396 24.3936 6.02477 24.384 5.91633 24.2979C5.74729 24.1576 5.59737 23.9981 5.46661 23.8195C5.34859 23.66 5.24015 23.5675 5.14128 23.542C5.01689 23.5133 4.90366 23.5276 4.8016 23.585C4.60066 23.6999 4.58153 23.8386 4.74419 24.0013L5.02168 24.2788C5.09822 24.3585 5.11736 24.4494 5.07909 24.5514C5.05994 24.6056 5.02008 24.652 4.95947 24.6903C4.90525 24.7253 4.84625 24.7381 4.78246 24.7285L4.18442 24.628ZM3.5529 11.5527C3.5529 11.4765 3.52266 11.4035 3.46883 11.3496C3.41499 11.2958 3.34199 11.2656 3.26586 11.2656C3.18972 11.2656 3.11671 11.2958 3.06287 11.3496C3.00904 11.4035 2.9788 11.4765 2.9788 11.5527C2.9788 11.6288 3.00904 11.7018 3.06287 11.7557C3.11671 11.8094 3.18972 11.8397 3.26586 11.8397C3.34199 11.8397 3.41499 11.8094 3.46883 11.7557C3.52266 11.7018 3.5529 11.6288 3.5529 11.5527ZM3.21322 12.6196C3.22067 12.5809 3.22282 12.5442 3.21948 12.5126C3.21615 12.4808 3.20745 12.4552 3.19409 12.4377C3.16858 12.4058 3.12233 12.3723 3.05534 12.3372C2.94371 12.2798 2.86078 12.3085 2.80656 12.4233C2.69493 12.6626 2.68377 12.8747 2.77307 13.0597C2.78554 13.0856 2.80466 13.1078 2.82847 13.1239C2.85229 13.14 2.87995 13.1495 2.90864 13.1514C2.93733 13.1534 2.96602 13.1477 2.99178 13.135C3.01756 13.1222 3.03949 13.1028 3.05534 13.0788C3.12233 12.98 3.17495 12.8268 3.21322 12.6196ZM2.39034 13.9208C2.46369 14.1314 2.66303 14.1951 2.98837 14.1122C3.01561 14.1058 3.04058 14.092 3.06056 14.0725C3.08053 14.0528 3.09474 14.0281 3.10165 14.0009C3.10856 13.9738 3.10789 13.9453 3.09972 13.9186C3.09156 13.8918 3.07621 13.8678 3.05534 13.8491C2.85122 13.6705 2.67101 13.6083 2.51472 13.6625C2.38714 13.7072 2.34568 13.7933 2.39034 13.9208ZM2.25159 14.9495C2.26116 15.1121 2.34728 15.2158 2.50994 15.2604C2.55835 15.275 2.60986 15.2758 2.6587 15.2628C2.70755 15.2498 2.7518 15.2234 2.78654 15.1867C2.82129 15.1499 2.84513 15.1043 2.85543 15.0548C2.86572 15.0054 2.86205 14.954 2.84484 14.9064C2.80656 14.7852 2.7029 14.7134 2.53386 14.6911C2.33611 14.6656 2.24202 14.7517 2.25159 14.9495ZM2.25159 16.069L2.22767 16.3082C2.21491 16.4358 2.27391 16.5028 2.40469 16.5092C2.48762 16.5123 2.553 16.5044 2.60084 16.4852C2.7348 16.4247 2.77786 16.3257 2.73002 16.1886C2.67898 16.0387 2.5833 15.951 2.44296 15.9255C2.42086 15.9214 2.39815 15.9219 2.37626 15.9271C2.35438 15.9321 2.33381 15.9418 2.31582 15.9553C2.29785 15.9688 2.28285 15.9859 2.27179 16.0054C2.26074 16.0249 2.25386 16.0466 2.25159 16.069ZM2.98837 17.3703C3.00229 17.3624 3.01385 17.3509 3.0219 17.337C3.02996 17.3231 3.03419 17.3074 3.03419 17.2914C3.03419 17.2753 3.02996 17.2596 3.0219 17.2457C3.01385 17.2319 3.00229 17.2203 2.98837 17.2124C2.79062 17.104 2.60084 17.0673 2.41904 17.1024C2.32016 17.1183 2.26116 17.1757 2.24202 17.2746C2.23245 17.3192 2.23245 17.3608 2.24202 17.399C2.28029 17.533 2.36801 17.5856 2.50516 17.5569C2.69972 17.5122 2.86078 17.4501 2.98837 17.3703ZM3.27542 19.6428C3.27542 19.6089 3.26874 19.5753 3.25576 19.544C3.24277 19.5127 3.22374 19.4841 3.19975 19.4601C3.17577 19.4361 3.14729 19.4171 3.11594 19.4041C3.08459 19.3912 3.05099 19.3845 3.01707 19.3845C2.98314 19.3845 2.94954 19.3912 2.9182 19.4041C2.88686 19.4171 2.85838 19.4361 2.83439 19.4601C2.8104 19.4841 2.79137 19.5127 2.77838 19.544C2.7654 19.5753 2.75872 19.6089 2.75872 19.6428C2.75872 19.7113 2.78594 19.777 2.83439 19.8255C2.88284 19.874 2.94856 19.9012 3.01707 19.9012C3.08559 19.9012 3.1513 19.874 3.19975 19.8255C3.2482 19.777 3.27542 19.7113 3.27542 19.6428ZM4.21792 22.8818L4.25141 23.1209C4.25819 23.1635 4.27785 23.2029 4.30773 23.2339C4.3376 23.2648 4.37626 23.286 4.4185 23.2943C4.46073 23.3027 4.5045 23.2979 4.54392 23.2806C4.58333 23.2632 4.61649 23.2343 4.63894 23.1976C4.8016 22.9232 4.74738 22.7191 4.47626 22.5851C4.32955 22.5118 4.23866 22.3954 4.20357 22.2359C4.12383 21.8723 3.95957 21.5709 3.71079 21.3317C3.58958 21.2168 3.5529 21.0781 3.60075 20.9155C3.67411 20.6539 3.6167 20.4833 3.42852 20.4035C3.20844 20.3079 3.12871 20.3764 3.1893 20.6092C3.3743 21.3046 3.65018 21.8994 4.01698 22.3938C4.12223 22.5405 4.18922 22.7032 4.21792 22.8818Z\" fill=\"#E5BC7F\"/><path d=\"M7.2655 11.0408C7.29101 11.3916 7.39945 11.7026 7.59082 11.9736C7.71522 12.1427 7.83004 12.1363 7.93529 11.9545C8.07244 11.7281 8.22075 11.5192 8.38022 11.3278C8.54289 11.1364 8.71353 11.0392 8.89214 11.036C9.11541 11.0296 9.30837 11.1396 9.47107 11.366L9.87295 11.9688C9.97497 12.1252 9.94307 12.2464 9.77723 12.3325L8.00706 13.2271C7.94621 13.2582 7.89805 13.3091 7.87095 13.3711C7.84386 13.4332 7.83954 13.5025 7.85875 13.5668L7.92094 13.8108C7.93369 13.8491 7.95762 13.8602 7.9927 13.8443C8.9049 13.4456 9.49337 13.165 9.75813 13.0023C9.98777 12.8587 10.1727 12.8284 10.313 12.9113C10.4726 13.0071 10.4885 13.1219 10.3609 13.2558C9.76443 13.8809 9.01813 14.3434 8.12188 14.6433C8.00387 14.6816 7.96081 14.7597 7.9927 14.8777L8.04533 15.0547C8.07085 15.1504 8.12985 15.1807 8.22235 15.1456L10.0021 14.428C10.2126 14.3418 10.4343 14.3466 10.6671 14.4424C10.7628 14.4807 10.8537 14.554 10.9398 14.6624C11.1216 14.8952 11.0706 15.0516 10.7867 15.1313L8.71034 15.7006C8.69257 15.7056 8.67614 15.7145 8.66225 15.7267C8.64836 15.7389 8.63734 15.754 8.63001 15.7709C8.62269 15.7879 8.61923 15.8062 8.61988 15.8247C8.62053 15.8431 8.62529 15.8613 8.6338 15.8776L8.73905 16.0881C8.79965 16.2061 8.89533 16.2476 9.02611 16.2125L11.0307 15.6623C11.1281 15.6353 11.2298 15.6387 11.3188 15.6718C11.4076 15.7049 11.4782 15.7657 11.5187 15.8441L11.6144 16.0355C11.6276 16.063 11.6347 16.093 11.6352 16.1234C11.6357 16.1538 11.6295 16.1838 11.6171 16.2112C11.6047 16.2387 11.5865 16.263 11.5637 16.2822C11.5409 16.3015 11.5141 16.3152 11.4852 16.3225L8.60987 17.112C8.48867 17.147 8.44562 17.2236 8.48069 17.3416L8.51419 17.4612C8.53971 17.5601 8.60349 17.6015 8.70556 17.5856L11.3177 17.1885C11.3966 17.1774 11.4734 17.1831 11.537 17.2045C11.6007 17.2261 11.6479 17.2623 11.6718 17.3081L11.801 17.5665C11.814 17.5925 11.8212 17.6211 11.8217 17.6502C11.8224 17.6793 11.8166 17.7081 11.8047 17.7348C11.7928 17.7613 11.7751 17.7849 11.7529 17.8038C11.7307 17.8227 11.7047 17.8364 11.6766 17.844L10.4518 18.1788C10.3625 18.2043 10.3098 18.2633 10.2939 18.3559C10.2811 18.4069 10.2811 18.4548 10.2939 18.4994C10.3258 18.6365 10.4136 18.7019 10.5571 18.6955L12.2315 18.6046C12.3337 18.9236 12.3544 19.2297 12.2937 19.5232C12.2618 19.689 12.1598 19.7752 11.9876 19.7816L9.30359 19.8486C9.14092 19.8518 9.05799 19.9347 9.0548 20.0973C9.05162 20.2472 9.10584 20.4259 9.21748 20.6331C7.91934 20.1898 7.1124 20.1898 6.79664 20.6331L5.92112 19.5854C5.8712 19.5278 5.83356 19.4608 5.81052 19.3883C5.78749 19.316 5.77954 19.2397 5.78716 19.1644L6.29429 13.8586C6.30705 13.7151 6.37084 13.6003 6.48566 13.5142C7.06615 13.0773 7.17141 12.4361 6.80142 11.591C6.65471 11.2528 6.8094 11.0695 7.2655 11.0408Z\" fill=\"#C29A5A\"/><path d=\"M3.26586 11.8397C3.4244 11.8397 3.55291 11.7112 3.55291 11.5527C3.55291 11.3941 3.4244 11.2656 3.26586 11.2656C3.10732 11.2656 2.97881 11.3941 2.97881 11.5527C2.97881 11.7112 3.10732 11.8397 3.26586 11.8397Z\" fill=\"#C29A5A\"/><path d=\"M12.2315 18.6046L10.5571 18.6955C10.4135 18.7019 10.3258 18.6365 10.2939 18.4994C10.2811 18.4547 10.2811 18.4069 10.2939 18.3559C10.3098 18.2633 10.3624 18.2043 10.4518 18.1788L11.6765 17.844C11.7047 17.8364 11.7307 17.8227 11.7529 17.8038C11.7751 17.7848 11.7927 17.7613 11.8047 17.7348C11.8166 17.7081 11.8224 17.6792 11.8217 17.6502C11.8212 17.6211 11.814 17.5925 11.8009 17.5665L11.6718 17.3081C11.6478 17.2623 11.6007 17.2261 11.537 17.2045C11.4734 17.1831 11.3966 17.1774 11.3177 17.1885L8.70554 17.5856C8.60347 17.6015 8.53968 17.5601 8.51417 17.4612L8.48067 17.3416C8.44559 17.2236 8.48864 17.147 8.60985 17.1119L11.4852 16.3225C11.5141 16.3152 11.5409 16.3015 11.5637 16.2822C11.5864 16.263 11.6047 16.2387 11.6171 16.2112C11.6295 16.1837 11.6356 16.1538 11.6351 16.1234C11.6346 16.093 11.6276 16.063 11.6144 16.0355L11.5187 15.8441C11.4782 15.7657 11.4076 15.7049 11.3188 15.6718C11.2298 15.6387 11.1281 15.6353 11.0307 15.6623L9.02608 16.2125C8.89531 16.2476 8.79963 16.2061 8.73902 16.0881L8.63377 15.8777C8.62526 15.8612 8.62051 15.8431 8.61985 15.8247C8.6192 15.8062 8.62267 15.7879 8.62999 15.7709C8.63732 15.754 8.64833 15.7388 8.66222 15.7267C8.67612 15.7145 8.69255 15.7056 8.71032 15.7006L10.7867 15.1313C11.0706 15.0515 11.1216 14.8952 10.9398 14.6624C10.8536 14.554 10.7627 14.4806 10.6671 14.4424C10.4343 14.3466 10.2126 14.3418 10.0021 14.428L8.22233 15.1456C8.12983 15.1807 8.07083 15.1504 8.04531 15.0547L7.99268 14.8777C7.96078 14.7597 8.00384 14.6815 8.12186 14.6433C9.0181 14.3434 9.76442 13.8809 10.3608 13.2558C10.4885 13.1219 10.4726 13.0071 10.313 12.9113C10.1727 12.8284 9.98776 12.8587 9.75811 13.0023C9.49336 13.1649 8.90488 13.4457 7.99268 13.8443C7.95759 13.8602 7.93368 13.849 7.92092 13.8108L7.85872 13.5668C7.83951 13.5024 7.84383 13.4332 7.87093 13.3711C7.89803 13.3091 7.94619 13.2581 8.00703 13.2271L9.77722 12.3325C9.94305 12.2464 9.97496 12.1252 9.87293 11.9688L9.47105 11.366C9.60818 11.3278 9.74371 11.425 9.87764 11.6579C11.2077 13.9416 11.9923 16.2571 12.2315 18.6046Z\" fill=\"#E5BC7F\"/><path d=\"M29.0206 12.739C29.2187 12.7452 29.3831 12.6304 29.3877 12.4824C29.3924 12.3346 29.2356 12.2097 29.0375 12.2034C28.8394 12.1972 28.6751 12.312 28.6704 12.4599C28.6658 12.6078 28.8226 12.7328 29.0206 12.739Z\" fill=\"#C29A5A\"/><path d=\"M3.21321 12.6195C3.17494 12.8268 3.12231 12.9799 3.05533 13.0788C3.03947 13.1028 3.01754 13.1222 2.99177 13.1349C2.966 13.1477 2.93732 13.1533 2.90862 13.1514C2.87993 13.1494 2.85227 13.1399 2.82846 13.1239C2.80465 13.1078 2.78553 13.0855 2.77306 13.0597C2.68375 12.8747 2.69492 12.6626 2.80655 12.4233C2.86077 12.3085 2.9437 12.2798 3.05533 12.3372C3.12231 12.3723 3.16855 12.4058 3.19407 12.4377C3.20742 12.4552 3.21614 12.4808 3.21947 12.5125C3.2228 12.5442 3.22066 12.5809 3.21321 12.6195Z\" fill=\"#C29A5A\"/><path d=\"M29.2635 13.8395C29.4273 13.8395 29.5601 13.7067 29.5601 13.5429C29.5601 13.3791 29.4273 13.2463 29.2635 13.2463C29.0997 13.2463 28.9669 13.3791 28.9669 13.5429C28.9669 13.7067 29.0997 13.8395 29.2635 13.8395Z\" fill=\"#C29A5A\"/><path d=\"M2.51472 13.6625C2.671 13.6083 2.85121 13.6705 3.05534 13.849C3.07621 13.8678 3.09156 13.8918 3.09972 13.9186C3.10789 13.9453 3.10854 13.9738 3.10164 14.0009C3.09474 14.028 3.08053 14.0528 3.06055 14.0724C3.04058 14.092 3.01561 14.1058 2.98836 14.1122C2.66303 14.1951 2.46369 14.1314 2.39032 13.9208C2.34567 13.7932 2.38714 13.7071 2.51472 13.6625Z\" fill=\"#C29A5A\"/><path d=\"M29.3878 14.4279C29.4303 14.4017 29.4789 14.3865 29.529 14.3841C29.5792 14.3815 29.6294 14.3917 29.6749 14.4136C29.7132 14.4327 29.7499 14.4822 29.785 14.562C29.82 14.6481 29.8296 14.715 29.8137 14.7628C29.7403 14.9798 29.5586 15.085 29.2683 15.0786C29.0706 15.0723 28.9956 14.9718 29.0435 14.7772C29.0722 14.6592 29.187 14.5428 29.3878 14.4279Z\" fill=\"#C29A5A\"/><path d=\"M2.53385 14.6911C2.7029 14.7134 2.80656 14.7852 2.84483 14.9064C2.86205 14.954 2.86571 15.0054 2.85542 15.0548C2.84513 15.1043 2.82128 15.1499 2.78654 15.1867C2.7518 15.2234 2.70754 15.2498 2.6587 15.2628C2.60985 15.2758 2.55835 15.275 2.50994 15.2604C2.34727 15.2158 2.26115 15.1121 2.25158 14.9494C2.24201 14.7517 2.33611 14.6656 2.53385 14.6911Z\" fill=\"#C29A5A\"/><path d=\"M29.4071 15.6145C29.4529 15.5965 29.5019 15.5894 29.5501 15.5935C29.5984 15.5976 29.6444 15.6131 29.6845 15.6384C29.8759 15.7564 29.903 15.8935 29.7658 16.0498C29.7235 16.0968 29.6669 16.1287 29.6048 16.1409C29.5427 16.1529 29.4783 16.1445 29.4214 16.1168C29.0387 15.9287 29.0339 15.7612 29.4071 15.6145Z\" fill=\"#C29A5A\"/><path d=\"M2.25158 16.069C2.25385 16.0466 2.26073 16.0249 2.27178 16.0054C2.28284 15.9858 2.29784 15.9687 2.31581 15.9553C2.3338 15.9417 2.35437 15.9321 2.37625 15.9271C2.39814 15.9219 2.42085 15.9213 2.44295 15.9254C2.58329 15.951 2.67897 16.0387 2.73001 16.1886C2.77785 16.3257 2.73479 16.4246 2.60083 16.4852C2.55299 16.5043 2.48761 16.5123 2.40468 16.5091C2.27391 16.5028 2.2149 16.4358 2.22766 16.3081L2.25158 16.069Z\" fill=\"#C29A5A\"/><path d=\"M29.0482 17.3081C29.0673 17.0625 29.1184 16.8807 29.2013 16.7627C29.2247 16.7308 29.2541 16.7039 29.2879 16.6835C29.3216 16.6631 29.359 16.6496 29.3977 16.6438C29.4365 16.6379 29.4759 16.64 29.5137 16.6498C29.5514 16.6595 29.5867 16.6767 29.6175 16.7005C29.7802 16.8248 29.8727 16.9573 29.8951 17.0976C29.9011 17.1379 29.8991 17.1789 29.889 17.2184C29.8791 17.2579 29.8613 17.295 29.8368 17.3274C29.8123 17.36 29.7815 17.3873 29.7463 17.4078C29.7111 17.4283 29.6723 17.4416 29.6319 17.4469L29.23 17.4899C29.096 17.5059 29.0355 17.4453 29.0482 17.3081Z\" fill=\"#C29A5A\"/><path d=\"M2.98836 17.3703C2.86077 17.4501 2.69971 17.5122 2.50515 17.5569C2.368 17.5856 2.28028 17.533 2.24201 17.399C2.23244 17.3607 2.23244 17.3192 2.24201 17.2746C2.26115 17.1757 2.32015 17.1183 2.41903 17.1024C2.60083 17.0673 2.79061 17.104 2.98836 17.2124C3.00228 17.2203 3.01384 17.2318 3.0219 17.2457C3.02995 17.2596 3.03418 17.2753 3.03418 17.2914C3.03418 17.3074 3.02995 17.3231 3.0219 17.3369C3.01384 17.3509 3.00228 17.3623 2.98836 17.3703Z\" fill=\"#C29A5A\"/><path d=\"M29.0339 18.0688C29.1455 17.9635 29.3113 17.9556 29.5314 18.0449C29.7292 18.1214 29.7467 18.2282 29.5841 18.3654C29.4629 18.4739 29.332 18.5217 29.1917 18.5089C29.143 18.5043 29.0965 18.4858 29.0577 18.4557C29.019 18.4256 28.9896 18.3851 28.9731 18.339C28.9565 18.2928 28.9534 18.2429 28.9642 18.195C28.975 18.1472 28.9991 18.1034 29.0339 18.0688Z\" fill=\"#9E793E\"/><path d=\"M21.5656 23.1209L15.6953 23.0588L11.5043 23.054L9.00694 22.9966C8.84428 22.9934 8.71032 22.928 8.60507 22.8005L6.79662 20.6331C7.11237 20.1898 7.91932 20.1898 9.21744 20.6331C9.22702 20.764 9.2924 20.8915 9.41364 21.0159C9.49656 21.102 9.61458 21.1562 9.76762 21.1785C11.34 21.421 12.9444 21.5151 14.5806 21.4608C15.2248 21.5565 15.799 21.5326 16.303 21.3891L18.2454 21.1116C19.1511 20.984 20.0123 20.7176 20.8288 20.3127C21.7028 19.8789 22.3805 19.6061 22.8621 19.4945C23.5958 19.3287 24.3229 19.1867 25.0438 19.0687C25.4807 18.8455 25.889 18.8343 26.2685 19.0352C26.4343 19.1277 26.4583 19.2473 26.3403 19.3941C25.7662 20.1117 24.948 19.4036 24.4553 20.5901C23.7281 22.3444 22.7649 23.188 21.5656 23.1209Z\" fill=\"#956F48\"/><path d=\"M16.2216 19.3367L17.9296 19.5471C18.0524 19.5615 18.1697 19.6062 18.2711 19.6772C18.3723 19.7481 18.4546 19.8432 18.5104 19.954C18.5663 20.0647 18.594 20.1877 18.5912 20.312C18.5883 20.4363 18.555 20.5581 18.4941 20.6666L18.2454 21.1116L16.303 21.3891L15.3988 21.3795C15.2265 21.3763 15.1308 21.2902 15.1117 21.1211L14.9777 19.9108C14.9522 19.6938 15.0367 19.5344 15.2312 19.4323C15.4833 19.2983 15.8134 19.2664 16.2216 19.3367Z\" fill=\"#F4DEBA\"/><path d=\"M3.01705 19.9012C3.15973 19.9012 3.2754 19.7855 3.2754 19.6428C3.2754 19.5001 3.15973 19.3845 3.01705 19.3845C2.87437 19.3845 2.75871 19.5001 2.75871 19.6428C2.75871 19.7855 2.87437 19.9012 3.01705 19.9012Z\" fill=\"#9E793E\"/><path d=\"M28.5262 20.3946C28.4276 20.5321 28.4485 20.7159 28.5729 20.8053C28.6973 20.8947 28.8782 20.8559 28.9769 20.7185C29.0756 20.5812 29.0547 20.3974 28.9303 20.308C28.8058 20.2185 28.6249 20.2573 28.5262 20.3946Z\" fill=\"#9E793E\"/><path d=\"M4.01699 22.3938C3.6502 21.8994 3.37431 21.3046 3.18932 20.6092C3.12872 20.3764 3.20845 20.3079 3.42853 20.4035C3.61671 20.4833 3.67412 20.6539 3.60077 20.9155C3.55292 21.0781 3.5896 21.2169 3.7108 21.3317C3.95958 21.5709 4.12384 21.8723 4.20358 22.2359C4.23867 22.3954 4.32957 22.5118 4.47629 22.5851C4.74739 22.7191 4.80161 22.9232 4.63895 23.1976C4.61651 23.2343 4.58334 23.2632 4.54393 23.2806C4.50451 23.2979 4.46074 23.3027 4.41851 23.2943C4.37628 23.286 4.33761 23.2649 4.30774 23.2339C4.27786 23.2029 4.25821 23.1635 4.25142 23.1209L4.21793 22.8818C4.18923 22.7032 4.12224 22.5405 4.01699 22.3938Z\" fill=\"#C29A5A\"/><path d=\"M28.4435 21.7736C28.5747 21.6587 28.6091 21.4834 28.5203 21.382C28.4315 21.2807 28.2533 21.2916 28.122 21.4064C27.9908 21.5213 27.9564 21.6966 28.0452 21.798C28.1339 21.8994 28.3123 21.8885 28.4435 21.7736Z\" fill=\"#9E793E\"/><path d=\"M25.2208 25.3935C25.3197 25.2946 25.4218 25.2229 25.527 25.1782C25.8619 25.1942 26.0533 25.0219 26.1011 24.6615C26.1203 24.5116 26.1904 24.3936 26.3116 24.3075C26.5445 24.1385 26.688 23.9167 26.7422 23.6425C26.7741 23.4862 26.8618 23.3729 27.0054 23.3028L27.2876 23.1593C27.412 23.0954 27.4662 22.995 27.4503 22.8578C27.4152 22.5038 27.5779 22.2917 27.9383 22.2216C27.9738 22.2133 28.0107 22.2157 28.0447 22.2287C28.0787 22.2417 28.1082 22.2646 28.1295 22.2945C28.1509 22.3244 28.1631 22.3603 28.1649 22.3975C28.1666 22.4346 28.1577 22.4715 28.1392 22.5038L27.2876 23.9773C27.2142 24.1049 27.1202 24.215 27.0054 24.3075C26.578 24.6552 26.2382 25.0538 25.9863 25.5035C25.9381 25.5891 25.8629 25.6564 25.7722 25.6953C25.6815 25.7341 25.5802 25.7424 25.484 25.7188C25.2925 25.671 25.2049 25.5625 25.2208 25.3935Z\" fill=\"#C29A5A\"/><path d=\"M15.6953 23.0588L16.8579 23.1545C17.0206 23.1673 17.1386 23.2486 17.2119 23.3985L19.2692 27.5033C17.3204 28.1636 15.3509 28.2338 13.3606 27.7139L11.5044 23.054L15.6953 23.0588Z\" fill=\"#F9E9D3\"/><path d=\"M21.5656 23.1209L22.7904 25.848C21.6231 26.6518 20.4493 27.2036 19.2692 27.5033L17.212 23.3985C17.1386 23.2486 17.0206 23.1672 16.858 23.1544L15.6953 23.0588L21.5656 23.1209Z\" fill=\"#EBD1B0\"/><path d=\"M25.527 25.1782C25.4217 25.2229 25.3197 25.2946 25.2208 25.3935C24.7934 26.0632 24.2273 26.5385 23.5224 26.8192C23.4882 26.8332 23.4581 26.8558 23.4352 26.8848C23.4122 26.9139 23.3971 26.9483 23.3913 26.9848C23.3856 27.0214 23.3894 27.0588 23.4023 27.0935C23.4152 27.1282 23.4367 27.1589 23.4649 27.1828C23.532 27.237 23.6069 27.2737 23.6899 27.2928C23.8716 27.3375 24.0088 27.2785 24.1013 27.1159L24.2496 26.8575C24.3293 26.7235 24.4473 26.6518 24.6037 26.6422C24.897 26.6295 25.0948 26.4715 25.1969 26.1686C25.283 25.9166 25.3643 25.9166 25.4408 26.1686C25.5366 26.4906 25.4904 26.8463 25.3021 27.2354L23.0296 28.7807C21.5146 29.5271 19.9629 30.106 18.3745 30.5175C17.5325 30.7375 16.5421 30.755 15.4035 30.5701C15.3447 30.5604 15.2888 30.5371 15.2406 30.5021C15.1922 30.4671 15.1528 30.4213 15.1254 30.3683C15.098 30.3153 15.0833 30.2566 15.0825 30.1969C15.0819 30.1373 15.0951 30.0783 15.1212 30.0246C15.2776 29.7057 15.5965 29.6324 16.0781 29.8046C16.228 29.8588 16.3508 29.8221 16.4465 29.6945C16.523 29.5925 16.5326 29.4537 16.4752 29.2783C16.4465 29.1922 16.3875 29.1539 16.2982 29.1635L16.1642 29.1779C16.0908 29.1874 16.0494 29.1555 16.0398 29.0822L15.9968 28.6851C15.9744 28.4968 16.0573 28.4012 16.2456 28.398C19.7508 28.3214 22.6979 27.044 25.0869 24.5658L25.527 25.1782ZM20.8432 28.3836C20.7762 28.3517 20.7093 28.339 20.6423 28.3454C20.486 28.3581 20.3919 28.4394 20.36 28.5894C20.3409 28.6723 20.3504 28.7552 20.3887 28.8381C20.4748 29.0263 20.6088 29.0742 20.7906 28.9816L23.1971 27.7617C23.28 27.7202 23.3198 27.6533 23.3167 27.5607L23.3071 27.3885C23.3007 27.2546 23.2322 27.1988 23.1014 27.2211C22.7952 27.2721 22.5927 27.4013 22.4937 27.6086C22.4268 27.7521 22.3152 27.8255 22.1589 27.8287C21.8176 27.8414 21.5082 28.0025 21.2308 28.3119C21.1191 28.4331 20.9899 28.457 20.8432 28.3836ZM19.4653 28.8047C19.4621 28.8078 19.4589 28.811 19.4558 28.8142C19.3186 29.0407 19.3473 29.2113 19.5419 29.3261C19.6823 29.4122 19.7811 29.3787 19.8385 29.2257C19.8864 29.0949 19.8943 28.9561 19.8624 28.8094C19.8274 28.6436 19.7397 28.6101 19.5993 28.709L19.4653 28.8047ZM17.1354 29.1922C17.0525 29.3867 17.0413 29.5318 17.1019 29.6276C17.1216 29.6596 17.15 29.6853 17.1838 29.7015C17.2177 29.7179 17.2554 29.7241 17.2927 29.7196C17.3301 29.7151 17.3653 29.6999 17.3942 29.6759C17.4231 29.652 17.4445 29.6202 17.456 29.5845C17.5261 29.3772 17.507 29.2257 17.3985 29.13C17.3785 29.1128 17.3547 29.1007 17.3291 29.0945C17.3035 29.0883 17.2768 29.0882 17.2512 29.0943C17.2255 29.1003 17.2017 29.1124 17.1816 29.1294C17.1615 29.1463 17.1456 29.1679 17.1354 29.1922ZM18.0874 29.2065C17.877 29.3787 17.9057 29.4856 18.1736 29.527C18.3554 29.559 18.5404 29.5319 18.7286 29.4457C18.7635 29.4304 18.7934 29.4054 18.8147 29.3738C18.836 29.3422 18.8478 29.3051 18.8488 29.267C18.8498 29.2289 18.8399 29.1912 18.8203 29.1585C18.8008 29.1257 18.7722 29.0993 18.7382 29.0822C18.534 28.98 18.3171 29.0215 18.0874 29.2065Z\" fill=\"#F4DEBA\"/><path d=\"M21.2308 28.3119C21.5082 28.0025 21.8176 27.8414 22.1589 27.8287C22.3152 27.8255 22.4268 27.7522 22.4937 27.6087C22.5927 27.4013 22.7952 27.2721 23.1014 27.2211C23.2322 27.1988 23.3007 27.2546 23.3071 27.3885L23.3167 27.5608C23.3198 27.6533 23.28 27.7203 23.1971 27.7617L20.7906 28.9817C20.6088 29.0742 20.4748 29.0264 20.3887 28.8382C20.3504 28.7552 20.3409 28.6723 20.36 28.5894C20.3919 28.4395 20.486 28.3581 20.6423 28.3454C20.7093 28.339 20.7762 28.3518 20.8432 28.3836C20.9899 28.457 21.1191 28.4331 21.2308 28.3119Z\" fill=\"#D7AF73\"/><path d=\"M19.4653 28.8047L19.5993 28.709C19.7397 28.6102 19.8274 28.6436 19.8624 28.8095C19.8943 28.9561 19.8863 29.095 19.8385 29.2257C19.7811 29.3788 19.6823 29.4122 19.5419 29.3261C19.3473 29.2114 19.3186 29.0407 19.4558 28.8142C19.4589 28.811 19.4621 28.8079 19.4653 28.8047Z\" fill=\"#C29A5A\"/><path d=\"M13.5042 29.2496C13.4875 29.2274 13.4779 29.2007 13.4766 29.1731C13.4752 29.1453 13.4823 29.1179 13.4967 29.0942C13.5111 29.0705 13.5322 29.0517 13.5575 29.0402C13.5827 29.0286 13.6108 29.0249 13.6381 29.0295C14.0464 29.0902 14.1707 29.2129 14.0113 29.3979C13.9912 29.4225 13.965 29.4413 13.9355 29.4522C13.906 29.4631 13.8744 29.4659 13.8439 29.4601C13.7035 29.4345 13.5903 29.3644 13.5042 29.2496Z\" fill=\"#C29A5A\"/><path d=\"M17.1354 29.1922C17.1456 29.1679 17.1614 29.1464 17.1816 29.1294C17.2017 29.1124 17.2255 29.1003 17.2512 29.0943C17.2768 29.0882 17.3035 29.0883 17.3291 29.0945C17.3547 29.1007 17.3786 29.1128 17.3985 29.13C17.507 29.2257 17.5261 29.3772 17.4559 29.5845C17.4445 29.6203 17.4231 29.652 17.3942 29.676C17.3653 29.7 17.3301 29.7151 17.2927 29.7196C17.2554 29.7241 17.2177 29.7179 17.1838 29.7016C17.15 29.6853 17.1216 29.6596 17.1019 29.6276C17.0413 29.5319 17.0525 29.3867 17.1354 29.1922Z\" fill=\"#C29A5A\"/><path d=\"M18.0874 29.2066C18.3171 29.0215 18.534 28.98 18.7382 29.0822C18.7722 29.0993 18.8008 29.1257 18.8203 29.1585C18.8399 29.1912 18.8498 29.2289 18.8489 29.267C18.8478 29.3051 18.836 29.3422 18.8147 29.3738C18.7934 29.4055 18.7635 29.4305 18.7286 29.4457C18.5404 29.5319 18.3554 29.559 18.1736 29.5271C17.9057 29.4856 17.877 29.3788 18.0874 29.2066Z\" fill=\"#C29A5A\"/></g><defs><clipPath id=\"emcd-coin-jkc-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "kas": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-kas-1)\"><path d=\"M32.0002 15.84C32.0002 17.9802 31.1183 20.041 30.3439 21.9136C29.5426 23.84 28.3663 25.6333 26.9237 27.0771C25.4799 28.5222 23.716 29.7792 21.7922 30.5818C19.9208 31.3574 17.837 32 15.6994 32C13.5618 32 11.4229 31.465 9.55285 30.6893C7.62901 29.8867 6.31957 28.1472 4.84885 26.7021C3.40501 25.2582 1.77429 23.8925 0.973006 21.9405C0.198606 20.0678 0.0373264 17.9802 0.0373264 15.84C0.0373264 13.6998 -0.203314 11.4253 0.545486 9.55264C1.34677 7.62624 3.03125 6.07488 4.50069 4.62976C5.94325 3.18464 7.57397 1.65888 9.49781 0.85632C11.3692 0.08064 13.5605 0 15.6981 0C17.8357 0 19.9208 0.37504 21.7653 1.15072C23.6892 1.95328 25.5605 3.05024 27.0031 4.49536C28.4469 5.94048 29.7295 7.73248 30.5039 9.65888C31.2783 11.5584 32.0002 13.6986 32.0002 15.84Z\" fill=\"#1EBD9E\"/><path d=\"M20.1615 6.71616L16.7669 7.22432L17.7563 13.8061L10.6472 8.32128L8.56209 11.0502L14.7893 15.84L8.56209 20.6554L10.6472 23.3843L17.7563 17.8995L16.7669 24.4813L20.1615 24.9894L21.5246 15.84L20.1615 6.71616Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-kas-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "ltc": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-ltc-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#9B9AA9\"/><path d=\"M16.1001 16.9416L18.4635 16.0427L19.0514 13.7429L19.0313 13.6859L16.7049 14.5707L18.3811 8H13.6272L11.4351 16.5749L9.60477 17.271L9 19.6419L10.8289 18.9464L9.5369 24H22.1889L23 20.8548H15.1018L16.1001 16.9416Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-ltc-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "lky": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-lky-39)\"><path d=\"M15.5152 31.0036C24.0693 31.0036 31.0037 24.0692 31.0037 15.5151C31.0037 6.9611 24.0693 0.0266724 15.5152 0.0266724C6.96113 0.0266724 0.0267029 6.9611 0.0267029 15.5151C0.0267029 24.0692 6.96113 31.0036 15.5152 31.0036Z\" fill=\"url(#emcd-coin-lky-2)\" stroke-width=\"0.0533585\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-3)\"/><path d=\"M15.5152 0.0266724C6.96118 0.0266724 0.0267029 6.96115 0.0267029 15.5151C0.0267029 24.0691 6.96118 31.0036 15.5152 31.0036C24.0692 31.0036 31.0037 24.0691 31.0037 15.5151C31.0037 6.96115 24.0693 0.0266724 15.5152 0.0266724ZM15.5152 29.8075C7.62176 29.8075 1.22282 23.4086 1.22282 15.5151C1.22282 7.62172 7.62176 1.22279 15.5152 1.22279C23.4086 1.22279 29.8075 7.62172 29.8075 15.5151C29.8075 23.4086 23.4086 29.8075 15.5152 29.8075Z\" fill=\"url(#emcd-coin-lky-4)\" stroke-width=\"0.0533585\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-5)\"/><path d=\"M15.5152 25.5619C21.0639 25.5619 25.5619 21.0639 25.5619 15.5152C25.5619 9.96655 21.0639 5.46851 15.5152 5.46851C9.96655 5.46851 5.46851 9.96655 5.46851 15.5152C5.46851 21.0639 9.96655 25.5619 15.5152 25.5619Z\" fill=\"url(#emcd-coin-lky-6)\"/><path d=\"M15.5151 29.8075C23.4087 29.8075 29.8075 23.4087 29.8075 15.5152C29.8075 7.62176 23.4087 1.22285 15.5151 1.22285C7.62174 1.22285 1.22284 7.62176 1.22284 15.5152C1.22284 23.4087 7.62174 29.8075 15.5151 29.8075Z\" stroke-width=\"0.142289\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-7)\"/><path d=\"M15.3566 1.97662L14.8063 2.86913L13.8497 2.9V2.97505L14.5969 3.59464L14.3929 4.48617L14.3828 4.60881L15.2266 4.09443L16.0329 4.58293L16.0619 4.53374L16.0746 4.48794L15.9125 3.57463L16.6519 2.95994V2.88488L15.7506 2.88426L15.3566 1.97662Z\" fill=\"#4F260F\"/><path d=\"M11.858 2.47899L11.5574 3.48356L10.6413 3.76093L10.6608 3.83342L11.5429 4.2385L11.5766 5.15244L11.5985 5.27347L12.2806 4.55828L13.1858 4.82143L13.2011 4.76648L13.2014 4.71889L12.8085 3.87868L13.3636 3.09351L13.3442 3.02103L12.4734 3.25376L11.858 2.47899Z\" fill=\"#4F260F\"/><path d=\"M8.60854 3.86979L8.57822 4.91784L7.76521 5.42288L7.80274 5.48789L8.75955 5.65081L9.02865 6.52491L9.0813 6.63616L9.55494 5.76882L10.4974 5.78874L10.4979 5.73165L10.4861 5.68558L9.88896 4.97573L10.2219 4.07361L10.1845 4.0087L9.40358 4.45878L8.60854 3.86979Z\" fill=\"#4F260F\"/><path d=\"M5.82984 6.05411L6.07182 7.07432L5.4172 7.77261L5.47029 7.8257L6.4367 7.73544L6.92289 8.51011L7.00248 8.60394L7.23557 7.64348L8.15112 7.41884L8.13679 7.36352L8.11332 7.32217L7.35287 6.79099L7.44109 5.83346L7.388 5.78046L6.75027 6.41739L5.82984 6.05411Z\" fill=\"#4F260F\"/><path d=\"M3.71112 8.88327L4.20895 9.80606L3.75735 10.6501L3.82227 10.6875L4.73249 10.3502L5.40258 10.9727L5.50379 11.0427L5.4803 10.0547L6.30647 9.60067L6.27837 9.55105L6.24502 9.51707L5.37296 9.20083L5.21031 8.25319L5.14539 8.21566L4.69416 8.99594L3.71112 8.88327Z\" fill=\"#4F260F\"/><path d=\"M2.3969 12.1644L3.11652 12.9269L2.89883 13.8589L2.97121 13.8783L3.76305 13.317L4.57144 13.7448L4.68731 13.7862L4.40895 12.838L5.08946 12.1856L5.04944 12.1449L5.00844 12.1208L4.08427 12.041L3.68194 11.1677L3.60947 11.1482L3.37558 12.0187L2.3969 12.1644Z\" fill=\"#4F260F\"/><path d=\"M1.97662 15.6739L2.86913 16.2242L2.9 17.1808H2.97505L3.59464 16.4335L4.48617 16.6376L4.60881 16.6477L4.09443 15.8037L4.58293 14.9974L4.53374 14.9684L4.48794 14.9558L3.57463 15.118L2.95994 14.3785H2.88488L2.88426 15.2799L1.97662 15.6739Z\" fill=\"#4F260F\"/><path d=\"M2.47899 19.1725L3.48356 19.473L3.76093 20.389L3.83342 20.3697L4.2385 19.4875L5.15244 19.4539L5.27347 19.4318L4.55828 18.7498L4.82143 17.8446L4.76648 17.8293L4.71889 17.8289L3.87868 18.2219L3.09351 17.6668L3.02103 17.6862L3.25376 18.557L2.47899 19.1725Z\" fill=\"#4F260F\"/><path d=\"M3.86979 22.4218L4.91784 22.4522L5.42288 23.2652L5.48789 23.2277L5.65081 22.2708L6.52491 22.0017L6.63616 21.9491L5.76882 21.4754L5.78874 20.5329L5.73165 20.5325L5.68558 20.5444L4.97573 21.1414L4.07362 20.8084L4.0087 20.846L4.45878 21.6269L3.86979 22.4218Z\" fill=\"#4F260F\"/><path d=\"M6.05413 25.2006L7.07434 24.9585L7.77263 25.6132L7.82572 25.5602L7.73546 24.5937L8.51013 24.1076L8.60396 24.0279L7.6435 23.7949L7.41886 22.8794L7.36354 22.8937L7.32219 22.9171L6.79101 23.6776L5.83349 23.5894L5.78048 23.6424L6.41741 24.2802L6.05413 25.2006Z\" fill=\"#4F260F\"/><path d=\"M8.88328 27.3193L9.80607 26.8215L10.6501 27.2731L10.6875 27.2081L10.3502 26.298L10.9727 25.6279L11.0427 25.5267L10.0547 25.5502L9.60068 24.724L9.55106 24.7521L9.51709 24.7855L9.20085 25.6574L8.2532 25.82L8.21567 25.8851L8.99595 26.3362L8.88328 27.3193Z\" fill=\"#4F260F\"/><path d=\"M12.1643 28.6336L12.9269 27.9139L13.8589 28.1317L13.8783 28.0592L13.317 27.2673L13.7448 26.459L13.7862 26.3432L12.838 26.6215L12.1856 25.941L12.1449 25.9809L12.1208 26.0219L12.041 26.9461L11.1677 27.3486L11.1482 27.421L12.0187 27.6549L12.1643 28.6336Z\" fill=\"#4F260F\"/><path d=\"M15.6739 29.0538L16.2242 28.1613L17.1808 28.1304V28.0555L16.4336 27.4358L16.6376 26.5443L16.6477 26.4217L15.8038 26.936L14.9975 26.4475L14.9685 26.4967L14.9559 26.5425L15.118 27.4558L14.3785 28.0706V28.1456L15.2799 28.1461L15.6739 29.0538Z\" fill=\"#4F260F\"/><path d=\"M19.1724 28.5514L19.4729 27.547L20.389 27.2694L20.3696 27.1971L19.4875 26.792L19.4538 25.878L19.4317 25.7569L18.7497 26.4722L17.8445 26.209L17.8293 26.264L17.8289 26.3116L18.2218 27.1518L17.6668 27.9369L17.6862 28.0094L18.557 27.7767L19.1724 28.5514Z\" fill=\"#4F260F\"/><path d=\"M22.4218 27.1607L22.4521 26.1126L23.2651 25.6076L23.2277 25.5426L22.2708 25.3796L22.0017 24.5055L21.9491 24.3943L21.4754 25.2617L20.5329 25.2418L20.5324 25.2988L20.5444 25.3448L21.1414 26.0548L20.8084 26.9568L20.8459 27.0218L21.6268 26.5716L22.4218 27.1607Z\" fill=\"#4F260F\"/><path d=\"M25.2006 24.9763L24.9586 23.9561L25.6132 23.2578L25.5603 23.2047L24.5938 23.2949L24.1077 22.5203L24.0279 22.4266L23.7949 23.387L22.8794 23.6116L22.8937 23.6669L22.9172 23.7082L23.6776 24.2394L23.5895 25.1969L23.6424 25.25L24.2803 24.6131L25.2006 24.9763Z\" fill=\"#4F260F\"/><path d=\"M27.3193 22.1471L26.8215 21.2243L27.2731 20.3804L27.2081 20.3429L26.298 20.6802L25.6279 20.0578L25.5267 19.9878L25.5501 20.9757L24.724 21.4297L24.7521 21.4795L24.7854 21.5133L25.6574 21.8295L25.82 22.7773L25.8851 22.8148L26.3362 22.0345L27.3193 22.1471Z\" fill=\"#4F260F\"/><path d=\"M28.6336 18.866L27.9139 18.1036L28.1317 17.1715L28.0592 17.1521L27.2673 17.7135L26.459 17.2856L26.3432 17.2442L26.6215 18.1925L25.9411 18.8449L25.9809 18.8855L26.0219 18.9097L26.9461 18.9895L27.3486 19.8628L27.421 19.8822L27.6549 19.0117L28.6336 18.866Z\" fill=\"#4F260F\"/><path d=\"M29.0537 15.3566L28.1612 14.8063L28.1304 13.8497H28.0554L27.4358 14.5969L26.5443 14.3929L26.4217 14.3828L26.9359 15.2267L26.4475 16.033L26.4967 16.062L26.5425 16.0747L27.4558 15.9125L28.0706 16.6519H28.1455L28.1461 15.7506L29.0537 15.3566Z\" fill=\"#4F260F\"/><path d=\"M28.5514 11.858L27.547 11.5574L27.2695 10.6414L27.1971 10.6609L26.792 11.5429L25.878 11.5766L25.7569 11.5985L26.4723 12.2806L26.209 13.1858L26.2641 13.2012L26.3116 13.2015L27.1518 12.8085L27.9369 13.3636L28.0094 13.3442L27.7767 12.4734L28.5514 11.858Z\" fill=\"#4F260F\"/><path d=\"M27.1607 8.60855L26.1126 8.57823L25.6076 7.76523L25.5426 7.80275L25.3796 8.75956L24.5055 9.02867L24.3943 9.08131L25.2617 9.55496L25.2418 10.4975L25.2988 10.4979L25.3448 10.4861L26.0548 9.88897L26.9568 10.222L27.0218 10.1845L26.5717 9.4036L27.1607 8.60855Z\" fill=\"#4F260F\"/><path d=\"M24.9763 5.82982L23.9561 6.07181L23.2578 5.41719L23.2047 5.47028L23.2949 6.43669L22.5203 6.92287L22.4266 7.00247L23.3869 7.23555L23.6116 8.1511L23.6669 8.13678L23.7082 8.1133L24.2394 7.35286L25.1969 7.44108L25.2499 7.38798L24.6131 6.75026L24.9763 5.82982Z\" fill=\"#4F260F\"/><path d=\"M22.1471 3.71114L21.2244 4.20897L20.3804 3.75737L20.3429 3.8223L20.6803 4.73251L20.0578 5.4026L19.9878 5.50381L20.9757 5.48032L21.4297 6.30649L21.4795 6.27839L21.5133 6.24504L21.8296 5.37299L22.7773 5.21033L22.8149 5.14541L22.0345 4.69418L22.1471 3.71114Z\" fill=\"#4F260F\"/><path d=\"M18.866 2.39692L18.1036 3.11654L17.1715 2.89884L17.1521 2.97123L17.7135 3.76306L17.2856 4.57145L17.2442 4.68733L18.1925 4.40897L18.8449 5.08947L18.8855 5.04945L18.9097 5.00845L18.9895 4.08428L19.8628 3.68196L19.8822 3.60948L19.0117 3.37559L18.866 2.39692Z\" fill=\"#4F260F\"/><path d=\"M14.5969 3.51957L13.8497 2.89999L14.8063 2.79407L15.2602 1.90157L15.6542 2.80919L16.6519 2.88488L15.8653 3.52019L16.062 4.53374L15.2267 4.01945L14.3828 4.53374L14.5969 3.51957ZM11.5792 5.20099L12.2612 4.48581L13.2012 4.76648L12.7488 3.83839L13.3442 3.02112L12.3609 3.20627L11.7454 2.4315L11.538 3.41108L10.6414 3.76093L11.5235 4.16601L11.5792 5.20099ZM8.72211 5.58579L9.04387 6.57115L9.51751 5.70381L10.4979 5.73165L9.82098 4.95225L10.1845 4.0087L9.28264 4.44206L8.4876 3.85297L8.54078 4.85283L7.76521 5.42287L8.72211 5.58579ZM6.38367 7.68234L6.94945 8.55084L7.18245 7.59048L8.13676 7.36352L7.28107 6.78592L7.38806 5.78047L6.62903 6.4325L5.70869 6.06931L6.01888 7.02131L5.41735 7.77261L6.38367 7.68234ZM3.75736 10.65L4.66748 10.3126L5.43879 11.0051L5.4153 10.0171L6.27838 9.55087L5.30227 9.21444L5.14539 8.21557L4.58104 9.04183L3.598 8.92924L4.14404 9.76853L3.75736 10.65ZM2.89883 13.8588L3.69066 13.2976L4.61492 13.7667L4.33657 12.8184L5.04953 12.1448L4.01962 12.0724L3.60956 11.1481L3.27829 12.0923L2.29961 12.238L3.04423 12.9073L2.89883 13.8588ZM2.90007 17.1807L3.51965 16.4335L4.53382 16.6476L4.01954 15.8037L4.53382 14.9684L3.52028 15.1651L2.88495 14.3785L2.80927 15.3762L1.90164 15.7702L2.79415 16.2241L2.90007 17.1807ZM5.20106 19.4512L4.48588 18.7692L4.76655 17.8292L3.83847 18.2816L3.0212 17.6862L3.20635 18.6695L2.43158 19.2849L3.41116 19.4924L3.76101 20.3889L4.16609 19.5068L5.20106 19.4512ZM5.70388 21.5129L5.73172 20.5324L4.95233 21.2094L4.00877 20.8459L4.44213 21.7478L3.85305 22.5427L4.8529 22.4896L5.42295 23.2652L5.58587 22.3083L6.57123 21.9865L5.70388 21.5129ZM8.55092 24.081L7.59055 23.848L7.36361 22.8936L6.786 23.7493L5.78055 23.6423L6.43258 24.4014L6.06939 25.3217L7.0214 25.0115L7.77268 25.613L7.68242 24.6466L8.55092 24.081ZM10.0172 25.6151L9.55104 24.752L9.21461 25.7281L8.21574 25.885L9.042 26.4494L8.9294 27.4323L9.76872 26.8863L10.6502 27.2729L10.3128 26.3628L11.0053 25.5915L10.0172 25.6151ZM13.7668 26.4155L12.8185 26.6939L12.1449 25.9809L12.0725 27.0108L11.1482 27.4209L12.0924 27.7521L12.238 28.7309L12.9074 27.9862L13.8589 28.1316L13.2976 27.3397L13.7668 26.4155ZM16.6476 26.4967L15.8037 27.0109L14.9685 26.4967L15.1652 27.5102L14.3786 28.1456L15.3763 28.2212L15.7703 29.1288L16.2242 28.2363L17.1808 28.1304L16.4335 27.5108L16.6476 26.4967ZM19.4512 25.8294L18.7692 26.5446L17.8293 26.264L18.2817 27.192L17.6863 28.0093L18.6696 27.8241L19.285 28.5989L19.4924 27.6193L20.389 27.2694L19.5069 26.8644L19.4512 25.8294ZM22.3084 25.4446L21.9866 24.4592L21.5129 25.3265L20.5324 25.2987L21.2095 26.0782L20.846 27.0217L21.7478 26.5883L22.5428 27.1774L22.4897 26.1776L23.2652 25.6076L22.3084 25.4446ZM24.6468 23.3481L24.0811 22.4795L23.848 23.4399L22.8937 23.6669L23.7494 24.2445L23.6424 25.2499L24.4014 24.5979L25.3218 24.9611L25.0116 24.0091L25.6131 23.2578L24.6468 23.3481ZM27.2731 20.3804L26.3629 20.7178L25.5916 20.0253L25.6151 21.0133L24.7521 21.4796L25.7282 21.816L25.8851 22.8148L26.4494 21.9886L27.4324 22.1011L26.8864 21.2619L27.2731 20.3804ZM28.1317 17.1715L27.3398 17.7329L26.4155 17.2637L26.6939 18.212L25.9809 18.8856L27.0108 18.958L27.4209 19.8823L27.7521 18.9381L28.7308 18.7924L27.9862 18.1231L28.1317 17.1715ZM27.5102 15.8653L28.1455 16.6519L28.2212 15.6542L29.1288 15.2602L28.2363 14.8063L28.1304 13.8497L27.5108 14.5969L26.4967 14.3828L27.0109 15.2267L26.4967 16.062L27.5102 15.8653ZM25.8294 11.5792L26.5446 12.2612L26.2639 13.2012L27.192 12.7488L28.0093 13.3442L27.8241 12.3609L28.5989 11.7455L27.6193 11.538L27.2694 10.6415L26.8644 11.5235L25.8294 11.5792ZM25.3265 9.51752L25.2987 10.4979L26.0781 9.82099L27.0217 10.1845L26.5883 9.28266L27.1774 8.48761L26.1775 8.54079L25.6076 7.76523L25.4445 8.72212L24.4592 9.04388L25.3265 9.51752ZM22.4795 6.94946L23.4399 7.18246L23.6669 8.13678L24.2444 7.28109L25.2499 7.38807L24.5979 6.62904L24.9611 5.7087L24.0091 6.01889L23.2578 5.41736L23.3481 6.38378L22.4795 6.94946ZM21.0132 5.41531L21.4795 6.27839L21.8158 5.30228L22.8147 5.14541L21.9884 4.58105L22.101 3.59801L21.2618 4.14405L20.3803 3.75747L20.7177 4.66759L20.0252 5.43888L21.0132 5.41531ZM18.2119 4.33649L18.8855 5.04945L18.9579 4.01955L19.8822 3.60948L18.938 3.27822L18.7923 2.29953L18.1229 3.04415L17.1715 2.89884L17.7327 3.69068L17.2636 4.61493L18.2119 4.33649Z\" fill=\"url(#emcd-coin-lky-8)\" stroke-width=\"0.00889309\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-9)\"/><mask id=\"emcd-coin-lky-1\" style=\"mask-type:luminance\" maskUnits=\"userSpaceOnUse\" x=\"5\" y=\"5\" width=\"21\" height=\"21\"><path d=\"M15.5152 25.5619C21.0639 25.5619 25.5619 21.0639 25.5619 15.5152C25.5619 9.96655 21.0639 5.46851 15.5152 5.46851C9.96655 5.46851 5.46851 9.96655 5.46851 15.5152C5.46851 21.0639 9.96655 25.5619 15.5152 25.5619Z\" fill=\"white\"/></mask><g mask=\"url(#emcd-coin-lky-1)\"><path d=\"M9.20773 13.3545L9.60303 9.14284H14.2147L13.5078 13.199L9.20773 13.3545Z\" fill=\"url(#emcd-coin-lky-10)\" stroke-width=\"0.0355724\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-11)\"/><path d=\"M8.20639 11.3229L8.48901 7.23375L9.61479 9.14274L9.20775 13.3544L8.20639 11.3229Z\" fill=\"url(#emcd-coin-lky-12)\" stroke-width=\"0.0355724\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-13)\"/><path d=\"M9.61476 9.14283L8.48898 7.23384L12.7403 7.3964L14.2147 9.14283H9.61476Z\" fill=\"url(#emcd-coin-lky-14)\" stroke-width=\"0.0355724\" stroke-miterlimit=\"10\" stroke=\"#FACC6E\"/><path d=\"M12.4938 10.6025L12.6173 10.1254C12.489 10.0529 12.0851 9.84039 11.6842 9.88451C10.9095 9.96975 10.7579 10.9454 11.1284 11.2646C11.3579 11.4622 11.4944 11.4684 11.7873 11.6274C12.0107 11.7488 12.1019 11.787 12.1062 11.9492C12.1096 12.0793 12.0134 12.1626 11.9292 12.2149C11.6938 12.3609 11.3284 12.1738 11.2686 12.1444C11.2051 12.1133 11.121 12.0709 11.0936 12.0018C11.0655 11.9308 11.1153 11.8755 11.1296 11.8609C11.0998 11.8384 11.0701 11.8158 11.0403 11.7932C10.9878 11.982 10.9353 12.1708 10.8828 12.3596C10.985 12.4131 11.1908 12.5077 11.4511 12.536C11.849 12.5792 12.0928 12.4337 12.1744 12.3902C12.3675 12.2872 12.545 12.0144 12.5856 11.7999C12.6135 11.6523 12.5861 11.4738 12.4573 11.2951C12.3055 11.0843 12.102 10.973 11.9177 10.8867C11.6711 10.7711 11.4972 10.7323 11.443 10.6835C11.2949 10.5509 11.4031 10.4127 11.5442 10.3451C11.7775 10.2336 12.1874 10.3528 12.4938 10.6025Z\" fill=\"#543A14\"/><path d=\"M11.8721 9.59451L12.0833 9.63577L11.7556 12.8139L11.5562 12.8279L11.8721 9.59451Z\" fill=\"#716027\"/><path d=\"M11.8025 9.55777L12.0137 9.59894L11.686 12.7771L11.4866 12.7911L11.8025 9.55777Z\" fill=\"url(#emcd-coin-lky-15)\"/><path d=\"M12.4301 10.5521L12.5535 10.075C12.4252 10.0025 12.0213 9.78997 11.6204 9.83409C10.8457 9.91933 10.6942 10.8949 11.0646 11.2142C11.2941 11.4118 11.4306 11.418 11.7235 11.577C11.9469 11.6983 12.0382 11.7365 12.0425 11.8988C12.0459 12.0289 11.9496 12.1122 11.8655 12.1645C11.63 12.3105 11.2647 12.1234 11.2048 12.094C11.1414 12.0628 11.0572 12.0205 11.0299 11.9514C11.0018 11.8803 11.0516 11.8251 11.0658 11.8105C11.036 11.7879 11.0063 11.7653 10.9765 11.7427C10.924 11.9315 10.8715 12.1203 10.819 12.3091C10.9212 12.3627 11.127 12.4573 11.3873 12.4855C11.7853 12.5288 12.029 12.3833 12.1105 12.3398C12.3037 12.2368 12.4813 11.9639 12.5218 11.7494C12.5497 11.6019 12.5223 11.4234 12.3936 11.2447C12.2416 11.0339 12.0383 10.9226 11.854 10.8363C11.6073 10.7207 11.4335 10.6819 11.3792 10.6331C11.2311 10.5005 11.3392 10.3623 11.4805 10.2947C11.7136 10.1832 12.1237 10.3024 12.4301 10.5521Z\" fill=\"url(#emcd-coin-lky-16)\"/><path d=\"M11.7523 7.93535L11.6971 7.74379C11.5487 7.72138 11.0872 7.65699 10.7214 7.69257C10.0148 7.76114 10.224 8.14825 10.6924 8.25577C10.9824 8.32229 11.1146 8.31846 11.4511 8.36711C11.7076 8.40419 11.8085 8.41487 11.8713 8.47792C11.9217 8.52843 11.8603 8.56534 11.7991 8.58952C11.6278 8.65721 11.2122 8.60091 11.1446 8.5922C11.073 8.58295 10.9774 8.57023 10.9265 8.54462C10.874 8.5182 10.9013 8.49437 10.9097 8.48805C10.8731 8.48059 10.8366 8.47321 10.8001 8.46573C10.8185 8.54169 10.8369 8.61763 10.8554 8.69367C10.972 8.70985 11.2022 8.73733 11.4602 8.73644C11.8546 8.7351 12.034 8.66725 12.096 8.64662C12.2425 8.59771 12.3126 8.48317 12.2735 8.39779C12.2467 8.33901 12.156 8.2708 11.9686 8.20695C11.7476 8.13171 11.5137 8.09765 11.3069 8.07239C11.0303 8.03869 10.8506 8.03139 10.7814 8.01495C10.5923 7.97003 10.6452 7.91116 10.7551 7.87843C10.9367 7.82428 11.3703 7.85202 11.7523 7.93535Z\" fill=\"#543A14\"/><path d=\"M10.7948 7.57207L11.0107 7.57847L11.8503 8.83196L11.6655 8.84654L10.7948 7.57207Z\" fill=\"#716027\"/><path d=\"M10.7948 7.50778L11.0107 7.51418L11.8503 8.76766L11.6655 8.78224L10.7948 7.50778Z\" fill=\"url(#emcd-coin-lky-17)\"/><path d=\"M10.9341 7.51889L11.0472 7.56656L11.8867 8.82004L11.8049 8.79336L10.9341 7.51889Z\" fill=\"#FEE392\"/><path d=\"M11.7523 7.86652L11.6971 7.67496C11.5487 7.65255 11.0872 7.58817 10.7214 7.62373C10.0148 7.6923 10.224 8.07942 10.6924 8.18693C10.9824 8.25346 11.1146 8.24963 11.4511 8.29827C11.7076 8.33537 11.8085 8.34603 11.8713 8.40909C11.9217 8.4596 11.8603 8.49651 11.7991 8.52069C11.6278 8.58837 11.2122 8.53208 11.1446 8.52336C11.073 8.51411 10.9774 8.5014 10.9265 8.47579C10.874 8.44937 10.9013 8.42554 10.9097 8.41922C10.8731 8.41176 10.8366 8.40437 10.8001 8.3969C10.8185 8.47285 10.8369 8.5488 10.8554 8.62483C10.972 8.64102 11.2022 8.6685 11.4602 8.66761C11.8546 8.66627 12.034 8.59843 12.096 8.57779C12.2425 8.52888 12.3126 8.41434 12.2735 8.32896C12.2467 8.27017 12.156 8.20196 11.9686 8.13812C11.7476 8.06288 11.5137 8.02882 11.3069 8.00356C11.0303 7.96986 10.8506 7.96257 10.7814 7.94611C10.5923 7.9012 10.6452 7.84233 10.7551 7.80961C10.9367 7.75545 11.3703 7.78319 11.7523 7.86652Z\" fill=\"url(#emcd-coin-lky-18)\"/><path d=\"M12.1551 8.28654C12.1952 8.33901 12.2018 8.44199 12.1416 8.50994C12.0777 8.58214 11.9732 8.61629 11.9245 8.62563L12.096 8.57787C12.2426 8.52896 12.3126 8.41442 12.2736 8.32905C12.2311 8.23576 12.1213 8.16311 11.9687 8.12122C11.7742 8.06777 11.4803 8.02775 11.4986 8.03211C11.6695 8.07292 12.0308 8.12335 12.1551 8.28654Z\" fill=\"#FEE392\"/><path d=\"M9.02746 9.62271L9.07725 9.2162C9.04177 9.14221 8.92981 8.92291 8.81126 8.92816C8.58236 8.9383 8.51006 9.77804 8.6093 10.0879C8.67075 10.2797 8.7105 10.2963 8.79161 10.4597C8.85342 10.5843 8.87903 10.6253 8.87565 10.7673C8.87289 10.8813 8.84239 10.946 8.81633 10.9847C8.74332 11.0929 8.64185 10.8989 8.62513 10.8683C8.60743 10.8358 8.58404 10.7917 8.57809 10.7292C8.57186 10.6647 8.58805 10.6205 8.59267 10.609C8.58458 10.5867 8.57658 10.5645 8.56848 10.5424C8.54776 10.7029 8.52695 10.8634 8.50623 11.0241C8.5346 11.0793 8.59204 11.1791 8.66737 11.2254C8.78244 11.2963 8.85795 11.1894 8.88303 11.1582C8.94243 11.0843 9.0022 10.8605 9.02016 10.6766C9.03252 10.5499 9.02968 10.3918 8.99712 10.225C8.95871 10.0281 8.90241 9.914 8.85101 9.82314C8.78218 9.70173 8.73247 9.6533 8.71798 9.60626C8.67849 9.47802 8.71406 9.36623 8.75728 9.31901C8.82869 9.24093 8.9451 9.37904 9.02746 9.62271Z\" fill=\"#543A14\"/><path d=\"M8.8745 8.69035L8.93506 8.74389L8.74839 11.4935L8.6897 11.4893L8.8745 8.69035Z\" fill=\"#716027\"/><path d=\"M8.85517 8.65237L8.91574 8.706L8.72907 11.4556L8.67029 11.4513L8.85517 8.65237Z\" fill=\"#75461C\"/><path d=\"M9.01028 9.57326L9.06007 9.16676C9.02459 9.09277 8.91263 8.87346 8.79408 8.87871C8.56517 8.88885 8.49287 9.72859 8.59212 10.0384C8.65357 10.2302 8.69332 10.2469 8.77443 10.4103C8.83623 10.5348 8.86184 10.5758 8.85847 10.7179C8.85571 10.8318 8.82521 10.8967 8.79915 10.9353C8.72613 11.0434 8.62467 10.8495 8.60795 10.8188C8.59025 10.7863 8.56686 10.7422 8.56091 10.6798C8.55468 10.6153 8.57087 10.5711 8.57549 10.5595C8.5674 10.5373 8.5594 10.515 8.5513 10.4929C8.53058 10.6535 8.50977 10.8141 8.48904 10.9747C8.51742 11.0298 8.57486 11.1296 8.65019 11.176C8.76527 11.2468 8.84077 11.14 8.86585 11.1088C8.92525 11.0349 8.98501 10.8111 9.00298 10.6271C9.01534 10.5005 9.0125 10.3423 8.97994 10.1755C8.94152 9.97867 8.88523 9.86454 8.83383 9.77368C8.765 9.65232 8.71528 9.60386 8.7008 9.55681C8.66131 9.42857 8.69688 9.31679 8.7401 9.26956C8.81151 9.19148 8.92792 9.32959 9.01028 9.57326Z\" fill=\"#A57630\"/><path d=\"M9.46003 9.14284L9.15802 12.9064L9.56461 9.21256L9.46003 9.14284Z\" fill=\"#FEE583\"/><path d=\"M8.62798 9.16284C8.64398 9.16427 8.56643 9.45134 8.66871 9.85019C8.69086 9.9364 8.73549 10.0674 8.82657 10.3287C8.85467 10.4094 8.8881 10.5201 8.8881 10.6505C8.8881 10.84 8.82256 10.8556 8.81242 10.9138C8.85413 10.7895 8.88793 10.7054 8.80619 10.4968C8.74065 10.3295 8.68365 10.2735 8.63314 10.1659C8.43456 9.74333 8.60566 9.16088 8.62798 9.16284Z\" fill=\"url(#emcd-coin-lky-19)\"/><path d=\"M8.50065 10.8522C8.51852 10.8371 8.45539 11.0352 8.62764 11.1134C8.70822 11.1501 8.77011 11.12 8.79305 11.1134C8.86936 11.0915 8.93943 10.9379 8.94859 10.9137C8.91427 11.0315 8.87345 11.1579 8.76824 11.1897C8.72502 11.2028 8.68483 11.2163 8.5983 11.1549C8.48082 11.0714 8.48891 10.8621 8.50065 10.8522Z\" fill=\"url(#emcd-coin-lky-20)\"/><path d=\"M9.41525 16.9462L10.3436 20.6903L13.7078 19.691L12.7282 15.9674L9.41525 16.9462Z\" fill=\"url(#emcd-coin-lky-21)\"/><path d=\"M8.48898 15.9673L9.41538 16.9461L12.7284 15.9673L11.8491 14.9393L8.48898 15.9673Z\" fill=\"url(#emcd-coin-lky-22)\"/><path d=\"M8.48886 15.9674L9.28941 19.4505L10.3436 20.6903L9.41525 16.9462L8.48886 15.9674Z\" fill=\"url(#emcd-coin-lky-23)\"/><path d=\"M11.8164 19.6778L12.0178 19.5958L11.3543 16.7674L11.1583 16.7965L11.8164 19.6778Z\" fill=\"#B1742A\"/><path d=\"M12.3206 18.6397L12.4927 19.0486C12.3754 19.1416 12.0048 19.42 11.6089 19.464C10.8443 19.5488 10.5909 18.6913 10.9176 18.3225C11.1199 18.0941 11.2524 18.0598 11.5208 17.8534C11.7254 17.696 11.8102 17.642 11.7969 17.4931C11.7861 17.3738 11.6833 17.318 11.5957 17.2881C11.3502 17.2043 11.0143 17.4515 10.959 17.4909C10.9007 17.5326 10.8231 17.5889 10.804 17.6575C10.7842 17.7283 10.8388 17.7682 10.8543 17.7785C10.8277 17.8054 10.8012 17.8323 10.7746 17.859C10.7029 17.6979 10.6314 17.5368 10.5597 17.3757C10.6535 17.3055 10.8439 17.1761 11.0946 17.0957C11.4779 16.9728 11.7313 17.0543 11.8156 17.0768C12.015 17.1301 12.2176 17.3417 12.2805 17.5287C12.3237 17.6574 12.3163 17.8258 12.2101 18.0157C12.0848 18.2397 11.8986 18.3838 11.7281 18.5012C11.5002 18.6583 11.335 18.7302 11.2873 18.7859C11.1573 18.9381 11.2777 19.0413 11.4227 19.0733C11.6621 19.126 12.049 18.9317 12.3206 18.6397Z\" fill=\"#B1742A\"/><path d=\"M11.887 19.7777L12.0886 19.6957L11.425 16.8673L11.2289 16.8963L11.887 19.7777Z\" fill=\"#C08B2C\"/><path d=\"M12.3912 18.7396L12.5634 19.1485C12.446 19.2415 12.0754 19.5199 11.6796 19.5638C10.915 19.6487 10.6617 18.7912 10.9883 18.4223C11.1906 18.194 11.323 18.1597 11.5914 17.9533C11.796 17.7958 11.8809 17.7419 11.8675 17.593C11.8567 17.4737 11.754 17.4179 11.6663 17.3879C11.4209 17.3042 11.085 17.5514 11.0297 17.5908C10.9713 17.6325 10.8937 17.6887 10.8746 17.7574C10.8549 17.8282 10.9095 17.868 10.925 17.8784C10.8984 17.9053 10.8718 17.932 10.8453 17.9589C10.7736 17.7978 10.702 17.6367 10.6304 17.4756C10.7241 17.4054 10.9146 17.2759 11.1653 17.1956C11.5486 17.0727 11.8021 17.1541 11.8862 17.1766C12.0857 17.23 12.2883 17.4416 12.3512 17.6285C12.3943 17.7572 12.387 17.9256 12.2807 18.1155C12.1554 18.3396 11.9692 18.4837 11.7989 18.6011C11.5709 18.7581 11.4056 18.8301 11.3579 18.8858C11.228 19.038 11.3483 19.1412 11.4933 19.1732C11.7327 19.2258 12.1196 19.0316 12.3912 18.7396Z\" fill=\"#C08B2C\"/><path d=\"M9.57627 19.4163L9.63025 19.4496L9.09231 17.161L9.03397 17.093L9.57627 19.4163Z\" fill=\"url(#emcd-coin-lky-24)\"/><path d=\"M9.61439 18.9137L9.71618 19.2789C9.68998 19.2915 9.60558 19.3202 9.48607 19.1724C9.25511 18.8872 9.07556 18.1698 9.13559 18.0577C9.17276 17.9884 9.21047 18.0241 9.27103 17.9998C9.31719 17.9814 9.33764 17.9817 9.31612 17.871C9.29887 17.7823 9.26 17.6967 9.22887 17.636C9.14182 17.4665 9.0648 17.4888 9.05199 17.4915C9.03839 17.4944 9.0206 17.4992 9.02255 17.5388C9.0246 17.5797 9.04639 17.6324 9.05244 17.6467C9.04719 17.6534 9.04195 17.6604 9.0367 17.6672C8.99543 17.5217 8.95408 17.376 8.91281 17.2305C8.93425 17.2234 8.97916 17.2182 9.04879 17.2747C9.15525 17.3612 9.24453 17.5328 9.27369 17.5866C9.34271 17.7142 9.43119 17.9544 9.47272 18.1142C9.50127 18.2242 9.51852 18.3393 9.50714 18.4249C9.49371 18.526 9.45183 18.5434 9.41181 18.5491C9.35827 18.5567 9.31461 18.5328 9.30607 18.5504C9.28277 18.5987 9.33275 18.7257 9.38211 18.8136C9.46366 18.9587 9.56271 18.9963 9.61439 18.9137Z\" fill=\"#B1742A\"/><path d=\"M9.61014 19.5185L9.66413 19.5517L9.12619 17.2631L9.06784 17.1951L9.61014 19.5185Z\" fill=\"#C08B2C\"/><path d=\"M9.64832 19.0158L9.75006 19.3811C9.72388 19.3936 9.63952 19.4222 9.51999 19.2745C9.28904 18.9893 9.10949 18.2719 9.16951 18.1598C9.20668 18.0905 9.2444 18.1262 9.30495 18.1019C9.35111 18.0835 9.37156 18.0838 9.35004 17.9732C9.33279 17.8844 9.29393 17.7988 9.2628 17.7381C9.17574 17.5685 9.09873 17.5909 9.08592 17.5936C9.07231 17.5965 9.05453 17.6013 9.05649 17.6409C9.05853 17.6819 9.08031 17.7345 9.08636 17.7487C9.08112 17.7556 9.07587 17.7625 9.07063 17.7693C9.02935 17.6238 8.98801 17.4781 8.94675 17.3325C8.96818 17.3255 9.01308 17.3204 9.08272 17.3768C9.18917 17.4633 9.27845 17.6349 9.30763 17.6887C9.37663 17.8163 9.46512 18.0565 9.50665 18.2164C9.5352 18.3263 9.55245 18.4414 9.54106 18.527C9.52764 18.6281 9.48575 18.6454 9.44573 18.6512C9.3922 18.6588 9.34853 18.6348 9.34 18.6525C9.3167 18.7008 9.36667 18.8278 9.41603 18.9157C9.49758 19.0608 9.59666 19.0985 9.64832 19.0158Z\" fill=\"url(#emcd-coin-lky-25)\"/><path d=\"M10.7791 16.2549L10.9613 16.1989L10.7402 15.4518L10.5693 15.4912L10.7791 16.2549Z\" fill=\"#DD9C4B\"/><path d=\"M11.3367 15.8641L11.4338 15.9602C11.3223 16.0065 10.9716 16.1481 10.6283 16.2231C9.9649 16.3681 9.85329 16.1498 10.1774 15.9878C10.378 15.8875 10.4953 15.8566 10.7498 15.7525C10.9438 15.6732 11.0229 15.6436 11.0296 15.6011C11.0351 15.5668 10.9541 15.5662 10.8828 15.5708C10.6834 15.584 10.3664 15.7108 10.3144 15.7313C10.2594 15.7529 10.1864 15.7819 10.1617 15.8056C10.1361 15.83 10.1778 15.8334 10.1898 15.8342C10.1639 15.8463 10.1379 15.8586 10.1119 15.8708C10.0704 15.8335 10.0289 15.7963 9.9874 15.759C10.0761 15.7233 10.2545 15.6545 10.4784 15.5912C10.8208 15.4944 11.0274 15.4794 11.0965 15.4729C11.2604 15.4578 11.4075 15.4898 11.4384 15.5362C11.4596 15.5682 11.4327 15.6199 11.3188 15.6938C11.1844 15.7808 11.0077 15.8531 10.8478 15.9151C10.6339 15.9979 10.484 16.0454 10.4365 16.0695C10.3069 16.1356 10.3971 16.1478 10.5169 16.1348C10.7151 16.1134 11.0691 15.9942 11.3367 15.8641Z\" fill=\"#B1742A\"/><path d=\"M10.8274 16.274L11.0094 16.2179L10.7884 15.4708L10.6174 15.5102L10.8274 16.274Z\" fill=\"#C08B2C\"/><path d=\"M11.3849 15.883L11.4819 15.9792C11.3704 16.0254 11.0198 16.167 10.6764 16.242C10.013 16.387 9.90141 16.1687 10.2255 16.0068C10.4261 15.9064 10.5434 15.8755 10.7979 15.7715C10.9919 15.6921 11.0711 15.6627 11.0778 15.62C11.0833 15.5858 11.0022 15.5851 10.9309 15.5898C10.7316 15.6029 10.4145 15.7298 10.3625 15.7502C10.3075 15.7719 10.2345 15.8009 10.2098 15.8246C10.1843 15.8489 10.226 15.8524 10.238 15.8531C10.212 15.8653 10.186 15.8775 10.16 15.8898C10.1185 15.8525 10.077 15.8152 10.0355 15.7779C10.1242 15.7422 10.3027 15.6735 10.5266 15.6102C10.869 15.5133 11.0755 15.4983 11.1447 15.4919C11.3085 15.4768 11.4556 15.5088 11.4866 15.5552C11.5077 15.5871 11.4809 15.6389 11.3669 15.7127C11.2325 15.7997 11.0558 15.872 10.8959 15.9341C10.6821 16.0168 10.5321 16.0643 10.4847 16.0885C10.355 16.1545 10.4452 16.1668 10.5652 16.1538C10.7632 16.1323 11.1172 16.0132 11.3849 15.883Z\" fill=\"url(#emcd-coin-lky-26)\"/><path d=\"M10.4571 16.7673L9.67139 16.9462L9.9939 18.6414L10.4571 19.2452V16.7673Z\" fill=\"url(#emcd-coin-lky-27)\"/><path d=\"M17.013 13.7013L22.0449 11.4557L24.0411 18.7957L19.6536 22.4761L17.013 13.7013Z\" fill=\"url(#emcd-coin-lky-28)\"/><path d=\"M11.2739 14.7202L17.013 13.7013L19.6537 22.4761L13.6444 21.9772L11.2739 14.7202Z\" fill=\"url(#emcd-coin-lky-29)\"/><path d=\"M15.9941 12.7241L22.045 11.4557L17.013 13.7014L11.274 14.7203L15.9941 12.7241Z\" fill=\"url(#emcd-coin-lky-30)\"/><path d=\"M23.0013 14.9726C23.0013 15.2193 22.8455 15.4481 22.3199 15.7134C20.4994 16.6325 19.3588 17.2484 19.1234 17.7144C18.7622 18.4297 19.061 19.5235 19.6536 22.4761L17.0128 13.7013L22.0448 11.4557L23.0013 14.9726Z\" fill=\"url(#emcd-coin-lky-31)\"/><path d=\"M19.9514 13.7406L20.226 13.645L21.7906 19.2342L21.5636 19.4134L19.9514 13.7406Z\" fill=\"#784D1E\"/><path d=\"M21.3029 14.9198L21.1559 14.0229C20.9598 14.0013 20.3525 13.9595 19.9061 14.3463C19.0437 15.0936 19.4638 16.849 20.0972 17.0958C20.4895 17.2487 20.6545 17.1525 21.098 17.1911C21.4362 17.2206 21.5675 17.2134 21.6722 17.4824C21.7561 17.698 21.6937 17.9129 21.6264 18.0662C21.4381 18.4949 20.8916 18.4658 20.803 18.4631C20.709 18.4604 20.5835 18.4548 20.5089 18.3602C20.4319 18.2628 20.4568 18.1313 20.4648 18.0956C20.4158 18.081 20.3667 18.0662 20.3178 18.0515C20.3717 18.4093 20.4255 18.767 20.4795 19.1249C20.633 19.1349 20.9341 19.1333 21.2589 18.9778C21.7553 18.74 21.9538 18.3058 22.0234 18.1692C22.1882 17.8457 22.2302 17.2492 22.1464 16.8576C22.0888 16.5881 21.947 16.3101 21.6851 16.1106C21.3764 15.8755 21.0679 15.8472 20.7972 15.846C20.4351 15.8446 20.206 15.9148 20.112 15.8755C19.8557 15.7683 19.8986 15.4519 20.0238 15.2285C20.2306 14.8594 20.788 14.7396 21.3029 14.9198Z\" fill=\"#6C481C\"/><path d=\"M21.6851 16.1107L20.0071 17.0498C19.4183 16.7562 19.0438 15.0936 19.906 14.3463C20.0734 14.2012 20.2635 14.1164 20.4459 14.0682L20.5477 14.8681C20.3182 14.9217 20.127 15.0439 20.0236 15.2284C19.8984 15.4518 19.8555 15.7682 20.1118 15.8754C20.2058 15.9147 20.435 15.8445 20.797 15.8459C21.0677 15.8471 21.3764 15.8755 21.6851 16.1107Z\" fill=\"#A3863F\"/><path d=\"M20.4794 19.125C20.6358 19.135 20.9364 19.1326 21.2588 18.9779C21.7345 18.7495 21.9361 18.3403 22.0233 18.1692C22.1881 17.8458 22.2301 17.2493 22.1463 16.8577C22.0887 16.5882 21.9469 16.3102 21.6851 16.1107C21.6515 16.0851 21.5592 16.0164 21.4231 15.9564C21.1656 15.8427 20.93 15.8382 20.797 15.8461C20.9599 15.8813 21.3708 15.9316 21.6679 16.2897C22.0867 16.794 22.1615 17.7733 21.7078 18.3202C21.3147 18.7942 21.012 18.7454 20.9258 18.8205C20.8031 18.9273 20.5174 18.9959 20.4794 19.125Z\" fill=\"url(#emcd-coin-lky-32)\"/><path d=\"M13.1551 18.383L13.0926 17.9932L17.4396 17.8322L17.5682 18.1878L13.1551 18.383Z\" fill=\"url(#emcd-coin-lky-33)\"/><path d=\"M14.1119 17.0188L13.4184 16.9091C13.3942 17.1572 13.3386 17.9342 13.6181 18.6454C14.1577 20.0194 15.5203 20.0618 15.7341 19.3196C15.8666 18.8599 15.7992 18.6129 15.846 18.048C15.8817 17.6175 15.8813 17.4441 16.0917 17.3981C16.2603 17.3613 16.4227 17.5147 16.5376 17.6538C16.8592 18.0432 16.8156 18.7448 16.8102 18.8595C16.8044 18.981 16.7953 19.1424 16.7198 19.2079C16.6422 19.2753 16.5422 19.1987 16.5151 19.1764C16.5019 19.2354 16.4888 19.2944 16.4756 19.3532C16.752 19.4031 17.0286 19.453 17.305 19.5029C17.3187 19.3064 17.3291 18.9137 17.2225 18.4386C17.0594 17.7122 16.734 17.3078 16.6319 17.1714C16.3902 16.8481 15.9344 16.5932 15.6308 16.5707C15.4219 16.5552 15.2032 16.6466 15.0401 16.9206C14.8477 17.2438 14.8141 17.6361 14.8026 17.9884C14.7875 18.4595 14.8325 18.7815 14.7987 18.8907C14.7065 19.1885 14.4657 19.0264 14.2991 18.7884C14.0241 18.3952 13.9538 17.6289 14.1119 17.0188Z\" fill=\"url(#emcd-coin-lky-34)\"/><path d=\"M16.0967 16.7984C16.0645 16.761 15.9011 16.5795 15.6418 16.5695C15.479 16.5632 15.3583 16.6277 15.319 16.6491C15.2216 16.7022 15.1299 16.7871 15.0512 16.9195C14.9398 17.1063 14.8383 17.3416 14.8027 17.9885C14.79 18.2195 14.863 18.9146 14.7504 18.9919C14.8487 18.8895 14.9667 18.566 15.0016 18.3289C15.0488 18.0077 15.0241 17.7446 15.1659 17.3214C15.1769 17.2884 15.3584 16.769 15.7463 16.719C15.894 16.7 16.0212 16.7557 16.0967 16.7984Z\" fill=\"url(#emcd-coin-lky-35)\"/><path d=\"M14.8618 19.5594C14.6513 19.5077 14.3316 19.2085 14.161 18.9134C13.7702 18.2375 13.7724 17.5256 13.7667 16.9642L13.4185 16.9091C13.3942 17.1572 13.3387 17.9342 13.6181 18.6454C14.1578 20.0194 15.5203 20.0618 15.7342 19.3196C15.6368 19.3801 15.5297 19.7236 14.8618 19.5594Z\" fill=\"url(#emcd-coin-lky-36)\"/><path d=\"M16.7886 13.8419H16.9623L18.451 18.9285L16.7886 13.8419Z\" fill=\"#FEE16E\"/><path d=\"M17.6199 16.8023L17.8439 17.9145L18.151 18.8191L18.5577 19.5661L17.6199 16.8023Z\" fill=\"#FAF179\"/><path d=\"M22.0604 11.4557L24.0099 18.6166L24.0411 18.7957L23.7826 19.0126L23.9246 18.7095L22.0604 11.5834V11.4557Z\" fill=\"#8E5E25\"/><path d=\"M14.9843 25.4502L17.8764 23.3615L19.4831 24.8343L17.4211 25.5573L14.9843 25.4502Z\" fill=\"url(#emcd-coin-lky-37)\"/></g><path d=\"M15.5152 25.5619C21.0639 25.5619 25.5619 21.0639 25.5619 15.5152C25.5619 9.96655 21.0639 5.46851 15.5152 5.46851C9.96655 5.46851 5.46851 9.96655 5.46851 15.5152C5.46851 21.0639 9.96655 25.5619 15.5152 25.5619Z\" stroke-width=\"0.133396\" stroke-miterlimit=\"10\" stroke=\"url(#emcd-coin-lky-38)\"/></g><defs><linearGradient id=\"emcd-coin-lky-2\" x1=\"8.17056\" y1=\"1.16134\" x2=\"22.284\" y2=\"28.7438\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FDF5B6\"/><stop offset=\"0.03\" stop-color=\"#FDEB90\"/><stop offset=\"0.05\" stop-color=\"#FDE372\"/><stop offset=\"0.08\" stop-color=\"#FDDE5D\"/><stop offset=\"0.1\" stop-color=\"#FDDB50\"/><stop offset=\"0.12\" stop-color=\"#FDDA4C\"/><stop offset=\"0.15\" stop-color=\"#F9D148\"/><stop offset=\"0.25\" stop-color=\"#E8AB37\"/><stop offset=\"0.34\" stop-color=\"#DD942C\"/><stop offset=\"0.39\" stop-color=\"#DA8C29\"/><stop offset=\"0.45\" stop-color=\"#DD9129\"/><stop offset=\"0.53\" stop-color=\"#E6A02B\"/><stop offset=\"0.61\" stop-color=\"#F5B92D\"/><stop offset=\"0.64\" stop-color=\"#FDC52F\"/><stop offset=\"0.67\" stop-color=\"#FCCB42\"/><stop offset=\"0.81\" stop-color=\"#FAE28E\"/><stop offset=\"0.9\" stop-color=\"#F8F1BE\"/><stop offset=\"0.95\" stop-color=\"#F8F7D1\"/></linearGradient><linearGradient id=\"emcd-coin-lky-3\" x1=\"26.486\" y1=\"26.486\" x2=\"4.54431\" y2=\"4.54427\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BF9C4A\"/><stop offset=\"1\" stop-color=\"#9B5524\"/></linearGradient><linearGradient id=\"emcd-coin-lky-4\" x1=\"7.85716\" y1=\"2.90341\" x2=\"23.9373\" y2=\"29.3852\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#F7F4B6\"/><stop offset=\"0.03\" stop-color=\"#F9EA90\"/><stop offset=\"0.07\" stop-color=\"#FAE372\"/><stop offset=\"0.1\" stop-color=\"#FCDE5D\"/><stop offset=\"0.13\" stop-color=\"#FCDB50\"/><stop offset=\"0.16\" stop-color=\"#FDDA4C\"/><stop offset=\"0.2\" stop-color=\"#FCE37D\"/><stop offset=\"0.23\" stop-color=\"#FBEAA3\"/><stop offset=\"0.26\" stop-color=\"#FBEEBA\"/><stop offset=\"0.28\" stop-color=\"#FBF0C3\"/><stop offset=\"0.3\" stop-color=\"#FAEEBD\"/><stop offset=\"0.34\" stop-color=\"#FAEAAE\"/><stop offset=\"0.37\" stop-color=\"#FAE395\"/><stop offset=\"0.41\" stop-color=\"#FADA72\"/><stop offset=\"0.45\" stop-color=\"#FACE45\"/><stop offset=\"0.46\" stop-color=\"#FAC930\"/><stop offset=\"0.57\" stop-color=\"#E3A02A\"/><stop offset=\"0.63\" stop-color=\"#D98E28\"/><stop offset=\"0.78\" stop-color=\"#FFD038\"/><stop offset=\"0.89\" stop-color=\"#DB8F28\"/><stop offset=\"1\" stop-color=\"#DBB73B\"/></linearGradient><linearGradient id=\"emcd-coin-lky-5\" x1=\"26.486\" y1=\"26.486\" x2=\"4.54431\" y2=\"4.54427\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BF9C4A\"/><stop offset=\"1\" stop-color=\"#9B5524\"/></linearGradient><linearGradient id=\"emcd-coin-lky-6\" x1=\"16.208\" y1=\"7.11114\" x2=\"14.0653\" y2=\"33.1055\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D6AB41\"/><stop offset=\"0.06\" stop-color=\"#E3B546\"/><stop offset=\"0.15\" stop-color=\"#F0BE4B\"/><stop offset=\"0.23\" stop-color=\"#F5C24D\"/><stop offset=\"0.33\" stop-color=\"#F6C24D\"/><stop offset=\"0.4\" stop-color=\"#F6C751\"/><stop offset=\"0.48\" stop-color=\"#F8D660\"/><stop offset=\"0.57\" stop-color=\"#FAEF77\"/><stop offset=\"0.58\" stop-color=\"#FBF179\"/><stop offset=\"0.66\" stop-color=\"#FAF28F\"/><stop offset=\"0.85\" stop-color=\"#F8F5BE\"/><stop offset=\"0.95\" stop-color=\"#F8F7D1\"/></linearGradient><linearGradient id=\"emcd-coin-lky-7\" x1=\"25.6717\" y1=\"25.6718\" x2=\"5.35865\" y2=\"5.35867\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BF9C4A\"/><stop offset=\"1\" stop-color=\"#9B5524\"/></linearGradient><linearGradient id=\"emcd-coin-lky-8\" x1=\"10.0044\" y1=\"3.83323\" x2=\"21.8044\" y2=\"28.8472\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.11\" stop-color=\"#FDE379\"/><stop offset=\"0.15\" stop-color=\"#FED554\"/><stop offset=\"0.17\" stop-color=\"#FFD046\"/><stop offset=\"0.22\" stop-color=\"#FDDD74\"/><stop offset=\"0.28\" stop-color=\"#FBEAA1\"/><stop offset=\"0.31\" stop-color=\"#FBEFB3\"/><stop offset=\"0.36\" stop-color=\"#F2D995\"/><stop offset=\"0.45\" stop-color=\"#E6B866\"/><stop offset=\"0.52\" stop-color=\"#DCA044\"/><stop offset=\"0.59\" stop-color=\"#D7922F\"/><stop offset=\"0.63\" stop-color=\"#D58D28\"/><stop offset=\"0.65\" stop-color=\"#DC972B\"/><stop offset=\"0.71\" stop-color=\"#EEAE31\"/><stop offset=\"0.77\" stop-color=\"#F8BC35\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-9\" x1=\"1.89115\" y1=\"15.5152\" x2=\"29.1392\" y2=\"15.5152\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF8BD\"/><stop offset=\"1\" stop-color=\"#6E441B\"/></linearGradient><linearGradient id=\"emcd-coin-lky-10\" x1=\"8.93462\" y1=\"11.2487\" x2=\"14.4767\" y2=\"11.2487\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#EBAD24\"/><stop offset=\"0.07\" stop-color=\"#F1C52E\"/><stop offset=\"0.16\" stop-color=\"#F7DB38\"/><stop offset=\"0.24\" stop-color=\"#FBE93E\"/><stop offset=\"0.32\" stop-color=\"#FDEE40\"/><stop offset=\"0.55\" stop-color=\"#FDEB3F\"/><stop offset=\"0.7\" stop-color=\"#FDE23C\"/><stop offset=\"0.82\" stop-color=\"#FED439\"/><stop offset=\"0.89\" stop-color=\"#FFC936\"/></linearGradient><linearGradient id=\"emcd-coin-lky-11\" x1=\"9.18808\" y1=\"11.2491\" x2=\"14.2358\" y2=\"11.2491\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#B1812C\"/><stop offset=\"0.43\" stop-color=\"#DCA646\"/><stop offset=\"0.65\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-12\" x1=\"8.20639\" y1=\"10.294\" x2=\"9.61479\" y2=\"10.294\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#9E702A\"/><stop offset=\"0.1\" stop-color=\"#9E702A\"/><stop offset=\"0.29\" stop-color=\"#AC792C\"/><stop offset=\"0.46\" stop-color=\"#B17C2D\"/><stop offset=\"0.66\" stop-color=\"#C88F33\"/><stop offset=\"0.98\" stop-color=\"#F4B441\"/></linearGradient><linearGradient id=\"emcd-coin-lky-13\" x1=\"8.18833\" y1=\"10.2969\" x2=\"9.63311\" y2=\"10.2969\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#B1812C\"/><stop offset=\"0.43\" stop-color=\"#DCA646\"/><stop offset=\"0.65\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-14\" x1=\"10.6353\" y1=\"9.42946\" x2=\"11.9636\" y2=\"7.12873\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D3A84A\"/><stop offset=\"0.07\" stop-color=\"#D0A547\"/><stop offset=\"0.48\" stop-color=\"#C2993E\"/><stop offset=\"0.85\" stop-color=\"#BE953B\"/><stop offset=\"0.94\" stop-color=\"#BE9538\"/><stop offset=\"0.99\" stop-color=\"#BF9633\"/></linearGradient><linearGradient id=\"emcd-coin-lky-15\" x1=\"11.4866\" y1=\"11.1744\" x2=\"12.0137\" y2=\"11.1744\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#F2A936\"/><stop offset=\"0.28\" stop-color=\"#F8BF43\"/><stop offset=\"0.39\" stop-color=\"#FBCD4C\"/><stop offset=\"0.5\" stop-color=\"#FDD24F\"/><stop offset=\"0.67\" stop-color=\"#FCCF4E\"/><stop offset=\"0.77\" stop-color=\"#FAC64A\"/><stop offset=\"0.86\" stop-color=\"#F8B845\"/><stop offset=\"0.91\" stop-color=\"#F6AC41\"/></linearGradient><linearGradient id=\"emcd-coin-lky-16\" x1=\"10.819\" y1=\"11.1607\" x2=\"12.5535\" y2=\"11.1607\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#F2A936\"/><stop offset=\"0.28\" stop-color=\"#F8BF43\"/><stop offset=\"0.39\" stop-color=\"#FBCD4C\"/><stop offset=\"0.5\" stop-color=\"#FDD24F\"/><stop offset=\"0.67\" stop-color=\"#FCCF4E\"/><stop offset=\"0.77\" stop-color=\"#FAC64A\"/><stop offset=\"0.86\" stop-color=\"#F8B845\"/><stop offset=\"0.91\" stop-color=\"#F6AC41\"/></linearGradient><linearGradient id=\"emcd-coin-lky-17\" x1=\"7.29912\" y1=\"8.31132\" x2=\"7.8004\" y2=\"8.28724\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#96712D\"/><stop offset=\"0.2\" stop-color=\"#B88F41\"/><stop offset=\"0.25\" stop-color=\"#D0A54F\"/><stop offset=\"0.3\" stop-color=\"#DFB258\"/><stop offset=\"0.33\" stop-color=\"#E5B75C\"/><stop offset=\"0.37\" stop-color=\"#DEB259\"/><stop offset=\"0.46\" stop-color=\"#D2AA54\"/><stop offset=\"0.58\" stop-color=\"#CBA651\"/><stop offset=\"0.91\" stop-color=\"#CAA551\"/></linearGradient><linearGradient id=\"emcd-coin-lky-18\" x1=\"10.3534\" y1=\"7.37126\" x2=\"12.0378\" y2=\"8.79247\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.15\" stop-color=\"#96712D\"/><stop offset=\"0.2\" stop-color=\"#B88F41\"/><stop offset=\"0.25\" stop-color=\"#D0A54F\"/><stop offset=\"0.3\" stop-color=\"#DFB258\"/><stop offset=\"0.33\" stop-color=\"#E5B75C\"/><stop offset=\"0.37\" stop-color=\"#DEB259\"/><stop offset=\"0.46\" stop-color=\"#D2AA54\"/><stop offset=\"0.58\" stop-color=\"#CBA651\"/><stop offset=\"0.91\" stop-color=\"#CAA551\"/></linearGradient><linearGradient id=\"emcd-coin-lky-19\" x1=\"8.44816\" y1=\"9.45311\" x2=\"9.00291\" y2=\"10.6448\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#9F702B\"/><stop offset=\"0.43\" stop-color=\"#FFDB89\"/><stop offset=\"0.47\" stop-color=\"#F8D382\"/><stop offset=\"0.67\" stop-color=\"#D3A659\"/><stop offset=\"0.78\" stop-color=\"#C5954A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-20\" x1=\"8.49434\" y1=\"11.0262\" x2=\"8.94859\" y2=\"11.0262\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#9F702B\"/><stop offset=\"0.43\" stop-color=\"#FFDB89\"/><stop offset=\"0.47\" stop-color=\"#F8D382\"/><stop offset=\"0.67\" stop-color=\"#D3A659\"/><stop offset=\"0.78\" stop-color=\"#C5954A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-21\" x1=\"9.66959\" y1=\"17.4767\" x2=\"13.9916\" y2=\"19.4504\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#F18121\"/><stop offset=\"0.25\" stop-color=\"#DD9D32\"/><stop offset=\"0.35\" stop-color=\"#E3A232\"/><stop offset=\"0.61\" stop-color=\"#F1AE33\"/><stop offset=\"0.85\" stop-color=\"#F6B234\"/><stop offset=\"0.94\" stop-color=\"#F8B333\"/><stop offset=\"0.98\" stop-color=\"#FDB732\"/></linearGradient><linearGradient id=\"emcd-coin-lky-22\" x1=\"8.25777\" y1=\"15.9428\" x2=\"12.9501\" y2=\"15.9428\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#BA772A\"/><stop offset=\"0.11\" stop-color=\"#C17829\"/><stop offset=\"0.26\" stop-color=\"#C67929\"/><stop offset=\"0.54\" stop-color=\"#C67B29\"/><stop offset=\"0.72\" stop-color=\"#C68429\"/><stop offset=\"0.85\" stop-color=\"#C7912B\"/></linearGradient><linearGradient id=\"emcd-coin-lky-23\" x1=\"8.28654\" y1=\"18.482\" x2=\"10.3209\" y2=\"18.2064\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D39229\"/><stop offset=\"0.03\" stop-color=\"#D6942A\"/><stop offset=\"0.18\" stop-color=\"#E49C30\"/><stop offset=\"0.32\" stop-color=\"#E99F32\"/><stop offset=\"0.51\" stop-color=\"#EAA132\"/><stop offset=\"0.63\" stop-color=\"#EEAA33\"/><stop offset=\"0.73\" stop-color=\"#F6B834\"/><stop offset=\"0.8\" stop-color=\"#FFC936\"/></linearGradient><linearGradient id=\"emcd-coin-lky-24\" x1=\"9.03397\" y1=\"18.2713\" x2=\"9.63025\" y2=\"18.2713\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#9D5D26\"/><stop offset=\"0.25\" stop-color=\"#B97B2B\"/><stop offset=\"0.26\" stop-color=\"#B7792A\"/><stop offset=\"0.42\" stop-color=\"#A26325\"/><stop offset=\"0.58\" stop-color=\"#955522\"/><stop offset=\"0.72\" stop-color=\"#915122\"/><stop offset=\"0.82\" stop-color=\"#935322\"/><stop offset=\"0.89\" stop-color=\"#9C5C23\"/><stop offset=\"0.95\" stop-color=\"#AA6A26\"/><stop offset=\"1\" stop-color=\"#BF7F2A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-25\" x1=\"8.84625\" y1=\"17.8242\" x2=\"10.2668\" y2=\"19.3813\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#9D5D26\"/><stop offset=\"0.25\" stop-color=\"#B97B2B\"/><stop offset=\"0.26\" stop-color=\"#B7792A\"/><stop offset=\"0.42\" stop-color=\"#A26325\"/><stop offset=\"0.58\" stop-color=\"#955522\"/><stop offset=\"0.72\" stop-color=\"#915122\"/><stop offset=\"0.82\" stop-color=\"#935322\"/><stop offset=\"0.89\" stop-color=\"#9C5C23\"/><stop offset=\"0.95\" stop-color=\"#AA6A26\"/><stop offset=\"1\" stop-color=\"#BF7F2A\"/></linearGradient><linearGradient id=\"emcd-coin-lky-26\" x1=\"10.0353\" y1=\"15.8889\" x2=\"11.4931\" y2=\"15.8889\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#8A481F\"/><stop offset=\"0.09\" stop-color=\"#9B5A23\"/><stop offset=\"0.25\" stop-color=\"#B97B2B\"/><stop offset=\"0.52\" stop-color=\"#C1842C\"/><stop offset=\"0.85\" stop-color=\"#C5892D\"/><stop offset=\"0.91\" stop-color=\"#C5862C\"/><stop offset=\"0.95\" stop-color=\"#C77D2A\"/><stop offset=\"0.98\" stop-color=\"#C97529\"/></linearGradient><linearGradient id=\"emcd-coin-lky-27\" x1=\"9.15834\" y1=\"16.3458\" x2=\"11.1948\" y2=\"18.9492\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#E4E649\"/><stop offset=\"0.05\" stop-color=\"#E8E347\"/><stop offset=\"0.22\" stop-color=\"#F6DE44\"/><stop offset=\"0.37\" stop-color=\"#FBDC43\"/><stop offset=\"0.61\" stop-color=\"#F9D941\"/><stop offset=\"0.76\" stop-color=\"#F5D03B\"/><stop offset=\"0.88\" stop-color=\"#EEC232\"/><stop offset=\"0.99\" stop-color=\"#E4AD25\"/><stop offset=\"1\" stop-color=\"#E4AC24\"/></linearGradient><linearGradient id=\"emcd-coin-lky-28\" x1=\"28.1761\" y1=\"20.6941\" x2=\"11.2065\" y2=\"12.0594\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.12\" stop-color=\"#FDE379\"/><stop offset=\"0.2\" stop-color=\"#FED554\"/><stop offset=\"0.24\" stop-color=\"#FFD046\"/><stop offset=\"0.34\" stop-color=\"#F1B238\"/><stop offset=\"0.41\" stop-color=\"#EAA131\"/><stop offset=\"0.46\" stop-color=\"#DD972F\"/><stop offset=\"0.57\" stop-color=\"#BB7F2B\"/><stop offset=\"0.67\" stop-color=\"#956427\"/><stop offset=\"0.7\" stop-color=\"#B27E2B\"/><stop offset=\"0.73\" stop-color=\"#D29B30\"/><stop offset=\"0.76\" stop-color=\"#E9B034\"/><stop offset=\"0.79\" stop-color=\"#F7BC36\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-29\" x1=\"26.1046\" y1=\"15.7958\" x2=\"2.51363\" y2=\"22.0089\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.11\" stop-color=\"#FDE379\"/><stop offset=\"0.13\" stop-color=\"#FED554\"/><stop offset=\"0.15\" stop-color=\"#FFD046\"/><stop offset=\"0.21\" stop-color=\"#FDCC44\"/><stop offset=\"0.26\" stop-color=\"#F9C240\"/><stop offset=\"0.31\" stop-color=\"#F1B238\"/><stop offset=\"0.34\" stop-color=\"#EAA131\"/><stop offset=\"0.39\" stop-color=\"#DD972F\"/><stop offset=\"0.47\" stop-color=\"#BB7F2B\"/><stop offset=\"0.56\" stop-color=\"#956427\"/><stop offset=\"0.6\" stop-color=\"#B27E2B\"/><stop offset=\"0.66\" stop-color=\"#D29B30\"/><stop offset=\"0.72\" stop-color=\"#E9B034\"/><stop offset=\"0.77\" stop-color=\"#F7BC36\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-30\" x1=\"16.5758\" y1=\"16.5903\" x2=\"16.7427\" y2=\"9.60474\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.38\" stop-color=\"#FDF59F\"/><stop offset=\"0.41\" stop-color=\"#FBF28C\"/><stop offset=\"0.46\" stop-color=\"#F8F075\"/><stop offset=\"0.5\" stop-color=\"#F7EE67\"/><stop offset=\"0.54\" stop-color=\"#F7ED62\"/><stop offset=\"0.6\" stop-color=\"#F7DA53\"/><stop offset=\"0.67\" stop-color=\"#F7CF4A\"/><stop offset=\"0.74\" stop-color=\"#F8CC48\"/></linearGradient><linearGradient id=\"emcd-coin-lky-31\" x1=\"17.7077\" y1=\"18.2786\" x2=\"24.6896\" y2=\"15.3612\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.1\" stop-color=\"#FDF2AA\"/><stop offset=\"0.38\" stop-color=\"#FAEA5F\"/><stop offset=\"0.59\" stop-color=\"#FAD759\"/><stop offset=\"0.81\" stop-color=\"#FBC956\"/><stop offset=\"0.82\" stop-color=\"#F9C755\"/><stop offset=\"0.89\" stop-color=\"#F1BC4E\"/><stop offset=\"0.97\" stop-color=\"#EFB94C\"/></linearGradient><linearGradient id=\"emcd-coin-lky-32\" x1=\"21.2894\" y1=\"19.2239\" x2=\"21.5057\" y2=\"14.4626\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF6A6\"/><stop offset=\"0.1\" stop-color=\"#FDE986\"/><stop offset=\"0.12\" stop-color=\"#FDE379\"/><stop offset=\"0.2\" stop-color=\"#FED554\"/><stop offset=\"0.24\" stop-color=\"#FFD046\"/><stop offset=\"0.34\" stop-color=\"#F1B238\"/><stop offset=\"0.41\" stop-color=\"#EAA131\"/><stop offset=\"0.46\" stop-color=\"#DD972F\"/><stop offset=\"0.57\" stop-color=\"#BB7F2B\"/><stop offset=\"0.67\" stop-color=\"#956427\"/><stop offset=\"0.7\" stop-color=\"#B27E2B\"/><stop offset=\"0.73\" stop-color=\"#D29B30\"/><stop offset=\"0.76\" stop-color=\"#E9B034\"/><stop offset=\"0.79\" stop-color=\"#F7BC36\"/><stop offset=\"0.82\" stop-color=\"#FCC137\"/><stop offset=\"0.85\" stop-color=\"#EDAE31\"/><stop offset=\"0.89\" stop-color=\"#DF9B2C\"/><stop offset=\"0.93\" stop-color=\"#D79029\"/><stop offset=\"0.97\" stop-color=\"#D58D28\"/></linearGradient><linearGradient id=\"emcd-coin-lky-33\" x1=\"13.0033\" y1=\"18.1934\" x2=\"17.4748\" y2=\"18.0004\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.02\" stop-color=\"#FFDB79\"/><stop offset=\"0.34\" stop-color=\"#AB7D2C\"/></linearGradient><linearGradient id=\"emcd-coin-lky-34\" x1=\"15.2535\" y1=\"16.6798\" x2=\"15.4967\" y2=\"20.5884\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.22\" stop-color=\"#B1812C\"/><stop offset=\"0.55\" stop-color=\"#DCA646\"/><stop offset=\"0.69\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-35\" x1=\"15.3462\" y1=\"16.6524\" x2=\"15.5264\" y2=\"19.549\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.09\" stop-color=\"#B1812C\"/><stop offset=\"0.43\" stop-color=\"#DCA646\"/><stop offset=\"0.65\" stop-color=\"#B97F31\"/><stop offset=\"0.78\" stop-color=\"#AA6E29\"/></linearGradient><linearGradient id=\"emcd-coin-lky-36\" x1=\"13.1938\" y1=\"16.9784\" x2=\"15.758\" y2=\"20.5531\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0.03\" stop-color=\"#C99037\"/><stop offset=\"0.21\" stop-color=\"#FFDB6D\"/><stop offset=\"0.45\" stop-color=\"#FFD471\"/><stop offset=\"0.63\" stop-color=\"#E7B557\"/><stop offset=\"0.87\" stop-color=\"#CC933A\"/><stop offset=\"0.94\" stop-color=\"#E7AC55\"/><stop offset=\"1\" stop-color=\"#F9BD67\"/></linearGradient><linearGradient id=\"emcd-coin-lky-37\" x1=\"16.78\" y1=\"26.547\" x2=\"17.752\" y2=\"23.5374\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#E4E649\"/><stop offset=\"0.02\" stop-color=\"#E8E347\"/><stop offset=\"0.08\" stop-color=\"#F6DE44\"/><stop offset=\"0.14\" stop-color=\"#FBDC43\"/><stop offset=\"0.46\" stop-color=\"#FAD941\"/><stop offset=\"0.66\" stop-color=\"#FAD03D\"/><stop offset=\"0.83\" stop-color=\"#F9C235\"/><stop offset=\"0.94\" stop-color=\"#F8B42E\"/></linearGradient><linearGradient id=\"emcd-coin-lky-38\" x1=\"8.364\" y1=\"8.364\" x2=\"22.6665\" y2=\"22.6665\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#FEF8BD\"/><stop offset=\"1\" stop-color=\"#6E441B\"/></linearGradient><clipPath id=\"emcd-coin-lky-39\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "maps": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-maps-2)\"><mask id=\"emcd-coin-maps-1\" style=\"mask-type:luminance\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"32\" height=\"32\"><path d=\"M32 0H0V32H32V0Z\" fill=\"white\"/></mask><g mask=\"url(#emcd-coin-maps-1)\"><path d=\"M0 16C0 7.16346 7.16346 0 16 0C24.8365 0 32 7.16346 32 16C32 24.8365 24.8365 32 16 32C7.16346 32 0 24.8365 0 16Z\" fill=\"#6E7FFC\"/><path d=\"M13.2242 6.50874C14.2886 5.9117 14.8208 5.6132 15.3851 5.49623C15.8845 5.39272 16.4 5.39272 16.8994 5.49623C17.4636 5.6132 17.9959 5.9117 19.0603 6.50874L23.0283 8.73427C24.1328 9.35379 24.6852 9.66355 25.0871 10.1018C25.4428 10.4895 25.7118 10.9481 25.8763 11.4472C26.0622 12.0115 26.0622 12.6433 26.0622 13.907V18.0929C26.0622 19.3565 26.0622 19.9884 25.8763 20.5526C25.7118 21.0518 25.4428 21.5103 25.0871 21.898C24.6852 22.3363 24.1328 22.646 23.0283 23.2655L19.0603 25.4911C17.9959 26.0881 17.4636 26.3866 16.8994 26.5036C16.4 26.6072 15.8845 26.6072 15.3851 26.5036C14.8208 26.3866 14.2886 26.0881 13.2242 25.4911L9.25621 23.2655C8.15164 22.646 7.59932 22.3363 7.19733 21.898C6.84169 21.5103 6.5727 21.0518 6.40819 20.5526C6.22223 19.9884 6.22223 19.3565 6.22223 18.0929V13.907C6.22223 12.6433 6.22223 12.0115 6.40819 11.4472C6.5727 10.9481 6.84169 10.4895 7.19733 10.1018C7.59932 9.66362 8.15164 9.35379 9.25621 8.73427L13.2242 6.50874Z\" fill=\"white\" fill-opacity=\"0.3\"/><path d=\"M11.8878 19.5603C12.4501 19.5603 12.8423 19.2148 12.8423 18.5694V15.2057C12.8423 14.4234 13.3327 13.8758 14.0584 13.8758C14.7644 13.8758 15.1894 14.3191 15.1894 15.0688V18.5694C15.1894 19.2148 15.5424 19.5603 16.1047 19.5603C16.6735 19.5603 17.0265 19.2148 17.0265 18.5694V15.1796C17.0265 14.4038 17.5038 13.8758 18.2295 13.8758C18.9682 13.8758 19.3735 14.3191 19.3735 15.1274V18.5694C19.3735 19.2148 19.7593 19.5603 20.3215 19.5603C20.8903 19.5603 21.2826 19.2148 21.2826 18.5694V14.6516C21.2826 13.2435 20.3607 12.3048 18.9878 12.3048C17.9614 12.3048 17.1246 12.8589 16.8108 13.7389H16.7715C16.5361 12.8262 15.8301 12.3048 14.8167 12.3048C13.8622 12.3048 13.1104 12.8589 12.8162 13.6998H12.777V13.263C12.777 12.6242 12.3978 12.2917 11.8551 12.2917C11.3125 12.2917 10.9333 12.6242 10.9333 13.263V18.5694C10.9333 19.2148 11.3191 19.5603 11.8878 19.5603Z\" fill=\"white\"/></g></g><defs><clipPath id=\"emcd-coin-maps-2\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "xmr": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-xmr-1)\"><path d=\"M31.9997 16.0001C31.9997 24.8365 24.837 32.0002 16.0001 32.0002C7.16314 32.0002 0.000457764 24.8365 0.000457764 16.0001C0.000457764 7.16379 7.16331 0 16.0001 0C24.8368 0 31.9997 7.16311 31.9997 16.0001Z\" fill=\"white\"/><path d=\"M16.0001 0C7.16631 0 -0.00906579 7.17393 0.00217995 15.9996C0.00439502 17.7654 0.285965 19.4639 0.814429 21.0527H5.60136V7.593L16.0001 17.9916L26.3983 7.593V21.053H31.1863C31.7155 19.4642 31.9956 17.7657 31.9988 15.9999C32.0138 7.16498 24.8348 0.00212987 16.0001 0.00212987V0Z\" fill=\"#F26822\"/><path d=\"M13.6087 20.3822L9.07058 15.8439V24.3135H5.60102L2.32706 24.314C5.13534 28.9214 10.2106 32.0034 16.0001 32.0034C21.7896 32.0034 26.8651 28.9207 29.6739 24.3134H22.9286V15.8439L18.3902 20.3822L15.9996 22.7729L13.6087 20.3822Z\" fill=\"#4D4D4D\"/></g><defs><clipPath id=\"emcd-coin-xmr-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "pep": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-pep-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#208241\"/><path d=\"M16 30.7173C24.128 30.7173 30.7171 24.1282 30.7171 16.0002C30.7171 7.87216 24.128 1.28308 16 1.28308C7.87192 1.28308 1.28284 7.87216 1.28284 16.0002C1.28284 24.1282 7.87192 30.7173 16 30.7173Z\" fill=\"#269B4D\"/><path d=\"M0.999634 16C0.999634 7.71528 7.71528 0.99939 16 0.99939C24.2845 0.99939 31.0001 7.71528 31.0001 16C31.0001 24.2845 24.2845 30.9996 16 31.0001C7.71528 30.9999 0.999634 24.2845 0.999634 16ZM5.75355 5.75356C3.13076 8.3761 1.50982 11.9975 1.50933 16C1.50957 20.002 3.13076 23.6222 5.75355 26.247C8.37659 28.8688 11.9975 30.4904 16 30.4904C20.0025 30.4904 23.6229 28.869 26.2467 26.247C28.8692 23.6222 30.4904 20.002 30.4904 16C30.4904 11.9975 28.8695 8.3761 26.2467 5.75356C23.6229 3.13076 20.0025 1.50908 16 1.50908C11.9975 1.50933 8.37659 3.13076 5.75355 5.75356Z\" fill=\"#16532A\"/><path d=\"M28.8068 18.2692C28.808 15.0883 28.0153 13.0475 27.016 11.7995L27.0147 11.798C26.289 10.8999 25.4945 10.4262 24.8369 10.2267C24.7799 9.92245 24.7014 9.58759 24.5939 9.23792C24.1946 7.93628 23.3474 6.33781 21.555 5.61525C20.6438 5.252 19.7815 5.08407 18.9871 5.08185C18.9811 5.08185 18.9742 5.08136 18.9673 5.08136C18.3141 5.08136 17.7101 5.19594 17.1708 5.39769C16.8009 5.07395 16.364 4.7954 15.8568 4.59364C14.9483 4.23138 14.087 4.06419 13.2933 4.06123C13.2859 4.06123 13.2775 4.06074 13.2678 4.06074C11.4703 4.05777 10.0652 4.92652 9.30686 6.08988C9.23648 6.09506 9.16413 6.10198 9.09079 6.11087C8.14573 6.2336 7.15721 6.57512 6.37712 7.30978C6.3623 7.32163 6.34822 7.33497 6.3344 7.35053C6.04869 7.40782 5.78174 7.5024 5.53874 7.65229C5.04535 7.94739 4.74803 8.49116 4.75173 9.05839C4.75173 9.05839 4.75124 9.06679 4.75173 9.08531C4.75223 9.16532 4.75815 9.24483 4.76729 9.32262C4.74556 9.3488 4.72407 9.37473 4.70284 9.4014C4.35934 9.84614 4.14968 10.3346 4.08572 10.8191C4.07041 10.9421 4.06177 11.072 4.06177 11.2122C4.06177 11.6424 4.1445 12.2025 4.4796 12.7423C4.53911 12.8386 4.60628 12.9322 4.68061 13.0218C4.65839 13.1186 4.64678 13.2177 4.64555 13.3164C4.6448 13.3226 4.64456 13.3448 4.64678 13.3742C4.66777 13.975 5.02584 14.5023 5.56097 14.7895C5.59208 14.8697 5.62789 14.9478 5.66641 15.0236C4.92632 15.8212 4.69791 16.8008 4.69889 17.5397C4.69889 17.5446 4.69938 17.5513 4.69963 17.5589C4.70308 17.7071 4.71123 17.8489 4.72728 17.9857C4.44552 18.1943 4.22623 18.4889 4.11116 18.8411C4.04967 19.0263 4.01855 19.2201 4.01855 19.4135C4.01979 19.7743 4.12449 20.1291 4.32551 20.4307C4.29513 20.5657 4.28007 20.7008 4.28007 20.8344C4.27982 21.4451 4.58974 22.0484 5.14536 22.384C5.43256 22.5707 5.73259 22.7433 6.04424 22.9036C6.97052 25.1023 9.7131 27.5105 15.3212 27.511C15.34 27.511 15.3582 27.511 15.3767 27.5105H15.4074C16.3154 27.5105 17.2975 27.4508 18.3638 27.3224C19.9506 27.1265 22.4717 26.582 24.6841 25.2387C26.8769 23.9224 28.7915 21.6802 28.8061 18.34L28.8068 18.3371V18.2729V18.2692Z\" fill=\"#212121\"/><path d=\"M11.3911 12.9122C11.434 12.5981 11.5358 11.9462 11.9845 11.3372C12.026 11.2797 12.0749 11.2244 12.123 11.1683C12.1282 11.0824 12.1104 11.0073 12.0455 10.9421C10.2895 9.73505 7.68049 9.34611 6.50109 9.46045C5.69704 9.54046 5.19969 10.4181 5.13425 10.9493C5.06387 11.5251 5.18191 12.6208 6.49812 12.9592C8.0593 13.3609 10.8416 13.535 11.2355 13.1407C11.2933 13.0831 11.3422 13.0295 11.3869 12.9774C11.3891 12.9564 11.3884 12.9332 11.3911 12.9122Z\" fill=\"white\"/><path d=\"M10.3183 11.5335C10.3183 12.2092 9.75379 12.7559 9.05692 12.7559C8.36053 12.7559 7.79602 12.2092 7.79602 11.5335C7.79602 10.8589 8.36053 10.3109 9.05692 10.3109C9.75379 10.3109 10.3183 10.8589 10.3183 11.5335Z\" fill=\"#212121\"/><path d=\"M9.8385 11.2503C9.8385 11.4651 9.66367 11.6397 9.44858 11.6397C9.23324 11.6397 9.05865 11.4651 9.05865 11.2503C9.05865 11.0345 9.23324 10.8601 9.44858 10.8601C9.66367 10.8601 9.8385 11.0345 9.8385 11.2503Z\" fill=\"white\"/><path d=\"M21.5928 13.8178C21.5928 13.3291 20.7969 13.3017 20.2842 13.0456C19.4328 12.6206 17.9795 10.9957 14.8297 10.7759C12.3388 10.6013 12.0067 12.3895 11.9286 12.9831C11.8188 13.818 12.323 15.2528 15.5864 15.4419C18.0771 15.5874 19.5434 14.4013 20.3472 14.2442C21.1515 14.0862 21.5928 14.1492 21.5928 13.8178Z\" fill=\"white\"/><path d=\"M18.0114 13.3147C18.0114 14.1415 17.3192 14.8127 16.466 14.8127C15.6131 14.8127 14.9211 14.1413 14.9211 13.3147C14.9211 12.4875 15.6131 11.8173 16.466 11.8173C17.3192 11.8173 18.0114 12.4877 18.0114 13.3147Z\" fill=\"#212121\"/><path d=\"M17.3656 12.9786C17.3656 13.2241 17.1668 13.4234 16.922 13.4234C16.6754 13.4234 16.4766 13.2241 16.4766 12.9786C16.4766 12.7332 16.6754 12.5339 16.922 12.5339C17.1668 12.5339 17.3656 12.7332 17.3656 12.9786Z\" fill=\"white\"/><path d=\"M6.44546 8.92159C6.59881 8.90554 6.76352 8.89961 6.93934 8.89961C8.31285 8.90702 10.5067 9.31399 12.2002 10.403C12.2346 10.3331 12.2694 10.2637 12.3099 10.1995C12.3408 10.1524 12.3761 10.1091 12.4101 10.0644C11.1846 8.87739 9.74685 8.51241 7.83229 8.32473C7.61622 8.3025 7.41891 8.29238 7.2379 8.29238C6.14888 8.31608 5.81278 8.60575 5.80859 9.07643C5.80859 9.0868 5.81303 9.10137 5.81303 9.11199C6.0012 9.01444 6.21185 8.94505 6.44546 8.92159ZM24.3454 11.1535C24.2842 11.9434 24.1222 12.2385 24.0721 12.2329C24.021 12.2277 23.9935 12.0138 23.9493 11.6333C23.9032 11.2537 23.8422 10.705 23.6903 10.0523C23.536 9.40461 23.2856 8.64008 22.7978 7.95036C22.5502 7.61229 22.2447 7.2967 21.8693 7.05321C21.7728 6.99666 21.6804 6.9327 21.5762 6.88529L21.4234 6.80899L21.2628 6.74429C21.1596 6.69761 21.0354 6.66477 20.9184 6.62575C20.7991 6.59069 20.6825 6.54278 20.56 6.51611C20.117 6.39535 19.6649 6.32423 19.2142 6.29633C18.764 6.28275 18.3158 6.32399 17.8906 6.43882C17.232 6.60871 16.6351 6.97839 16.2094 7.48783C16.383 7.4587 16.5573 7.46363 16.7275 7.45153C16.8149 7.44808 16.9018 7.43993 16.9885 7.4424C17.0737 7.44758 17.1584 7.45277 17.2421 7.45795C17.4108 7.47129 17.5772 7.47425 17.7365 7.49747C17.8955 7.52414 18.0508 7.55056 18.2025 7.57599C18.2785 7.58958 18.3538 7.60316 18.4272 7.61625C18.5003 7.6323 18.5702 7.65403 18.6405 7.6728C18.7796 7.71132 18.9151 7.7491 19.0468 7.78614C19.31 7.85158 19.5404 7.95728 19.7545 8.03827C20.1869 8.19607 20.5072 8.3835 20.7302 8.50969C20.9507 8.63859 21.0643 8.72601 21.048 8.76132C21.0315 8.79688 20.8882 8.77565 20.6445 8.70971C20.399 8.64674 20.0612 8.51734 19.6283 8.41264C18.7801 8.17681 17.5686 7.89505 16.2654 8.04395C15.6701 8.10742 15.0979 8.30374 14.5973 8.60452C14.4746 8.6828 14.357 8.76824 14.2402 8.85492L14.0829 8.99642C14.6465 8.83467 15.2342 8.79293 15.8049 8.82306C16.5954 8.87862 17.3233 9.06309 17.9545 9.293C18.5872 9.51969 19.129 9.78664 19.5683 10.0331C20.4467 10.5272 20.9287 10.9223 20.8946 10.9779C20.8534 11.0461 20.303 10.7631 19.4038 10.366C18.9537 10.1667 18.4131 9.94369 17.7997 9.75132C17.1875 9.55624 16.4985 9.39844 15.7725 9.34683C15.111 9.31102 14.4388 9.3777 13.8446 9.63032C13.5503 9.75577 13.2722 9.9232 13.0458 10.1363C12.9295 10.2405 12.8324 10.3603 12.7507 10.4838C12.6993 10.5613 12.6623 10.6435 12.6346 10.7221C13.0989 10.4166 13.7199 10.2138 14.4978 10.2208C14.6176 10.2208 14.7403 10.2247 14.867 10.2343C16.5287 10.3492 17.7693 10.8433 18.6845 11.3612C19.5903 11.8748 20.2175 12.4163 20.526 12.5603C20.786 12.7189 21.3228 12.7235 21.8246 13.1258C21.9955 13.2698 22.1417 13.5432 22.1343 13.8175C22.1469 14.0168 22.0296 14.2951 21.8493 14.4245C21.6755 14.5588 21.5226 14.5927 21.3853 14.6258C21.109 14.6823 20.8238 14.7011 20.4497 14.7754C20.2341 14.805 19.6701 15.1056 18.9317 15.4066C18.1852 15.7066 17.2127 15.9955 16.0096 15.9955C16.0084 15.9955 16.0071 15.9955 16.0056 15.9955C15.8592 15.9955 15.7088 15.9916 15.5542 15.9825C13.9827 15.8899 12.9509 15.5234 12.283 14.989C11.9713 14.7426 11.7548 14.4576 11.6095 14.1677C11.5745 14.3331 11.5683 14.5122 11.5957 14.687C11.6419 15.009 11.7748 15.3244 11.9723 15.5977C12.1701 15.8704 12.4301 16.1017 12.7245 16.283C12.7941 16.3341 12.8764 16.3682 12.9514 16.4114L13.0668 16.4734L13.1912 16.5285L13.4399 16.6374C13.5241 16.6727 13.6108 16.7008 13.694 16.7327C13.8782 16.8055 14.0671 16.852 14.2496 16.9105C14.4373 16.9507 14.6188 17.0033 14.8025 17.0268C15.1673 17.0942 15.5256 17.1135 15.8669 17.1145C16.5511 17.1085 17.1692 17.0023 17.6836 16.8804C18.7102 16.6262 19.3379 16.3825 19.3715 16.4623C19.3996 16.5235 18.8329 16.8959 17.792 17.2609C17.2712 17.4367 16.622 17.5938 15.8795 17.6293C15.5093 17.6432 15.1162 17.6333 14.7161 17.5686C14.5139 17.5444 14.3143 17.4918 14.1096 17.4491C13.9098 17.3888 13.7029 17.3382 13.5044 17.2587C13.4117 17.2241 13.3189 17.1922 13.2288 17.1552L12.9603 17.0374L12.8255 16.9786L12.6919 16.9068C12.6033 16.8566 12.5102 16.8171 12.4264 16.7571C12.08 16.5433 11.7646 16.264 11.5197 15.9259C11.2732 15.5883 11.1026 15.19 11.0411 14.765C11.0077 14.5539 11.01 14.3344 11.0463 14.1158C11.0623 14.0025 11.0954 13.8891 11.1401 13.7782C11.0418 13.8047 10.9418 13.8239 10.8337 13.8452C10.5561 13.8876 10.2356 13.9039 9.8802 13.9044C8.7855 13.9029 7.37446 13.7434 6.36174 13.4841C6.14863 13.4323 5.96144 13.3589 5.79155 13.2725C5.65425 13.4691 5.8234 13.8254 6.11085 13.9679C6.20888 14.0168 6.32075 14.036 6.41804 14.0867C6.50028 14.1296 6.48472 14.163 6.53361 14.3287C6.56942 14.4467 6.61832 14.565 6.67462 14.6756C6.70722 14.7386 6.74352 14.8003 6.78747 14.8564C6.86477 14.9559 6.9428 15.053 7.0401 15.133C7.17567 15.2419 7.3305 15.3253 7.48336 15.4063C7.64215 15.4918 7.80587 15.5698 7.9733 15.637C8.06837 15.6735 8.16517 15.7069 8.26346 15.735C8.41434 15.7787 8.56942 15.8103 8.72549 15.8294C8.96577 15.8597 9.20802 15.8642 9.44978 15.8639C9.61449 15.8637 9.78192 15.8568 9.94613 15.8708C10.0138 15.876 10.0824 15.8849 10.1417 15.92C10.1432 15.9205 10.1548 15.9264 10.1548 15.9276C10.2677 15.9513 8.48274 16.8487 6.67931 15.5068C5.96984 16.1054 5.75673 16.9243 5.75475 17.5461C5.75253 17.6511 5.75994 17.7503 5.77154 17.8412C6.05281 17.8486 6.33803 17.9323 6.59041 18.1012C8.05084 19.0947 10.6158 19.7289 13.2149 19.7224C13.2268 19.7224 13.2399 19.7224 13.2527 19.7224C13.2641 19.7224 13.2678 19.7224 13.2683 19.7224C15.1238 19.7227 17.0075 19.4214 18.5423 18.8529C19.4468 18.5203 20.3393 18.0817 20.9944 17.4866C21.2542 17.2532 21.5179 16.97 21.8679 16.708C22.2143 16.447 22.6726 16.2193 23.2285 16.1733C23.2994 16.1664 23.3688 16.164 23.4362 16.164C23.9698 16.1608 24.4566 16.3613 24.8045 16.6808C25.1549 16.9996 25.3745 17.4192 25.4742 17.8629C25.51 18.0227 25.5246 18.1837 25.5246 18.342C25.5246 18.3699 25.5224 18.3976 25.5214 18.4247C25.5239 18.4665 25.5246 18.5089 25.5246 18.5499C25.5209 19.0505 25.3848 19.5276 25.1255 19.9276C23.999 21.6296 22.1983 22.7384 20.201 23.4589C18.1923 24.1775 15.9271 24.5141 13.6868 24.5161C11.5772 24.5089 9.48929 24.2124 7.64585 23.5738C8.78081 25.0616 11.0991 26.4793 15.4387 26.486C16.301 26.486 17.2433 26.4292 18.2726 26.3047C19.7567 26.1257 22.1676 25.5923 24.1817 24.364C26.198 23.1283 27.8086 21.2397 27.812 18.2729C27.8098 12.6598 25.2547 11.3204 24.3454 11.1535ZM12.7149 9.73033C12.8149 9.63921 12.9216 9.55698 13.0317 9.48141C13.0423 9.45894 13.0492 9.43326 13.0616 9.41227C13.106 9.33621 13.1406 9.25003 13.1947 9.18162L13.3461 8.96703C13.4001 8.90085 13.4592 8.83813 13.516 8.77343L13.6026 8.67736L13.6975 8.59192L13.8888 8.42054C14.0244 8.31905 14.1625 8.21904 14.3049 8.12767C14.5828 7.96024 14.8779 7.82516 15.1821 7.71996C15.2347 7.61131 15.2989 7.49475 15.3184 7.4624C15.5661 7.05346 15.893 6.69465 16.2728 6.40943C16.3684 6.33732 16.4679 6.27089 16.5694 6.20842C16.2699 5.94024 15.9224 5.71132 15.5098 5.54611C14.6983 5.22311 13.9607 5.0863 13.3051 5.0863C11.8466 5.08754 10.7862 5.76095 10.2079 6.62995C12.0007 6.92653 12.4064 7.3772 12.3788 7.44116C12.3464 7.5187 11.9898 7.4303 11.4248 7.32683C10.8606 7.22904 10.0753 7.13199 9.22802 7.23324C8.61634 7.31053 8.01627 7.51204 7.52139 7.84664C7.63573 7.85232 7.75376 7.86047 7.87724 7.87233C9.80982 8.05951 11.3895 8.44919 12.7149 9.73033Z\" fill=\"#269B4D\"/><path d=\"M24.8428 18.0049C24.6865 17.3046 24.1334 16.7455 23.2888 16.8194C22.4455 16.8942 21.9973 17.456 21.4318 17.9682C20.6791 18.649 19.7131 19.1137 18.7693 19.4619C17.1409 20.0635 15.1881 20.3729 13.2592 20.3722C10.5428 20.3788 7.87285 19.7459 6.22968 18.6396C5.81284 18.3608 5.24882 18.4744 4.97076 18.8915C4.77321 19.1881 4.77642 19.5572 4.94311 19.8469C6.61912 20.9428 9.86297 21.9479 13.3582 21.9449C16.7142 21.9449 20.2939 21.032 23.0199 18.4643C23.1244 18.3657 23.2881 18.3709 23.3866 18.4746C23.4847 18.5793 23.4792 18.7433 23.3748 18.8421C20.524 21.5256 16.8043 22.4633 13.3595 22.4633H13.358C10.0546 22.4603 7.00534 21.6096 5.13227 20.564C4.99546 20.949 5.1298 21.3908 5.48614 21.6247C7.61998 23.0204 10.629 23.6528 13.6901 23.6605C15.8637 23.659 18.0615 23.3296 19.984 22.6418C21.9008 21.9506 23.5706 20.9026 24.5855 19.3636C24.8206 19.007 24.9429 18.4561 24.8428 18.0049Z\" fill=\"#C07A4E\"/></g><defs><clipPath id=\"emcd-coin-pep-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "matic": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-matic-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#8247E5\"/><path d=\"M21.1818 12.4674C20.8178 12.2594 20.3497 12.2594 19.9337 12.4674L17.0216 14.1834L15.0455 15.2755L12.1854 16.9916C11.8213 17.1996 11.3533 17.1996 10.9373 16.9916L8.70119 15.6395C8.33718 15.4315 8.07716 15.0155 8.07716 14.5475V11.9473C8.07716 11.5313 8.28517 11.1153 8.70119 10.8553L10.9373 9.55523C11.3013 9.34722 11.7693 9.34722 12.1854 9.55523L14.4215 10.9073C14.7855 11.1153 15.0455 11.5313 15.0455 11.9993V13.7154L17.0216 12.5714V10.8033C17.0216 10.3873 16.8136 9.97125 16.3975 9.71123L12.2374 7.26712C11.8733 7.05911 11.4053 7.05911 10.9893 7.26712L6.7251 9.76324C6.30908 9.97125 6.10107 10.3873 6.10107 10.8033V15.6915C6.10107 16.1075 6.30908 16.5235 6.7251 16.7836L10.9373 19.2277C11.3013 19.4357 11.7693 19.4357 12.1854 19.2277L15.0455 17.5636L17.0216 16.4195L19.8817 14.7555C20.2457 14.5475 20.7137 14.5475 21.1298 14.7555L23.3659 16.0555C23.7299 16.2635 23.9899 16.6796 23.9899 17.1476V19.7477C23.9899 20.1637 23.7819 20.5797 23.3659 20.8397L21.1818 22.1398C20.8178 22.3478 20.3497 22.3478 19.9337 22.1398L17.6976 20.8397C17.3336 20.6317 17.0736 20.2157 17.0736 19.7477V18.0836L15.0975 19.2277V20.9437C15.0975 21.3598 15.3055 21.7758 15.7215 22.0358L19.9337 24.4799C20.2977 24.6879 20.7657 24.6879 21.1818 24.4799L25.394 22.0358C25.758 21.8278 26.018 21.4118 26.018 20.9437V16.0035C26.018 15.5875 25.81 15.1715 25.394 14.9115L21.1818 12.4674Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-matic-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "sol": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-sol-2)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"black\"/><path d=\"M9.87352 20.4104C9.93376 20.3442 10.0071 20.2913 10.089 20.255C10.1707 20.2188 10.2593 20.2001 10.3487 20.2L25.0111 20.212C25.0736 20.2122 25.1347 20.2304 25.1869 20.2646C25.2392 20.2987 25.2804 20.3474 25.3055 20.4045C25.3307 20.4616 25.3387 20.5249 25.3287 20.5865C25.3186 20.6481 25.2908 20.7054 25.2487 20.7516L22.1263 24.1896C22.0661 24.2558 21.9927 24.3088 21.9108 24.345C21.8289 24.3813 21.7403 24.4 21.6507 24.4L6.98874 24.388C6.9263 24.3878 6.86523 24.3696 6.81297 24.3354C6.76071 24.3013 6.71949 24.2526 6.69433 24.1955C6.66917 24.1384 6.66114 24.0751 6.67123 24.0135C6.68131 23.9519 6.70907 23.8946 6.75114 23.8484L9.87352 20.4104ZM25.2487 17.5484C25.2908 17.5946 25.3186 17.6519 25.3287 17.7135C25.3387 17.7751 25.3307 17.8384 25.3055 17.8955C25.2804 17.9526 25.2392 18.0013 25.1869 18.0354C25.1347 18.0696 25.0736 18.0878 25.0111 18.088L10.3491 18.1C10.2596 18.1 10.171 18.0813 10.0891 18.045C10.0072 18.0088 9.93376 17.9558 9.87352 17.8896L6.75114 14.4496C6.70907 14.4034 6.68131 14.3461 6.67123 14.2845C6.66114 14.2229 6.66917 14.1596 6.69433 14.1025C6.71949 14.0454 6.76071 13.9967 6.81297 13.9626C6.86523 13.9284 6.9263 13.9102 6.98874 13.91L21.6511 13.898C21.7407 13.8981 21.8291 13.9168 21.911 13.953C21.9928 13.9893 22.0662 14.0422 22.1263 14.1084L25.2487 17.5484ZM9.87352 7.81041C9.93376 7.74419 10.0071 7.69127 10.089 7.65504C10.1707 7.61881 10.2593 7.60006 10.3487 7.60001L25.0111 7.61201C25.0736 7.61213 25.1347 7.63039 25.1869 7.66456C25.2392 7.69873 25.2804 7.74733 25.3055 7.80448C25.3307 7.86163 25.3387 7.92485 25.3287 7.98647C25.3186 8.04809 25.2908 8.10545 25.2487 8.15161L22.1263 11.5896C22.0661 11.6558 21.9927 11.7088 21.9108 11.745C21.8289 11.7813 21.7403 11.8 21.6507 11.8L6.98874 11.788C6.9263 11.7878 6.86523 11.7696 6.81297 11.7354C6.76071 11.7013 6.71949 11.6526 6.69433 11.5955C6.66917 11.5384 6.66114 11.4751 6.67123 11.4135C6.68131 11.3519 6.70907 11.2946 6.75114 11.2484L9.87352 7.81041Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"url(#emcd-coin-sol-1)\"/></g><defs><linearGradient id=\"emcd-coin-sol-1\" x1=\"7.23354\" y1=\"24.7664\" x2=\"24.7663\" y2=\"7.23359\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#9945FF\"/><stop offset=\"0.2\" stop-color=\"#7962E7\"/><stop offset=\"1\" stop-color=\"#00D18C\"/></linearGradient><clipPath id=\"emcd-coin-sol-2\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "usdt": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-usdt-1)\"><path d=\"M16 0C24.8374 0 32 7.16407 32 16C32 24.8374 24.8374 32 16 32C7.16407 32 0 24.8366 0 16C0 7.16407 7.16407 0 16 0Z\" fill=\"#009393\"/><path d=\"M9.05084 7H23.2291C23.5673 7 23.8799 7.17803 24.0486 7.46686L28.1794 14.5383C28.3935 14.905 28.3299 15.3679 28.0244 15.6652L16.6545 26.7312C16.2862 27.0896 15.6937 27.0896 15.3254 26.7312L3.97091 15.6802C3.65827 15.3759 3.59972 14.8995 3.82963 14.5305L8.24501 7.44417C8.41697 7.16819 8.72212 7 9.05084 7ZM21.3984 10.1571V12.1413H17.3596V13.5169C20.1962 13.6639 22.3243 14.2677 22.3401 14.9914L22.34 16.5001C22.3243 17.2239 20.1962 17.8276 17.3596 17.9746V21.3507H14.6778V17.9746C11.8412 17.8276 9.71301 17.2239 9.69722 16.5001L9.69733 14.9914C9.7131 14.2677 11.8412 13.6639 14.6778 13.5169V12.1413H10.639V10.1571H21.3984ZM16.0187 16.9382C19.0458 16.9382 21.576 16.4276 22.1952 15.7458C21.6701 15.1676 19.7708 14.7126 17.3596 14.5876V16.0279C16.9274 16.0503 16.4788 16.0621 16.0187 16.0621C15.5586 16.0621 15.1099 16.0503 14.6778 16.0279V14.5876C12.2665 14.7126 10.3673 15.1676 9.84217 15.7458C10.4614 16.4276 12.9915 16.9382 16.0187 16.9382Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-usdt-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "ton": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-ton-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#2992FA\"/><path d=\"M22.4203 8.45154C23.0507 8.4507 23.6374 8.77481 23.9672 9.30896C24.2991 9.84686 24.3214 10.5185 24.0268 11.0756L16.7172 24.972C16.6148 25.239 16.3581 25.4291 16.0551 25.4291C15.7825 25.4291 15.5484 25.2744 15.4291 25.0492H15.4184L8.08439 11.0775C7.78894 10.5189 7.81104 9.84687 8.14298 9.30896C8.47275 8.7748 9.0595 8.45069 9.68888 8.45154H22.4203ZM9.6879 9.87341C9.54971 9.87324 9.42239 9.94352 9.35294 10.056C9.28571 10.165 9.28152 10.2997 9.3422 10.4144L15.3442 21.8461V9.87341H9.6879ZM16.766 21.8265L22.769 10.4125C22.8286 10.2997 22.8245 10.165 22.7572 10.056C22.6878 9.94351 22.5605 9.87325 22.4213 9.87341H16.766V21.8265Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-ton-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "trx": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-trx-1)\"><path d=\"M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z\" fill=\"#EB322A\"/><path d=\"M8.37402 7.11813C8.58275 7.0919 8.77865 7.14424 8.94824 7.19235C9.00035 7.20545 9.04793 7.21928 9.0957 7.23239C10.9744 7.69166 12.8488 8.15105 14.7275 8.61032C16.7975 9.11769 18.9372 9.64252 21.042 10.1543L21.0508 10.1582C21.1724 10.1975 21.2725 10.2674 21.3594 10.333C21.3811 10.3461 21.3986 10.3599 21.416 10.373C22.2032 10.9329 23.0084 11.4971 23.7607 12.0263C24.0125 12.1926 24.0082 12.5071 23.9951 12.6601V12.7129L23.9648 12.7568C23.3865 13.5922 22.8036 14.4492 22.2383 15.2802C21.8947 15.7832 21.5516 16.2909 21.208 16.7939C20.3687 18.023 19.5288 19.2562 18.6895 20.4853L15.2451 25.5371C15.1625 25.6857 14.9975 25.7782 14.8105 25.7783H14.7666C14.5667 25.7607 14.4061 25.6465 14.3496 25.4716C13.432 22.8998 12.4924 20.28 11.5879 17.7519C10.4137 14.4671 9.19601 11.0726 8.00879 7.72653L8 7.69528V7.49411L8.0127 7.45993C8.03444 7.40307 8.07853 7.30233 8.16113 7.2236L8.21289 7.17965C8.26073 7.14904 8.31314 7.12688 8.37402 7.11813ZM9.39551 9.44137C10.8698 13.5704 12.3441 17.6908 13.8184 21.8154L14.2842 23.1142C14.3451 23.2935 14.4104 23.4774 14.4756 23.6523C14.4973 23.7135 14.5232 23.7791 14.5449 23.8447C14.5841 23.4773 14.6191 23.1096 14.6582 22.7509C14.7495 21.885 14.8456 20.9928 14.9238 20.1093L14.9277 20.0791C14.9277 20.0791 14.9969 19.4748 15.0273 19.208C15.0491 19.0156 15.0758 18.8188 15.0889 18.622V18.6181C15.1237 18.3076 15.1541 18.0005 15.1846 17.6943C15.2324 17.257 15.276 16.8019 15.3281 16.3515C15.1673 16.1723 15.0189 15.9849 14.8711 15.8056C14.7581 15.6658 14.6408 15.5212 14.5234 15.3857C13.9276 14.6596 13.3321 13.9414 12.7363 13.2197C11.5839 11.8288 10.4007 10.3946 9.22656 8.96872C9.27873 9.12174 9.339 9.28399 9.39551 9.44137ZM19.3945 14.8818C18.3856 15.4067 17.3806 15.9365 16.376 16.4658C16.3109 16.505 16.2457 16.531 16.1807 16.5615C16.1241 16.5834 16.0713 16.6104 16.0234 16.6367C15.9973 17.0258 15.9536 17.415 15.9102 17.791L15.8975 17.8955C15.8453 18.486 15.7806 19.0901 15.7197 19.6718C15.6806 20.0349 15.6407 20.4153 15.6016 20.7871C15.5581 21.2507 15.5058 21.7233 15.458 22.1826C15.4015 22.6987 15.3491 23.2281 15.3057 23.7529C15.6536 23.2324 16.0105 22.7115 16.3584 22.2041C16.6671 21.7492 16.9936 21.277 17.3066 20.8134C18.1025 19.6544 18.9022 18.4775 19.6807 17.3359C20.5852 16.0019 21.5206 14.6332 22.4512 13.2773C21.4295 13.8152 20.3989 14.3571 19.3945 14.8818ZM9.96094 8.70602C10.0827 8.85467 10.205 9.01193 10.3311 9.15622L10.335 9.1611C10.8916 9.8347 11.4531 10.5129 12.0098 11.1865C13.2361 12.6692 14.5018 14.2044 15.7412 15.7177C16.3805 15.031 17.0236 14.3351 17.6455 13.6572C18.4631 12.7737 19.3072 11.86 20.1465 10.959C17.6242 10.3422 15.0975 9.72509 12.5752 9.10836C12.1273 8.99465 11.6706 8.8852 11.2314 8.78024C10.7313 8.66214 10.2222 8.53939 9.71777 8.40817C9.80034 8.50869 9.88271 8.6055 9.96094 8.70602ZM20.7637 11.3789C20.6943 11.4487 20.6292 11.5142 20.5771 11.584L20.5635 11.5976C19.946 12.2624 19.3153 12.9407 18.7109 13.5966C18.2283 14.117 17.7414 14.6417 17.2588 15.1621C18.0894 14.7291 18.9158 14.2914 19.7246 13.8672C20.6509 13.3773 21.6078 12.8746 22.5645 12.3847C22.3297 12.223 22.0991 12.0612 21.873 11.8994C21.56 11.6764 21.2338 11.4486 20.9121 11.2256C20.8643 11.2824 20.8115 11.3308 20.7637 11.3789Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-trx-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
  "zec": {"viewBox":"0 0 32 32","body":"<g clip-path=\"url(#emcd-coin-zec-1)\"><rect width=\"32\" height=\"32\" rx=\"16\" fill=\"#EBB242\"/><path d=\"M14.1738 8.1811V5.33333H17.7105V8.1478H22.0074C21.8586 9.5134 22.3379 10.829 21.3133 12.0947C19.297 14.5928 17.4295 17.224 15.4959 19.8054C15.4794 19.8387 15.4794 19.8886 15.4629 20.0219H22.2222V23.9022H17.7435V26.6667H14.2234V23.9521H9.77778C9.86041 22.5532 9.51335 21.2709 10.5545 20.0219C12.6203 17.5238 14.5044 14.8759 16.4545 12.2946C16.4875 12.2446 16.5041 12.178 16.5536 12.0448H10.3397V8.21441C11.5957 8.1811 12.8352 8.1811 14.1738 8.1811Z\" fill=\"white\"/></g><defs><clipPath id=\"emcd-coin-zec-1\"><rect width=\"32\" height=\"32\" fill=\"white\"/></clipPath></defs>"},
};
// @icons:end

/** Icon — иконка DS по имени (`icons/svg/<name>.svg`, реестр — scripts/icons-code.mjs). size: sm 16 · md 20 · lg 24 · xl 32 (`icon/size/*`); цвет — currentColor.
 *  label — смысловая иконка (role=img + aria-label); без label — декоративная (aria-hidden). Имени нет в реестре — пустой квадрат того же размера. */
function Icon({ name, size = 'md', label, className, ...rest }) {
  const ic = ICONS[name];
  return h('svg', { className: cx('emcd-icon', size !== 'md' && 'emcd-icon--' + size, className), viewBox: ic ? ic.viewBox : '0 0 20 20', fill: 'none',
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true, focusable: 'false', 'data-icon': name,
    dangerouslySetInnerHTML: { __html: ic ? ic.body : '' }, ...rest });
}
// Слот иконки: строка — имя иконки DS, иначе — узел как есть
const icon = (x, k) => (typeof x === 'string' ? h(Icon, { key: k, name: x }) : x);

const COIN_ALIAS = { bitcoin: 'btc', kaspa: 'kas', litecoin: 'ltc', dogecoin: 'doge', tether: 'usdt' };
const coinKey = (c) => { const k = String(c ?? '').trim().toLowerCase().replace(/^[a-z]+-([a-z0-9]+)$/, '$1'); return COIN_ALIAS[k] || k; };
function CoinGlyph({ coin }) {
  const s = COINS[coinKey(coin)];
  if (s) return h('svg', { className: 'emcd-coin__glyph', viewBox: s.viewBox, 'aria-hidden': true, focusable: 'false', dangerouslySetInnerHTML: { __html: s.body } });
  // Монеты нет в Symbols — нейтральный круг с первой буквой тикера
  return h('span', { className: 'emcd-coin__glyph emcd-coin__fallback', 'aria-hidden': true }, (String(coin ?? '?').trim()[0] || '?').toUpperCase());
}
/** Coin — монета из Symbols (`symbol/coin/*`). coin — тикер (btc, kas, ltc, doge) или имя файла (bitcoin-btc); нет в Symbols — нейтральный круг с буквой.
 *  size: xs 16 · s 20 · m 24 · l 32 · xl 40 (`size/media/*`). network + networkCoin — монета сети в правом нижнем углу (не у XS). Декоративна: название — текстом рядом (или label). */
function Coin({ coin = 'btc', size = 'xs', network = false, networkCoin = 'usdt', skeleton = false, label, className, ...rest }) {
  return h('span', { className: cx('emcd-coin', size !== 'xs' && 'emcd-coin--' + size, skeleton && 'emcd-coin--skeleton', className), 'data-coin': coinKey(coin),
    role: label && !skeleton ? 'img' : undefined, 'aria-label': skeleton ? undefined : label, 'aria-hidden': label && !skeleton ? undefined : true, ...rest },
  !skeleton && h(CoinGlyph, { coin }),
  !skeleton && network && size !== 'xs' && h('span', { className: 'emcd-coin__network' }, h(CoinGlyph, { coin: networkCoin })));
}

/** Avatar group (Person, 26.11) — аватары внахлёст 20 % размера. people — [{ name, src, initials }]; size: xs (20) · s (24) · m (32) · l (40);
 *  count — сколько показать (2–4, по умолчанию все до 4); showMore + more — «+N» (по умолчанию, когда людей больше count). label — имя группы («Участники, 8»). Монеты — CoinStack. */
function AvatarGroup({ people = [], size = 'xs', count, showMore, more, label, className, ...rest }) {
  pendingDefault('AvatarGroup', arguments[0], 'size', 'xs', 'm');
  const shown = people.slice(0, Math.max(1, Math.min(4, count ?? people.length)));
  const hidden = people.length - shown.length;
  const moreOn = showMore ?? hidden > 0;
  return h('span', { className: cx('emcd-avatar-group', size !== 'xs' && 'emcd-avatar-group--' + size, className),
    role: label ? 'group' : undefined, 'aria-label': label, ...rest },
  shown.map((p, i) => h(Avatar, { key: i, size, name: p.name, src: p.src, alt: p.name || '', initials: p.initials, className: 'emcd-avatar-group__item' })),
  moreOn && h('span', { className: 'emcd-avatar-group__more', 'aria-label': label ? 'и ещё ' + hidden : undefined }, more ?? '+' + hidden));
}

const STACK_COIN = { s: 'm', m: 'l', l: 'xl' };
/** Coin stack — монеты внахлёст. coins — тикеры по значимости; size: s (монеты 24) · m (32) · l (40); count — сколько показать (2–4, по умолчанию все до 4).
 *  showMore + more — кружок «+N» со скрытыми (по умолчанию — когда монет больше count). Декоративна: список монет — текстом рядом (или label). */
function CoinStack({ coins = [], size = 's', count, showMore, more, label, className, ...rest }) {
  const shown = coins.slice(0, Math.max(1, Math.min(4, count ?? coins.length)));
  const hidden = coins.length - shown.length;
  const moreOn = showMore ?? hidden > 0;
  return h('span', { className: cx('emcd-coin-stack', size !== 's' && 'emcd-coin-stack--' + size, className),
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true, ...rest },
  shown.map((c, i) => h(Coin, { key: i, coin: c, size: STACK_COIN[size] || 'm', className: 'emcd-coin-stack__coin' })),
  moreOn && h('span', { className: 'emcd-coin-stack__more' }, more ?? '+' + hidden));
}

/** Nav item — пункт сайдбара Web: иконка 20 + подпись 16. selected — текущий раздел (aria-current="page", плашка + полоса border-accent); collapsed — только иконка, подпись в Tooltip и aria-label.
 *  counter — Counter Danger (число или true): только то, что требует действия; badge — метка справа (true + badgeLabel → Badge S, или свой узел Badge). Badge и Counter вместе не включаем. */
function NavItem({ label, children, icon: ic = 'dots-grid', href, selected = false, collapsed = false, counter = false, badge = false, badgeLabel, badgeTone = 'neutral',
  disabled, onClick, className, ...rest }) {
  const text = label ?? children;
  const name = typeof text === 'string' ? text : undefined;
  const tag = href ? 'a' : 'button';
  const badgeNode = !collapsed && !counter && badge ? (badge === true ? h(Badge, { size: 's', tone: badgeTone, label: badgeLabel, className: 'emcd-nav-item__badge' }) : badge) : null;
  const item = h(tag, { href: disabled ? undefined : href, type: tag === 'button' ? 'button' : undefined, disabled: tag === 'button' ? disabled : undefined, 'aria-disabled': tag === 'a' && disabled ? true : undefined,
    'aria-current': selected ? 'page' : undefined, 'aria-label': collapsed ? name : undefined, onClick,
    className: cx('emcd-nav-item', collapsed && 'emcd-nav-item--collapsed', className), ...rest },
  h('span', { className: 'emcd-nav-item__icon' }, icon(ic)),
  !collapsed && h('span', { className: 'emcd-nav-item__label' }, text),
  badgeNode,
  counter !== false && counter != null && h(Counter, { tone: 'danger', value: counter === true ? undefined : counter, className: 'emcd-nav-item__counter' }));
  return collapsed && name ? h(Tooltip, { text: name, placement: 'end' }, item) : item;
}

/** Key-value row — «название — значение» в сводке (dt + dd; ряд строк оборачивать в <dl class="emcd-kv-list">). label — название (Key в Figma: `key` занят в React и Vue).
 *  emphasis: default | total (итог: одна, последней, линия сверху, Medium) | muted (второстепенная); leader — точечная линия от названия к значению.
 *  skeleton — загрузка: название остаётся, значение — плашка высотой строки. */
function KeyValueRow({ emphasis = 'default', leader = false, label, value, children, skeleton: skeletonProp = false, state = 'default', noDataText = 'Нет данных', staleLabel = 'Данные устарели', textDetails, className, ...rest }) {
  // 08.12 (GOAL-7 Q2): state — default | skeleton | no-data («—» text/tertiary; ноль — «0», это значение) | stale (значение text/secondary, часы перед ним; давность — один раз в шапке блока)
  const root = React.useRef(null);
  React.useEffect(() => { if (root.current && root.current.parentElement?.tagName !== 'DL') devWarn('KeyValueRow.parent', 'поместите строки непосредственно в <dl class="emcd-kv-list">.'); }, []);
  const skeleton = skeletonProp || state === 'skeleton';
  const st = skeleton ? 'skeleton' : state === 'no-data' || state === 'stale' ? state : 'default';
  const body = skeleton ? h('span', { className: 'emcd-kv__bone', 'aria-hidden': true })
    : st === 'no-data' ? [h('span', { key: 'd', 'aria-hidden': true }, DATA_DASH), h('span', { key: 's', className: 'emcd-sr-only' }, noDataText)]
      : st === 'stale' ? [h('span', { key: 'i', className: 'emcd-kv__stale', role: 'img', 'aria-label': staleLabel }, I.clock()), h('span', { key: 'v' }, bidiValue(value ?? children))] : bidiValue(value ?? children);
  return h('div', { ref: root, className: cx('emcd-kv', emphasis !== 'default' && 'emcd-kv--' + emphasis, leader && 'emcd-kv--leader', skeleton && 'emcd-kv--skeleton', (st === 'no-data' || st === 'stale') && 'emcd-kv--' + st, className), 'aria-busy': skeleton || undefined, ...rest },
    h('dt', { className: 'emcd-kv__key' }, textDetails && !skeleton && typeof label === 'string'
      ? h(TextDetails, { text: label, mode: textDetails, className: 'emcd-kv__key-text' }) : h('span', { className: 'emcd-kv__key-text' }, label)),
    h('dd', { className: 'emcd-kv__value' }, body));
}

/** Search — поле поиска (лупа, текст, крестик «Очистить», когда введено). size: s 32 · m 40. text / placeholder — подсказка. Esc очищает.
 *  Без value — неуправляемое; onChange(value, event). Draft-набор: правила — по Input. */
const Search = React.forwardRef(function Search({ size = 'm', text, placeholder, value, defaultValue = '', onChange, onClear, clearLabel = 'Очистить', label, disabled = false, className, ...inputProps }, ref) {
  const [val, setVal] = useControllable(value, defaultValue, onChange);
  const ph = placeholder ?? text ?? 'Поиск';
  const clear = (e) => { setVal('', e); if (onClear) onClear(e); };
  return h('div', { role: 'search', className: cx('emcd-search', size === 's' && 'emcd-search--s', disabled && 'emcd-search--disabled', className) },
    h(Icon, { name: 'search', className: 'emcd-search__icon' }),
    h('input', { ref, type: 'search', className: 'emcd-search__input', value: val ?? '', placeholder: ph, 'aria-label': label ?? ph, disabled,
      onChange: (e) => setVal(e.target.value, e), onKeyDown: (e) => { if (e.key === 'Escape' && val) { e.preventDefault(); clear(e); } }, ...inputProps }),
    !!val && !disabled && h(IconButton, { type: 'link', size: 's', label: clearLabel, className: 'emcd-search__clear', icon: h(Icon, { name: 'close' }), onClick: clear }));
});

/** Select compact — компактный селектор без лейбла «на месте» («KAS ▾»): монета, сеть, валюта. Высота 36, ширина по содержимому до 200.
 *  options: [{ value, label, coin, leading, disabled }] — список (Menu listbox); без options — только кнопка (свой Menu / Sheet через onOpenChange).
 *  text — подпись (по умолчанию — выбранная опция); leading — Coin / Coin stack (по умолчанию — монета опции); label — что выбирается (доступное имя «Монета: KAS»). */
function SelectCompact({ text, label = 'Значение', options, value, defaultValue, onChange, open, defaultOpen = false, onOpenChange, leading, showLeading = true,
  disabled = false, menuSize = 'm', wrapText = false, className, ...rest }) {
  const id = useId();
  const [cur, setCur] = useControllable(value, defaultValue ?? (options && options[0] ? options[0].value : undefined), onChange);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [active, setActive] = React.useState(-1);
  const root = React.useRef(null);
  const btn = React.useRef(null);
  const list = options || [];
  const sel = list.find((o) => o.value === cur);
  const enabled = list.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  React.useEffect(() => {
    if (!isOpen) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [isOpen, setOpen]);
  useIsoLayoutEffect(() => { if (isOpen && wrapText) revealSelectOption(btn.current); }, [isOpen, active, wrapText]);
  const shownText = text ?? (sel ? sel.label : '');
  const lead = showLeading ? (leading ?? (sel && (sel.leading ?? (sel.coin ? h(Coin, { coin: sel.coin, size: 'm' }) : null)))) : null;
  const openMenu = () => { setOpen(true); const i = list.indexOf(sel); setActive(i >= 0 ? i : enabled[0] ?? -1); };
  const choose = (o) => { if (o.disabled) return; setCur(o.value); setOpen(false); if (btn.current) btn.current.focus(); };
  const onKey = (e) => {
    if (disabled) return;
    if (!isOpen) { if (['ArrowDown', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu(); } return; }
    if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); setOpen(false); return; } // E-124 (меню открыто — проверено выше): Escape закрывает только меню, не окно
    if (!enabled.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const k = enabled.indexOf(active); const n = enabled.length; setActive(enabled[(k + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (list[active]) choose(list[active]); }
  };
  return h('div', { ref: root, className: cx('emcd-select-compact', isOpen && 'emcd-select-compact--open', wrapText && 'emcd-select-compact--wrap-text', className) },
    h('button', { ref: btn, type: 'button', className: 'emcd-select-compact__trigger', disabled, 'aria-haspopup': 'listbox', 'aria-expanded': !!isOpen,
      'aria-controls': options ? id + '-lb' : undefined, 'aria-label': typeof shownText === 'string' ? `${label}: ${shownText}` : label,
      'aria-activedescendant': isOpen && active >= 0 ? id + '-o' + active : undefined, onClick: () => (isOpen ? setOpen(false) : openMenu()), onKeyDown: onKey, ...rest },
    h('span', { className: 'emcd-select-compact__value' }, lead && h('span', { className: 'emcd-select-compact__leading' }, lead), h('span', { className: 'emcd-select-compact__text' }, shownText)),
    h(Icon, { name: 'chevron-down', size: 'sm', className: 'emcd-select-compact__chevron' })),
    isOpen && options && !disabled && h(Menu, { size: menuSize, role: 'listbox', id: id + '-lb', label, anchorRef: wrapText ? btn : undefined, className: 'emcd-select-compact__menu' },
      list.map((o, i) => h(MenuItem, { key: o.value ?? i, id: id + '-o' + i, label: o.label, description: o.description, disabled: o.disabled, selected: o.value === cur,
        leading: o.leading ?? (o.coin ? h(Coin, { coin: o.coin, size: 'm' }) : undefined),
        'data-active': i === active ? '' : undefined, onMouseDown: (e) => e.preventDefault(), onMouseEnter: () => setActive(i), onClick: () => choose(o) }))));
}

// ───────── Даты (Calendar, Date range panel, Date range field): строки ISO «ГГГГ-ММ-ДД», арифметика в UTC — без часовых поясов; на входе — ISO или Date
const pad2 = (v) => String(v).padStart(2, '0');
const toISO = (d) => (d == null || d === '' ? null : typeof d === 'string' ? d.slice(0, 10) : `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`);
const isoUTC = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const fromUTC = (t) => { const d = new Date(t); return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`; };
const addDays = (s, n) => fromUTC(isoUTC(s) + n * 864e5);
const addMonths = (s, n) => {
  const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  return fromUTC(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), Math.min(d, last)));
};
const monthStart = (s) => s.slice(0, 8) + '01';
const weekday = (s) => new Date(isoUTC(s)).getUTCDay(); // 0 — воскресенье
const fmtDay = (s, locale, opt) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opt }).format(new Date(isoUTC(s)));
const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// Первый день недели по локали (CLDR, Intl.Locale weekInfo): ru — понедельник; нет данных — понедельник, кроме en-US / he / ja / pt-BR
function weekStartOf(locale) {
  try { const l = new Intl.Locale(locale); const w = (typeof l.getWeekInfo === 'function' && l.getWeekInfo()) || l.weekInfo; if (w && w.firstDay) return w.firstDay % 7; } catch (e) { /* старый движок */ }
  return /^(en-US|he|ja|pt-BR)/.test(locale) ? 0 : 1;
}
const fullDate = (s, locale) => fmtDay(s, locale, { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
const shortDate = (s, locale) => fmtDay(s, locale, { day: '2-digit', month: '2-digit', year: '2-digit' });
const normRange = (r) => (r ? { from: toISO(r.from), to: toISO(r.to) } : { from: null, to: null });

/** Date cell — ячейка дня в Calendar (вне Calendar не используется): число и одно смысловое состояние.
 *  state: default | today (обводка `border/accent`) | selected | range-start | range-middle | range-end | outside (соседний месяц); disabled — недоступен (зачёркнут, не нажимается).
 *  Hover / Pressed / Focus — из платформы. label — полная дата для озвучки («14 октября 2026»). */
const DateCell = React.forwardRef(function DateCell({ day, children, state = 'default', disabled = false, label, onClick, className, ...rest }, ref) {
  return h('button', { ref, type: 'button', className: cx('emcd-date-cell', state !== 'default' && 'emcd-date-cell--' + state, disabled && 'emcd-date-cell--disabled', className),
    'aria-label': label, 'aria-disabled': disabled || undefined, 'aria-current': state === 'today' ? 'date' : undefined,
    onClick: disabled ? undefined : onClick, ...rest }, day ?? children);
});

/** Calendar — выбор даты (mode single) или периода (mode range): шапка «Месяц ГГГГ» + стрелки, дни недели по локали (ru — с понедельника), сетка 6 × 7 из Date cell.
 *  value: single — ISO «ГГГГ-ММ-ДД» (или Date); range — { from, to }. Без value — неуправляемый (defaultValue). onChange(value) — выбрана дата или обе даты периода
 *  (Range: первый выбор — начало, второй — конец; раньше начала — меняются местами). month / defaultMonth / onMonthChange — показанный месяц (ISO).
 *  today — «сегодня» (обводка, aria-current=date); min / max / isDateDisabled(iso) — недоступные даты. Клавиатура (role=grid): стрелки — дни, PageUp / PageDown — месяцы
 *  (+ Shift — годы), Home / End — неделя, Enter / Space — выбрать, Esc — onEscape. RTL: сетка справа налево, стрелки листания отражены. plain — без своей подложки (внутри панели). */
function Calendar({ mode = 'single', value, defaultValue, onChange, month, defaultMonth, onMonthChange, today, min, max, isDateDisabled, locale = 'ru', weekStart,
  prevLabel = 'Предыдущий месяц', nextLabel = 'Следующий месяц', selectedLabel = 'выбрано', onEscape, plain = false, months = 1, label, className, ...rest }) {
  const range = mode === 'range';
  const two = Number(months) === 2;
  const [raw, setVal] = useControllable(value, defaultValue ?? (range ? { from: null, to: null } : null), onChange);
  const val = range ? normRange(raw) : toISO(raw);
  const t = toISO(today ?? new Date());
  const lo = toISO(min); const hi = toISO(max);
  const off = (d) => (lo && d < lo) || (hi && d > hi) || (isDateDisabled ? !!isDateDisabled(d) : false);
  const [view, setView] = useControllable(month == null ? undefined : monthStart(toISO(month)), monthStart((range ? val.to || val.from : val) || t), onMonthChange);
  const [anchor, setAnchor] = React.useState(null); // Range: выбрано начало, ждём конец
  const [hover, setHover] = React.useState(null);
  const [focus, setFocus] = React.useState(null);
  const grid = React.useRef(null); const moveFocus = React.useRef(false);
  const ws = weekStart ?? weekStartOf(locale);
  const first = monthStart(view);
  const shown = two ? [first, addMonths(first, 1)] : [first];
  const inView = (d) => !!d && shown.some((m) => d.slice(0, 7) === m.slice(0, 7));
  // диапазон для показа: черновик (начало + наведение) или выбранный
  let a = range ? (anchor || val.from) : null; let b = range ? (anchor ? (hover && hover !== anchor ? hover : null) : val.to) : null;
  if (a && b && b < a) [a, b] = [b, a];
  const stateOf = (d) => {
    if (range) {
      if (a && d === a) return b && b !== a ? 'range-start' : 'selected';
      if (b && d === b) return 'range-end';
      if (a && b && d > a && d < b) return 'range-middle';
    } else if (d === val) return 'selected';
    if (!inView(d)) return 'outside';
    return d === t ? 'today' : 'default';
  };
  const tab = [focus, range ? anchor || val.from : val, t].find(inView) || first;
  const go = (m) => setView(monthStart(m));
  const select = (d) => {
    if (off(d)) return;
    setFocus(d); if (!inView(d)) go(d);
    if (!range) { setVal(d); return; }
    if (!anchor) { setAnchor(d); return; }
    const [from, to] = d < anchor ? [d, anchor] : [anchor, d];
    setAnchor(null); setHover(null); setVal({ from, to });
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { if (onEscape) onEscape(e); return; }
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const f = tab; const dow = (weekday(f) - ws + 7) % 7;
    const next = { ArrowLeft: addDays(f, rtl ? 1 : -1), ArrowRight: addDays(f, rtl ? -1 : 1), ArrowUp: addDays(f, -7), ArrowDown: addDays(f, 7),
      PageUp: addMonths(f, e.shiftKey ? -12 : -1), PageDown: addMonths(f, e.shiftKey ? 12 : 1), Home: addDays(f, -dow), End: addDays(f, 6 - dow) }[e.key];
    if (!next) return;
    e.preventDefault(); moveFocus.current = true; setFocus(next); if (!inView(next)) go(next);
    if (anchor) setHover(next);
  };
  React.useEffect(() => {
    if (!moveFocus.current || !grid.current) return;
    moveFocus.current = false; const el = grid.current.querySelector(`[data-date="${tab}"]`); if (el) el.focus();
  });
  const names = Array.from({ length: 7 }, (_, i) => capital(fmtDay(addDays('2024-01-07', (ws + i) % 7), locale, { weekday: 'short' })));
  const titleOf = (m) => `${capital(fmtDay(m, locale, { month: 'long' }))} ${m.slice(0, 4)}`;
  const nav = (dir, hidden) => h(IconButton, { size: 's', type: 'tertiary', label: dir < 0 ? prevLabel : nextLabel, icon: h(Icon, { name: dir < 0 ? 'chevron-left' : 'chevron-right' }),
    className: cx('emcd-calendar__nav', hidden && 'emcd-calendar__nav--hidden'), tabIndex: hidden ? -1 : undefined, 'aria-hidden': hidden || undefined, onClick: () => go(addMonths(first, dir)) });
  // Months=2 (01.12, legacy DateRange.Panel): два месяца рядом, общая навигация — «назад» у первого, «вперёд» у второго; дни чужого месяца не показываются
  const renderMonth = (m, idx) => {
    const own = (d) => d.slice(0, 7) === m.slice(0, 7);
    const start = addDays(m, -((weekday(m) - ws + 7) % 7));
    const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
    const title = titleOf(m);
    return [h('div', { key: 'h', className: 'emcd-calendar__head' }, nav(-1, two && idx === 1), h('span', { className: 'emcd-calendar__month', 'aria-live': 'polite' }, title), nav(1, two && idx === 0)),
      h('div', { key: 'g', ref: two ? undefined : grid, role: 'grid', 'aria-label': label ?? title, 'aria-multiselectable': range || undefined, className: 'emcd-calendar__grid', onKeyDown, onMouseLeave: () => setHover(null) },
        h('div', { role: 'row', className: 'emcd-calendar__row emcd-calendar__weekdays' }, names.map((nm, i) => h('span', { key: i, role: 'columnheader', className: 'emcd-calendar__weekday' }, nm))),
        Array.from({ length: 6 }, (_, w) => h('div', { key: w, role: 'row', className: 'emcd-calendar__row' }, days.slice(w * 7, w * 7 + 7).map((d) => {
          if (two && !own(d)) return h('div', { key: d, role: 'gridcell', className: 'emcd-calendar__cell' });
          const st = stateOf(d); const sel = st === 'selected' || st === 'range-start' || st === 'range-end';
          return h('div', { key: d, role: 'gridcell', 'aria-selected': sel || undefined, className: 'emcd-calendar__cell' },
            h(DateCell, { day: Number(d.slice(8)), state: st, disabled: off(d), 'data-date': d, tabIndex: d === tab ? 0 : -1,
              label: fullDate(d, locale) + (sel ? `, ${selectedLabel}` : ''), 'aria-current': d === t ? 'date' : undefined,
              onClick: () => select(d), onMouseEnter: anchor ? () => setHover(d) : undefined, onFocus: () => { if (d !== focus) setFocus(d); } }));
        }))))];
  };
  if (!two) return h('div', { className: cx('emcd-calendar', plain && 'emcd-calendar--plain', className), ...rest }, ...renderMonth(first, 0));
  return h('div', { ref: grid, className: cx('emcd-calendar-pair', plain && 'emcd-calendar-pair--plain', className), ...rest },
    shown.map((m, i) => h('div', { key: m, className: cx('emcd-calendar', 'emcd-calendar--plain') }, ...renderMonth(m, i))));
}

const DATE_PRESETS = [{ value: 'today', label: 'Сегодня', days: 1 }, { value: '7d', label: '7 дней', days: 7 }, { value: '30d', label: '30 дней', days: 30 },
  { value: 'quarter', label: 'Квартал', months: 3 }, { value: 'year', label: 'Год', months: 12 }, { value: 'custom', label: 'Свой период' }];
// Пресет → диапазон до «сегодня» включительно: days — N дней, months — N месяцев; range(today) — свой расчёт; «Свой период» — ручной выбор (null)
const presetRange = (p, t) => (p.range ? normRange(p.range(t)) : p.days ? { from: addDays(t, 1 - p.days), to: t } : p.months ? { from: addDays(addMonths(t, -p.months), 1), to: t } : null);

/** Date range panel — панель выбора периода (months: 1 — Compact и узкие места, 2 — два месяца рядом, Web; showToday — «Сегодня» Tertiary S слева в футере, onToday): слева пресеты (Menu item, выбранный с галочкой; presets=false — без них, мобильный в Sheet), справа Calendar Mode=Range, внизу «Сбросить» и «Применить».
 *  value / defaultValue / onChange({ from, to }) — период в календаре (черновик); preset / defaultPreset / onPresetChange — выбранный пресет; presetItems — [{ value, label, days | months | range(today) }].
 *  onApply({ from, to }) — «Применить» (Web — только по кнопке; applyOnSelect — сразу по второй дате, по умолчанию при presets=false); onReset — «Сбросить» (showReset); onClose — Esc.
 *  role=dialog «Период»; пресеты — listbox (↑ / ↓); календарь — grid. today / min / max / isDateDisabled / locale — как у Calendar.
 *  Пределы (08.12, E-486): min / max / maxDays (длина периода, дней) — пресет за пределом недоступен, «Свой период» доступен всегда; state: default | invalid — причина строкой hint (text/danger), «Применить» выключена. RTL: пресеты справа, кнопки меняются местами. */
function DateRangePanel({ presets = true, presetItems = DATE_PRESETS, preset, defaultPreset, onPresetChange, value, defaultValue, onChange, onApply, onReset, onClose, showReset = true,
  months = 1, showToday = true, todayLabel = 'Сегодня', onToday,
  applyOnSelect, resetLabel = 'Сбросить', applyLabel = 'Применить', label = 'Период', presetsLabel = 'Быстрый выбор', today, min, max, maxDays, state = 'default', hint, isDateDisabled, locale = 'ru', weekStart, className, ...rest }) {
  const id = useId();
  const t = toISO(today ?? new Date());
  const [raw, setRange] = useControllable(value, defaultValue ?? { from: null, to: null }, onChange);
  const r = normRange(raw);
  const match = (x) => { const p = presetItems.find((q) => { const pr = presetRange(q, t); return pr && x.from && pr.from === x.from && pr.to === x.to; }); return p ? p.value : x.from ? 'custom' : undefined; };
  const [pre, setPre] = useControllable(preset, defaultPreset ?? match(r), onPresetChange);
  const two = Number(months) === 2;
  const viewFor = (d) => monthStart(two ? addMonths(d, -1) : d); // Months=2: месяц даты — справа
  const [view, setView] = React.useState(() => viewFor(r.to || r.from || t));
  const instant = applyOnSelect ?? !presets;
  // 08.12 (E-486, GOAL-7 Q2): пределы min / max / maxDays действуют и на пресеты, и на «Применить». Пресет за пределом — недоступен (aria-disabled), «Свой период» доступен всегда;
  // период вне пределов (state="invalid" или сам по проверке) — причина строкой hint, «Применить» выключена, onApply с такими датами не вызывается.
  const lim = { min: toISO(min), max: toISO(max), maxDays };
  const presetOff = (p) => { const pr = presetRange(p, t); return !!pr && !dateRangeCheck(pr, lim).ok; };
  const choose = (p) => { if (presetOff(p)) return; setPre(p.value); const pr = presetRange(p, t); if (pr) { setRange(pr); setView(viewFor(pr.to)); } };
  const chk = dateRangeCheck(r, lim);
  const invalid = state === 'invalid' || (!!(r.from && r.to) && !chk.ok);
  const hintText = hint ?? (r.from && r.to && !chk.ok ? dateRangeMessage(chk.code, { ...lim, format: (s) => shortDate(s, locale) }) : null);
  const listKeys = (e) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); const n = presetItems.length; let i = presetItems.findIndex((p) => p.value === pre); i = i < 0 ? (d > 0 ? -1 : n) : i;
    for (let s = 0; s < n; s++) { i = (i + d + n) % n; if (!presetOff(presetItems[i])) { choose(presetItems[i]); break; } } // недоступные пресеты пропускаются
  };
  const done = !!(r.from && r.to) && !invalid;
  return h('div', { role: 'dialog', 'aria-label': label, 'aria-describedby': hintText ? `${id}-hint` : undefined, className: cx('emcd-date-panel', !presets && 'emcd-date-panel--compact', invalid && 'emcd-date-panel--invalid', className),
    onKeyDown: (e) => { if (e.key === 'Escape' && onClose) { e.stopPropagation(); onClose(e); } }, ...rest },
  presets && h(MenuCtx.Provider, { value: { size: 'm', role: 'listbox' } },
    h('div', { role: 'listbox', 'aria-label': presetsLabel, tabIndex: 0, className: 'emcd-date-panel__presets', 'aria-activedescendant': pre != null ? `${id}-p-${pre}` : undefined, onKeyDown: listKeys },
      presetItems.map((p) => h(MenuItem, { key: p.value, id: `${id}-p-${p.value}`, label: p.label, title: typeof p.label === 'string' ? p.label : undefined, selected: p.value === pre, disabled: presetOff(p), onClick: () => choose(p) })))),
  h('div', { className: 'emcd-date-panel__column' },
    h(Calendar, { mode: 'range', plain: true, months, value: r, onChange: (x) => { setRange(x); setPre(match(x)); if (instant && onApply && dateRangeCheck(x, lim).ok) onApply(x); }, month: view, onMonthChange: setView,
      today: t, min, max, isDateDisabled, locale, weekStart }),
    hintText && h('p', { id: `${id}-hint`, className: cx('emcd-date-panel__hint', invalid && 'emcd-date-panel__hint--invalid'), role: invalid ? 'alert' : undefined },
      h('span', { className: 'emcd-date-panel__hint-icon', 'aria-hidden': true }, invalid ? I.alertCircle() : I.info()), h('span', { className: 'emcd-date-panel__hint-text' }, hintText)),
    h('div', { className: 'emcd-date-panel__footer' },
      // «Сегодня» (01.12, legacy): Tertiary S слева — показать текущий месяц (выбор не меняет)
      showToday && h(Button, { type: 'tertiary', size: 's', label: todayLabel, className: 'emcd-date-panel__today', onClick: (e) => { setView(viewFor(t)); if (onToday) onToday(e); } }),
      showReset && h(Button, { type: 'link', size: 's', label: resetLabel, className: 'emcd-date-panel__reset', disabled: !r.from && !r.to,
        onClick: () => { setRange({ from: null, to: null }); setPre(undefined); if (onReset) onReset(); } }),
      h(Button, { type: 'primary', size: 's', label: applyLabel, disabled: !done, onClick: () => { if (done && onApply) onApply(r); } }))));
}

/** Date range field — поле периода на базе Input (size: Figma / legacy DateRange.Field — l 56; без size — m, NM-21; подпись на рамке): «ДД.ММ.ГГ → ДД.ММ.ГГ» + иконка календаря. state: default | error | disabled | readonly | loading | skeleton (в disabled, readonly, loading, skeleton панель не открывается — 07.12, E-147); hint — ограничение периода до выбора, error — после.
 *  Две схемы: панель продукта — onOpen(event) по нажатию, Enter, Space или ↓ (from / to — готовые строки дат); встроенная — panel (true или props Date range panel):
 *  поповер с Date range panel, value / defaultValue / onChange({ from, to } ISO) — применённый период, open / defaultOpen / onOpenChange; формат дат — formatDate(iso) или локаль (дд.мм.гг).
 *  Esc и «Применить» закрывают панель и возвращают фокус на поле; клик вне — закрывает без применения. Панель сдвигается у бокового края и открывается вверх при нехватке места под полем. */
function DateRangeField({ label = 'Период', from, to, placeholder = 'ДД.ММ.ГГ → ДД.ММ.ГГ', hint, error, state = 'default', labelPosition = 'on-border', onOpen,
  panel = false, value, defaultValue, onChange, open, defaultOpen = false, onOpenChange, formatDate, locale = 'ru', className, ...rest }) {
  const id = useId();
  const builtIn = !!panel;
  const [raw, setRange] = useControllable(value, defaultValue ?? { from: null, to: null }, onChange);
  const r = normRange(raw);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const fmt = (s) => (s ? (formatDate ? formatDate(s) : shortDate(s, locale)) : null);
  const f = from ?? (builtIn ? fmt(r.from) : null); const tt = to ?? (builtIn ? fmt(r.to) : null);
  const val = f || tt ? `${f || '…'} → ${tt || '…'}` : '';
  // 08.12 (GOAL-7 Q2): начало ≤ конец — период с началом позже конца (ввод, вставка, значение продукта) — ошибка поля, а не молчаливая перестановка
  const inverted = !!(r.from && r.to && r.from > r.to);
  const err = error ?? (inverted ? dateRangeMessage('inverted') : undefined);
  const fieldState = inverted && state === 'default' ? 'error' : state;
  const off = ['disabled', 'skeleton', 'readonly', 'loading'].includes(state); // 07.12 E-147: Read-only и Loading тоже не открывают панель
  const root = React.useRef(null); const input = React.useRef(null); const pop = React.useRef(null);
  const shown = builtIn && isOpen && !off;
  const close = (refocus = true) => { setOpen(false); if (refocus && input.current) input.current.focus(); };
  const trigger = (e) => { if (off) return; if (onOpen) onOpen(e); if (builtIn) setOpen(!isOpen); };
  React.useEffect(() => {
    if (!shown) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) close(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  });
  // Открыли — фокус в панель (пресеты или день).
  useIsoLayoutEffect(() => {
    const p = pop.current;
    if (!shown || !root.current || !p) return undefined;
    const stop = trackDatePopover(root.current, p);
    const el = p.querySelector('[role="listbox"], [role="grid"] [tabindex="0"]');
    el?.focus({ preventScroll: true });
    return stop;
  }, [shown]);
  const panelProps = panel === true ? {} : panel || {};
  return h('div', { ref: root, role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-date-range', shown && 'emcd-date-range--open', className) },
    h(Input, { ref: input, label, labelPosition, state: fieldState, hint, error: err, value: val, placeholder, readOnly: true, 'aria-haspopup': 'dialog',
      'aria-expanded': builtIn ? shown : undefined, 'aria-controls': shown ? id : undefined,
      onClick: off ? undefined : trigger,
      onKeyDown: (e) => {
        if (off) return;
        if (e.key === 'Escape' && shown) { e.preventDefault(); close(); return; }
        if ((onOpen || builtIn) && ['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); trigger(e); }
      },
      trailing: h(Icon, { name: 'calendar' }), ...rest }),
    shown && h('div', { ref: pop, className: 'emcd-date-range__popover' },
      h(DateRangePanel, { id, locale, ...panelProps, defaultValue: r,
        onApply: (x) => { setRange(x); close(); if (panelProps.onApply) panelProps.onApply(x); },
        onClose: (e) => { close(); if (panelProps.onClose) panelProps.onClose(e); } })));
}

/** Page indicator — точки карусели (2–5), текущая вытянутая. selected — номер с 1. onSelect(n) — точки кликабельны (есть свайп или стрелки), иначе декоративны. Озвучивается «Слайд 3 из 5». */
const PAGE_DOT_TARGET = {
  width: 'var(--touch-min, 24px)', height: 'var(--touch-min, 24px)',
  padding: 'calc((var(--touch-min, 24px) - var(--size-dot-sm, 6px)) / 2)', backgroundClip: 'content-box',
};
function PageIndicator({ count = 2, selected = 1, onSelect, label = 'Слайд', className, ...rest }) {
  const n = Math.max(1, Number(count) || 1);
  const cur = Math.min(n, Math.max(1, Number(selected) || 1));
  return h('div', { className: cx('emcd-page-indicator', className), role: onSelect ? 'group' : 'img', 'aria-label': `${label} ${cur} из ${n}`, ...rest },
    Array.from({ length: n }, (_, i) => (onSelect
      ? h('button', { key: i, type: 'button', className: 'emcd-page-dot', style: PAGE_DOT_TARGET, 'aria-current': i + 1 === cur ? 'true' : undefined, 'aria-label': `${label} ${i + 1} из ${n}`, onClick: (e) => onSelect(i + 1, e) })
      : h('span', { key: i, className: 'emcd-page-dot', 'aria-current': i + 1 === cur ? 'true' : undefined }))));
}

const SERIES_DASH = { 5: '4 2', 6: '2 2', 7: '6 2 2 2', 8: '1 2' };
const seriesN = (s) => Math.min(8, Math.max(1, Number(s) || 1));
function chartFillPattern(id, series, className, patternTransform) {
  return h('pattern', { key: series, id, className, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform },
    h('rect', { width: 8, height: 8, fill: 'var(--c)' }),
    h('path', { d: CHART_FILL_TEXTURES[series], fill: 'none', stroke: 'var(--surface-current, var(--surface-level-1))',
      strokeWidth: 1, vectorEffect: 'non-scaling-stroke' }));
}
/** Legend swatch (Figma Marker) — маркер серии или статуса. Умолчание = Figma Marker (03.12): Dot · Success · M — `<LegendSwatch />` = точка 8 цвета `status/success/solid`.
 *  marker: dot — точка (статусы, столбцы, области) · bar — вертикальная полоска (легенда и тултип, как legacy) · line (линии; серии 4–8 пунктиром).
 *  series 1 — `border/accent` (основная, бренд), 2–8 — `data/2…8`; tone (success | warning | danger | info | neutral) — `status/<tone>/solid`; без series и tone — success.
 *  size = Figma Size: s 6 · m 8 (по умолчанию) · l 12 (легенда и тултип графика: точка 8 в поле 12). Декоративен. */
function LegendSwatch({ marker = 'bar', series = 1, tone, size, className, ...rest }) {
  const patternId = useId();
  const p = arguments[0];
  pendingDefault('LegendSwatch', p, 'marker', 'bar', 'dot');
  if (p && p.series === undefined && p.tone === undefined) nextMajor('LegendSwatch.series', 'без series и tone сейчас серия 1 (border/accent), в следующем major будет tone «success» — задайте series явно.');
  if (p && p.size === undefined && !tone) nextMajor('LegendSwatch.size', 'без size сейчас поле 12 (как l), в следующем major будет «m» (8) — задайте size явно.');
  const s = seriesN(series);
  const textured = marker === 'bar' && !tone && CHART_FILL_TEXTURES[s];
  return h('span', { className: cx('emcd-legend-swatch', size && 'emcd-legend-swatch--size-' + size, marker === 'line' && 'emcd-legend-swatch--line', marker === 'bar' && 'emcd-legend-swatch--bar', tone ? 'emcd-legend-swatch--' + tone : 'emcd-legend-swatch--s' + s, className), 'aria-hidden': true, ...rest },
    marker === 'line' ? h('svg', { viewBox: '0 0 12 12', focusable: 'false' }, h('line', { x1: 0, y1: 6, x2: 12, y2: 6, strokeDasharray: s === 4 ? CHART_SERIES_4_DASH : SERIES_DASH[s] }))
      : textured ? h('svg', { viewBox: '0 0 12 12', focusable: 'false' },
        h('defs', null, chartFillPattern(patternId, s)),
        h('rect', { x: 2, width: 8, height: 12, rx: 1, fill: `url(#${patternId}) var(--c)` }))
        : h('span', { className: 'emcd-legend-swatch__dot', style: dangerMarkerStyle(tone, marker) }));
}

/** Legend item — маркер серии + подпись (+ значение при showValue). selected — серия выбрана / закреплена; onClick — кнопка «скрыть / показать серию» (aria-pressed). skeleton — полоса. */
function LegendItem({ label, children, value, showValue = false, selected = false, marker = 'bar', series = 1, tone, skeleton = false, onClick, textDetails, wrapLabel = false, className, ...rest }) {
  if (skeleton) return h('span', { className: cx('emcd-legend-item', 'emcd-legend-item--skeleton', className), 'aria-hidden': true, ...rest }, h('span', { className: 'emcd-legend-item__bone' }));
  const text = label ?? children;
  const revealLabel = textDetails && !onClick && !wrapLabel && typeof label === 'string';
  return h(onClick ? 'button' : 'span', { type: onClick ? 'button' : undefined, 'aria-pressed': onClick ? !!selected : undefined, onClick,
    className: cx('emcd-legend-item', selected && 'emcd-legend-item--selected', onClick && 'emcd-legend-item--interactive', className),
    title: !revealLabel && !wrapLabel && typeof text === 'string' ? text : undefined, ...rest },
  h(LegendSwatch, { marker, series, tone, size: tone ? 'm' : 'l' }),
  revealLabel ? h(TextDetails, { text: label, mode: textDetails, className: 'emcd-legend-item__label' })
    : h('span', { className: cx('emcd-legend-item__label', wrapLabel && 'emcd-legend-item__label--wrap') }, text),
  showValue && value != null && h('span', { className: 'emcd-legend-item__value' }, value));
}

/** Chart metric — показатель над графиком: подпись (text-tertiary) + крупное значение (heading-lg, display) + единица. tone: default | danger | warning | success — смысл значения.
 *  icon — true (lightning), имя иконки DS или узел: иконка слева от значения цвета тона. role=group с aria-label «Подпись: значение единица».
 *  skeleton — загрузка: подпись остаётся, строка значения — плашка той же высоты; тон не применяется. */
function ChartMetric({ tone = 'default', label, value, unit, showUnit = true, icon: ic = false, skeleton = false, state = 'default', updated, noDataText = 'Нет данных', textDetails, className, ...rest }) {
  const plainLabel = h('span', { className: 'emcd-chart-metric__label', title: typeof label === 'string' ? label : undefined }, label);
  if (skeleton || state === 'skeleton') {
    return h('div', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, 'aria-busy': true, className: cx('emcd-chart-metric', 'emcd-chart-metric--skeleton', className), ...rest },
      plainLabel,
      h('span', { className: 'emcd-chart-metric__value-row', 'aria-hidden': true }, h('span', { className: 'emcd-chart-metric__bone' })));
  }
  // 08.12 (GOAL-7 Q2): no-data — «—» text/tertiary (единица остаётся), тон и иконка не применяются; stale — значение text/secondary, рядом часы и давность (updated), тон не применяется
  // 08.12 (E-503): tone="neutral" — то же, что "default" (одно имя «без оценки» с Stat card); "default" останется синонимом до следующего major (NM-27)
  if (tone === 'neutral') tone = 'default';
  const noData = state === 'no-data'; const stale = state === 'stale';
  const iconNode = noData ? null : ic === true ? h(Icon, { name: 'lightning' }) : icon(ic || null);
  const unitText = showUnit && unit ? ' ' + unit : '';
  const aria = typeof label !== 'string' ? undefined : noData ? `${label}: ${String(noDataText).toLowerCase()}`
    : value != null && typeof value !== 'object' ? `${label}: ${value}${unitText}${stale ? ', данные устарели' + (updated ? ', обновлено ' + updated : '') : ''}` : undefined;
  return h('div', { role: 'group', 'aria-label': aria, className: cx('emcd-chart-metric', !noData && !stale && tone !== 'default' && 'emcd-chart-metric--' + tone, noData && 'emcd-chart-metric--no-data', stale && 'emcd-chart-metric--stale', className), ...rest },
    textDetails && typeof label === 'string'
      ? h(TextDetails, { text: label, mode: textDetails, className: 'emcd-chart-metric__label' }) : plainLabel,
    h('span', { className: 'emcd-chart-metric__value-row', 'aria-hidden': aria ? true : undefined },
      iconNode && h('span', { className: 'emcd-chart-metric__icon' }, iconNode),
      h('span', { className: 'emcd-chart-metric__value' }, noData ? DATA_DASH : bidiValue(value)),
      showUnit && unit != null && h('span', { className: 'emcd-chart-metric__unit' }, bidiValue(unit)),
      stale && dataAge(updated)));
}

const SORT_NEXT = { none: 'descending', descending: 'ascending', ascending: 'descending' };
const SORT_ICON = { none: 'sort', descending: 'sort-line-down', ascending: 'sort-line-up' };
/** Table header cell — заголовок колонки (`th scope=col`, `aria-sort`). align: start (текст) | end (числа). sortable — кнопка сортировки: None → Descending → Ascending (onSort(sort)).
 *  sort: none | ascending | descending (без sort — неуправляемый от defaultSort). showFilter / showInfo — иконки перед / после подписи. skeleton — полоса. */
function TableHeaderCell({ align = 'start', sort, defaultSort = 'none', onSort, sortable = true, label, children, showFilter = false, showInfo = false, infoLabel = 'Пояснение', onInfo,
  selectAll = false, selectStatus = 'off', onSelectAll, selectLabel = 'Выбрать все', skeleton = false, width, className, style, ...rest }) {
  const [cur, set] = useControllable(sort, defaultSort, onSort);
  const text = label ?? children;
  const active = sortable && cur && cur !== 'none';
  // 27.11 / 01.12: стрелка — только у активной колонки (Descending / Ascending); у Sort=None иконки нет, колонка сортируется по клику на подпись
  const inner = [
    showFilter && h(Icon, { key: 'f', name: 'filter', size: 'sm', className: 'emcd-th__filter' }),
    active && h(Icon, { key: 's', name: SORT_ICON[cur], size: 'sm', className: 'emcd-th__sort' }),
    h('span', { key: 'l', className: 'emcd-th__label', title: typeof text === 'string' ? text : undefined }, text)];
  // «i» (Show info) — отдельная остановка Tab после кнопки сортировки: открывает Tooltip (onInfo / title)
  const info = showInfo && h('button', { type: 'button', className: 'emcd-th__info', 'aria-label': infoLabel, title: infoLabel, onClick: onInfo }, h(Icon, { name: 'info', size: 'sm' }));
  return h('th', { scope: 'col', 'aria-sort': sortable && !skeleton ? cur : undefined, style: width != null ? { width, ...style } : style,
    className: cx('emcd-th', align === 'end' && 'emcd-th--end', active && 'emcd-th--sorted', skeleton && 'emcd-th--skeleton', className), ...rest },
  skeleton ? h('span', { className: 'emcd-th__bone', 'aria-hidden': true })
    : h('span', { className: 'emcd-th__row' },
      selectAll && h(Checkbox, { status: selectStatus, onChange: onSelectAll, label: selectLabel, className: 'emcd-th__select' }),
      sortable ? h('button', { type: 'button', className: 'emcd-th__button', onClick: (e) => set(SORT_NEXT[cur] || 'descending', e) }, ...inner)
        : h('span', { className: 'emcd-th__content' }, ...inner),
      info));
}

/** Table cell — ячейка (`td`). align: start | end (числа, суммы, действия). Содержимое — children (атом DS: Coin, Amount, Status, Icon button…) или primary + secondary (две строки текста).
 *  skeleton — одна полоса; disabled — текст text-disabled (атомы гасить их disabled). */
function TableCell({ align = 'start', primary, secondary, children, content, skeleton: skeletonProp = false, disabled: disabledProp = false, state = 'default', updated, noDataText = 'Нет данных', textDetails, className, ...rest }) {
  // 08.12 (GOAL-7 Q2): state — default | skeleton | disabled | no-data («—»; пустая ячейка без «—» запрещена) | stale (значение text/secondary, вторая строка — часы и давность)
  const skeleton = skeletonProp || state === 'skeleton'; const disabled = disabledProp || state === 'disabled';
  const noData = !skeleton && state === 'no-data'; const stale = !skeleton && state === 'stale';
  const slot = children ?? content;
  const line = (value, part, key) => align === 'start' && !disabled && textDetails && typeof value === 'string'
    ? h(TextDetails, { key, className: 'emcd-td__' + part, text: value, mode: textDetails })
    : h('span', { key, className: 'emcd-td__' + part, title: typeof value === 'string' ? value : undefined }, bidiValue(value));
  const body = skeleton ? h('span', { className: 'emcd-td__bone', 'aria-hidden': true })
    : noData ? [h('span', { key: 'p', className: 'emcd-td__primary', 'aria-hidden': true }, DATA_DASH), h('span', { key: 's', className: 'emcd-sr-only' }, noDataText)]
      : slot != null ? (stale ? h(React.Fragment, null, bidiValue(slot), dataAge(updated)) : bidiValue(slot))
        : [line(primary, 'primary', 'p'), stale ? dataAge(updated, 'age') : secondary != null && line(secondary, 'secondary', 's')];
  return h('td', { className: cx('emcd-td', align === 'end' && 'emcd-td--end', skeleton && 'emcd-td--skeleton', disabled && 'emcd-td--disabled', noData && 'emcd-td--no-data', stale && 'emcd-td--stale', className), 'aria-busy': skeleton || undefined, ...rest },
    h('div', { className: 'emcd-td__content' }, body));
}

/** Table row — строка (`tr`) из Table cell. density: compact 48 | regular 64 (одна на таблицу). selected — accent-subtle. onClick — строка открывает детали: Hover / Pressed, Tab + Enter. */
function TableRow({ density = 'compact', selected = false, onClick, children, className, ...rest }) {
  // 08.12 (E-493): вложенное действие — своя зона: клик и Enter на интерактивном внутри строки строку не открывают (nestedAction, блок @data-core)
  return h('tr', { className: cx('emcd-tr', density === 'regular' && 'emcd-tr--regular', selected && 'emcd-tr--selected', onClick && 'emcd-tr--interactive', className),
    'data-selected': selected ? '' : undefined, tabIndex: onClick ? 0 : undefined, onClick: onClick ? (e) => { if (!nestedAction(e.target, e.currentTarget)) onClick(e); } : undefined,
    onKeyDown: onClick ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onClick(e); } : undefined, ...rest }, children);
}

/** Table — таблица Web (паттерн, не набор Figma): шапка из Table header cell + строки Table row. columns: [{ key, label, align, sortable, width, render(row), th — свойства Table header cell (selectAll, selectStatus, onSelectAll) }];
 *  rows: [{ id, selected, …значения по key }]; sort: { key, dir } (dir — ascending | descending), onSort(sort) — данные сортирует продукт. onRowClick(row) — строки открывают детали.
 *  skeletonRows — строки-скелетоны при загрузке. Без columns — children внутри tbody. На Compact таблицу заменяют List item / Transaction. */
function Table({ columns = [], rows = [], density = 'compact', sort, defaultSort = null, onSort, onRowClick, skeletonRows = 0, pageSize = 0, page, defaultPage = 1, onPageChange, minWidth, previousLabel = 'Предыдущая страница', nextLabel = 'Следующая страница', paginationLabel = 'Страницы таблицы', label, caption, children, className, ...rest }) {
  const [cur, set] = useControllable(sort, defaultSort, onSort);
  const [requested, setPage] = useControllable(page, defaultPage, onPageChange);
  const limit = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 0;
  const pages = limit ? Math.max(1, Math.ceil(rows.length / limit)) : 1;
  const current = Math.min(pages, Math.max(1, Math.floor(Number(requested) || 1)));
  const start = limit ? (current - 1) * limit : 0;
  const visible = limit ? rows.slice(start, start + limit) : rows;
  return h('div', { className: cx('emcd-table-wrap', className), ...rest },
    h('div', { className: 'emcd-table-scroll', tabIndex: minWidth != null ? 0 : undefined, role: minWidth != null ? 'region' : undefined, 'aria-label': minWidth != null ? label || (typeof caption === 'string' ? caption : 'Таблица') : undefined }, h('table', { className: 'emcd-table', style: minWidth != null ? { minWidth } : undefined, 'aria-label': caption ? undefined : label },
      caption && h('caption', { className: 'emcd-table__caption' }, caption),
      columns.length > 0 && h('colgroup', null, columns.map((c, i) => h('col', { key: c.key ?? i, style: c.width != null ? { width: c.width } : undefined }))),
      columns.length > 0 && h('thead', null, h('tr', { className: 'emcd-table__head' }, columns.map((c, i) => h(TableHeaderCell, { key: c.key ?? i, label: c.label, align: c.align, sortable: !!c.sortable,
        sort: c.sortable ? (cur && cur.key === c.key ? cur.dir : 'none') : undefined, onSort: (dir) => set({ key: c.key, dir }), ...(c.th || {}) })))),
      h('tbody', null,
        columns.length ? visible.map((r, ri) => h(TableRow, { key: r.id ?? (start + ri), density, selected: !!r.selected, onClick: onRowClick ? (e) => onRowClick(r, e) : undefined },
          columns.map((c, ci) => {
            const value = c.render ? c.render(r) : r[c.key];
            const plain = c.textDetails && c.align !== 'end' && typeof value === 'string';
            return h(TableCell, { key: c.key ?? ci, align: c.align, textDetails: c.textDetails, primary: plain ? value : undefined }, plain ? undefined : value);
          }))) : children,
        Array.from({ length: skeletonRows }, (_, i) => h(TableRow, { key: 'sk' + i, density }, columns.map((c, ci) => h(TableCell, { key: ci, align: c.align, skeleton: true }))))))),
    limit > 0 && h('nav', { className: 'emcd-table__pagination', 'aria-label': paginationLabel },
      h(Button, { type: 'secondary', size: 's', label: previousLabel, disabled: current <= 1, onClick: () => setPage(current - 1) }),
      h('span', { role: 'status', 'aria-live': 'polite' }, bidiValue(`${current} / ${pages}`)),
      h(Button, { type: 'secondary', size: 's', label: nextLabel, disabled: current >= pages, onClick: () => setPage(current + 1) })));

}

/** Promo card — промо: заголовок, описание, одно действие, картинка справа. size: s (сайдбар 222) · m (мобильный, 335) · l (дашборд Web, 545); tone: neutral | accent (главная акция: градиентная обводка, Primary);
 *  align: start | center (анонс без картинки и закрытия, бейдж над заголовком). Действие — Button S: в S — Link, в M / L — Primary (Accent) / Secondary (Neutral).
 *  showMedia + media (src или узел) — картинка со свечением, обрезается краем; showClose — крестик (onClose), закрытая не возвращается; showBadge — Badge S Accent («Новое»). */
function PromoCard({ size = 's', tone = 'neutral', align = 'start', title, description, showDescription = true, showAction = true, actionLabel = 'Подробнее', onAction,
  showMedia = false, media, showClose = true, onClose, closeLabel = 'Скрыть', showBadge = false, badgeLabel = 'Новое', className, children, ...rest }) {
  pendingDefault('PromoCard', arguments[0], 'size', 's', 'm');
  const [shown, setShown] = React.useState(true);
  if (!shown) return null;
  const center = align === 'center';
  const withMedia = showMedia && !center;
  const badge = showBadge && h(Badge, { size: 's', tone: 'accent', label: badgeLabel, className: 'emcd-promo__badge' });
  return h('section', { 'aria-label': typeof title === 'string' ? title : undefined,
    className: cx('emcd-promo', size !== 's' && 'emcd-promo--' + size, tone === 'accent' && 'emcd-promo--accent', center && 'emcd-promo--center', withMedia && 'emcd-promo--media', className), ...rest },
  withMedia && h('div', { className: 'emcd-promo__media', 'aria-hidden': true }, h('span', { className: 'emcd-promo__glow' }),
    typeof media === 'string' ? h('img', { className: 'emcd-promo__image', src: media, alt: '' }) : media ?? h('span', { className: 'emcd-promo__image emcd-promo__image--placeholder' })),
  h('div', { className: 'emcd-promo__column' },
    h('div', { className: 'emcd-promo__text' },
      center && badge,
      h('div', { className: 'emcd-promo__title-row' }, h('p', { className: 'emcd-promo__title' }, title), !center && badge),
      showDescription && description != null && h('p', { className: 'emcd-promo__desc' }, description), children),
    showAction && h(Button, { type: size === 's' ? 'link' : tone === 'accent' ? 'primary' : 'secondary', size: 's', label: actionLabel, onClick: onAction, className: 'emcd-promo__action' })),
  showClose && !center && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-promo__close', icon: h(Icon, { name: 'close' }), onClick: (e) => { setShown(false); if (onClose) onClose(e); } }));
}

/** Sidebar nav item (служебный `_Sidebar nav item`, 30.11 — перенос 1:1 legacy DS Web «Sidebar item») — пункт Sidebar layout="full": 36, иконка icon/nav 24 в рамке 32, подпись label/lg,
 *  lock — замок 16 после подписи; badge — текст бейджа (badgeTone neutral — surface/level-2 + text/tertiary, accent — action/primary + text/on-accent).
 *  selected — как legacy: полоска 2 × 20 и фиолетовое свечение слева за краем, подложка surface/hover с обводкой 0.5 border/subtle, radius/control-sm; иконка — icon/accent (Active — позже).
 *  Hover / Pressed — слой state/layer 6 / 10 %. href — ссылка, иначе кнопка (onClick). Только внутри Sidebar layout="full"; в layout="sidebar" — Nav item. */
function SidebarNavItem({ label, children, icon: ic = 'nav-wallet', selected = false, lock = false, lockLabel = 'недоступно', badge, badgeTone = 'neutral', href, onClick, className, ...rest }) {
  const tag = href ? 'a' : 'button';
  return h(tag, { href, type: tag === 'button' ? 'button' : undefined, onClick, 'aria-current': selected ? 'page' : undefined,
    className: cx('emcd-side-item', selected && 'emcd-side-item--selected', className), ...rest },
  selected && h('span', { className: 'emcd-side-item__mark', 'aria-hidden': true }),
  h('span', { className: 'emcd-side-item__icon', 'aria-hidden': true }, icon(ic)),
  h('span', { className: 'emcd-side-item__text' }, h('span', { className: 'emcd-side-item__label' }, label ?? children),
    lock && h(Icon, { name: 'lock', size: 'sm', className: 'emcd-side-item__lock', label: lockLabel })),
  badge != null && h('span', { className: cx('emcd-side-item__badge', badgeTone === 'accent' && 'emcd-side-item__badge--accent') }, badge));
}

/** Sidebar layout="full" (30.11 — перенос 1:1 legacy DS Web «sidebar / default»): панель 250, шапка (платформа onPlatform, логотип, язык), баланс (balance: { label, currency, value, cents, hideLabel, onHide }),
 *  круглые кнопки (hotkeys: [{ icon, label, onClick }]), основная навигация items и вторая secondaryItems ([{ label, icon, selected, lock, badge, badgeTone, href, onClick }] → Sidebar nav item), промо, аккаунт. */
function SidebarFull({ logo, platformLabel = 'Платформа', showPlatform, onPlatform, language, onLanguage, balance, hotkeys = [], items = [], secondaryItems = [], promo, account, label = 'Основная навигация', className, ...rest }) {
  const navList = (list, k) => h('div', { key: k, className: 'emcd-sidebar-full__nav' }, list.map((it, i) => h(SidebarNavItem, { key: it.key ?? i, ...it })));
  return h('aside', { className: cx('emcd-sidebar-full', className), ...rest },
    h('div', { className: 'emcd-sidebar-full__panel' },
      h('div', { className: 'emcd-sidebar-full__header' },
        h('span', { className: 'emcd-sidebar-full__brand' },
          (showPlatform ?? !!onPlatform) && h('button', { type: 'button', className: 'emcd-sidebar-full__chip emcd-sidebar-full__platform', 'aria-label': platformLabel, onClick: onPlatform }, h(Icon, { name: 'chevron-down', size: 'sm' })),
          h('span', { className: 'emcd-sidebar-full__logo' }, logo ?? 'EMCD')),
        language != null && h('button', { type: 'button', className: 'emcd-sidebar-full__chip emcd-sidebar-full__language', onClick: onLanguage }, language)),
      balance && h('div', { className: 'emcd-sidebar-full__balance' },
        h('span', { className: 'emcd-sidebar-full__balance-label' }, balance.label ?? 'Баланс'),
        h('span', { className: 'emcd-sidebar-full__balance-value' }, balance.currency != null && h('span', { className: 'emcd-sidebar-full__currency' }, balance.currency),
          h('span', { className: 'emcd-sidebar-full__amount' }, balance.value), balance.cents != null && h('span', { className: 'emcd-sidebar-full__cents' }, balance.cents)),
        h('button', { type: 'button', className: 'emcd-sidebar-full__hide', onClick: balance.onHide }, balance.hideLabel ?? 'Скрыть баланс')),
      hotkeys.length > 0 && h('div', { className: 'emcd-sidebar-full__hotkeys' }, hotkeys.map((k, i) => h('button', { key: i, type: 'button', className: 'emcd-sidebar-full__hotkey', 'aria-label': k.label, title: k.label, onClick: k.onClick }, icon(k.icon)))),
      h('nav', { className: 'emcd-sidebar-full__navs', 'aria-label': label }, navList(items, 'p'),
        secondaryItems.length > 0 && h('hr', { key: 'd', className: 'emcd-sidebar-full__divider' }), secondaryItems.length > 0 && navList(secondaryItems, 's')),
      h('span', { className: 'emcd-sidebar-full__spacer' }),
      (promo || account) && h('div', { className: 'emcd-sidebar-full__footer' }, promo && promo !== true ? promo : null,
        account && h('button', { type: 'button', className: 'emcd-sidebar-full__account', onClick: account.onClick },
          h('span', { className: 'emcd-sidebar-full__account-icon', 'aria-hidden': true }, h(Icon, { name: 'user', size: 'lg' })),
          h('span', { className: 'emcd-sidebar-full__account-text' }, h('span', { className: 'emcd-sidebar-full__account-name' }, account.name), h('span', { className: 'emcd-sidebar-full__account-link' }, account.link ?? 'Профиль')),
          h(Icon, { name: 'chevron-down', size: 'sm', className: 'emcd-sidebar-full__account-chevron' })))));
}

/** Sidebar — основная навигация Web (Large+). layout: sidebar — плавающая панель L1 (ниже); full (30.11) — перенос 1:1 legacy «sidebar / default» (SidebarFull выше: баланс, круглые кнопки, Sidebar nav item).
 *  layout=sidebar: плавающая панель L1. collapsed — рейка 72 (только иконки, подписи в Tooltip), иначе 240.
 *  Header: header (свой узел) или logo + language (Button Tertiary XS, onLanguage) + cta (узел, Button Primary S); onCollapsedChange — кнопка «свернуть» (aria-expanded).
 *  Nav: nav (узел) или items — [{ label, icon, href, selected, counter, badge, badgeLabel, badgeTone, onClick } | { divider: true }]; Selected — ровно один.
 *  promo — true / false или узел (Promo card S с картинкой); при collapsed скрыт. Footer: footer (узел) + account — { name, link: 'Профиль', src, onClick } (Avatar M + имя + ссылка + шеврон). */
function Sidebar({ layout = 'sidebar', ...all }) {
  if (layout === 'full') return h(SidebarFull, all);
  return h(SidebarPanel, all);
}
function SidebarPanel({ collapsed = false, onCollapsedChange, collapseLabel = 'Свернуть меню', expandLabel = 'Развернуть меню', header, logo, language, onLanguage, cta,
  nav, items, promo = true, footer, account, label = 'Основная навигация', className, ...rest }) {
  const head = header ?? [
    h('div', { key: 'b', className: 'emcd-sidebar__brand' },
      onCollapsedChange && h(IconButton, { type: 'tertiary', size: 'xs', label: collapsed ? expandLabel : collapseLabel, 'aria-expanded': !collapsed, className: 'emcd-sidebar__toggle',
        icon: h(Icon, { name: collapsed ? 'chevron-right' : 'chevron-left' }), onClick: () => onCollapsedChange(!collapsed) }),
      !collapsed && h('span', { className: 'emcd-sidebar__logo' }, logo ?? 'EMCD'),
      !collapsed && language != null && h(Button, { type: 'tertiary', size: 'xs', label: language, className: 'emcd-sidebar__language', onClick: onLanguage })),
    !collapsed && cta ? h('div', { key: 'c', className: 'emcd-sidebar__cta' }, cta) : null];
  const navBody = nav ?? (items || []).map((it, i) => (it.divider ? h('hr', { key: 'd' + i, className: 'emcd-sidebar__divider' })
    : h(NavItem, { key: it.key ?? i, ...it, collapsed })));
  const acc = account && h('button', { type: 'button', className: 'emcd-sidebar__account', onClick: account.onClick, 'aria-label': collapsed ? account.name : undefined },
    h(Avatar, { size: 'm', name: account.name, src: account.src }),
    !collapsed && h('span', { className: 'emcd-sidebar__account-text' }, h('span', { className: 'emcd-sidebar__account-name' }, account.name),
      h('span', { className: 'emcd-sidebar__account-link' }, account.link ?? 'Профиль')),
    !collapsed && h(Icon, { name: 'chevron-down', className: 'emcd-sidebar__account-chevron' }));
  return h('aside', { className: cx('emcd-sidebar', collapsed && 'emcd-sidebar--collapsed', className), ...rest },
    h('div', { className: 'emcd-sidebar__header' }, head),
    h('nav', { className: 'emcd-sidebar__nav', 'aria-label': label }, navBody),
    !collapsed && promo && promo !== true && h('div', { className: 'emcd-sidebar__promo' }, promo),
    (footer || acc) && h('div', { className: 'emcd-sidebar__footer' }, footer, acc));
}

// Геометрия графика: шкала «круглых» делений 0…max (по умолчанию 4 интервала) и подписи с нужным числом знаков
// @chart-core:begin
// Геометрия Chart plot — один текст на React и Vue (packages/vue/src/chart.js; tests/code/dom.mjs сверяет блоки). 08.12 (GOAL-7 Q2, E-484):
// шкала со знаком (линия нуля, столбцы и области — от нуля), пропуск (null / '' / NaN / ±Infinity) — не ноль: линия рвётся с точками на концах, под пропуском полоса,
// ноль — столбец 2 px, минус — «−» U+2212; Empty — только когда нет ни одной конечной точки. См. docs/LESSONS.md#l-116
const CHART_KIND = { bars: ['bar'], line: ['line'], area: ['area'], 'line-bars': ['line', 'bar'], 'multi-line': ['line'], 'dual-area': ['area', 'area'], 'stacked-bars': ['stack'] };
const CHART_SERIES_4_DASH = '6 3';
const CHART_FILL_TEXTURES = {
  4: 'M-2 2L2-2 M0 8L8 0 M6 10L10 6',
  6: 'M0 2H8 M0 6H8'
};
const chartNum = (v) => { if (v == null || v === '' || typeof v === 'boolean') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const chartMinus = (t) => String(t).replace(/^-/, '−');
// Number uses exponential notation for small ticks, including satoshi-sized BTC values (E-670).
const chartDecimalPlaces = (value) => {
  const [mantissa, exponent = '0'] = String(value).split('e');
  return Math.max(0, (mantissa.split('.')[1] || '').length - Number(exponent));
};
const chartTickValue = (step, index) => Number((step * index).toPrecision(14));
function chartScale(max, ticks = 4, fixed, min = 0) {
  // Своя шкала (ticks): деления — как заданы, но поле охватывает и данные вне шкалы — значение не прижимается к краю, тултип = геометрия (E-550)
  if (fixed && fixed.length) { const m = Math.max(Number(max) || 0, ...fixed); const lo = Math.min(0, Number(min) || 0, ...fixed); return { min: lo, max: m > lo ? m : lo + 1, ticks: fixed, fixed: true, outside: Number(max) > Math.max(...fixed) || Number(min) < Math.min(0, ...fixed), digits: Math.max(0, ...fixed.map(chartDecimalPlaces)) }; }
  const hi = Number(max) > 0 ? Number(max) : 0; const lo = Number(min) < 0 ? Number(min) : 0;
  const raw = Math.max(Number.MIN_VALUE, (hi - lo > 0 ? hi - lo : 1) / ticks); // нет данных — шкала 0…1
  const p = Math.max(Number.MIN_VALUE, Math.pow(10, Math.floor(Math.log10(raw))));
  const digitsOf = (step) => chartDecimalPlaces(chartTickValue(step, 1));
  if (!lo) {
    const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s / raw >= 1 - 1e-12) || 10 * p;
    return { min: 0, max: chartTickValue(step, ticks), ticks: Array.from({ length: ticks + 1 }, (_, i) => chartTickValue(step, i)), digits: digitsOf(step) };
  }
  // со знаком: шаг — «круглый», делений вверх и вниз вместе не больше ticks; ноль — всегда деление
  let step = 100 * p; let up = 0; let down = 0;
  for (const s of [1, 2, 2.5, 5, 10, 20, 25, 50, 100].map((k) => k * p)) { up = Math.ceil(hi / s - 1e-9); down = Math.ceil(-lo / s - 1e-9); if (up + down <= ticks) { step = s; break; } }
  up = Math.ceil(hi / step - 1e-9); down = Math.ceil(-lo / step - 1e-9);
  return { min: chartTickValue(step, -down), max: chartTickValue(step, up), ticks: Array.from({ length: up + down + 1 }, (_, i) => chartTickValue(step, i - down)), digits: digitsOf(step) };
}
// Две оси со знаком: ноль левой и правой — на одной высоте (делений вверх и вниз поровну у обеих шкал), иначе столбцы «растут из середины» без линии нуля (E-551).
function chartAlignZero(a, b) {
  if (!b || a.fixed || b.fixed || (a.min >= 0 && b.min >= 0)) return;
  const parts = (sc) => { const step = sc.ticks.length > 1 ? sc.ticks[1] - sc.ticks[0] : sc.max - sc.min || 1; return { step, up: Math.round(sc.max / step), down: Math.round(-sc.min / step) }; };
  const pa = parts(a); const pb = parts(b); const up = Math.max(pa.up, pb.up, 1); const down = Math.max(pa.down, pb.down);
  for (const [sc, p] of [[a, pa], [b, pb]]) { sc.min = chartTickValue(p.step, -down); sc.max = chartTickValue(p.step, up); sc.ticks = Array.from({ length: up + down + 1 }, (_, i) => chartTickValue(p.step, i - down)); }
}
// → { W, H, n, L, R, grid: [y], zero: y | null, gaps: [{ key, x, width }], marks: [{ tag, key, cls, attrs }], xl: [{ key, left, text }], left: [{ t, top, text }], right: [...], skeleton, empty, error, hoverAt(k) }
function chartModel({ type = 'bars', series = [], labels = [], xTicks = 6, yLeft, yRight, format, height = 200, state = 'default', dates, times, valueFormat, noDataText = 'Нет данных' }) {
  const W = 1000; const H = Number(height) || 200;
  const kinds = CHART_KIND[type] || CHART_KIND.bars;
  const n = Math.max(1, ...series.map((s) => (s.data || []).length), labels.length);
  const slot = W / n;
  const dual = type === 'line-bars' || type === 'dual-area';
  const stacked = type === 'stacked-bars';
  const kindOf = (i) => (stacked ? 'stack' : kinds[Math.min(i, kinds.length - 1)]);
  const axisOf = (i) => (dual && i === 1 ? 'right' : 'left');
  const colorOf = (i) => (dual && i === 1 ? 4 : i + 1);
  const nums = series.map((s) => (s.data || []).map(chartNum));
  const sums = (sign) => Array.from({ length: n }, (_, k) => nums.reduce((a, d) => a + (d[k] != null && d[k] * sign > 0 ? d[k] : 0), 0));
  const ofAxis = (axis) => nums.filter((_, i) => axisOf(i) === axis).flat().filter((v) => v != null);
  const maxOf = (axis) => Math.max(0, ...(stacked ? sums(1) : ofAxis(axis)));
  const minOf = (axis) => Math.min(0, ...(stacked ? sums(-1) : ofAxis(axis)));
  const L = chartScale(maxOf('left'), 4, yLeft && yLeft.ticks, minOf('left'));
  const R = dual ? chartScale(maxOf('right'), 4, yRight && yRight.ticks, minOf('right')) : null;
  chartAlignZero(L, R);
  if (L.outside || (R && R.outside)) devWarn('ChartPlot.ticks', 'данные выходят за свою шкалу (yLeft.ticks / yRight.ticks): поле расширено до данных, деления остались прежними — задайте шкалу, которая охватывает значения.');
  if (R && (L.fixed || R.fixed) && (L.min < 0 || R.min < 0) && Math.abs(L.max / (L.max - L.min) - R.max / (R.max - R.min)) > 1e-6) devWarn('ChartPlot.zero', 'ноль левой и правой оси на разной высоте: при своей шкале (ticks) и отрицательных значениях задайте обе шкалы с нулём на одной доле высоты.');
  const fmt = (v, axis, sc) => (format ? format(v, axis) : v === 0 ? '0' : chartMinus(sc.digits <= 100 ? v.toFixed(sc.digits) : v.toExponential()));
  const y = (v, sc) => Math.min(H, Math.max(0, ((sc.max - v) / (sc.max - sc.min)) * H));
  const x = (k) => (k + 0.5) * slot;
  const skeleton = state === 'skeleton';
  const error = state === 'error';
  const empty = !error && (state === 'empty' || (!skeleton && !nums.some((d) => d.some((v) => v != null))));
  const barKind = kinds[0] === 'bar' || kinds[0] === 'stack';
  const bars = series.map((s, i) => i).filter((i) => kindOf(i) === 'bar');
  const marks = [];
  const gapAt = new Set();
  // Skeleton: столбцы — «пила», линии и области — силуэт; составные — по базовому (Line + Bars как Line, 19.11), колонки осей и строка X сохраняют место
  if (skeleton) {
    if (barKind) { const m = n > 1 ? Math.min(n, 24) : 12; const w = W / m; for (let k = 0; k < m; k++) { const v = 0.35 + 0.25 * ((k % 4) / 3); marks.push({ tag: 'rect', key: 'k' + k, z: 0, cls: 'emcd-chart-plot__bone', attrs: { x: k * w + w * 0.3, y: H * (1 - v), width: w * 0.4, height: H * v } }); } }
    else marks.push({ tag: 'path', key: 'k', z: 0, cls: 'emcd-chart-plot__bone', attrs: { d: `M0 ${H * 0.55} C ${W * 0.2} ${H * 0.25}, ${W * 0.35} ${H * 0.75}, ${W * 0.55} ${H * 0.45} S ${W * 0.85} ${H * 0.3}, ${W} ${H * 0.5} L ${W} ${H} L 0 ${H} Z` } });
  } else if (!empty && !error) {
    const bw = slot * (stacked ? 0.5 : 0.45) / Math.max(1, bars.length);
    const up = new Array(n).fill(0); const down = new Array(n).fill(0);
    nums.forEach((d, i) => {
      const kind = kindOf(i); const sc = axisOf(i) === 'right' ? R : L; const y0 = y(0, sc);
      const seriesNumber = colorOf(i);
      const cls = `emcd-chart-plot__series emcd-chart-plot__series--${seriesNumber}`;
      const texture = CHART_FILL_TEXTURES[seriesNumber] ? seriesNumber : undefined;
      d.forEach((v, k) => { if (v == null) gapAt.add(k); });
      if (kind === 'bar') {
        const j = bars.indexOf(i);
        d.forEach((v, k) => {
          if (v == null) return;
          const yv = y(v, sc); const bx = x(k) - (bw * bars.length) / 2 + j * bw;
          if (v === 0) marks.push({ tag: 'rect', key: `b${i}-${k}`, z: 0, cls: cls + ' emcd-chart-plot__bar emcd-chart-plot__bar--zero', attrs: { x: bx, y: Math.min(H - 2, Math.max(0, y0 - (sc.min < 0 ? 1 : 2))), width: bw, height: 2 } });
          else marks.push({ tag: 'rect', key: `b${i}-${k}`, z: 0, cls: cls + ' emcd-chart-plot__bar', texture, attrs: { x: bx, y: Math.min(yv, y0), width: bw, height: Math.abs(yv - y0) } });
        });
      } else if (kind === 'stack') {
        d.forEach((v, k) => {
          if (v == null || v === 0) return;
          const acc = v > 0 ? up : down; const a = y(acc[k], sc); acc[k] += v; const b = y(acc[k], sc);
          marks.push({ tag: 'rect', key: `s${i}-${k}`, z: 0, cls: cls + ' emcd-chart-plot__bar', texture, attrs: { x: x(k) - bw / 2, y: Math.min(a, b), width: bw, height: Math.abs(a - b) } });
        });
      } else {
        // непрерывные участки между пропусками: линия не соединяет точки через пропуск и не интерполирует
        const runs = []; let run = null;
        d.forEach((v, k) => { if (v == null) { run = null; return; } if (!run) { run = []; runs.push(run); } run.push(k); });
        runs.forEach((ks, ri) => {
          const pts = ks.map((k) => `${x(k).toFixed(1)} ${y(d[k], sc).toFixed(1)}`);
          const a = ks[0]; const b = ks[ks.length - 1];
          if (kind === 'area' && ks.length > 1) marks.push({ tag: 'path', key: `a${i}-${ri}`, z: 0, cls: cls + ' emcd-chart-plot__area', texture, attrs: { d: `M${x(a).toFixed(1)} ${y0.toFixed(1)} L${pts.join(' L')} L${x(b).toFixed(1)} ${y0.toFixed(1)} Z` } });
          if (ks.length > 1) marks.push({
            tag: 'path', key: `l${i}-${ri}`, z: 1,
            cls: cls + ' emcd-chart-plot__line' + (i >= 4 ? ` emcd-chart-plot__line--dash-${i + 1}` : ''),
            attrs: { d: 'M' + pts.join(' L'), ...(seriesNumber === 4 ? { style: { strokeDasharray: CHART_SERIES_4_DASH } } : {}) }
          });
          // точки на концах участка у пропуска; одиночная точка между пропусками — только точка
          // ряд из одной точки — тоже точка: данные есть, поле не пустое (E-549)
          const ends = ks.length === 1 ? [a] : [a > 0 ? a : null, b < d.length - 1 ? b : null].filter((k) => k != null);
          ends.forEach((k) => marks.push({ tag: 'path', key: `p${i}-${k}`, z: 2, cls: cls + ' emcd-chart-plot__dot', attrs: { d: `M${x(k).toFixed(1)} ${y(d[k], sc).toFixed(1)}h0.01` } }));
        });
      }
    });
  }
  marks.sort((a, b) => a.z - b.z); // линии — поверх столбцов и областей, точки разрыва — поверх линий
  const gaps = [...gapAt].sort((a, b) => a - b).map((k) => ({ key: k, x: k * slot, width: slot }));
  const filled = labels.map((t, k) => (t != null && t !== '' ? k : -1)).filter((k) => k >= 0);
  const step = Math.max(1, Math.ceil(filled.length / Math.max(1, xTicks)));
  const xl = filled.filter((_, j) => j % step === 0).map((k) => ({ key: k, left: ((k + 0.5) / n) * 100 + '%', text: labels[k] }));
  const bare = skeleton || empty || error;
  const ticks = (sc, side) => (bare ? [] : sc.ticks.map((t) => ({ t, top: ((sc.max - t) / (sc.max - sc.min)) * 100 + '%', text: fmt(t, side, sc) })));
  const grid = skeleton && !barKind ? [] : L.ticks.map((t) => y(t, L));
  const zero = !bare && (L.min < 0 || (R && R.min < 0 && !R.fixed && !L.fixed)) ? y(0, L) : null;
  // Hover: точка k → Chart crosshair (линии — точки серий, столбцы — полоса) + строки Chart tooltip + текст для aria-live. Пропуск — строка «—» + «Нет данных», точки перекрестия нет
  const band = barKind;
  const name = (s, i) => s.name ?? `Серия ${i + 1}`;
  const value = (s, i, v) => (s.format ? s.format(v) : valueFormat ? valueFormat(v, i) : `${chartMinus(v)}${s.unit ? ' ' + s.unit : ''}`);
  const hoverAt = (k) => {
    const hx = ((k + 0.5) / n) * 100;
    const points = band ? [] : series.map((s, i) => i).filter((i) => kindOf(i) === 'line' || kindOf(i) === 'area').filter((i) => nums[i][k] != null)
      .map((i) => ({ series: colorOf(i), y: (y(nums[i][k], axisOf(i) === 'right' ? R : L) / H) * 100 }));
    const rows = series.map((s, i) => { const v = nums[i][k]; return v == null ? { label: name(s, i), value: '—', noData: true, noDataText, series: colorOf(i), marker: s.marker } : { label: name(s, i), value: value(s, i, (s.data || [])[k]), series: colorOf(i), marker: s.marker }; });
    const date = dates ? dates[k] : labels[k];
    const time = times ? times[k] : undefined;
    const summary = [date, time, ...rows.map((r) => `${r.label} ${r.noData ? String(noDataText).toLowerCase() : r.value}`)].filter((t) => t != null && t !== '').join(', ');
    return { x: hx, target: band ? 'bar' : 'line', band: (band ? 70 : 0) / n, points, rows, date, time, summary };
  };
  return { W, H, n, L, R, grid, zero, gaps: bare ? [] : gaps, marks, xl: bare ? [] : xl, left: ticks(L, 'left'), right: R ? ticks(R, 'right') : [], skeleton, empty, error, hoverAt };
}

// E-639: thin X labels by their actual rendered bounds, preserving the point/tooltip data.
function observeChartLabels(root) {
  const row = root && root.querySelector('.emcd-chart-plot__x-row');
  if (!row) return () => {};
  const layout = () => {
    const bounds = row.getBoundingClientRect();
    if (!bounds.width) return;
    let edge = bounds.left - 4;
    for (const el of row.children) {
      const box = el.getBoundingClientRect();
      const show = box.left >= edge + 4 && box.left >= bounds.left - 1 && box.right <= bounds.right + 1;
      el.style.visibility = show ? '' : 'hidden';
      if (show) edge = box.right;
    }
  };
  layout();
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layout) : null;
  observer?.observe(row);
  // Font loading can change glyph widths without changing the row width.
  const fonts = row.ownerDocument.fonts;
  fonts?.addEventListener?.('loadingdone', layout);
  return () => { observer?.disconnect(); fonts?.removeEventListener?.('loadingdone', layout); };
}

// Keep the selected point and its tooltip together when the plot meets a viewport edge.
function trackChartTooltip(box, tip, xPct, yPct) {
  const doc = box?.ownerDocument;
  const view = doc?.defaultView;
  if (!tip || !view || !doc.documentElement.clientWidth) return () => {};
  const inset = 8;
  const gap = 12;
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const place = () => {
    const rect = box.getBoundingClientRect();
    const bw = box.clientWidth;
    const bh = box.clientHeight;
    const vw = doc.documentElement.clientWidth;
    const vh = doc.documentElement.clientHeight;
    if (!bw || !bh || rect.right <= 0 || rect.left >= vw || rect.bottom <= 0 || rect.top >= vh) {
      tip.style.visibility = 'hidden';
      return;
    }
    const scaleX = rect.width / bw;
    const scaleY = rect.height / bh;
    const leftEdge = (inset - rect.left) / scaleX;
    const rightEdge = (vw - inset - rect.left) / scaleX;
    const topEdge = (inset - rect.top) / scaleY;
    const bottomEdge = (vh - inset - rect.top) / scaleY;
    tip.style.maxWidth = `min(var(--size-tooltip-max, 320px), ${rightEdge - leftEdge}px)`;

    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const plotLeft = Math.max(0, leftEdge);
    const plotRight = Math.min(bw, rightEdge);
    const minLeft = plotRight - plotLeft >= tw ? plotLeft : leftEdge;
    const maxLeft = (plotRight - plotLeft >= tw ? plotRight : rightEdge) - tw;
    const point = xPct * bw / 100;
    const right = point + gap;
    const left = point - gap - tw;
    const x = right >= minLeft && right <= maxLeft ? right
      : left >= minLeft && left <= maxLeft ? left
      : clamp(point - tw / 2, minLeft, maxLeft);

    const covers = x < point + gap && x + tw > point - gap;
    const preferredTop = covers && yPct != null && yPct < 50 ? Math.max(0, bh - th) : 0;
    tip.style.left = `${x}px`;
    tip.style.top = `${clamp(preferredTop, topEdge, bottomEdge - th)}px`;
    tip.style.visibility = 'visible';
  };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(box);
  observer?.observe(tip);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', place, true);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', place, true);
  };
}
// @chart-core:end
/** Chart crosshair — перекрестие выбранной точки графика: target line — вертикальная линия `border/default` + точки серий (`point` цвета серии, обводка `surface/current`, ореол 0.24);
 *  bar — полоса на ширину столбца (`status/neutral/subtle`). x — положение по X в % ширины области; points: [{ y (%), series (цвет 1–8) }]; band — ширина полосы, %.
 *  Неинтерактивен: положение и видимость выставляет Chart plot (наведение, касание, стрелки). Без анимации движения. */
function ChartCrosshair({ target = 'line', x = 50, points = [], band = 4, className, style, ...rest }) {
  const bar = target === 'bar';
  return h('div', { className: cx('emcd-chart-crosshair', bar && 'emcd-chart-crosshair--bar', className), 'aria-hidden': true,
    style: { left: x + '%', ...(bar ? { width: band + '%' } : null), ...style }, ...rest },
  bar ? h('span', { className: 'emcd-chart-crosshair__band' }) : h('span', { className: 'emcd-chart-crosshair__line' }),
  !bar && points.map((p, i) => h('span', { key: i, className: cx('emcd-chart-crosshair__point', 'emcd-chart-crosshair__point--s' + seriesN(p.series)), style: { top: p.y + '%' } })));
}

/** Chart tooltip — значения серий в выбранной точке: шапка (date — слева, time — справа; showDate=false — без шапки) и строки «маркер — серия — значение».
 *  rows: [{ label, value, series, marker, tone }] — 1–4 (Figma Rows = длина); больше четырёх — первые 4 и «+N» (moreLabel). tone: danger | warning — значение вне нормы.
 *  Шрифт — текста (моно только у подписей осей, 17.11). role=status + aria-live=polite; live=false — без них (озвучивает Chart plot). Показ и положение — у графика. */
const ChartTooltip = React.forwardRef(function ChartTooltip({ rows = [], date, time, showDate = true, showFiat = true, showMore, moreLabel, live = true, noDataText = 'Нет данных', className, ...rest }, ref) {
  const list = rows.slice(0, 4);
  const more = rows.length - list.length;
  const moreOn = showMore ?? more > 0;
  const foot = showDate && (date != null || time != null);
  // 01.12 (legacy widget Graph tooltip): строки — Marker Bar + серия + значение, под ними единица и фиат (showFiat); «+N»; разделитель и дата / время — внизу
  return h('div', { ref, role: live ? 'status' : undefined, 'aria-live': live ? 'polite' : undefined, className: cx('emcd-chart-tooltip', className), ...rest },
    list.map((r, i) => h('div', { key: i, className: 'emcd-chart-tooltip__group' },
      h('div', { className: 'emcd-chart-tooltip__row' },
        h('span', { className: 'emcd-chart-tooltip__label' }, h(LegendSwatch, { marker: r.marker ?? 'bar', series: r.series ?? i + 1, size: 'l' }), h('span', { className: 'emcd-chart-tooltip__series' }, r.label)),
        h('span', { className: cx('emcd-chart-tooltip__value', r.noData ? 'emcd-chart-tooltip__value--no-data' : r.tone && r.tone !== 'default' && 'emcd-chart-tooltip__value--' + r.tone) }, r.noData ? DATA_DASH : bidiValue(r.value))),
      // Data=No data (08.12): над пропуском графика — «—» и строка «Нет данных»; маркер серии и дата остаются
      r.noData ? h('div', { className: 'emcd-chart-tooltip__nodata' }, r.noDataText ?? noDataText) : showFiat && (r.fiat != null || r.unit != null) && h('div', { className: 'emcd-chart-tooltip__fiat' },
        h('span', { className: 'emcd-chart-tooltip__unit' }, bidiValue(r.unit)), h('span', { className: 'emcd-chart-tooltip__fiat-value' }, bidiValue(r.fiat))))),
    moreOn && h('div', { className: 'emcd-chart-tooltip__more' }, moreLabel ?? `+${Math.max(more, 0)}`),
    foot && h('div', { className: 'emcd-chart-tooltip__divider', 'aria-hidden': true }),
    foot && h('div', { className: 'emcd-chart-tooltip__header' },
      h('span', { className: 'emcd-chart-tooltip__date' }, date), time != null && h('span', { className: 'emcd-chart-tooltip__time' }, time)));
});

// Layout-эффект в браузере, обычный — при SSR (без предупреждения React)
const useIsoLayoutEffect = typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;

/** Chart plot — область графика (SVG): серии, сетка пунктиром, подписи осей (моно, text-tertiary). type: bars | line | area | line-bars | multi-line | dual-area | stacked-bars.
 *  series: [{ name, data: number[], unit, format, marker }] — серия 1 — `border/accent` (бренд), остальные — `data/2…8` (вторая ось Line + Bars и Dual area — `data/4`); line-bars и dual-area: серия 2 — по правой оси.
 *  labels — подписи X по точкам (показывается не больше xTicks, по умолчанию 6); yLeft / yRight — { ticks: [...] } вместо автошкалы; format(v, axis) — подпись деления.
 *  state: default | skeleton | empty | disabled | error (emptyText — «Нет данных за период»; error — сетка остаётся, errorText + «Повторить»: retryLabel, onRetry); label — aria-label «что и за какой период».
 *  Данные (08.12): отрицательные — шкала со знаком и линия нуля, столбцы и области от нуля; null / '' / NaN — пропуск (линия рвётся, полоса, тултип «—» + noDataText), не ноль; 0 — столбец 2 px; пусто — когда нет ни одной точки.
 *  Hover (interactive, по умолчанию вкл.): указатель / касание → ближайшая точка: Chart crosshair (линии — точки серий, столбцы — полоса) + Chart tooltip (dates / times — шапка, иначе labels;
 *  значение — series.format(v) | valueFormat(v, i) | «v unit»). Клавиатура: график в фокусе, ← / → — по точкам, Home / End — края, Enter — закрепить, Esc — скрыть; aria-live озвучивает точку.
 *  index / defaultIndex / onIndexChange(k | null) — выбранная точка (управляемо). Тултип: справа от перекрестия, у края — слева или прижат к границе. */
/** Sparkline — 🟠 draft: мини-график тренда без осей, сетки и подсказки (строка таблицы, плитка, List item). type — любой вид Chart plot.
 *  data — одна серия (число[]) или series: [{ data }]; width — 80 по умолчанию ('fill' — на ширину контейнера); label — смысл для читалки, без него — aria-hidden. */
function Sparkline({ type = 'line', data, series, width = 80, height = 24, label, className, style, ...rest }) {
  const ss = series || [{ data: data || [] }];
  const fill = width === 'fill';
  // E-575: a mini-chart has no room for ChartPlot's full empty-state text.
  // Use the same missing-value normalization as chartModel; zero is data.
  const empty = !ss.some((s) => (s.data || []).some((v) => chartNum(v) != null));
  return h('span', { className: cx('emcd-sparkline', fill && 'emcd-sparkline--fill', className), style: { ...(fill ? {} : { '--sparkline-w': width + 'px' }), ...style },
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true, ...rest },
  empty ? h('span', { className: 'emcd-sparkline__empty', 'aria-hidden': true, style: { height: (Number(height) || 200) + 'px' } })
    : h(ChartPlot, { type, series: ss, height, interactive: false, xTicks: 0 }));
}

function ChartPlot({ type = 'bars', series = [], labels = [], xTicks = 6, yLeft, yRight, format, height = 200, state = 'default', emptyText = 'Нет данных за период', label,
  interactive = true, index, defaultIndex = null, onIndexChange, dates, times, valueFormat, errorText = 'Не удалось загрузить', retryLabel = 'Повторить', onRetry, noDataText = 'Нет данных', className, style, ...rest }) {
  // Геометрия — chartModel (блок @chart-core, общий с Vue): шкала со знаком, пропуски, ноль 2 px. См. docs/LESSONS.md#l-116
  const m = chartModel({ type, series, labels, xTicks, yLeft, yRight, format, height, state, dates, times, valueFormat, noDataText });
  const { W, H, n, R, skeleton, empty, error } = m;
  const live = interactive && !skeleton && !empty && !error && state !== 'disabled';
  const patternId = useId();
  const textures = [...new Set(m.marks.map((mk) => mk.texture).filter(Boolean))];
  const marks = m.marks.map((mk) => h(mk.tag, { key: mk.key, className: mk.cls, ...mk.attrs,
    ...(mk.texture ? { style: { fill: `url(#${patternId}-${mk.texture}) var(--c)` } } : {}) }));
  const axis = (ticks, side) => h('div', { className: 'emcd-chart-plot__axis emcd-chart-plot__axis--' + side, 'aria-hidden': true },
    ticks.map((t) => h('span', { key: t.t, className: 'emcd-chart-plot__tick', style: { top: t.top } }, t.text)));

  // ── Hover: выбранная точка k (Chart crosshair + Chart tooltip)
  const [cur, setCur] = useControllable(index, defaultIndex, onIndexChange);
  const [pinned, setPinned] = React.useState(false);
  const [say, setSay] = React.useState('');
  const root = React.useRef(null); const box = React.useRef(null); const tip = React.useRef(null);
  useIsoLayoutEffect(() => observeChartLabels(root.current), [labels, xTicks, state]);
  const k = live && cur != null && cur >= 0 && cur < n ? Math.floor(cur) : null;
  const hv = k == null ? null : m.hoverAt(k);
  const pick = (e) => { const r = box.current && box.current.getBoundingClientRect(); return r && r.width ? Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))) : null; };
  const show = (j, speak) => { if (j !== cur) setCur(j); if (speak) setSay(j == null ? '' : m.hoverAt(j).summary); };
  useIsoLayoutEffect(() => (
    hv ? trackChartTooltip(box.current, tip.current, hv.x, hv.points.length ? Math.min(...hv.points.map((p) => p.y)) : null) : undefined
  ));
  // касание: перекрестие остаётся до тапа вне графика; закреплённое (Enter) — до клика вне
  React.useEffect(() => {
    if (k == null) return undefined;
    const out = (e) => { if (root.current && !root.current.contains(e.target)) { setPinned(false); show(null); } };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  });
  const onKeyDown = (e) => {
    if (!live) return;
    if (e.key === 'Escape') { if (k != null) { e.preventDefault(); e.stopPropagation(); setPinned(false); show(null, true); } return; }
    if (e.key === 'Enter') { if (k != null) { e.preventDefault(); setPinned(!pinned); } return; }
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : d ? (k == null ? (d > 0 ? 0 : n - 1) : Math.min(n - 1, Math.max(0, k + d))) : null;
    if (j == null) return;
    e.preventDefault(); show(j, true);
  };
  const hover = live ? {
    onPointerMove: (e) => { if (!pinned) { const j = pick(e); if (j != null) show(j); } },
    onPointerDown: (e) => { const j = pick(e); if (j != null) { setPinned(false); show(j, e.pointerType !== 'mouse'); } },
    onPointerLeave: (e) => { if (!pinned && e.pointerType === 'mouse') show(null); },
  } : null;
  const bandKind = hv && hv.target === 'bar';
  const crosshair = hv && h(ChartCrosshair, { key: 'ch', target: hv.target, x: hv.x, points: hv.points, band: hv.band });

  // State=Error (08.12): сетка остаётся, вместо серий — текст и «Повторить» (onRetry); группа, не картинка — кнопка доступна читалке
  return h('div', { ref: root, role: live || error ? 'group' : 'img', 'aria-roledescription': live ? 'график' : undefined, 'aria-label': label, 'aria-busy': skeleton || undefined,
    tabIndex: live ? 0 : undefined, onKeyDown: live ? onKeyDown : undefined, onBlur: live ? (e) => { if (!pinned && !(root.current && root.current.contains(e.relatedTarget))) show(null); } : undefined,
    style: { '--emcd-chart-h': H + 'px', ...style },
    className: cx('emcd-chart-plot', R && 'emcd-chart-plot--dual', live && 'emcd-chart-plot--interactive', skeleton && 'emcd-chart-plot--skeleton', empty && 'emcd-chart-plot--empty', error && 'emcd-chart-plot--error', state === 'disabled' && 'emcd-chart-plot--disabled', className), ...rest },
  axis(m.left, 'left'),
  h('div', { ref: box, className: 'emcd-chart-plot__area-box', ...hover },
    bandKind && crosshair,
    h('svg', { className: 'emcd-chart-plot__svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': true, focusable: 'false' },
      textures.length > 0 && h('defs', null, textures.map((s) =>
        chartFillPattern(`${patternId}-${s}`, s, `emcd-chart-plot__series--${s}`, 'scale(2 1)'))),
      m.gaps.map((g) => h('rect', { key: 'gap' + g.key, className: 'emcd-chart-plot__gap', x: g.x, y: 0, width: g.width, height: H })),
      m.grid.map((gy, i) => h('line', { key: 'g' + i, className: 'emcd-chart-plot__grid', x1: 0, x2: W, y1: gy, y2: gy })),
      m.zero != null && h('line', { key: 'zero', className: 'emcd-chart-plot__zero', x1: 0, x2: W, y1: m.zero, y2: m.zero }),
      marks),
    hv && !bandKind && crosshair,
    hv && h(ChartTooltip, { ref: tip, live: false, 'aria-hidden': true, className: 'emcd-chart-plot__tooltip', rows: hv.rows, date: hv.date, time: hv.time }),
    empty && h('span', { className: 'emcd-chart-plot__empty' }, emptyText),
    error && h('div', { className: 'emcd-chart-plot__error', role: 'status' }, h('span', { className: 'emcd-chart-plot__error-text' }, errorText),
      onRetry && h(Button, { type: 'link', size: 's', label: retryLabel, onClick: onRetry }))),
  R ? axis(m.right, 'right') : null,
  h('div', { className: 'emcd-chart-plot__x-row', 'aria-hidden': true }, m.xl.map((l) => h('span', { key: l.key, className: 'emcd-chart-plot__x', style: { left: l.left } }, l.text))),
  live && h('span', { className: 'emcd-chart-plot__live', role: 'status', 'aria-live': 'polite' }, say));
}

/** Chart card — виджет графика: Top — шапка 01.12 (title Label/LG + value Display/MD + caption; tabs [{ value, label, counter }] — Tabs S, tab / defaultTab / onTabChange) или Chart metric × 1–3 + период — ряд Chip, выбранный белый; в конце Top — легенда над графиком), Content (Chart plot — children; hover — у Chart plot, карточка его не обрезает), Bottom — итог за период (sum).
 *  metrics: [{ label, value, unit, icon, tone }]; periods: [{ value, label }] — период (без period — неуправляемый, onPeriodChange(value)); periodSize: s (Web) | m (Compact).
 *  legend: [{ label, series, marker, value, showValue }] — над графиком (19.11, по продукту); showBottom=false — без итога. top / bottom — свои узлы вместо собранных. label — имя группы. */
function ChartCard({ label, title, value, caption, tabs, tab, defaultTab, onTabChange, tabsLabel, metrics = [], periods, period, defaultPeriod, onPeriodChange, periodSize = 's', periodLabel = 'Период', trailing, legend = [], sum, showBottom = true, top, bottom, children, content, wrapText = false, className, ...rest }) {
  const [cur, set] = useControllable(period, defaultPeriod ?? (periods && periods[0] ? periods[0].value : undefined), onPeriodChange);
  // Шапка 01.12 (как legacy .stat card / bar widget): заголовок Label/LG, значение Display/MD, подпись Body/MD; под ними — Tabs S
  const statNode = title != null || value != null ? h('div', { className: 'emcd-chart-card__stat' },
    title != null && h('span', { className: 'emcd-chart-card__title' }, title), value != null && h('span', { className: 'emcd-chart-card__value' }, bidiValue(value)),
    caption != null && h('span', { className: 'emcd-chart-card__caption' }, caption)) : null;
  const tabsNode = tabs && tabs.length ? h(Tabs, { size: 's', items: tabs, value: tab, defaultValue: defaultTab, onChange: onTabChange, label: tabsLabel ?? (typeof title === 'string' ? title : label), className: 'emcd-chart-card__tabs' }) : null;
  const headNode = (metrics.length || periods || trailing) ? h('div', { className: 'emcd-chart-card__top' },
    metrics.length > 0 && h('div', { className: 'emcd-chart-card__metrics' }, metrics.map((m, i) => h(ChartMetric, { key: i, ...m }))),
    periods && h('div', { className: cx('emcd-chart-card__periods', periodSize === 'm' && 'emcd-chart-card__periods--m'), role: 'group', 'aria-label': periodLabel },
      periods.map((p) => h(Chip, { key: p.value, size: periodSize, label: p.label, selected: p.value === cur, onClick: (e) => set(p.value, e) }))),
    !periods && trailing ? h('div', { className: 'emcd-chart-card__periods' }, trailing) : null) : null;
  const legendNode = legend.length > 0 ? h('ul', { className: 'emcd-legend emcd-chart-card__legend' }, legend.map((l, i) => h('li', { key: i }, h(LegendItem, { ...l })))) : null;
  const topNode = top ?? ((statNode || tabsNode || headNode || legendNode) ? h('div', { className: 'emcd-chart-card__head' }, statNode, tabsNode, headNode, legendNode) : null);
  const bottomNode = bottom ?? (sum != null ? h('div', { className: 'emcd-chart-card__bottom' }, h('span', { className: 'emcd-chart-card__sum' }, sum)) : null);
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-chart-card', wrapText && 'emcd-chart-card--wrap-text', className), ...rest },
    topNode, h('div', { className: 'emcd-chart-card__content' }, children ?? content), showBottom && bottomNode);
}

/** Top bar (draft) — верхняя панель корневых экранов. platform: mobile-web — логотип, аккаунт (имя + шеврон), баланс (копейки text-tertiary) и «Меню»;
 *  app (19.11) — в начале Select compact аккаунта (без leading), в конце Select compact монеты (Coin stack) + Icon button Tertiary M «+» (addLabel «Подключить»); без логотипа, баланса и меню.
 *  mobile-web: onAccount / onBalance / onMenu — нажатия; showBalance=false — без баланса.
 *  app: account — имя; accountOptions + onAccountChange — список аккаунтов (без списка onAccount — открыть свой Sheet); coin — подпись монеты («BTC»), coins — тикеры Coin stack (по умолчанию [coin]);
 *  coinOptions + onCoinChange (или onCoin); onAdd — «Подключить». */
/** Sheet — шторка Compact (App и мобильный веб): грабер, шапка (title heading/md Bold, headerActions, закрытие), body, footer (кнопки L на всю ширину).
 *  role=dialog, aria-modal; Esc / onClose закрывают. fullHeight — во всю высоту (поток формы: «Выгрузить историю»), иначе по контенту до 90 %, прокручивается только Body.
 *  Контроллер слоёв как у Modal (фокус, возврат на триггер, блокировка прокрутки, Escape / фон только у верхнего слоя); свайп вниз за грабер или шапку закрывает.
 *  dismissible (по умолчанию true) — false: Escape, фон и свайп не закрывают (шторка возвращается). open=false — уход за motion/duration/exit (05.12), затем снятие;
 *  свайп, после которого onClose шторку не закрыл, — шторка возвращается на место. */
function Sheet({ open = true, title, showGrabber = true, showClose = true, dismissible = true, onClose, closeLabel = 'Закрыть', headerActions, footer, fullHeight = false, scrim = true, wrapText = false, children, className, ...rest }) {
  const id = useId();
  const ref = React.useRef(null);
  const opts = { dismissible, onDismiss: (e) => { if (onClose) onClose(e); } };
  useOverlay(ref, open, opts, scrim); // стек слоёв, фокус, прокрутка (E-110, E-112); dismissible=false — без Escape, фона и свайпа (E-111)
  const hasPointerDismiss = showClose || (scrim && !fullHeight);
  useSwipe(ref, open && hasPointerDismiss, opts, scrim);
  // 05.12 (E-126): уход — open=false не снимает шторку сразу: слой снят (фокус, стек, прокрутка), шторка уезжает за motion/duration/exit и только потом пропадает
  const [shown, setShown] = React.useState(open);
  const exiting = !open && shown;
  useIsoLayoutEffect(() => {
    if (open) { if (!shown) setShown(true); return undefined; }
    if (!shown) return undefined;
    return overlayExit(ref.current, () => setShown(false));
  }, [open, shown]);
  if (!open && !shown) return null;
  const panel = h('section', { ref, tabIndex: -1, role: 'dialog', 'aria-modal': true, 'aria-labelledby': title ? id : undefined, 'aria-hidden': exiting || undefined, className: cx('emcd-sheet', fullHeight && 'emcd-sheet--full', exiting && 'emcd-sheet--exit', wrapText && 'emcd-sheet--wrap-text', className), ...rest },
    showGrabber && hasPointerDismiss && h('span', { className: 'emcd-sheet__grabber', 'aria-hidden': true }),
    (title != null || showClose || headerActions) && h('div', { className: 'emcd-sheet__header' },
      h('h2', { id, className: 'emcd-sheet__title' }, title),
      headerActions && h('div', { className: 'emcd-sheet__actions' }, headerActions),
      showClose && h(IconButton, { type: 'link', size: 'm', label: closeLabel, icon: h(Icon, { name: 'close' }), onClick: onClose, className: 'emcd-sheet__close' })),
    h('div', { className: 'emcd-sheet__body' }, children),
    footer && h('div', { className: 'emcd-sheet__footer' }, footer));
  return scrim ? h('div', { className: cx('emcd-sheet-scrim', exiting && 'emcd-sheet-scrim--exit'), onClick: (e) => { if (e.target === e.currentTarget) overlayScrimDismiss(ref.current, e); } }, panel) : panel;
}

function TopBar({ platform = 'mobile-web', level = 'root', title, wrapText = false, onBack, backLabel = 'Назад', action, logo, account, onAccount, balance, cents, showBalance = true, onBalance, onMenu, menuLabel = 'Меню',
  accountOptions, accountValue, onAccountChange, coin, coins, coinOptions, coinValue, onCoinChange, onCoin, onAdd, addLabel = 'Подключить', addIcon = 'plus', className, ...rest }) {
  if (level === 'inner') {
    // Level=Inner (20.11): вложенный экран — «Назад» · заголовок по центру · место под одно действие (держит заголовок по центру)
    return h('header', { className: cx('emcd-top-bar', 'emcd-top-bar--inner', wrapText && 'emcd-top-bar--wrap-text', className), 'data-platform-variant': platform, ...rest },
      h(IconButton, { type: 'link', size: 'm', label: backLabel, icon: h(Icon, { name: 'chevron-left' }), onClick: onBack, className: 'emcd-top-bar__back' }),
      h('h1', { className: 'emcd-top-bar__title' }, title),
      h('div', { className: 'emcd-top-bar__slot' }, action));
  }
  if (platform === 'app') {
    const stack = coins && coins.length ? coins : coin ? [String(coin).toLowerCase()] : [];
    return h('header', { className: cx('emcd-top-bar', 'emcd-top-bar--app', className), 'data-platform-variant': platform, ...rest },
      account != null && h(SelectCompact, { label: 'Аккаунт', text: accountOptions ? undefined : account, options: accountOptions, value: accountValue, onChange: onAccountChange,
        showLeading: false, onOpenChange: accountOptions ? undefined : (o) => { if (o && onAccount) onAccount(); }, open: accountOptions ? undefined : false, className: 'emcd-top-bar__select' }),
      h('div', { className: 'emcd-top-bar__end' },
        coin != null && h(SelectCompact, { label: 'Монета', text: coinOptions ? undefined : coin, options: coinOptions, value: coinValue, onChange: onCoinChange,
          leading: stack.length ? h(CoinStack, { coins: stack, size: 's' }) : undefined, onOpenChange: coinOptions ? undefined : (o) => { if (o && onCoin) onCoin(); },
          open: coinOptions ? undefined : false, className: 'emcd-top-bar__select' }),
        h(IconButton, { type: 'tertiary', size: 'm', label: addLabel, className: 'emcd-top-bar__add', icon: h(Icon, { name: addIcon }), onClick: onAdd })));
  }
  return h('header', { className: cx('emcd-top-bar', className), 'data-platform-variant': platform, ...rest },
    h('span', { className: 'emcd-top-bar__logo' }, logo ?? h(Icon, { name: 'logo-emcd', label: 'EMCD' })),
    account != null && h('button', { type: 'button', className: 'emcd-top-bar__account', onClick: onAccount },
      h('span', { className: 'emcd-top-bar__name' }, account), h(Icon, { name: 'chevron-down', size: 'sm' })),
    showBalance && balance != null && h('button', { type: 'button', className: 'emcd-top-bar__balance', onClick: onBalance, 'aria-label': `Баланс ${balance}${cents ?? ''}` },
      h('span', { className: 'emcd-top-bar__amount' }, balance, cents != null && h('span', { className: 'emcd-top-bar__cents' }, cents)), h(Icon, { name: 'chevron-down', size: 'sm' })),
    h(IconButton, { type: 'link', size: 'm', label: menuLabel, className: 'emcd-top-bar__menu', icon: h(Icon, { name: 'menu' }), onClick: onMenu }));
}

const SUMMARY = [{ tone: 'danger', label: 'Отключённые' }, { tone: 'warning', label: 'Нестабильные' }, { tone: 'neutral', label: 'Активные' }];
/** Status summary (draft) — сводка воркеров: 3 × Stat card Align=Center (Отключённые → Нестабильные → Активные) со стрелкой-ссылкой. layout: column (Web, колонка у графика) | row (Compact, ряд + «Все воркеры»).
 *  offline / unstable / active — числа (или items: [{ tone, label, value }]); onItem(item) — переход в «Воркеры» с фильтром; showAllLink + onAllLink — ссылка «Все воркеры» (row и column; column — с 07.12, E-198, как в Figma).
 *  skeleton — загрузка: плитки Stat card Skeleton, тон neutral (до данных неизвестен), та же высота; «Все воркеры» остаётся.
 *  Высота column — по содержимому (плитки HUG, Figma 08.12, E-410): под `emcd-fit` до major (NM-23), без него плитки делят высоту колонки. */
function StatusSummary({ layout = 'column', offline, unstable, active, items, onItem, showAllLink = true, allLinkLabel = 'Все воркеры', onAllLink, skeleton = false, className, ...rest }) {
  const list = items ?? SUMMARY.map((d, i) => ({ ...d, value: [offline, unstable, active][i] }));
  return h('div', { className: cx('emcd-status-summary', layout === 'row' && 'emcd-status-summary--row', className), 'aria-busy': skeleton || undefined, ...rest },
    h('div', { className: 'emcd-status-summary__tiles' }, list.map((it, i) => skeleton
      ? h(StatCard, { key: i, tone: 'neutral', align: 'center', delta: false, skeleton: true, className: 'emcd-status-summary__tile' })
      : h(StatCard, { key: i, tone: it.tone, align: 'center', label: it.label, value: it.value, delta: false, info: false,
      link: true, linkLabel: `${it.label}, ${it.value ?? ''}`.replace(/, $/, ''), onLink: (e) => { if (onItem) onItem(it, e); }, className: 'emcd-status-summary__tile' }))),
    showAllLink && h(Button, { type: 'link', size: 's', label: allLinkLabel, iconRight: h(Icon, { name: 'chevron-right', size: 'sm' }), onClick: onAllLink, className: 'emcd-status-summary__all' }));
}

/** Promo carousel (draft) — промо внизу мобильного дашборда: слайды (Promo card M, ширина 311, следующая подглядывает) с прокруткой scroll-snap + Page indicator, синхронный с прокруткой.
 *  slides — массив узлов (или children); index / defaultIndex / onIndexChange — текущий слайд (с 0). Регион «Промо», слайд — группа «1 из 3». */
function PromoCarousel({ slides, children, label = 'Промо', index, defaultIndex = 0, onIndexChange, className, ...rest }) {
  const list = slides ?? React.Children.toArray(children);
  const [cur, set] = useControllable(index, defaultIndex, onIndexChange);
  const track = React.useRef(null);
  const raf = React.useRef(0);
  const go = (i) => {
    const t = track.current; const el = t && t.children[i];
    if (el) t.scrollTo({ left: el.offsetLeft - t.firstElementChild.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const t = track.current; if (!t || !t.children.length) return;
      const x0 = t.firstElementChild.offsetLeft;
      let best = 0; let dist = Infinity;
      [...t.children].forEach((el, i) => { const d = Math.abs(el.offsetLeft - x0 - t.scrollLeft); if (d < dist) { dist = d; best = i; } });
      if (best !== cur) set(best);
    });
  };
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return h('section', { className: cx('emcd-promo-carousel', className), 'aria-roledescription': 'карусель', 'aria-label': label, ...rest },
    h('div', { ref: track, className: 'emcd-promo-carousel__track', onScroll },
      list.map((s, i) => h('div', { key: i, className: 'emcd-promo-carousel__slide', role: 'group', 'aria-roledescription': 'слайд', 'aria-label': `${i + 1} из ${list.length}`,
        onFocus: () => { if (i !== cur) set(i); } }, s))),
    list.length > 1 && h(PageIndicator, { count: list.length, selected: cur + 1, onSelect: (k) => { set(k - 1); go(k - 1); }, className: 'emcd-promo-carousel__dots' }));
}

/** Action bar (draft) — нижняя панель действий Compact: 1–2 Button M поровну, подложка surface-level-0, прилипает к низу (над safe area).
 *  actions — [{ label, type, iconLeft, onClick }]: одно — Primary, два — Tertiary (переопределяется type); или свои Button в children. На экранах с Tab bar и на Web не используем. */
function ActionBar({ actions, badge = false, badgeText = 'A', badgeLabel = 'Автодействие включено', children, className, ...rest }) {
  const list = actions ? actions.slice(0, 2) : null;
  const bid = useId();
  // badge (19.11) — бейдж автодействия (Badge S Neutral Subtle, «A») над последней кнопкой, справа сверху: top −высота / 2, конец −4
  const btns = list ? list.map((a, i) => {
    const withBadge = badge && i === list.length - 1;
    // бейдж автодействия входит в доступное имя кнопки: aria-describedby → скрытый текст badgeLabel; сам бейдж — aria-hidden
    const b = h(Button, { key: i, size: 'm', type: list.length === 1 ? 'primary' : 'tertiary', ...a, iconLeft: icon(a.iconLeft), 'aria-describedby': withBadge ? bid : a['aria-describedby'] });
    return withBadge
      ? h('span', { key: i, className: 'emcd-action-bar__slot' }, b, h(Badge, { size: 's', tone: 'neutral', label: badgeText, className: 'emcd-action-bar__badge', 'aria-hidden': true }), h('span', { id: bid, className: 'emcd-sr' }, badgeLabel))
      : b;
  }) : children;
  return h('div', { className: cx('emcd-action-bar', className), ...rest }, btns);
}

// ───────────── Пачка 5 (19.11): App — Floating button, Tab bar ─────────────
/** Floating button — плавающая кнопка главного действия Compact (одна на экран; справа снизу над Tab bar — позиционирует продукт).
 *  layout: icon — круг 56, только Primary, label → aria-label; extended — иконка + подпись. size (только extended): l 56 (поля 20, зазор 8) · m 40 (поля 16, зазор 6).
 *  type (только extended): primary — главное; secondary — нейтральное («Выгрузить»: action-secondary-default, text-primary, icon-primary). loading — Spinner M 24, нажатие блокируется. */
const FloatingButton = React.forwardRef(function FloatingButton({ layout = 'icon', size = 'l', type = 'primary', label, icon: ic = 'plus', loading = false, disabled, htmlType = 'button', onClick, className, ...rest }, ref) {
  pendingDefault('FloatingButton', arguments[0], 'layout', 'icon', 'extended');
  if (layout === 'extended') pendingDefault('FloatingButton', arguments[0], 'size', 'l', 'm');
  const ext = layout === 'extended';
  const m = ext && size === 'm';
  const sec = ext && type === 'secondary';
  return h('button', { ref, type: htmlType, disabled, 'aria-busy': loading || undefined, 'aria-label': ext ? undefined : label,
    className: cx('emcd-fab', ext && 'emcd-fab--extended', m && 'emcd-fab--m', sec && 'emcd-fab--secondary', loading && 'emcd-fab--loading', className),
    onClick: loading ? undefined : onClick, ...rest },
  loading ? h(Spinner, { size: 'l', label: typeof label === 'string' ? label : 'Загрузка', className: 'emcd-fab__icon' }) : h('span', { className: 'emcd-fab__icon', 'aria-hidden': true }, icon(ic)),
  ext && h('span', { className: 'emcd-fab__label' }, label));
});

/** Tab bar item — пункт нижней навигации Compact. type: item — раздел (иконка 24 + подпись); action — центральная мультикнопка App («E» → шит быстрых действий):
 *  плашка 56 × 40 action-secondary-default, обводка border-accent, только иконка / логотип, без подписи и без selected — label обязателен (aria-label).
 *  selected — текущий раздел (aria-current="page", icon-accent + text-accent). badgeDot — в разделе есть то, что требует действия (без числа; badgeLabel — в доступное имя). */
function TabBarItem({ type = 'item', selected = false, label, icon: icProp, badgeDot = false, badgeLabel = 'есть уведомления', href, onClick, className, ...rest }) {
  const action = type === 'action';
  const ic = icProp ?? (action ? 'logo-emcd' : 'dots-grid');
  const tag = href ? 'a' : 'button';
  return h(tag, { href, type: tag === 'button' ? 'button' : undefined, onClick,
    'aria-current': !action && selected ? 'page' : undefined, 'aria-label': action ? label : undefined,
    className: cx('emcd-tab-bar-item', action && 'emcd-tab-bar-item--action', !action && selected && 'emcd-tab-bar-item--selected', className), ...rest },
  action ? h('span', { className: 'emcd-tab-bar-item__plate', 'aria-hidden': true }, icon(ic))
    : [h('span', { key: 'i', className: 'emcd-tab-bar-item__icon', 'aria-hidden': true }, icon(ic), badgeDot && h('span', { className: 'emcd-tab-bar-item__dot' })),
      h('span', { key: 'l', className: 'emcd-tab-bar-item__label' }, label),
      badgeDot && h('span', { key: 'b', className: 'emcd-sr' }, ', ' + badgeLabel)]);
}

/** @deprecated 02.12 — старый набор «Tab bar · deprecated» (Figma 66:371, в архиве); новый — TabBar (Home · Mining · Earn · Assets, 1:1 legacy App). Оставлен для WL-экранов со своими пунктами.
 *  TabBarDeprecated — нижняя навигация Compact: 3–5 Tab bar item (порядок как в Sidebar), ровно один selected; Action — одна, по центру (items[].type = 'action').
 *  items: [{ value, label, icon, badgeDot, href, type }]; value / defaultValue / onChange(value) — выбранный раздел (Action не выбирается: onAction(item)).
 *  safeArea (по умолчанию вкл.) — нижнее поле os-safe-area-bottom / env(safe-area-inset-bottom). nav aria-label «Основная навигация». */
function TabBarDeprecated({ items, value, defaultValue, onChange, onAction, safeArea = true, label = 'Основная навигация', children, className, ...rest }) {
  const first = items && items.find((it) => it.type !== 'action');
  const [own, setOwn] = React.useState(defaultValue ?? (first ? first.value ?? first.label : undefined));
  const cur = value !== undefined ? value : own;
  const body = items ? items.slice(0, 5).map((it, i) => {
    const { value: _v, ...p } = it;
    const v = it.value ?? it.label;
    if (it.type === 'action') return h(TabBarItem, { key: i, ...p, onClick: (e) => { if (it.onClick) it.onClick(e); if (onAction) onAction(it); } });
    return h(TabBarItem, { key: i, ...p, selected: v === cur, onClick: (e) => { if (value === undefined) setOwn(v); if (onChange) onChange(v); if (it.onClick) it.onClick(e); } });
  }) : children;
  return h('nav', { 'aria-label': label, className: cx('emcd-tab-bar-deprecated', !safeArea && 'emcd-tab-bar-deprecated--no-safe-area', className), ...rest },
    h('div', { className: 'emcd-tab-bar-deprecated__items' }, body));
}

const TAB_BAR = [['home', 'Home', 'nav-dashboard'], ['mining', 'Mining', 'nav-mining'], ['earn', 'Earn', 'nav-earn'], ['assets', 'Assets', 'nav-wallet']];
/** Tab bar (02.12; Figma «Tab bar», набор 2681:1078, перенос 1:1 legacy DS App «--2.0-- tabbar») — нижняя навигация App: 375 × 90 — ряд 56 (5 слотов) + Home indicator 34.
 *  Четыре раздела Home · Mining · Earn · Assets (selected / defaultSelected / onChange(value)) и центральная кнопка со знаком EMCD (onAction, actionLabel — доступное имя);
 *  showAction — центральная кнопка (D4: только pool App; по умолчанию пока true, в следующем major — false, NM-19).
 *  Выбранный — иконка Active (в коде пока форма Default цвета icon/accent) и подпись text/primary; остальные — подпись text/tertiary. labels / hrefs — { home, mining, earn, assets }.
 *  safeArea — нижнее поле env(safe-area-inset-bottom); homeIndicator — полоса iOS (только для макетов). nav aria-label «Основная навигация». */
function TabBar({ selected, defaultSelected = 'home', onChange, showAction = true, onAction, actionLabel = 'Быстрые действия', labels = {}, hrefs = {}, safeArea = true, homeIndicator = false,
  label = 'Основная навигация', className, ...rest }) {
  // showAction (05.12, E-114, решение D4): центральная кнопка EMCD — только pool App. Сейчас по умолчанию true (как было), в major — false (NM-19)
  pendingDefault('TabBar', arguments[0], 'showAction', 'true', 'false');
  const [cur, set] = useControllable(selected, defaultSelected, onChange);
  const item = ([v, word, ic]) => {
    const on = v === cur; const tag = hrefs[v] ? 'a' : 'button';
    return h(tag, { key: v, href: hrefs[v], type: tag === 'button' ? 'button' : undefined, 'aria-current': on ? 'page' : undefined, className: cx('emcd-tab-bar__item', on && 'emcd-tab-bar__item--selected'),
      onClick: (e) => set(v, e) },
    h('span', { className: 'emcd-tab-bar__icon', 'aria-hidden': true }, h(Icon, { name: ic, size: 'lg' })), h('span', { className: 'emcd-tab-bar__label' }, labels[v] ?? word));
  };
  return h('nav', { 'aria-label': label, className: cx('emcd-tab-bar', !safeArea && 'emcd-tab-bar--no-safe-area', homeIndicator && 'emcd-tab-bar--indicator', className), ...rest },
    h('div', { className: 'emcd-tab-bar__items' }, item(TAB_BAR[0]), item(TAB_BAR[1]),
      showAction && h('span', { key: 'action', className: 'emcd-tab-bar__slot' }, h('button', { type: 'button', className: 'emcd-tab-bar__action', 'aria-label': actionLabel, onClick: onAction }, h(Icon, { name: 'logo-emcd', size: 'lg' }))),
      item(TAB_BAR[2]), item(TAB_BAR[3])),
    homeIndicator && h('span', { className: 'emcd-tab-bar__home-indicator', 'aria-hidden': true }));
}

// ───────────── Пачка 02.12 — новые наборы (Chart gauge, Chart axis, Tooltip tour, Empty state, …) ─────────────
const GAUGE_LABEL = { danger: 'Сбой', warning: 'Риск', success: 'Норма', neutral: 'Выкл', info: 'Инфо' };
// Доли дуги: доля от суммы, но не меньше min (8 % дуги, иначе малое значение не видно); остальное — пропорционально
function gaugeShares(counts, min = 0.08) {
  const total = counts.reduce((a, c) => a + c, 0);
  if (!total) return counts.map(() => 0);
  let sh = counts.map((c) => (c > 0 ? c / total : 0));
  for (let k = 0; k < 4; k++) {
    const small = sh.map((x) => x > 0 && x < min); const fixed = small.filter(Boolean).length * min;
    const rest = sh.reduce((a, x, i) => a + (small[i] ? 0 : x), 0);
    sh = sh.map((x, i) => (x <= 0 ? 0 : small[i] ? min : (x / rest) * (1 - fixed)));
  }
  return sh;
}
const arcPt = (cx, cy, r, f) => { const a = Math.PI * (1 - f); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }; // f: 0 — слева, 1 — справа, через верх
const arcPath = (cx, cy, r, f0, f1) => { const [x0, y0] = arcPt(cx, cy, r, f0); const [x1, y1] = arcPt(cx, cy, r, f1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };

/** Chart gauge (draft) — полукольцо. type: segments — распределение одного множества по 2–5 статусам с итогом в центре (segments: [{ tone, label, count, value }],
 *  порядок — от плохого к хорошему: danger → warning → success → neutral; линия 16, скруглённые концы, зазор 10°, сегмент не меньше 8 % дуги; легенда — Legend item со значением, 2 колонки (showLegend);
 *  onSegment(segment) — клик по пункту легенды (фильтр списка ниже)); value — одно значение на шкале (percent 0–100, tone — статус, badge — подпись Badge, scale — до 4 подписей порогов: [min, t1, t2, max]).
 *  state: default | empty — серая дуга control/track, «—», emptyCaption, в легенде «—» (08.12, E-499: нет данных — не «0») | overload (и само при percent > 100) — type=value: полная дуга danger + Badge «Перегрузка N %»;
 *  type=segments (ит. 2): итог text/danger и Badge Danger под подписью, сегменты и легенда — как в Default, высота та же. label — доступное имя (role=img / group). */
function ChartGauge({ type = 'segments', state = 'default', segments = [], value, caption, showLegend = true, tone: toneProp = 'success', percent = 0, badge: badgeProp, scale = [], emptyCaption = 'Нет данных', overloadLabel = 'Перегрузка',
  label, onSegment, className, ...rest }) {
  let tone = toneProp; let badge = badgeProp;
  const empty = state === 'empty';
  if (type === 'value') {
    // 08.12 (GOAL-7 Q2): перегрузка — percent > 100 или state="overload": полная дуга status/danger, Badge «Перегрузка N %» (число и слово, не только цвет)
    const over = !empty && (state === 'overload' || Number(percent) > 100);
    if (over) { tone = 'danger'; badge = badge ?? `${overloadLabel} ${Number(percent) > 100 ? Math.max(101, Math.round(Number(percent))) : Math.round(Number(percent) || 0)}${DATA_NBSP}%`; } // 100.4 → «101 %», как capacityState (E-553)
    const p = empty ? 0 : Math.min(100, Math.max(0, Number(percent) || 0)) / 100;
    const [min, t1, t2, max] = scale;
    // Empty: на экране «—» — и читалке «нет данных», а не прежнее значение (E-553)
    return h('div', { role: 'img', 'aria-label': empty ? [label ?? caption, emptyCaption].filter((x) => typeof x === 'string').join(', ') : label ?? [caption, value, badge].filter((x) => typeof x === 'string').join(', '), className: cx('emcd-gauge', 'emcd-gauge--value', 'emcd-gauge--' + tone, empty && 'emcd-gauge--empty', over && 'emcd-gauge--overload', className), ...rest },
      h('svg', { className: 'emcd-gauge__svg', viewBox: '0 0 306 217', 'aria-hidden': true, focusable: 'false' },
        h('path', { className: 'emcd-gauge__track', d: arcPath(153, 189, 138, 0, 1) }),
        p > 0 && h('path', { className: 'emcd-gauge__value-arc', d: arcPath(153, 189, 138, 0, Math.min(p, 0.9999)) })),
      t1 != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--t1' }, t1), t2 != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--t2' }, t2),
      h('span', { className: 'emcd-gauge__center' }, h('span', { className: 'emcd-gauge__number' }, empty ? '—' : value),
        !empty && badge != null && h(Badge, { size: 's', tone, label: badge })),
      min != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--min' }, min), max != null && h('span', { className: 'emcd-gauge__tick emcd-gauge__tick--max' }, max));
  }
  // 08.12 ит. 2 (Figma Type=Segments, State=Overload): итог text/danger, под подписью Badge Danger «Перегрузка N %» (percent > 100 или state="overload"; без percent — badge или одно слово);
  // сегменты и легенда — как в Default, высота не меняется (центр растёт вверх)
  const overSeg = !empty && (state === 'overload' || Number(percent) > 100);
  const overBadge = overSeg ? badgeProp ?? (Number(percent) > 100 ? `${overloadLabel} ${Math.max(101, Math.round(Number(percent)))}${DATA_NBSP}%` : overloadLabel) : null;
  const counts = segments.map((sg) => (empty ? 0 : Math.max(0, Number(sg.count) || 0)));
  const live = segments.map((sg, i) => [sg, i]).filter(([, i]) => counts[i] > 0);
  const GAP = 10 / 180; const avail = 1 - GAP * Math.max(0, live.length - 1);
  const shares = gaugeShares(live.map(([, i]) => counts[i]));
  let f = 0;
  const arcs = live.map(([sg, i], j) => { const f0 = f; const f1 = f + shares[j] * avail; f = f1 + GAP; return h('path', { key: i, className: 'emcd-gauge__segment emcd-gauge__segment--' + (sg.tone || 'neutral'), d: arcPath(153, 153, 137, f0, f1) }); });
  const legend = showLegend && segments.length > 0 && h('ul', { className: 'emcd-gauge__legend', style: { gridTemplateRows: `repeat(${Math.ceil(segments.length / 2)}, auto)` } }, segments.map((sg, i) => h('li', { key: i },
    h(LegendItem, { label: sg.label ?? GAUGE_LABEL[sg.tone] ?? '', tone: sg.tone || 'neutral', value: empty ? DATA_DASH : sg.value ?? (dataNum(sg.count) == null ? DATA_DASH : String(counts[i])), showValue: true, onClick: onSegment ? () => onSegment(sg) : undefined }))));
  return h('div', { role: 'group', 'aria-label': label ?? caption, className: cx('emcd-gauge', empty && 'emcd-gauge--empty', overSeg && 'emcd-gauge--overload', className), ...rest },
    h('div', { className: 'emcd-gauge__arc' },
      h('svg', { className: 'emcd-gauge__svg', viewBox: '0 0 306 161', 'aria-hidden': true, focusable: 'false' }, empty || !arcs.length ? h('path', { className: 'emcd-gauge__track emcd-gauge__track--round', d: arcPath(153, 153, 137, 0, 1) }) : arcs),
      h('span', { className: 'emcd-gauge__center' }, h('span', { className: 'emcd-gauge__total' }, empty ? '—' : value), h('span', { className: 'emcd-gauge__caption' }, empty ? emptyCaption : caption),
        overSeg && h(Badge, { size: 's', tone: 'danger', label: overBadge }))),
    legend);
}

/** Chart axis (draft) — подписи осей графика рядом с Chart plot. position: left — ось Y основной серии (текст по правому краю), right — вторая ось Y (по левому краю),
 *  bottom — ось X (подписи по краям и равномерно). labels — сверху вниз (Y) или слева направо (X); подпись Y центрирована на линии сетки. height — высота оси Y (как у Chart plot, по умолчанию 140).
 *  Body/SM, text/tertiary, табличные цифры; единицы — у каждой подписи. Декоративна (aria-hidden): значения озвучивает график. */
function ChartAxis({ position = 'left', labels = [], height = 140, className, style, ...rest }) {
  const y = position !== 'bottom'; const n = labels.length;
  return h('div', { 'aria-hidden': true, className: cx('emcd-chart-axis', 'emcd-chart-axis--' + position, className), style: y ? { height, ...style } : style, ...rest },
    labels.map((t, i) => h('span', { key: i, className: 'emcd-chart-axis__label', style: y ? { top: (n > 1 ? (i / (n - 1)) * 100 : 50) + '%' } : undefined }, t)));
}

/** Tooltip tour — подсказка онбординга (состав legacy base tooltip tour, 01.12): заголовок + крестик (showClose, onClose), текст, картинка (media — узел 120 по высоте; showMedia),
 *  внизу точки шагов (Page indicator: step из total; showProgress) и «Далее» (Button Secondary S, onNext; на последнем шаге — doneLabel «Готово»).
 *  «Шаг N из M» (showStep) и «Пропустить» (showSkip, onSkip) — по умолчанию выключены. placement: top — уголок снизу (подсказка над элементом) | bottom — уголок сверху.
 *  tone: neutral | accent (бренд-подложка, «Далее» — Secondary). role=dialog с именем по заголовку; Esc — onSkip ?? onClose. */
function TooltipTour({ placement = 'top', tone = 'neutral', title, description, step = 1, total = 4, stepLabel, showStep = false, showSkip = false, skipLabel = 'Пропустить', onSkip,
  showClose = true, onClose, closeLabel = 'Закрыть', showMedia = true, media, showProgress = true, nextLabel = 'Далее', doneLabel = 'Готово', onNext, className, ...rest }) {
  const id = useId();
  const last = Number(step) >= Number(total);
  // 08.12 (E-497): с шага, кроме последнего, должен быть выход — крестик (showClose, по умолчанию) или «Пропустить» (showSkip); оба выключены — предупреждение разработки
  if (!last && !showClose && !showSkip) devWarn('TooltipTour.exit', 'showClose=false и showSkip=false не на последнем шаге: из тура нет выхода — включите крестик или «Пропустить».');
  return h('div', { role: 'dialog', 'aria-labelledby': id + '-t', className: cx('emcd-tour', 'emcd-tour--' + placement, tone === 'accent' && 'emcd-tour--accent', className),
    onKeyDown: (e) => { if (e.key === 'Escape') { const f = onSkip ?? onClose; if (f) { e.stopPropagation(); f(e); } } }, ...rest },
  showStep && h('span', { className: 'emcd-tour__step' }, stepLabel ?? `Шаг ${step} из ${total}`),
  h('div', { className: 'emcd-tour__header' }, h('p', { id: id + '-t', className: 'emcd-tour__title' }, title),
    showClose && h(IconButton, { type: 'link', size: 's', label: closeLabel, className: 'emcd-tour__close', icon: CLOSE, onClick: onClose })),
  description != null && h('p', { className: 'emcd-tour__desc' }, description),
  showMedia && h('div', { className: 'emcd-tour__media' }, media),
  h('div', { className: 'emcd-tour__footer' },
    showProgress && h(PageIndicator, { count: total, selected: step, label: 'Шаг', className: 'emcd-tour__progress' }),
    showSkip && !last && h(Button, { type: 'link', size: 's', label: skipLabel, onClick: onSkip }),
    h('span', { className: 'emcd-tour__spacer' }),
    h(Button, { type: 'secondary', size: 's', label: last ? doneLabel : nextLabel, onClick: onNext })),
  TIP_ARROW);
}

/** Empty state — пустое состояние: иллюстрация (слот), заголовок, текст, действия. size: l — страница / раздел (иллюстрация 200, до двух кнопок Primary M + Secondary M);
 *  m — внутри карточки / таблицы (96, одна Secondary S); s — строка списка / поиска, без иллюстрации (Button Link S). layout: vertical | horizontal (только L и M).
 *  illustration — слот «media (заменить)» (30.11): растр, вектор или видео передаёт продукт; без него — заглушка surface/disabled того же размера (showIllustration=false — без слота).
 *  actions — узлы кнопок (слот Actions); showText / showActions; dashed — пунктирная рамка border/default. Заголовок — уровень раздела (titleLevel, по умолчанию 3). */
function EmptyState({ size = 'l', layout = 'vertical', title, text, showText = true, illustration, showIllustration = true, actions, showActions = true, dashed = false,
  titleLevel = 3, wrapText = false, className, children, ...rest }) {
  pendingDefault('EmptyState', arguments[0], 'size', 'l', 'm');
  const horiz = layout === 'horizontal' && size !== 's';
  const media = size !== 's' && showIllustration && h('div', { className: 'emcd-empty__media', 'aria-hidden': true }, illustration ?? h('span', { className: 'emcd-empty__placeholder' }));
  const body = [h('div', { key: 't', className: 'emcd-empty__text' }, h('h' + Math.min(6, Math.max(1, titleLevel)), { className: 'emcd-empty__title' }, title),
    showText && text != null && h('p', { className: 'emcd-empty__desc' }, text)), children,
    showActions && actions != null && h('div', { key: 'a', className: 'emcd-empty__actions' }, actions)];
  return h('div', { className: cx('emcd-empty', 'emcd-empty--' + size, horiz && 'emcd-empty--horizontal', dashed && 'emcd-empty--dashed', wrapText && 'emcd-empty--wrap-text', className), ...rest },
    media, horiz ? h('div', { className: 'emcd-empty__column' }, ...body) : body);
}

// ───────────── Пачка 02.12 — новые draft-страницы (Text block, Stepper vertical, Period grid, Time picker wheel) и виджеты ─────────────
/** Text block (draft, 1:1 legacy DS Web baseTextComp) — «заголовок + описание»: size m — Label/LG 16 + Body/MD 14; s — Label/MD 14 + Body/SM 12; зазор 2.
 *  order: title-first | description-first (бывший invert). Заголовок text/primary, описание text/secondary; showDescription. */
function TextBlock({ size = 'm', order = 'title-first', title, description, showDescription = true, className, children, ...rest }) {
  const t = h('span', { key: 't', className: 'emcd-text-block__title' }, title ?? children);
  const d = showDescription && description != null && h('span', { key: 'd', className: 'emcd-text-block__desc' }, description);
  return h('div', { className: cx('emcd-text-block', size === 's' && 'emcd-text-block--s', className), ...rest }, order === 'description-first' ? [d, t] : [t, d]);
}

const STEP_GLYPH = { check: 'M5 10.5l3 3 7-7' };
/** Stepper vertical (draft, 1:1 legacy DS Web «Stepper vertical» + «Step text vertical») — вертикальные шаги: символ 24 (circle) + подпись (showLabels — Leading Text) и линия между шагами.
 *  steps: [{ label, state: default | active | success, icon }]; type: numbered (номер) | icon (узел icon шага) | bullet (точка 8) | checked (галочка на заливке);
 *  trail: line | dotted; spacing — зазор 8 между символом и линией (линия 44 вместо 60). Активный шаг — aria-current="step". */
function StepperVertical({ steps = [], type = 'numbered', showLabels = false, trail = 'line', spacing = false, label = 'Шаги', className, ...rest }) {
  return h('ol', { 'aria-label': label, className: cx('emcd-stepper-v', trail === 'dotted' && 'emcd-stepper-v--dotted', spacing && 'emcd-stepper-v--spacing', className), ...rest },
    steps.map((st, i) => h('li', { key: i, className: 'emcd-stepper-v__item', 'aria-current': st.state === 'active' ? 'step' : undefined },
      h(StepTextVertical, { type, state: st.state, index: i + 1, label: st.label, icon: st.icon, showLabel: showLabels }),
      i < steps.length - 1 && h('span', { className: 'emcd-stepper-v__trail', 'aria-hidden': true }))));
}
/** Step text vertical (draft) — символ шага 24 + подпись Label/MD (зазор 10): state default (surface/level-2, border/subtle, text/tertiary) | active (border/accent, подпись text/accent) | success (status/success/solid, подпись text/success). */
function StepTextVertical({ type = 'numbered', state = 'default', index = 1, label, icon: ic, showLabel = true, className, ...rest }) {
  const sym = type === 'checked' ? h('svg', { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true }, h('path', { d: STEP_GLYPH.check, stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    : type === 'bullet' ? h('span', { className: 'emcd-step-v__dot' }) : type === 'icon' ? icon(ic ?? 'lightning') : index;
  return h('span', { className: cx('emcd-step-v', 'emcd-step-v--' + state, 'emcd-step-v--' + type, className), ...rest },
    h('span', { className: 'emcd-step-v__symbol', 'aria-hidden': type !== 'numbered' || undefined }, sym),
    showLabel && label != null && h('span', { className: 'emcd-step-v__label' }, label),
    state !== 'default' && h('span', { className: 'emcd-sr' }, state === 'success' ? ', выполнено' : ', текущий шаг'));
}

/** Period grid (draft, 1:1 legacy DS Web «Period grid» + «Period grid item») — сетка месяцев / кварталов / лет / часов для выбора периода.
 *  items: [{ value, label, disabled }]; mode single (value) | range (value: { from, to } — подложка диапазона surface/level-1 с краями 12); today — обводка border/accent.
 *  size: desktop (ячейка 36 в 40, Label/MD, radius/sm) | mobile (42 в 48, Label/LG, 10); columns — по умолчанию 4. onChange(value | { from, to }). role=grid. */
function PeriodGrid({ items = [], mode = 'single', value, defaultValue, onChange, today, size = 'desktop', columns = 4, label = 'Период', className, ...rest }) {
  const [cur, set] = useControllable(value, defaultValue ?? (mode === 'range' ? { from: null, to: null } : null), onChange);
  const [anchor, setAnchor] = React.useState(null);
  const idx = (v) => items.findIndex((it) => it.value === v);
  const r = mode === 'range' && cur ? [idx(anchor ?? cur.from), idx(anchor ? anchor : cur.to)].sort((a, b) => a - b) : null;
  const pick = (it, e) => {
    if (it.disabled) return;
    if (mode !== 'range') { set(it.value, e); return; }
    if (!anchor) { setAnchor(it.value); set({ from: it.value, to: null }, e); return; }
    const [a, b] = [idx(anchor), idx(it.value)].sort((x, y) => x - y); setAnchor(null); set({ from: items[a].value, to: items[b].value }, e);
  };
  const rows = []; for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  return h('div', { role: 'grid', 'aria-label': label, className: cx('emcd-period-grid', size === 'mobile' && 'emcd-period-grid--mobile', className), style: { '--cols': columns }, ...rest },
    rows.map((row, ri) => h('div', { key: ri, role: 'row', className: 'emcd-period-grid__row' }, row.map((it, ci) => {
      const i = ri * columns + ci;
      const sel = mode === 'range' ? r && r[0] >= 0 && (i === r[0] || i === r[1]) : it.value === cur;
      const inR = mode === 'range' && r && r[0] >= 0 && r[1] >= 0 && r[0] !== r[1] && i >= r[0] && i <= r[1];
      const part = inR ? (i === r[0] || ci === 0 ? 'left' : i === r[1] || ci === row.length - 1 ? 'right' : 'center') : null;
      return h('div', { key: it.value ?? i, role: 'gridcell', 'aria-selected': sel || undefined, className: cx('emcd-period-grid__cell', part && 'emcd-period-grid__cell--' + part, inR && i === r[0] && i === r[1] && 'emcd-period-grid__cell--single') },
        h('button', { type: 'button', disabled: it.disabled, 'aria-current': it.value === today ? 'date' : undefined, className: cx('emcd-period-item', sel && 'emcd-period-item--selected', it.value === today && 'emcd-period-item--today'),
          onClick: (e) => pick(it, e) }, it.label ?? it.value));
    }))));
}

/** Time picker wheel (draft, 1:1 legacy DS Web) — выбор времени: две колонки (hours, minutes — массивы значений), выбранное — плашка text/primary с текстом surface/level-0.
 *  value / defaultValue / onChange({ h, m }); 88 × 172, surface/level-2, обводка border/subtle, radius/control; колонки прокручиваются (scroll-snap), края гаснут. */
function TimePickerWheel({ hours = Array.from({ length: 24 }, (_, i) => pad2(i)), minutes = ['00', '10', '20', '30', '40', '50'], value, defaultValue, onChange, label = 'Время', className, ...rest }) {
  const [cur, set] = useControllable(value, defaultValue ?? { h: hours[0], m: minutes[0] }, onChange);
  const col = (list, key, name) => h('div', { role: 'listbox', 'aria-label': name, className: 'emcd-time-wheel__col' }, list.map((v) => h('button', { key: v, type: 'button', role: 'option', 'aria-selected': cur[key] === v,
    className: cx('emcd-period-item', 'emcd-time-wheel__item', cur[key] === v && 'emcd-period-item--selected'), onClick: (e) => set({ ...cur, [key]: v }, e) }, v)));
  return h('div', { role: 'group', 'aria-label': label, className: cx('emcd-time-wheel', className), ...rest }, col(hours, 'h', 'Часы'), h('span', { className: 'emcd-time-wheel__sep', 'aria-hidden': true }), col(minutes, 'm', 'Минуты'));
}

/** Stacked bar widget (draft, виджет; 1:1 legacy DS Web «bar widget» type=horizont) — итоговая сумма и её разбивка: заголовок Label/LG, сумма Display/MD, подпись Body/MD text/tertiary,
 *  полоса из сегментов (до 6, ширина — доля share, зазор 4, высота 16, radius/xs) и легенда Legend item с маркером Bar. segments: [{ label, share, series }] — series 1–8 (по умолчанию 4, 5, 8, 6, 7, 3 как Figma). */
const SBW_SERIES = [4, 5, 8, 6, 7, 3];
/** @deprecated 03.12 — доли одного итога собирать из частей (docs/patterns.md §7.10: Card + Section header + сумма + StatusBar + LegendItem); удаление — следующий major (NM-14). */
function StackedBarWidget({ title, value, caption, segments = [], label, className, ...rest }) {
  nextMajor('StackedBarWidget', 'компонент устарел (03.12) и будет удалён в следующем major — соберите Card + SectionHeader + сумму + StatusBar + LegendItem (docs/patterns.md §7.10).');
  const list = segments.slice(0, 6);
  const total = list.reduce((a, sg) => a + (Number(sg.share) || 0), 0) || 1;
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-sbw', className), ...rest },
    h('div', { className: 'emcd-sbw__top' }, h('div', { className: 'emcd-sbw__metric' }, h('span', { className: 'emcd-sbw__title' }, title), h('span', { className: 'emcd-sbw__value' }, value)),
      caption != null && h('span', { className: 'emcd-sbw__caption' }, caption)),
    h('div', { className: 'emcd-sbw__track', role: 'img', 'aria-label': list.map((sg) => `${sg.label} ${Math.round(((Number(sg.share) || 0) / total) * 100)} %`).join(', ') },
      list.map((sg, i) => h('span', { key: i, className: cx('emcd-sbw__segment', 'emcd-legend-swatch--s' + (sg.series ?? SBW_SERIES[i])), style: { flexGrow: Number(sg.share) || 0 } }))),
    h('ul', { className: 'emcd-legend emcd-sbw__legend' }, list.map((sg, i) => h('li', { key: i }, h(LegendItem, { label: sg.label, series: sg.series ?? SBW_SERIES[i] })))));
}

const ACC_ICONS4 = ['plus', 'refresh', 'exchange', 'send']; // §3.1: Пополнить · Обменять · Перевести · Вывести (Figma: icon/plus · icon/refresh · icon/exchange · icon/send)
/** Account widget (draft, виджет; 1:1 по составу legacy «Account» Web App) — баланс счёта. type: main — сумма + панель счетов (rows: [{ label, value, lock, badge }], pending — «На выводе» под разделителем)
 *  и три быстрых действия (actions: [{ label, icon, onClick }], первое — основное); trading — сумма + изменения (changes: [{ caption, value, decimals, tone }], showChanges) + кнопка «Перевести» (onTransfer);
 *  mining — только сумма. label + info (пояснение у «i»), amount + decimals (дробная часть Heading/MD text/tertiary).
 *  03.12 (Figma Type × Layout, только добавлено — L-081): layout compact (по умолчанию, прежний вид) | web — строка на всю ширину (Web App «Все счета»): сумма слева, справа actions кнопками L
 *  (первое — Primary; по умолчанию иконки plus · refresh · send) и отдельно «Перевести» (main, trading); подсчета полосой surface/level-2 с отводом от суммы, pending справа.
 *  06.12 (E-133, только добавлено; compact main): actions — до 4 в заданном порядке; полный набор §3.1 — Пополнить · Обменять · Перевести · Вывести (иконки по умолчанию plus · refresh · exchange · send);
 *  с тремя actions — прежний вид (иконки plus · exchange · send).
 *  showSubBalances (= Show sub-balances) и showPending (= Show pending) — по умолчанию true; showInfo / showBadge — как Show info / Show badge. Mining — всегда без действий. */
function AccountWidget({ type = 'main', layout = 'compact', label, info, amount, decimals, rows = [], pending, actions = [], changes = [], showChanges = true, showSubBalances = true, showPending = true, showInfo = true, showBadge = true, transferLabel = 'Перевести', onTransfer, className, ...rest }) {
  if (arguments[0] && arguments[0].showInfo === undefined && info != null) nextMajor('AccountWidget.showInfo', 'без showInfo сейчас ⓘ видна (true), в следующем major будет false (Figma Show info = Off, 04.12) — задайте showInfo явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
  const acts = actions.slice(0, 4); // E-133 (06.12): до 4 действий в заданном порядке (§3.1: Пополнить · Обменять · Перевести · Вывести)
  const head = h('div', { className: 'emcd-account__header' },
    h('span', { className: 'emcd-account__label-row' }, h('span', { className: 'emcd-account__label' }, label), showInfo && info != null && h('span', { className: 'emcd-account__info', title: typeof info === 'string' ? info : undefined, role: 'img', 'aria-label': typeof info === 'string' ? info : 'Пояснение' }, h(Icon, { name: 'info', size: 'sm' }))),
    h('span', { className: 'emcd-account__amount' }, h('span', { className: 'emcd-account__value' }, amount), decimals != null && h('span', { className: 'emcd-account__decimals' }, decimals)));
  const row = (r, k) => h('div', { key: k, className: 'emcd-account__row' }, r.lock && h(Icon, { name: 'lock', size: 'sm', className: 'emcd-account__lock' }), h('span', { className: 'emcd-account__row-label' }, r.label),
    showBadge && layout !== 'web' && r.badge != null && h(Badge, { size: 's', tone: 'accent', style: 'solid', label: r.badge }), h('span', { className: 'emcd-account__row-value' }, r.value));
  const changesEl = type === 'trading' && showChanges && changes.length > 0 && h('div', { className: 'emcd-account__changes' }, changes.map((c, i) => h('div', { key: i, className: 'emcd-account__change' },
    h('span', { className: 'emcd-account__label' }, c.caption), h('span', { className: cx('emcd-account__change-value', c.tone && 'emcd-account__change-value--' + c.tone) }, c.value, c.decimals != null && h('span', { className: 'emcd-account__change-decimals' }, c.decimals)))));
  if (layout === 'web') {
    const wrow = (r, k) => h('span', { key: k, className: 'emcd-account__row' }, h('span', { className: 'emcd-account__row-label', title: typeof r.label === 'string' ? r.label : undefined }, r.label),
      h('span', { className: 'emcd-account__row-value' }, r.value), r.lock && h(Icon, { name: 'lock', size: 'sm', className: 'emcd-account__lock' }));
    const subs = type === 'main' && showSubBalances && (rows.length > 0 || (showPending && pending));
    return h('section', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-account', 'emcd-account--' + type, 'emcd-account--web', className), ...rest },
      h('div', { className: 'emcd-account__top' }, h('div', { className: 'emcd-account__lead' }, head, changesEl),
        type !== 'mining' && h('div', { className: 'emcd-account__buttons' },
          type === 'main' && actions.length > 0 && h('div', { className: 'emcd-account__button-group' }, actions.slice(0, 3).map((a, i) => h(Button, { key: i, type: i === 0 ? 'primary' : 'secondary', size: 'l', label: a.label, iconLeft: icon(a.icon ?? ['plus', 'refresh', 'send'][i]), onClick: a.onClick }))),
          h(Button, { type: 'secondary', size: 'l', label: transferLabel, iconLeft: h(Icon, { name: 'exchange' }), onClick: onTransfer }))),
      subs && h('div', { className: 'emcd-account__sub' }, h('span', { className: 'emcd-account__connector', 'aria-hidden': true }),
        h('div', { className: 'emcd-account__strip' }, h('span', { className: 'emcd-account__accounts' }, rows.map((r, i) => [i > 0 && h('span', { key: 's' + i, className: 'emcd-account__sep', 'aria-hidden': true }), wrow(r, i)])),
          showPending && pending && wrow(pending, 'p'))));
  }
  return h('section', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-account', 'emcd-account--' + type, className), ...rest },
    type === 'trading' ? h('div', { className: 'emcd-account__top' }, head,
      showChanges && changes.length > 0 && h('div', { className: 'emcd-account__changes' }, changes.map((c, i) => h('div', { key: i, className: 'emcd-account__change' },
        h('span', { className: 'emcd-account__label' }, c.caption), h('span', { className: cx('emcd-account__change-value', c.tone && 'emcd-account__change-value--' + c.tone) }, c.value, c.decimals != null && h('span', { className: 'emcd-account__change-decimals' }, c.decimals)))))) : head,
    type === 'main' && h('div', { className: 'emcd-account__panel' },
      showSubBalances && h('div', { className: 'emcd-account__list' }, rows.map((r, i) => row(r, i)), showPending && pending && h(Divider, { key: 'd' }), showPending && pending && row(pending, 'p')),
      actions.length > 0 && h('div', { className: 'emcd-account__actions' }, h('div', { className: cx('emcd-account__action-group', acts.length === 4 && 'emcd-account__action-group--four') }, acts.map((a, i) => h('button', { key: i, type: 'button', className: cx('emcd-account__action', i === 0 && 'emcd-account__action--primary'), onClick: a.onClick },
        icon(a.icon ?? (acts.length === 4 ? ACC_ICONS4 : ['plus', 'exchange', 'send'])[i]), h('span', { className: 'emcd-account__action-label' }, a.label)))))),
    type === 'trading' && h('div', { className: 'emcd-account__footer' }, h(Button, { type: 'secondary', size: 'l', label: transferLabel, iconLeft: h(Icon, { name: 'exchange' }), onClick: onTransfer, className: 'emcd-btn--xl emcd-account__transfer' })));
}

/** Currency item (draft, виджет) — строка одной монеты (03.12, основной майнинг: Web App «Дашборд» / «Начисления и выплаты», App «Все счета», лента тикеров).
 *  layout: row — строка списка (монета 32; rate — тикер Label/LG + название Body/SM, справа value Label/LG и Badge изменения; balance — «amount тикер» Label/MD слева, ≈ фиат text/tertiary справа, одна строка; min size/card/min)
 *  | inline — лента тикеров (плашка surface/level-1, монета 16, тикер Label/MD text/tertiary, value Label/SM, изменение текстом по знаку, period — Badge S «24Ч»; balance — value + caption)
 *  | account — строка App «Все счета» (amount + тикер / caption ≈ фиат слева, value — курс / изменение текстом справа, шеврон).
 *  trailing: rate — value + change (тон по знаку: + success, − danger, 0 neutral; changeTone — явно) | balance — сумма + caption (≈ фиат).
 *  Без layout — прежний вид Geometria (монета 40, название, число Heading/XL) до следующего major (NM-10). */
const CI_TONE = (c) => { const t = String(c ?? '').trim(); return /^[+]/.test(t) ? 'success' : /^[-−–]/.test(t) ? 'danger' : 'neutral'; };
function CurrencyItem({ coin = 'btc', name, value, ticker, caption, change, changeTone, trailing = 'rate', layout, showName = true, coinAmount, period = '24Ч', className, ...rest }) {
  if (layout == null) return h('div', { className: cx('emcd-currency-item', className), ...rest },
    h('span', { className: 'emcd-currency-item__title' }, h(Coin, { coin, size: 'xl' }), h('span', { className: 'emcd-currency-item__name' }, name)),
    h('span', { className: 'emcd-currency-item__value' }, value));
  // 03.12 (вторая правка): row + balance — «сумма тикер» слева и ≈ фиат справа в одну строку (Web App «Начисления»); inline — лента тикеров App (монета 16, тикер text/tertiary, курс, изменение текстом, период «24Ч»);
  // account — строка App «Все счета» (amount + тикер и caption ≈ фиат слева, курс value и изменение текстом справа, шеврон). coinAmount — баланс в монете (Figma Coin amount; без него — value).
  const rate = trailing !== 'balance';
  const inline = layout === 'inline', account = layout === 'account';
  const lay = inline ? 'inline' : account ? 'account' : 'row';
  const tickerEl = h('span', { key: 't', className: 'emcd-currency-item__ticker', title: typeof ticker === 'string' ? ticker : undefined }, ticker ?? String(coin).toUpperCase());
  const delta = change != null && h('span', { key: 'c', className: cx('emcd-currency-item__delta', 'emcd-currency-item__delta--' + (changeTone ?? CI_TONE(change))) }, change);
  const amountRow = (!inline && (account || !rate)) && h('span', { className: 'emcd-currency-item__line' }, h('span', { className: 'emcd-currency-item__amount' }, coinAmount ?? value), tickerEl);
  const lead = h('span', { className: 'emcd-currency-item__lead' }, h(Coin, { coin, size: inline ? 'xs' : 'l' }),
    h('span', { className: 'emcd-currency-item__text' },
      amountRow || tickerEl,
      !inline && !account && rate && showName && name != null && h('span', { className: 'emcd-currency-item__name', title: typeof name === 'string' ? name : undefined }, name),
      account && caption != null && h('span', { className: 'emcd-currency-item__fiat' }, caption)));
  const tail = account ? [h('span', { key: 'v', className: 'emcd-currency-item__value' }, value), delta]
    : inline ? [h('span', { key: 'v', className: 'emcd-currency-item__value' }, value), rate ? delta : caption != null && h('span', { key: 'f', className: 'emcd-currency-item__caption' }, caption), rate && period != null && h(Badge, { key: 'p', size: 's', label: period, className: 'emcd-currency-item__period' })]
      : rate ? [h('span', { key: 'v', className: 'emcd-currency-item__value' }, value), change != null && h(Badge, { key: 'c', size: 's', tone: changeTone ?? CI_TONE(change), label: change, className: 'emcd-currency-item__change' })]
        : [caption != null && h('span', { key: 'f', className: 'emcd-currency-item__caption' }, caption)];
  return h('div', { className: cx('emcd-currency-item', 'emcd-currency-item--' + lay, className), 'data-trailing': rate ? 'rate' : 'balance', ...rest },
    lead, h('span', { className: 'emcd-currency-item__trailing' }, tail),
    account && h(Icon, { name: 'chevron-right', size: 'md', className: 'emcd-currency-item__chevron' }));
}

/** Profile block (draft, виджет; 1:1 по составу Geometria «Profile block») — сводка профиля: Avatar XL + «Логин» (info) + логин Heading/XL; «Верификация личности» — Status M (verification: { tone, label });
 *  showSecurity + security: { tone, label, onClick } — Badge M; «Последний вход» (lastLogin, onLastLogin); showAddress + address — ссылка наблюдателя: Input L Read-only + «копировать» (onCopy).
 *  Карточка surface/level-1 + border/subtle, radius/sm, поля 16 · 16 · 20, зазор 24. */
function ProfileBlock({ login, layout, initials, avatarSrc, showInfo = true, infoLabel = 'Логин для входа', verification = { tone: 'danger', label: 'Не верифицирован' }, verificationLabel = 'Верификация личности',
  showSecurity = false, security, securityLabel = 'Безопасность', lastLogin, lastLoginLabel = 'Последний вход', onLastLogin, showAddress = true, address, addressLabel = 'Ссылка наблюдателя', onCopy, copyLabel = 'Копировать',
  loginLabel = 'Логин', uuid, showUuid = true, onCopyUuid, copyUuidLabel = 'Копировать UUID', showCurrency = true, currency, currencyLabel = 'Валюта отображения', onCurrency, onEditLogin, editLoginLabel = 'Изменить логин', className, ...rest }) {
  if (arguments[0] && arguments[0].showInfo === undefined) nextMajor('ProfileBlock.showInfo', 'без showInfo сейчас ⓘ у логина видна (true), в следующем major будет false (Figma Show info = Off, 04.12) — задайте showInfo явно.'); // NM-16, см. docs/LESSONS.md#l-081
  if (layout === 'row' || layout === 'stack') return ProfileBlockLayout({ login, initials, avatarSrc, showInfo, infoLabel, loginLabel, verification, verificationLabel, showSecurity, security, securityLabel, lastLogin, lastLoginLabel, onLastLogin,
    showAddress, address, addressLabel, onCopy, copyLabel, layout, uuid, showUuid, onCopyUuid, copyUuidLabel, showCurrency, currency, currencyLabel, onCurrency, onEditLogin, editLoginLabel, className, rest });
  const lab = (t, chevron, onClick) => h(onClick ? 'button' : 'span', { type: onClick ? 'button' : undefined, onClick, className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, t), chevron && h(Icon, { name: 'chevron-right', size: 'sm', className: 'emcd-profile__chevron' }));
  return h('section', { className: cx('emcd-profile', className), ...rest },
    h('div', { className: 'emcd-profile__user' }, h(Avatar, { size: 'xl', name: login, initials, src: avatarSrc }),
      h('div', { className: 'emcd-profile__login' }, h('span', { className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, loginLabel), showInfo && h('span', { role: 'img', 'aria-label': infoLabel, title: infoLabel, className: 'emcd-profile__info' }, h(Icon, { name: 'info', size: 'sm' }))),
        h('span', { className: 'emcd-profile__name' }, login))),
    h('div', { className: 'emcd-profile__section' }, lab(verificationLabel), h(Status, { size: 'm', tone: verification.tone, label: verification.label })),
    showSecurity && security && h('div', { className: 'emcd-profile__section' }, lab(securityLabel, true, security.onClick), h(Badge, { size: 'm', tone: security.tone ?? 'danger', label: security.label })),
    lastLogin != null && h('div', { className: 'emcd-profile__section' }, lab(lastLoginLabel, true, onLastLogin), h('span', { className: 'emcd-profile__value' }, lastLogin)),
    showAddress && address != null && h(Input, { size: 'l', labelPosition: 'above', state: 'readonly', label: addressLabel, value: address, readOnly: true,
      trailing: h(IconButton, { type: 'link', size: 's', label: copyLabel, icon: h(Icon, { name: 'copy' }), onClick: onCopy }) }));
}

/** Profile block, Layout Row | Stack (03.12, 1:1 по Web App «Профиль»: Web — в ряд, mobile web — строками). Только при заданном `layout`; без него — прежний вид.
 *  Шапка: Avatar XL + «Логин» ⓘ + логин и ✎ (onEditLogin, editLoginLabel — Icon button Link S), UUID с копированием (showUuid, uuid, onCopyUuid). Ячейки: «Верификация личности» — Badge S (verification), «Безопасность» › — Badge S (security, по умолчанию { danger, «Низкая» }),
 *  «Валюта отображения» › (showCurrency, currency: { symbol, label }, onCurrency), «Последний вход» › (lastLogin, onLastLogin). Row — ячейки в ряд, шеврон у подписи; Stack — строки через Divider, шеврон справа. */
function ProfileBlockLayout({ login, initials, avatarSrc, showInfo, infoLabel, loginLabel, verification, verificationLabel, showSecurity, security, securityLabel, lastLogin, lastLoginLabel, onLastLogin,
  showAddress, address, addressLabel, onCopy, copyLabel, layout, uuid, showUuid, onCopyUuid, copyUuidLabel, showCurrency, currency, currencyLabel, onCurrency, onEditLogin, editLoginLabel, className, rest }) {
  const sec = security ?? { tone: 'danger', label: 'Низкая' };
  const cell = (key, label, value, onClick, chevron = true) => {
    const body = h('span', { className: 'emcd-profile__body' },
      h('span', { className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, label), chevron && h(Icon, { name: 'chevron-right', size: 'sm', className: 'emcd-profile__chevron emcd-profile__chevron--inline' })),
      value);
    const end = chevron && h(Icon, { name: 'chevron-right', size: 'lg', className: 'emcd-profile__chevron emcd-profile__chevron--end' });
    return h('div', { key, className: 'emcd-profile__cell' }, onClick ? h('button', { type: 'button', className: 'emcd-profile__row', onClick }, body, end) : h('div', { className: 'emcd-profile__row' }, body, end));
  };
  return h('section', { className: cx('emcd-profile', `emcd-profile--${layout}`, className), ...rest },
    h('div', { className: 'emcd-profile__head' },
      h('div', { className: 'emcd-profile__user' }, h(Avatar, { size: 'xl', name: login, initials, src: avatarSrc }),
        h('div', { className: 'emcd-profile__login' }, h('span', { className: 'emcd-profile__label-row' }, h('span', { className: 'emcd-profile__label' }, loginLabel), showInfo && h('span', { role: 'img', 'aria-label': infoLabel, title: infoLabel, className: 'emcd-profile__info' }, h(Icon, { name: 'info', size: 'sm' }))),
          h('span', { className: 'emcd-profile__name-row' }, h('span', { className: 'emcd-profile__name' }, login),
            onEditLogin && h(IconButton, { type: 'link', size: 's', label: editLoginLabel, icon: h(Icon, { name: 'edit', size: 'sm' }), onClick: onEditLogin, className: 'emcd-profile__edit' })))),
      showUuid && uuid != null && h('div', { className: 'emcd-profile__uuid' }, h('span', { className: 'emcd-profile__uuid-text' }, `UUID ${uuid}`),
        h(IconButton, { type: 'link', size: 's', label: copyUuidLabel, icon: h(Icon, { name: 'copy' }), onClick: onCopyUuid }))),
    h('div', { className: 'emcd-profile__facts' },
      // 03.12 (вторая правка, 1:1 Web App «Профиль»): верификация — нейтральная плашка Badge S с точкой статуса («● Не верифицирован»); цвет точки — verification.tone
      cell('verification', verificationLabel, h(Badge, { size: 's', tone: 'neutral', label: verification.label, className: 'emcd-profile__verification',
        icon: h('span', { className: cx('emcd-profile__dot', 'emcd-profile__dot--' + (verification.tone ?? 'danger')), 'aria-hidden': true }) }), null, false),
      showSecurity && cell('security', securityLabel, h(Badge, { size: 's', tone: sec.tone ?? 'danger', label: sec.label }), sec.onClick),
      showCurrency && currency && cell('currency', currencyLabel, h('span', { className: 'emcd-profile__currency' }, h(Avatar, { size: 'xs', initials: currency.symbol, name: currency.label }), h('span', { className: 'emcd-profile__value' }, currency.label)), onCurrency),
      lastLogin != null && cell('last-login', lastLoginLabel, h('span', { className: 'emcd-profile__value' }, lastLogin), onLastLogin)),
    showAddress && address != null && h(Input, { size: 'l', labelPosition: 'above', state: 'readonly', label: addressLabel, value: address, readOnly: true,
      trailing: h(IconButton, { type: 'link', size: 's', label: copyLabel, icon: h(Icon, { name: 'copy' }), onClick: onCopy }) }));
}

/** Authorization widget (draft, виджет; Figma «Authorization widget», 03.12 — оси Container × Step × Switch × State, 1:1 по составу продуктов: Web App, App, WL B2C / B2B,
 *  Geometria Web / App, Мониторинг, Mining US). Прежний API (type / defaultType / onTypeChange, showExternalLogin, phone / email поля, карточка 436) работает как раньше —
 *  новые props только добавлены (L-081); ломающее — в docs/migration/next-major.md (NM-AW-*).
 *  container: card (карточка, по умолчанию) | panel (правая панель split 585, без фона) | screen (полный экран 375, кнопка внизу) | bare (только содержимое — тело Modal / Sheet).
 *  step: welcome | sign-in | registration | activation | reset-request | new-password | code (управляемый: step + onStepChange; type / onTypeChange — прежние имена, reset-password = reset-request).
 *  switch: tabs (Segmented вверху; по умолчанию) | link («Еще нет аккаунта? Создайте») | none — только на шагах sign-in и registration.
 *  state: default | error — error (текст) — общая ошибка над кнопкой (role=alert); ошибки полей — через phoneProps / emailProps / passwordProps … (state, error).
 *  providers: [{ id, label, icon, onClick }] — слот Providers (порядок задаёт продукт; Divider «или» — providersDivider); без него — прежняя кнопка externalLabel. Screen — кнопки Secondary (App «Привет, майнер», 03.12), Card / Panel — Tertiary.
 *  Булевы как в Figma: showProviders (= showExternalLogin), showForgot, showPromoCode, showLegalNote, showSupportLink, showOrgId, showPaste, showResend. */
const AUTH_TITLE = { welcome: 'Привет, майнер', 'sign-in': 'Войти в аккаунт', registration: 'Создание аккаунта', activation: 'Активация аккаунта', 'reset-request': 'Восстановление пароля', 'new-password': 'Введите новый пароль', code: 'Введите код из Google Authenticator' };
const AUTH_DESC = { welcome: 'Создай аккаунт или авторизуйся', activation: 'Проверьте данные и придумайте пароль для входа', 'reset-request': 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', code: 'Чтобы войти в систему' };
const AUTH_SUBMIT = { 'sign-in': 'Войти', registration: 'Создать аккаунт', activation: 'Продолжить', 'reset-request': 'Сбросить пароль', 'new-password': 'Изменить пароль', code: 'Подтвердить' };
const authStep = (s) => (s === 'reset-password' ? 'reset-request' : s);
function AuthorizationWidget({ container = 'card', step, defaultStep, onStepChange, switch: switchMode = 'tabs', state = 'default', error,
  type, defaultType = 'sign-in', onTypeChange, showProviders, showExternalLogin = true, providers, providersDivider = 'или',
  showForgot = true, showPromoCode = true, promoLabel = 'Есть промокод?', onPromoCode, showLegalNote = true, legalNote, showSupportLink = true,
  supportNote = 'Чтобы зарегистрироваться или восстановить пароль, напишите в поддержку', showOrgId = true, orgIdProps, nicknameProps, identifier,
  showPaste = true, pasteLabel = 'Вставить код', onPaste, codeLength = 6, codeProps, closeLabel = 'Закрыть', onClose,
  switchText, switchLinkLabel, onSwitch,
  onSubmit, submitLabel,
  signInLabel = 'Вход', registrationLabel = 'Регистрация', tabsLabel = 'Вход или регистрация',
  phonePlaceholder = 'Ваш номер телефона', passwordPlaceholder = 'Пароль', confirmPlaceholder = 'Подтверждение пароля', emailPlaceholder = 'Электронная почта',
  phoneProps, passwordProps, confirmProps, emailProps, requirements,
  dividerLabel = 'Или', externalLabel = 'Продолжить через Госуслуги', onExternalLogin, forgotLabel = 'Забыли пароль?', onForgot,
  title = 'Восстановление пароля', description = 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', backLabel = 'Назад', onBack,
  showResend = false, resendLabel = 'Отправить письмо снова', onResend, className, ...rest }) {
  // прежние умолчания title / description / resendLabel — тексты сброса; на других шагах — тексты шага (L-081: умолчания props не меняем)
  const OLD = { title: 'Восстановление пароля', description: 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', resend: 'Отправить письмо снова' };
  const [raw, setRaw] = useControllable(step ?? type, defaultStep ?? defaultType, (v, e) => { if (onStepChange) onStepChange(v, e); if (onTypeChange) onTypeChange(v === 'reset-request' ? 'reset-password' : v, e); });
  const cur = authStep(raw);
  const setCur = (v, e) => setRaw(v, e);
  const legacyApi = step === undefined && defaultStep === undefined && !onStepChange; // прежний API: onSubmit / onTypeChange получают reset-password
  const card = container === 'card';
  const reset = cur === 'reset-request';
  const reg = cur === 'registration';
  const entry = cur === 'sign-in' || reg;
  const sw = entry ? switchMode : 'none';
  const b2b = card && cur === 'sign-in' && sw === 'none';
  const legacy = card && entry && sw === 'tabs'; // прежний вид Sign in / Registration — порядок и состав как до 03.12
  const provOn = (showProviders ?? showExternalLogin) && (entry || cur === 'welcome') && !b2b;
  const idKind = identifier ?? (legacy ? 'phone' : 'email');
  const submit = submitLabel ?? AUTH_SUBMIT[cur];
  // 03.12 (вторая правка): Panel — подписи всех полей формы над полем (Web App, одна подпись в форме): Email / Телефон, Пароль, Повторите пароль
  const panelLabel = (t) => (container === 'panel' ? { label: t, labelPosition: 'above' } : {});
  const field = (placeholder, inputType, autoComplete, extra) => h(Input, { size: 'l', placeholder, 'aria-label': container === 'panel' ? undefined : placeholder, type: inputType, autoComplete, ...panelLabel(inputType === 'tel' ? 'Телефон' : 'Email'), ...extra });
  const pass = (placeholder, req, extra) => h(PasswordField, { size: 'l', label: container === 'panel' ? (extra && extra.autoComplete === 'new-password' && !req ? 'Повторите пароль' : 'Пароль') : null, placeholder, 'aria-label': container === 'panel' ? undefined : placeholder, showRequirements: req, requirements, ...extra });
  const providerList = provOn && (providers
    ? providers.map((p, i) => (p === 'divider' ? h(Divider, { key: 'd' + i, label: true, labelText: providersDivider })
      : h(Button, { key: p.id ?? i, type: container === 'screen' ? 'secondary' : 'tertiary', size: 'l', label: p.label, iconLeft: p.icon, onClick: p.onClick, className: 'emcd-btn--xl emcd-auth__wide' })))
    : [h(Divider, { key: 'd', label: true, labelText: dividerLabel }), h(Button, { key: 'x', type: 'tertiary', size: 'l', label: externalLabel, onClick: onExternalLogin, className: 'emcd-btn--xl emcd-auth__wide' })]);
  const forgot = cur === 'sign-in' && !b2b && showForgot && h(Button, { key: 'f', type: 'link', size: 'l', className: 'emcd-btn--xl', label: forgotLabel, onClick: (e) => { if (onForgot) onForgot(e); setCur(legacyApi ? 'reset-password' : 'reset-request', e); } });
  const back = (reset || cur === 'new-password' || (cur === 'code' && container === 'screen'))
    && h(IconButton, { key: 'b', type: 'tertiary', size: 'm', label: backLabel, icon: h(Icon, { name: 'chevron-left' }), onClick: (e) => { if (onBack) onBack(e); if (reset) setCur('sign-in', e); }, className: 'emcd-auth__back' });
  const close = cur === 'code' && card && h(IconButton, { key: 'c', type: 'tertiary', size: 'm', label: closeLabel, icon: h(Icon, { name: 'close' }), onClick: onClose, className: 'emcd-auth__close' });
  const titleText = title !== OLD.title ? title : AUTH_TITLE[cur];
  const descText = description !== OLD.description ? description : AUTH_DESC[cur];
  const showTitle = cur === 'welcome' || !(entry && (sw === 'tabs' || b2b));
  const header = [
    entry && sw === 'tabs' && h(Segmented, { key: 't', size: 'l', block: true, label: tabsLabel, value: reg ? 'registration' : 'sign-in', onChange: (v, e) => setCur(v, e),
      items: [{ value: 'sign-in', label: signInLabel }, { value: 'registration', label: registrationLabel }] }),
    showTitle && h('h2', { key: 'h', className: 'emcd-auth__title' }, titleText),
    showTitle && descText && !entry && h('p', { key: 'p', className: 'emcd-auth__desc' }, descText),
    sw === 'link' && h('p', { key: 'l', className: 'emcd-auth__switch' }, h('span', { className: 'emcd-auth__switch-text' }, switchText ?? (reg ? 'Уже есть аккаунт?' : 'Еще нет аккаунта?')),
      h(Button, { type: 'link', size: 'm', label: switchLinkLabel ?? (reg ? 'Войти' : (container === 'screen' ? 'Создать' : 'Создайте')), onClick: (e) => { if (onSwitch) onSwitch(e); setCur(reg ? 'sign-in' : 'registration', e); } })),
  ].filter(Boolean);
  const idField = idKind === 'phone' ? field(phonePlaceholder, 'tel', 'tel', phoneProps) : field(emailPlaceholder, idKind === 'email' ? 'email' : 'text', idKind === 'email' ? 'email' : 'username', emailProps);
  const links = [
    !card && forgot,
    reg && !card && showPromoCode && h(Button, { key: 'p', type: 'link', size: 'm', label: promoLabel, onClick: onPromoCode }),
    cur === 'code' && showPaste && h(Button, { key: 'v', type: 'link', size: 'm', label: pasteLabel, onClick: onPaste }),
  ].filter(Boolean);
  const fields = [
    (b2b || cur === 'activation') && showOrgId && h(Input, { key: 'o', size: 'l', label: 'ID организации', hint: 'Понадобится для входа, если у вас несколько организаций', ...orgIdProps }),
    (entry || cur === 'activation' || reset) && h(React.Fragment, { key: 'i' }, idField),
    cur === 'activation' && h(Input, { key: 'n', size: 'l', label: 'Никнейм сотрудника', ...nicknameProps }),
    (entry || cur === 'activation' || cur === 'new-password') && h(React.Fragment, { key: 'w' }, pass(passwordPlaceholder, reg || cur === 'new-password', { autoComplete: cur === 'sign-in' ? 'current-password' : 'new-password', ...passwordProps })),
    ((reg && card) || cur === 'activation' || cur === 'new-password') && h(React.Fragment, { key: 'c' }, pass(confirmPlaceholder, false, { autoComplete: 'new-password', ...confirmProps })),
    cur === 'code' && h('input', { key: 'k', className: 'emcd-auth__code', inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: codeLength, size: codeLength, 'aria-label': titleText, 'aria-invalid': state === 'error' || undefined, ...codeProps }),
    links.length > 0 && h('div', { key: 'x', className: 'emcd-auth__links' }, links),
  ].filter(Boolean);
  const actions = cur !== 'welcome' && [
    h(Button, { key: 's', type: 'primary', size: 'l', htmlType: 'submit', label: submit, className: 'emcd-btn--xl emcd-auth__wide' }),
    card && entry && providerList && h('div', { key: 'a', className: 'emcd-auth__alt' }, providerList),
    card && forgot,
    (reset || cur === 'code') && showResend && h(Button, { key: 'r', type: 'link', size: 'l', className: 'emcd-btn--xl', label: resendLabel !== OLD.resend ? resendLabel : (cur === 'code' ? 'Запросить код повторно' : OLD.resend), onClick: onResend }),
  ].filter(Boolean);
  const legal = (cur === 'welcome' || reg) && showLegalNote && (legalNote ?? (card ? null : (cur === 'welcome' ? 'При создании аккаунта ты соглашаешься с условиями использования' : 'При создании аккаунта вы соглашаетесь с условиями использования, условиями оказания услуг и порядком начисления вознаграждения')));
  const support = b2b && showSupportLink && supportNote;
  if (legacy) {
    return h('form', { className: cx('emcd-auth', 'emcd-auth--card', className), 'data-state': state, noValidate: true, onSubmit: (e) => { e.preventDefault(); if (onSubmit) onSubmit(e, raw); }, ...rest },
      h('div', { className: 'emcd-auth__form' }, header, h('div', { className: 'emcd-auth__fields' }, fields)),
      state === 'error' && error && h('p', { className: 'emcd-auth__error', role: 'alert' }, error),
      h('div', { className: 'emcd-auth__actions' }, actions),
      legal && h('p', { className: 'emcd-auth__legal' }, legal));
  }
  const keepOld = card && reset && legacyApi; // прежний сброс (type / defaultType): без data-step — прежние зазоры и Heading/XL (NM-09)
  return h('form', { className: cx('emcd-auth', 'emcd-auth--' + container, reset && 'emcd-auth--reset', className), 'data-step': keepOld ? undefined : cur, 'data-state': state, noValidate: true, onSubmit: (e) => { e.preventDefault(); if (onSubmit) onSubmit(e, raw); }, ...rest },
    (back || close) && h('div', { className: 'emcd-auth__nav' }, back, close),
    header.length > 0 && h('div', { className: 'emcd-auth__header' }, header),
    fields.length > 0 && h('div', { className: 'emcd-auth__fields' }, fields),
    state === 'error' && error && h('p', { className: 'emcd-auth__error', role: 'alert' }, error),
    actions && h('div', { className: 'emcd-auth__actions' }, actions),
    !card && providerList && h('div', { className: 'emcd-auth__providers' }, providerList),
    (legal || support) && h('div', { className: 'emcd-auth__footer' }, legal && h('p', { className: 'emcd-auth__legal' }, legal), support && h('p', { className: 'emcd-auth__support' }, support)));
}

/** Table summary bar (draft, виджет; Мониторинг «Главная», 1:1 по составу 02.12) — итог под таблицей: слева label (Label/MD text/tertiary) + total, справа статусы — Legend item
 *  с маркером Bar статусного цвета и значением. statuses: [{ tone: 'danger'|'warning'|'success'|'neutral', label, value }] (нет значения — «—»); showStatuses. */
function TableSummaryBar({ label = 'Всего устройств', total, statuses = [], showStatuses = true, maxStatuses, showMore, more, moreLabel, className, ...rest }) {
  // 03.12: строка не переносится — статусы в одну строку, лишние (больше maxStatuses) — «+N» (Figma Show more / More); подпись ≤ 160 (size/legend-item/max) «…», число не усекается
  const shown = maxStatuses != null ? statuses.slice(0, Math.max(0, maxStatuses)) : statuses;
  const hidden = statuses.length - shown.length;
  const moreOn = showMore ?? hidden > 0;
  return h('div', { role: 'group', 'aria-label': typeof label === 'string' ? label : undefined, className: cx('emcd-tsb', className), ...rest },
    h('div', { className: 'emcd-tsb__total' }, h('span', { className: 'emcd-tsb__label', title: typeof label === 'string' ? label : undefined }, label), h('span', { className: 'emcd-tsb__value' }, total)),
    showStatuses && statuses.length > 0 && h('ul', { className: 'emcd-tsb__statuses' }, shown.map((st, i) => h('li', { key: i },
      h(LegendItem, { marker: 'bar', tone: st.tone, label: st.label, value: st.value ?? '—', showValue: true }))),
    moreOn && h('li', { key: 'more', className: 'emcd-tsb__more', title: moreLabel ?? statuses.slice(shown.length).map((st) => `${st.label} ${st.value ?? '—'}`).join(' · ') }, more ?? `+${hidden}`)));
}

/** Stat strip (draft, виджет; WL B2C «Статистика», 1:1 по составу 02.12) — 2–4 показателя в ряд на равной ширине: label (Label/LG text/secondary), value (Heading/LG),
 *  caption (Label/MD text/tertiary: ≈ фиат, пояснение). stats: [{ label, value, caption }]; showCaptions; showDivider — Divider перед последним (итоговым) показателем.
 *  state: default | no-data («—» и noDataText под каждым показателем) | stale (значения text/secondary; updated — «5 мин назад»: одна отметка с часами в строке подписи у дальнего края, высота карточки = Default).
 *  03.12 (только добавлено): layout — row (по умолчанию, прежний вид) | stack (Compact, мобильный веб: столбиком, итог последним за Divider Horizontal)
 *  | hero (Compact, App: stats[0] — крупное значение сверху по центру, ниже 2–3 ячейки через Divider Vertical); showHeader + title + headerTrailing —
 *  шапка с ровно одним элементом (селектор — Button Tertiary + chevron-down, Button или Segmented). */
function StatStrip({ stats = [], showCaptions = true, showDivider = true, layout = 'row', showHeader = false, title, headerTrailing, label, state = 'default', updated, noDataText = 'Нет данных', className, ...rest }) {
  // 08.12 (E-494): предел — 4 показателя; пятый и далее не показываются — предупреждение разработки, не молча
  if (stats.length > 4) devWarn('StatStrip.stats', `показателей ${stats.length}, показываются первые 4 — остальные вынесите в другой блок.`);
  // 08.12 (GOAL-7 Q2): state — no-data: значения «—», подпись «Нет данных»; stale: значения text/secondary, давность (updated) — одна отметка в строке подписи у дальнего края,
  // высота карточки = Default (ит. 2, E-544): row — отдельной колонкой за показателями, stack — в строке первой подписи, hero — в строке подписи главного значения (подпись по центру)
  const noData = state === 'no-data'; const stale = state === 'stale';
  const age = stale && updated != null && updated !== '' ? h('span', { key: 'age', className: 'emcd-stat-strip__age' }, dataAge(updated)) : null;
  const lay = layout === 'stack' || layout === 'hero' ? layout : 'row';
  const all = stats.slice(0, 4);
  const hero = lay === 'hero' ? all[0] : null;
  const list = lay === 'hero' ? all.slice(1) : all;
  const header = showHeader && (title != null || headerTrailing != null);
  // 03.12 (только добавлено): st.info — текст тултипа, ⓘ сразу после подписи (Figma Show info, 1:1 127811:87013 «Прогноз на сегодня»); Hero — без подписей под значениями (App, Figma: caption в Hero скрыт)
  const lab = (st) => (st.info ? h('span', { className: 'emcd-stat-strip__label-row' }, h('span', { className: 'emcd-stat-strip__label' }, st.label),
    h(Tooltip, { text: st.info }, h('button', { type: 'button', className: 'emcd-stat-strip__info', 'aria-label': 'Подробнее: ' + st.label }, I.info()))) : h('span', { className: 'emcd-stat-strip__label' }, st.label));
  const stat = (st, i) => h('div', { key: 's' + i, className: 'emcd-stat-strip__stat' }, age && lay === 'stack' && i === 0 ? h('div', { className: 'emcd-stat-strip__label-line' }, lab(st), age) : lab(st),
    h('div', { className: 'emcd-stat-strip__body' }, h('span', { className: 'emcd-stat-strip__value' }, noData ? DATA_DASH : bidiValue(st.value)),
      noData ? (lay !== 'hero' && h('span', { className: 'emcd-stat-strip__caption' }, noDataText)) : showCaptions && lay !== 'hero' && st.caption != null && h('span', { className: 'emcd-stat-strip__caption' }, bidiValue(st.caption))));
  const cells = list.flatMap((st, i) => (showDivider && list.length > 1 && i === list.length - 1 ? [h(Divider, { key: 'd', orientation: lay === 'stack' ? 'horizontal' : 'vertical', className: 'emcd-stat-strip__divider' }), stat(st, i)] : [stat(st, i)]));
  if (lay === 'row' && !header && !noData && !stale) return h('section', { role: 'group', 'aria-label': label, className: cx('emcd-stat-strip', className), ...rest }, cells);
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-stat-strip', 'emcd-stat-strip--' + lay, header && 'emcd-stat-strip--header', noData && 'emcd-stat-strip--no-data', stale && 'emcd-stat-strip--stale', className), ...rest },
    header && h('div', { className: 'emcd-stat-strip__header' }, title != null && h('h3', { className: 'emcd-stat-strip__title' }, title), headerTrailing != null && h('div', { className: 'emcd-stat-strip__trailing' }, headerTrailing)),
    hero && h('div', { className: 'emcd-stat-strip__hero' }, age ? h('div', { className: 'emcd-stat-strip__hero-line' }, h('span', { className: 'emcd-stat-strip__hero-label' }, hero.label), age) : h('span', { className: 'emcd-stat-strip__hero-label' }, hero.label),
      h('span', { className: 'emcd-stat-strip__hero-value' }, noData ? DATA_DASH : bidiValue(hero.value))),
    hero && h(Divider, { className: 'emcd-stat-strip__hero-divider' }),
    age && lay === 'row' ? h('div', { className: 'emcd-stat-strip__stats-row' }, h('div', { className: 'emcd-stat-strip__stats' }, cells), age) : h('div', { className: 'emcd-stat-strip__stats' }, cells));
}

/** Fleet summary (draft, виджет; Мониторинг «Главная» — «Устройства» и «Мощность», 1:1 по составу 02.12). Три числа в ряд (metrics: [{ label, value, unit }]: Label/MD text/tertiary,
 *  Heading/LG, единица text/tertiary) и под ними: type='statuses' — Status bar (caption, segments — как у StatusBar); type='capacity' — полоса занятости (control/track + used data/5,
 *  radius/xs, высота 16): capacity = { caption: 'Мощность', used, total, usedLabel, restLabel, usedInfo, restInfo } — легенда «Используемая / Остаток» с «i» (пояснение в title).
 *  05.12 (E-029, только добавлено): layout='stack' — метрики столбиком через 16 для Compact (06.12, E-131: подпись над числом, как в Figma Layout=Stack); по умолчанию 'row' — прежний вид.
 *  03.12 (только добавлено): type='hashrate' — WL B2B «Analytics → Mining» (карточка «Hashrates»): title (Label/LG text/primary) + три числа + Status bar «Воркеры» из трёх статусов; title — у любого type, без него прежний вид. */
function FleetSummary({ type = 'statuses', layout = 'row', title, metrics = [], caption, segments = [], capacity = {}, label, state = 'default', updated, noDataText = 'Нет данных', className, ...rest }) {
  const c = { caption: 'Мощность', usedLabel: 'Используемая', restLabel: 'Остаток', overLabel: 'Перегрузка', excessLabel: 'Превышение', ...capacity };
  // 08.12 (E-485, GOAL-7 Q2): доля не обрезается в тексте — 120 из 100 → «120 %» и «Перегрузка»; предел 0 или неизвестен — «нет данных», не «0 %».
  // Перегрузка (used > total): шкала = факт, предел — граница, сверх предела — status/danger; Badge «Перегрузка N %» и пункт «Превышение» вместо «Остатка».
  const noData = state === 'no-data'; const stale = state === 'stale';
  // Перегрузка — только по данным (used > total): state="overload" числа не меняет и не действует (E-552) — предупреждение разработки
  if (state === 'overload') devWarn('FleetSummary.state', 'state="overload" не действует: перегрузка считается по данным (capacity.used > capacity.total).');
  const cap = capacityState(c.used, c.total);
  const known = cap.known && !noData;
  const over = known && cap.over;
  const pctText = `${cap.pct}${DATA_NBSP}%`;
  const excess = c.excessValue ?? (over ? `+${amountFormat(String(+cap.excess.toFixed(6)))}${c.unit ? DATA_NBSP + c.unit : ''}` : null);
  const trackName = !known ? `${c.caption ?? c.usedLabel}: ${String(noDataText).toLowerCase()}` : over ? `${c.usedLabel} ${pctText}, ${String(c.overLabel).toLowerCase()}: ${String(c.excessLabel).toLowerCase()} ${excess}` : `${c.usedLabel} ${pctText}`;
  const legendStyle = layout === 'stack' ? { columnGap: 'var(--space-4, 4px)' } : undefined;
  const info = (text, k) => h('span', { key: k, className: 'emcd-fleet__info', role: 'img', 'aria-label': text || 'Пояснение', title: text || undefined }, h(Icon, { name: 'info', size: 'sm' }));
  return h('section', { role: 'group', 'aria-label': label ?? (typeof title === 'string' ? title : undefined), className: cx('emcd-fleet', layout === 'stack' && 'emcd-fleet--stack', noData && 'emcd-fleet--no-data', stale && 'emcd-fleet--stale', over && 'emcd-fleet--overload', className), 'data-type': type, ...rest },
    title != null && h('p', { className: 'emcd-fleet__title' }, title),
    h('div', { className: 'emcd-fleet__metrics' }, metrics.slice(0, 3).map((m, i) => h('div', { key: i, className: 'emcd-fleet__metric' },
      h('span', { className: 'emcd-fleet__label' }, m.label),
      h('span', { className: 'emcd-fleet__value' }, noData ? DATA_DASH : bidiValue(m.value), !noData && m.unit != null && h('span', { className: 'emcd-fleet__unit' }, m.unit))))), // ит. 2: No data — только «—», без единицы (Figma)
    type === 'capacity'
      ? h('div', { className: 'emcd-fleet__capacity' },
        !(over || stale) ? c.caption != null && h('p', { className: 'emcd-fleet__caption' }, c.caption)
          : h('p', { className: 'emcd-fleet__caption emcd-fleet__caption--row' }, h('span', { className: 'emcd-fleet__caption-text' }, c.caption),
            over && h(Badge, { size: 's', tone: 'danger', label: `${c.overLabel} ${pctText}` }), stale && dataAge(updated)),
        h('div', { className: 'emcd-fleet__track', role: 'img', 'aria-label': trackName },
          known && h('span', { className: 'emcd-fleet__used', style: { width: (over ? cap.limit : cap.share) * 100 + '%' } }),
          over && h('span', { className: 'emcd-fleet__over' })),
        // No data (ит. 2, E-543): «Нет данных» — на месте легенды, легенда — невидимая подложка: высота = Default и при переносе пунктов
        !known ? h('div', { className: 'emcd-fleet__foot' }, h('p', { className: 'emcd-fleet__no-data' }, noDataText),
          h('ul', { className: 'emcd-fleet__legend emcd-fleet__legend--ghost', 'aria-hidden': true, style: legendStyle },
            h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', series: 5, size: 'l' }), h('span', { className: 'emcd-fleet__item-label' }, c.usedLabel), h('span', { className: 'emcd-fleet__info' }, h(Icon, { name: 'info', size: 'sm' }))),
            h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', tone: 'neutral', size: 'l' }), h('span', { className: 'emcd-fleet__item-label' }, c.restLabel), h('span', { className: 'emcd-fleet__info' }, h(Icon, { name: 'info', size: 'sm' })))))
          : h('ul', { className: 'emcd-fleet__legend', style: legendStyle },
            h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', series: 5, size: 'l' }), h('span', { className: 'emcd-fleet__item-label', title: typeof c.usedLabel === 'string' ? c.usedLabel : undefined }, c.usedLabel), info(c.usedInfo)),
            over ? h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', tone: 'danger', size: 'l' }), h('span', { className: 'emcd-fleet__item-label', title: [c.excessLabel, excess].filter((x) => typeof x === 'string').join(' ') || undefined }, c.excessLabel), info(c.excessInfo)) // ит. 2 (Figma 2774:1053 Overload): в легенде — только «Превышение»; число — метрика продукта, имя дорожки и title
              : h('li', { className: 'emcd-fleet__item' }, h(LegendSwatch, { marker: 'bar', tone: 'neutral', size: 'l' }), h('span', { className: 'emcd-fleet__item-label', title: typeof c.restLabel === 'string' ? c.restLabel : undefined }, c.restLabel), info(c.restInfo))))
      : h(StatusBar, { caption, segments, state: noData ? 'no-data' : stale ? 'stale' : 'default', updated, noDataText }));
}

/** Address — адрес кошелька или хэш с копированием и QR (08.12, GOAL-7 Q2 — первый код набора). format: short — 6 + «•••» + 6 (усечение только серединой; полный адрес — читалке) | full — целиком, моноширинным
 *  (шаг проверки перед отправкой: без предела строк, E-496). state: default | copied | warning | error — без state считается сам: copied — 2 с после «Копировать»;
 *  network (+ networkLabel) — выбранная сеть: адрес другой сети — Warning, текст называет обе; verify(address, family) → false — Error «контрольная сумма не сошлась» (продолжить нельзя).
 *  message — свой текст; onCopy(address) — своё копирование (иначе буфер обмена); showQR + onQR — «Показать QR-код». Проверка — addressCheck (DS не подтверждает адрес сам: контрольную сумму считает продукт). */
function Address({ format = 'short', state, address, label, showQR = true, onCopy, onQR, copyLabel = 'Копировать адрес', qrLabel = 'Показать QR-код', copiedText = 'Адрес скопирован', copyFailedText = 'Не удалось скопировать',
  message, network, networkLabel, verify, texts, className, ...rest }) {
  const [copied, setCopied] = React.useState(false); // false | true | 'failed'
  const tm = React.useRef(null);
  React.useEffect(() => () => clearTimeout(tm.current), []);
  const full = String(address ?? '');
  const chk = network != null || verify ? addressCheck(full, { network, networkLabel, verify, texts }) : null; // texts — словарь продукта (E-570)
  const alert = state === 'warning' || state === 'error' ? state : state == null && chk && chk.state !== 'default' ? chk.state : null;
  const msg = message ?? (chk ? chk.message : '');
  const isCopied = state === 'copied' || (state == null && copied === true);
  const isFailed = state == null && copied === 'failed';
  // «Скопирован» — только после успеха: нет буфера обмена или запись отклонена — «Не удалось скопировать» (E-548). onCopy вернул false или отклонённый Promise — тоже неудача.
  const copy = (e) => {
    const show = (v) => { setCopied(v); clearTimeout(tm.current); tm.current = setTimeout(() => setCopied(false), 2000); };
    const ok = () => show(true); const fail = () => show('failed');
    try {
      if (onCopy) { const r = onCopy(full, e); if (r && typeof r.then === 'function') r.then((v) => (v === false ? fail() : ok()), fail); else if (r === false) fail(); else ok(); }
      else if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(ok, fail);
      else fail();
    } catch (err) { fail(); }
  };
  return h('div', { className: cx('emcd-address', format === 'full' && 'emcd-address--full', alert && 'emcd-address--' + alert, className), ...rest },
    isCopied ? h('span', { className: 'emcd-address__status', role: 'status' }, copiedText)
      : isFailed ? h('span', { className: 'emcd-address__status emcd-address__status--failed', role: 'alert' }, copyFailedText) : label != null && h('span', { className: 'emcd-address__label' }, label),
    h('div', { className: 'emcd-address__row' },
      format === 'full' ? h('span', { className: 'emcd-address__value' }, full)
        : h('span', { className: 'emcd-address__value' }, h('span', { 'aria-hidden': true }, addressShort(full)), h('span', { className: 'emcd-sr-only' }, full)),
      h(IconButton, { type: 'tertiary', size: 's', label: copyLabel, className: 'emcd-address__copy', icon: h(Icon, { name: isCopied ? 'check' : 'copy' }), onClick: copy }),
      showQR && h(IconButton, { type: 'tertiary', size: 's', label: qrLabel, className: 'emcd-address__qr', icon: h(Icon, { name: 'qr-scan' }), onClick: onQR })),
    alert && msg && h('p', { className: 'emcd-address__message', role: 'alert' },
      h('span', { className: 'emcd-address__message-icon', 'aria-hidden': true }, alert === 'error' ? I.alertCircle() : I.alertTriangle()), h('span', { className: 'emcd-address__message-text' }, msg)));
}

/** Input amount — поле суммы (08.12, GOAL-7 Q2 — первый код набора): подпись (+ ⓘ: infoIcon, infoText), баланс и «Макс» (showBalance, balance, onMax), сумма крупно, описание лимитов (description),
 *  выбор монеты (showCurrency, currency — тикер, coin, onCurrency → Menu / Sheet продукта), строка комиссии (showFee: fee, receive — видны до подтверждения), ошибка (message).
 *  state: default | focus | hover | filled | error | disabled | skeleton. value / defaultValue / onChange(text, event) — строка, как введена.
 *  rules — проверка на месте (amountCheck): { decimals, min, max, balance, fee, feeSameAsset, feeMode, reserve, ticker } — лишние знаки не вводятся, вставка длиннее точности — ошибка;
 *  ошибка называет число (минимум, максимум, сколько нужно с комиссией); «Макс» без onMax = баланс − комиссия − резерв, вниз по точности; receive без текста — «К получению …» из проверки. */
const InputAmount = React.forwardRef(function InputAmount({ state = 'default', label, value, defaultValue = '', onChange, placeholder = '0.00', description, balance, showBalance = true, onMax, maxLabel = 'Макс',
  infoIcon = false, infoText, infoLabel = 'Что это', message, showCurrency = true, currency, coin, onCurrency, showFee = false, fee, receive, receiveLabel = 'К получению', rules, className, ...rest }, ref) {
  const id = useId();
  const [val, setVal] = useControllable(value, defaultValue, onChange);
  const [rejection, setRejection] = React.useState(null);
  const text = val == null ? '' : String(val);
  useIsoLayoutEffect(() => { setRejection(null); }, [text]);
  const chk = text !== '' ? amountCheck(text, rules ?? {}) : null;
  const bad = chk && !chk.ok && (rules != null || chk.code === 'precision');
  const st = (rejection || bad) && state !== 'disabled' && state !== 'skeleton' ? 'error' : state;
  const msg = rejection ?? message ?? (bad ? chk.message : undefined);
  const off = st === 'disabled';
  if (st === 'skeleton') return h('div', { className: cx('emcd-input-amount', 'emcd-input-amount--skeleton', className), 'aria-busy': true });
  const onInput = (e) => {
    const raw = e.target.value;
    const rejected = amountInputRejection(raw, e.nativeEvent?.inputType, rules ?? {});
    setRejection(rejected);
    if (rejected !== null) { e.target.value = text; return; }
    setVal(raw, e);
  };
  const setMax = (e) => {
    if (onMax) { onMax(e); return; }
    const max = rules?.balance != null ? amountMax(rules) : null;
    if (max != null) { setRejection(null); setVal(max, e); }
  };
  const got = receive ?? (!rejection && chk?.ok && rules?.fee != null ? `${receiveLabel} ${amountFormat(chk.receive)}${rules.ticker ? DATA_NBSP + rules.ticker : ''}` : undefined);
  const describedby = [description != null && `${id}-d`, showFee && (fee != null || got != null) && `${id}-f`, st === 'error' && msg && `${id}-m`].filter(Boolean).join(' ') || undefined;
  return h('div', { className: cx('emcd-input-amount', st === 'error' && 'emcd-input-amount--error', off && 'emcd-input-amount--disabled', st === 'focus' && 'emcd-input-amount--focus', className) },
    h('div', { className: 'emcd-input-amount__header' },
      h('span', { className: 'emcd-input-amount__label' }, h('label', { htmlFor: id, className: 'emcd-input-amount__label-text' }, label),
        infoIcon && infoText && h(Tooltip, { text: infoText }, h('button', { type: 'button', className: 'emcd-input-amount__info', 'aria-label': infoLabel, disabled: off }, I.info()))),
      showBalance && balance != null && h('span', { className: 'emcd-input-amount__balance' }, h('span', { className: 'emcd-input-amount__balance-value' }, balance),
        h(Button, { type: 'link', size: 's', label: maxLabel, disabled: off, onClick: setMax }))),
    h('div', { className: 'emcd-input-amount__row' },
      h('div', { className: 'emcd-input-amount__amount' },
        h('input', { ref, id, type: 'text', inputMode: 'decimal', autoComplete: 'off', className: 'emcd-input-amount__value', value: text, placeholder, disabled: off,
          'aria-invalid': st === 'error' || undefined, 'aria-describedby': describedby, onChange: onInput, ...rest }),
        description != null && h('span', { id: `${id}-d`, className: 'emcd-input-amount__description' }, description)),
      showCurrency && currency != null && h(Button, { type: 'secondary', size: 'm', label: currency, className: 'emcd-input-amount__currency', disabled: off, onClick: onCurrency,
        iconLeft: coin ? h(Coin, { coin, size: 'xs' }) : undefined, iconRight: h(Icon, { name: 'chevron-down' }) })),
    showFee && (fee != null || got != null) && h('div', { id: `${id}-f`, className: 'emcd-input-amount__fee' },
      fee != null && h('span', { className: 'emcd-input-amount__fee-text' }, fee), got != null && h('span', { className: 'emcd-input-amount__receive' }, got)),
    st === 'error' && msg && h('p', { id: `${id}-m`, className: 'emcd-input-amount__message', role: 'alert' }, msg));
});
window.EMCD = { Button, IconButton, Badge, Chip, Checkbox, Radio, RadioGroup, Toggle, Input, Textarea, Modal, Counter, Status, Avatar, Divider, Spinner, Skeleton, Progress, StatusBar, BulkActionBar, Amount, Card, SectionHeader, Slider, Breadcrumbs, PageHeader, StatCard, Tooltip, Toast, Suggest, Tab, Tabs, Segment, Segmented, ListItem, Notification, Transaction, MenuItem, Menu, Select, PasswordField, Icon, Coin, AvatarGroup, CoinStack, NavItem, KeyValueRow, Search, SelectCompact, DateCell, Calendar, DateRangePanel, DateRangeField, PageIndicator, LegendSwatch, LegendItem, ChartMetric, TableHeaderCell, TableCell, TableRow, Table, PromoCard, SidebarNavItem, Sidebar, ChartCrosshair, ChartTooltip, Sparkline, ChartPlot, ChartCard, Sheet, TopBar, StatusSummary, PromoCarousel, ActionBar, FloatingButton, TabBarItem, TabBarDeprecated, TabBar, ChartGauge, ChartAxis, TooltipTour, EmptyState, TextBlock, StepperVertical, StepTextVertical, PeriodGrid, TimePickerWheel, StackedBarWidget, AccountWidget, CurrencyItem, ProfileBlock, AuthorizationWidget, TableSummaryBar, StatStrip, FleetSummary, Address, InputAmount, dataNum, capacityState, amountParse, amountUnits, amountFromUnits, amountFormat, amountMax, amountCheck, addressShort, addressFamily, addressCheck, dateRangeCheck, dateRangeMessage, nestedAction, DATA_TEXTS, dataText, nestedActionGuard, retryDelay, isOnline, watchOnline, createRetry, submitGuard, operationKey, operationNext, operationResult, createOperation };
})();
