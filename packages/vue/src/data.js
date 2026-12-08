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
function amountCheck(value, o = {}) {
  const d = o.decimals == null ? 8 : o.decimals; const tk = o.ticker ? DATA_NBSP + o.ticker : ''; const ftk = o.feeTicker ? DATA_NBSP + o.feeTicker : tk;
  const fmt = (u) => amountFormat(amountFromUnits(u, d, o.trim !== false));
  const bad = (code, message) => ({ ok: false, code, message, value: null, total: null, receive: null });
  const p = amountParse(value, d);
  if (!p.ok) return bad(p.code, p.code === 'precision' ? `Не больше ${d} знаков после запятой` : p.code === 'format' ? 'Введите сумму числом' : '');
  const u = amountUnits(p.value, d); const same = o.feeSameAsset !== false; const inside = o.feeMode === 'inside';
  // Пределы от продукта: не разобрался хоть один — ошибка 'rules' (операцию не пропускаем) и предупреждение разработки (E-547)
  const lim = { fee: amountLimit(o.fee, d), reserve: amountLimit(o.reserve, d), min: amountLimit(o.min, d), max: amountLimit(o.max, d), balance: amountLimit(o.balance, d), feeBalance: amountLimit(o.feeBalance, d) };
  const wrong = Object.keys(lim).filter((k) => lim[k] === undefined);
  if (wrong.length) { devWarn('amountCheck.rules', `не разобраны как число: ${wrong.join(', ')} — проверка суммы не выполнена, результат ok: false.`); return bad('rules', 'Не удалось проверить сумму. Повторите позже'); }
  const fee = lim.fee || 0n; const res = lim.reserve || 0n;
  if (u === 0n) return bad('zero', 'Введите сумму больше нуля');
  const min = lim.min; const max = lim.max;
  if (min != null && u < min) return bad('min', `Минимум — ${fmt(min)}${tk}`);
  if (max != null && u > max) return bad('max', `Максимум за операцию — ${fmt(max)}${tk}`);
  if (same && inside && u <= fee) return bad('fee', `Сумма меньше комиссии ${fmt(fee)}${tk}`);
  const total = u + (same && !inside ? fee : 0n) + res;
  const bal = lim.balance;
  if (bal != null && total > bal) return bad('balance', same && !inside && fee > 0n ? `Недостаточно средств: нужно ${fmt(total)}${tk} с комиссией` : `Недостаточно средств: доступно ${fmt(bal)}${tk}`);
  if (!same && lim.feeBalance != null) { const fb = lim.feeBalance; if (fee > fb) return bad('fee-balance', `Для комиссии нужно ${fmt(fee)}${ftk}`); }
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
  if (/\s/.test(a) || (want && !fam)) return out('error', 'format', 'Проверьте адрес: формат не распознан', fam);
  if (want && fam && fam !== want) return out('warning', 'network', `Адрес из другой сети: ${o.addressLabel || label(fam)}, выбрана ${o.networkLabel || o.network}`, fam);
  if (typeof o.verify === 'function') { const v = o.verify(a, fam); if (v === false) return out('error', 'checksum', 'Адрес введён с ошибкой: контрольная сумма не сошлась', fam, 'failed'); if (v === true) return out('default', null, '', fam, 'ok'); }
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
  return code === 'inverted' ? 'Дата начала позже даты окончания' : code === 'before-min' ? `Начало периода — не раньше ${f(o.min)}` : code === 'after-max' ? `Конец периода — не позже ${f(o.max)}`
    : code === 'too-long' ? `Период — не длиннее ${o.maxDays} дн.` : code === 'invalid' ? 'Такой даты нет' : code === 'rules' ? 'Не удалось проверить период' : '';
}
// Вложенное действие в нажимаемой строке (Table row; 08.12, E-493): клик и Enter на интерактивном внутри строки строку не открывают.
// Своя зона — ссылка, кнопка, поле, роль действия, tabindex или data-row-action на любом узле.
const NESTED_ACTION = 'a[href], button, input, select, textarea, summary, label, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="tab"], [role="option"], [tabindex]:not([tabindex="-1"]), [data-row-action]';
function nestedAction(target, row) { const hit = target && target.closest ? target.closest(NESTED_ACTION) : null; return !!hit && hit !== row && !!row && row.contains(hit); }
// @data-core:end

export { DATA_DASH, DATA_NBSP, dataNum, capacityState, amountParse, amountUnits, amountFromUnits, amountFormat, amountMax, amountCheck, addressShort, addressFamily, addressCheck, dateRangeCheck, dateRangeMessage, nestedAction };
