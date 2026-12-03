// Проверка умолчаний (03.12, координатор: «у каждой оси — значение по умолчанию; код = контракт = Figma»). Ничего не пишет.
// 1. Таблица осей каждого контракта docs/components/*.md: в столбце «По умолчанию» нет «—»; значения Size — по порядку XS, S, M, L, XL.
// 2. Рукописные контракты баз (field-base, selection-control, list-row): строка `| Ось | variant | …` содержит «по умолчанию X», X = Figma.
// 3. scripts/contract-data.mjs `defaults` = defaultVariant набора в манифесте (первый вариант в Figma), кроме FIGMA_FIX (ждут правки в Figma).
// 4. Умолчания props React (packages/react/src/index.js) и Vue (packages/vue/src/Ds*.vue) = умолчание контракта по осям.
// Предупреждение без ошибки: порядок значений Size в самой Figma не XS → XL (правит писатель Figma).
// Запуск: node scripts/defaults-check.mjs (npm run defaults) — код 1 при расхождении. См. docs/LESSONS.md#l-071
import fs from 'node:fs';
import path from 'node:path';
import { DATA } from './contract-data.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const M = JSON.parse(rd('docs/ds-manifest.json'));
const SIZE_ORDER = ['3XS', '2XS', 'XS', 'S', 'SM', 'M', 'MD', 'L', 'LG', 'XL', '2XL', 'Page'];
const sizeSorted = (v) => !v.every((x) => SIZE_ORDER.includes(x)) || v.every((x, i) => i === 0 || SIZE_ORDER.indexOf(v[i - 1]) < SIZE_ORDER.indexOf(x));
const pascal = (s) => s.replace(/ · deprecated$/i, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const camel = (s) => { const p = pascal(s); return p[0].toLowerCase() + p.slice(1); };
const val = (s) => String(s).trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();

// Умолчание контракта отличается от Figma осознанно: Figma ждёт правки (первый вариант набора). Запись — с причиной; снимать после правки Figma.
const FIGMA_FIX = {
  Toast: { Tone: 'Info — правило контракта и код; в Figma первым стоит Danger' },
  Sidebar: { Collapsed: 'Off — Large+ по умолчанию (контракт, код); в Figma первым стоит On' },
};
// Код под другим именем или с другим именем prop. impl — функции React, чьи умолчания складываются (позже — сильнее).
const CODE = {
  'Progress circle': { react: ['Spinner'], vue: 'DsSpinner', props: { Size: 'size' }, only: ['Size'] },
  Marker: { react: ['LegendSwatch'], vue: 'DsLegendSwatch', props: { Shape: 'marker', Color: 'tone', Size: 'size' } },
  Modal: { props: { Size: 'width' } },
  Checkbox: { react: ['CheckLike', 'Checkbox'] },
  Radio: { react: ['CheckLike', 'Radio'] },
  Toggle: { react: ['CheckLike', 'Toggle'] },
  Sidebar: { react: ['SidebarPanel', 'Sidebar'] },
};

const errors = []; const warns = [];
const sets = new Map();
for (const p of M.pages) for (const s of p.sets) { sets.set(s.name, s); sets.set(s.name.replace(/ · deprecated$/i, ''), s); }
for (const b of M.bases || []) for (const s of b.sets || []) sets.set(s.name, s);

// 1. Таблицы осей в контрактах
for (const f of fs.readdirSync(path.join(ROOT, 'docs/components')).filter((x) => x.endsWith('.md'))) {
  const lines = rd(`docs/components/${f}`).split('\n');
  let inT = false;
  for (const l of lines) {
    if (/^\| Ось \| Значения \| По умолчанию \|/.test(l)) { inT = true; continue; }
    if (!inT) continue;
    if (!l.startsWith('|')) { inT = false; continue; }
    if (l.startsWith('|---')) continue;
    const [, ax, vals, def] = l.split('|').map((x) => x.trim());
    if (!def || def === '—') errors.push(`${f}: ось ${ax} без умолчания`);
    const v = vals.split(' · ');
    if (/^(Size|Padding)$/.test(ax) && !sizeSorted(v)) errors.push(`${f}: ось ${ax} — порядок ${vals}, нужен XS → XL`);
  }
}

// 2. Рукописные контракты баз
const MANUAL = { 'field-base.md': '_Field base', 'selection-control.md': '_Selection control', 'list-row.md': '_List row' };
for (const [f, name] of Object.entries(MANUAL)) {
  const s = sets.get(name); const fig = (s && s.defaultVariant) || {};
  const rows = rd(`docs/components/${f}`).split('\n').filter((l) => /^\| [^|]+ \| variant \|/.test(l));
  const seen = new Set();
  for (const l of rows) {
    const [, ax, , text] = l.split('|').map((x) => x.trim()); seen.add(ax);
    const m = text.match(/по умолчанию (.+?)(?=\s*(?:[;,(|)]|$))/);
    if (!m) { errors.push(`${f}: ось ${ax} без «по умолчанию»`); continue; }
    if (fig[ax] && m[1].trim() !== fig[ax]) errors.push(`${f}: ось ${ax} по умолчанию ${m[1].trim()}, в Figma ${fig[ax]}`);
    const vals = text.split(/[,(]/)[0].split(' · ').map((x) => x.trim().split(' ')[0]);
    if (ax === 'Size' && !sizeSorted(vals)) errors.push(`${f}: ось Size — порядок ${vals.join(' · ')}, нужен XS → XL`);
  }
  for (const ax of Object.keys((s && s.axes) || {})) if (!seen.has(ax)) errors.push(`${f}: нет строки оси ${ax}`);
}

// 3. contract-data defaults = Figma
const contractDef = new Map();
for (const d of DATA) {
  const s = sets.get(d.name); if (!s) continue;
  const axes = Object.keys(s.axes || {}); if (!axes.length) continue;
  const fig = s.defaultVariant || {};
  if (!s.defaultVariant) errors.push(`${d.name}: в манифесте нет defaultVariant — node scripts/manifest-defaults.mjs`);
  for (const k of Object.keys(d.defaults || {})) if (!axes.includes(k)) errors.push(`${d.name}: defaults.${k} — такой оси нет`);
  const def = { ...fig };
  for (const [a, v] of Object.entries(d.defaults || {})) {
    if (!axes.includes(a) || v === fig[a]) continue;
    if (FIGMA_FIX[d.name] && FIGMA_FIX[d.name][a]) { def[a] = v; continue; }
    errors.push(`${d.name}: defaults.${a} = ${v}, в Figma ${fig[a]} (поправить contract-data или Figma + FIGMA_FIX)`);
  }
  contractDef.set(d.name, { s, def });
  if (s.status !== 'deprecated') for (const [a, v] of Object.entries(s.axes)) if (/^(Size|Padding)$/.test(a) && !sizeSorted(v)) warns.push(`Figma ${d.name}: порядок ${a} ${v.join(', ')} — нужен XS → XL`);
}

// 4. Код
const src = rd('packages/react/src/index.js');
function reactDefaults(fn) {
  const m = src.match(new RegExp(`function ${fn}\\(\\{([^}]*)\\}`)); if (!m) return null;
  const o = {}; for (const x of m[1].matchAll(/(\w+)(?:\s*:\s*\w+)?\s*=\s*('([^']*)'|true|false|-?\d+)/g)) o[x[1]] = x[3] ?? x[2];
  for (const x of m[1].matchAll(/(?:^|,)\s*(\w+)(?:\s*:\s*\w+)?\s*(?=,|$)/g)) if (!(x[1] in o)) o[x[1]] = undefined;
  return o;
}
function vueDefaults(file) {
  const f = path.join(ROOT, `packages/vue/src/${file}.vue`); if (!fs.existsSync(f)) return null;
  const o = {}; for (const x of fs.readFileSync(f, 'utf8').matchAll(/(\w+):\s*\{[^}]*?default:\s*('([^']*)'|true|false|-?\d+)/g)) o[x[1]] = x[3] ?? x[2];
  return o;
}
let compared = 0;
for (const [name, { s, def }] of contractDef) {
  if (s.status === 'deprecated') continue;
  const c = CODE[name] || {};
  const rFns = c.react || [pascal(name)];
  const found = rFns.map(reactDefaults).filter(Boolean);
  const r = found.length ? {} : null; // позже — сильнее; prop без умолчания не стирает умолчание из внутренней функции
  for (const o of found) for (const [k, x] of Object.entries(o)) if (x !== undefined || !(k in r)) r[k] = x;
  const v = vueDefaults(c.vue || 'Ds' + pascal(name));
  if (!r && !v) continue;
  for (const [a, vals] of Object.entries(s.axes)) {
    if (a === 'State' || (c.only && !c.only.includes(a)) || def[a] == null) continue;
    const p = (c.props && c.props[a]) || camel(a);
    const bool = vals.length <= 2 && vals.every((x) => /^(on|off|true|false)$/i.test(x));
    const want = bool ? String(/^(on|true)$/i.test(def[a])) : val(def[a]);
    for (const [k, o] of [['React', r], ['Vue', v]]) {
      if (!o || o[p] === undefined) continue;
      compared++;
      if (o[p] !== want) errors.push(`${name}: ${k} \`${p}\` = ${o[p]}, контракт / Figma ${a} = ${def[a]} (${want})`);
    }
  }
}

for (const w of warns) console.log(`! ${w}`);
for (const e of errors) console.log(`✗ ${e}`);
console.log(`defaults-check: props сверено ${compared}, ошибок ${errors.length}, предупреждений ${warns.length}`);
process.exit(errors.length ? 1 : 0);
