// Семантика данных, проверка сумм, адресов и диапазона дат (08.12, GOAL-7 Q2). Блок между маркерами @data-core дословно повторён в packages/react/src/index.js
// (tests/code/dom.mjs сверяет тексты). См. docs/LESSONS.md#l-116
import { devWarn } from './nextMajor.js';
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

export { DATA_DASH, DATA_NBSP, dataNum, capacityState, amountParse, amountUnits, amountFromUnits, amountFormat, amountMax, amountCheck, amountInputRejection, addressShort, addressFamily, addressCheck, dateRangeCheck, dateRangeMessage, nestedAction,
  DATA_TEXTS, dataText, nestedActionGuard, retryDelay, isOnline, watchOnline, createRetry, submitGuard, operationKey, operationNext, operationResult, createOperation };
