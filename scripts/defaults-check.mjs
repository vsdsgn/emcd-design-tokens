// Проверка умолчаний (03.12, координатор: «у каждой оси — значение по умолчанию; код = контракт = Figma»). Ничего не пишет.
// 1. Таблица осей каждого контракта docs/components/*.md: в столбце «По умолчанию» нет «—»; значения Size — по порядку XS, S, M, L, XL.
// 2. Рукописные контракты баз (field-base, selection-control, list-row): строка `| Ось | variant | …` содержит «по умолчанию X», X = Figma.
// 3. scripts/contract-data.mjs `defaults` = defaultVariant набора в манифесте (первый вариант в Figma), кроме FIGMA_FIX (ждут правки в Figma).
// 4. Умолчания props React (packages/react/src/index.js) и Vue (packages/vue/src/Ds*.vue) = умолчание контракта по осям.
// Предупреждение без ошибки: порядок значений Size в самой Figma не XS → XL (правит писатель Figma).
// Очередь «следующий major» (docs/migration/next-major.json, поле contract: [набор, ось]): расхождение кода с контрактом по такой оси —
// «ждёт major», не ошибка (в текущей версии код держит прежнее умолчание + предупреждение). Остальное — ошибка. См. docs/LESSONS.md#l-081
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
// props: ось → prop (строка — обе стороны; { react, vue } — разные имена). values: значение кода → значение оси.
// inherit / logic: ось не сверяется, причина печатается (строка — обе стороны; { react, vue } — по стороне). См. docs/LESSONS.md#l-075
const DATA_COUNT = 'по данным: число элементов = длина массива';
const CODE = {
  'Progress circle': { react: ['Spinner'], vue: 'DsSpinner', props: { Size: 'size' }, only: ['Size'] },
  Marker: { react: ['LegendSwatch'], vue: 'DsLegendSwatch', props: { Shape: 'marker', Color: 'tone', Size: 'size' },
    logic: { Color: 'tone ?? series (по умолчанию серия 1; Figma Success — next-major NM-02)' } },
  Modal: { props: { Size: 'width' } },
  Badge: { props: { Style: { react: 'style', vue: 'variant' } } },
  Divider: { props: { Style: { react: 'style', vue: 'variant' } } },
  Avatar: { props: { Network: 'status' }, logic: { Type: 'по данным: src → image, initials / name → text (= Figma Text), иначе icon' } },
  'Avatar group': { logic: { Type: 'Person — люди (people), Coin — Coin stack (отдельный компонент)', Count: 'по данным: people.length, не больше 4', More: 'по данным: «+N», когда людей больше count' } },
  Checkbox: { react: ['CheckLike', 'Checkbox'], props: { Status: { react: 'status', vue: 'modelValue' } }, values: { Status: { false: 'off' } } },
  Radio: { react: ['CheckLike', 'Radio'], props: { Status: { react: 'status', vue: 'modelValue' } }, logic: { Status: { vue: 'v-model = value группы; без значения — не выбран (Off)' } } },
  Toggle: { react: ['CheckLike', 'Toggle'], props: { Status: { react: 'status', vue: 'modelValue' } } },
  Sidebar: { react: ['SidebarPanel', 'Sidebar'] },
  Segment: { inherit: { Size: 'от Segmented (контекст родителя, там m)', Tone: 'от Segmented (контекст родителя, там neutral)' } },
  Tab: { inherit: { Size: 'от Tabs (контекст родителя, там m)' } },
  'Menu item': { inherit: { Size: 'от Menu (контекст родителя, там m)' } },
  Segmented: { logic: { Items: DATA_COUNT } },
  Breadcrumbs: { logic: { Items: DATA_COUNT + '; Collapsed — по ширине' } },
  'Action bar': { logic: { Actions: DATA_COUNT } },
  'Chart tooltip': { logic: { Rows: DATA_COUNT, Data: 'по данным: строка rows[].noData — «—» и «Нет данных» (08.12)' } },
  'Chart plot': { logic: { Values: 'по данным: отрицательное число — шкала со знаком, null / пусто — пропуск (08.12, E-484, E-524)' } },
  Sparkline: { logic: { Values: 'по данным, как у Chart plot (08.12)' } },
  Textarea: { logic: { 'Label position': 'только Above — prop нет' } },
  'Table header cell': { props: { Sort: { react: 'defaultSort' } }, logic: { Sort: { vue: 'v-model:sort; без него — своё состояние, начальное none' } } },
  Slider: { logic: { Steps: 'по данным: steps — число делений (3 / 5 / 10), без steps — Continuous (step 1)' } },
  'Page header': { props: { Content: 'content' } }, // 06.12 (E-132): ось Content (Title · Tabs only) ↔ prop content: 'title' | 'tabs-only' (было showTitle — до выпуска). См. docs/LESSONS.md#l-092
  'Authorization widget': { props: { Step: 'defaultType' } }, // 03.12: ось Type → Step; начальный шаг — defaultType (прежнее имя), defaultStep — без умолчания (см. docs/LESSONS.md#l-081)
  'Tab bar': { props: { Selected: { react: 'defaultSelected', vue: 'modelValue' } }, logic: { Selected: { vue: 'v-model; без него — своё состояние, начальное home' } } },
};

const errors = []; const warns = []; const pending = [];
const NEXT = JSON.parse(rd('docs/migration/next-major.json'));
const PENDING = new Map(); // «набор.ось» → id пункта очереди
for (const it of NEXT.items) for (const [set, axis] of it.contract || []) PENDING.set(`${set}.${axis}`, it.id);
const pendingUsed = new Set();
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

// 3а. Draft-наборы (и служебные «_…» с кодом) без записи в contract-data: умолчание контракта-заготовки = defaultVariant Figma;
// сверяются с кодом так же, как beta, если у набора есть код (React-функция или Vue-файл). Без кода — только счётчик.
// Финальная волна 03.12 (координатор): Slider, Sparkline, Text block… выпадали из проверки. См. docs/LESSONS.md#l-078
const inData = new Set(DATA.map((d) => d.name));
const NOT_DRAFT = new Set(['beta', 'stable', 'service', 'template', 'deprecated']);
let draftNoCode = 0; const draftChecked = [];
const hasReact = (fn) => new RegExp(`function ${fn}\\(`).test(rd('packages/react/src/index.js'));
for (const s of new Set(sets.values())) {
  if (NOT_DRAFT.has(s.status) || s.level === 'platform' || inData.has(s.name) || contractDef.has(s.name)) continue;
  if (!Object.keys(s.axes || {}).length) continue;
  const c = CODE[s.name] || {};
  const fn = pascal(s.name.replace(/^_/, ''));
  const rFns = c.react || [fn];
  const vue = c.vue || 'Ds' + fn;
  if (!rFns.some(hasReact) && !fs.existsSync(path.join(ROOT, `packages/vue/src/${vue}.vue`))) { draftNoCode++; continue; }
  if (!s.defaultVariant) { errors.push(`${s.name}: в манифесте нет defaultVariant — node scripts/manifest-defaults.mjs`); continue; }
  if (!CODE[s.name] && s.name.startsWith('_')) CODE[s.name] = { react: [fn], vue };
  contractDef.set(s.name, { s, def: { ...s.defaultVariant } }); draftChecked.push(s.name);
}
console.log(`draft с кодом (сверяются): ${draftChecked.length} — ${draftChecked.join(', ')}; draft без кода: ${draftNoCode}`);

// 4. Код. Каждая ось (кроме State) по каждой стороне (React, Vue): сверена, или объяснена в CODE (inherit / logic), или в списке «пропущено».
// Пропуск без объяснения — не молча: печатается списком, prop без умолчания в коде — ошибка. См. docs/LESSONS.md#l-075
const src = rd('packages/react/src/index.js');
function reactDefaults(fn) {
  // function X({ … }) и React.forwardRef(function X(\n  { … }, ref) — пробелы и переносы между «(» и «{»
  const m = src.match(new RegExp(`function ${fn}\\(\\s*\\{([^}]*)\\}`)); if (!m) return null;
  const o = {}; for (const x of m[1].matchAll(/(\w+)(?:\s*:\s*\w+)?\s*=\s*('([^']*)'|true|false|-?\d+)/g)) o[x[1]] = x[3] ?? x[2];
  for (const x of m[1].matchAll(/(?:^|,)\s*(\w+)(?:\s*:\s*\w+)?\s*(?=,|$)/g)) if (!(x[1] in o)) o[x[1]] = undefined;
  return o;
}
function vueDefaults(file) {
  const f = path.join(ROOT, `packages/vue/src/${file}.vue`); if (!fs.existsSync(f)) return null;
  const t = fs.readFileSync(f, 'utf8'); const o = {};
  const block = (t.match(/defineProps\(\{([\s\S]*?)\n\}\)/) || [])[1] || '';
  for (const x of block.matchAll(/^\s*(\w+):\s*(Boolean|String|Number|Array|Object|\[[^\]]*\])\s*,/gm)) o[x[1]] = x[2] === 'Boolean' ? 'false' : undefined; // без умолчания (Boolean = false)
  for (const x of block.matchAll(/^\s*(\w+):\s*\{([^}]*)\}/gm)) {
    const d = x[2].match(/default:\s*('([^']*)'|true|false|-?\d+)/);
    o[x[1]] = d ? (d[2] ?? d[1]) : /type:\s*Boolean/.test(x[2]) ? 'false' : undefined;
  }
  for (const x of t.matchAll(/defineModel\((?:'(\w+)'\s*,\s*)?(\{[^}]*\})?\)/g)) {
    const d = (x[2] || '').match(/default:\s*('([^']*)'|true|false|-?\d+)/);
    o[x[1] || 'modelValue'] = d ? (d[2] ?? d[1]) : /Boolean/.test(x[2] || '') ? 'false' : undefined;
  }
  return o;
}
let compared = 0; const skipped = []; const explained = [];
for (const [name, { s, def }] of contractDef) {
  if (s.status === 'deprecated') continue;
  const c = CODE[name] || {};
  const rFns = c.react || [pascal(name)];
  const found = rFns.map(reactDefaults).filter(Boolean);
  const r = found.length ? {} : null; // позже — сильнее; prop без умолчания не стирает умолчание из внутренней функции
  for (const o of found) for (const [k, x] of Object.entries(o)) if (x !== undefined || !(k in r)) r[k] = x;
  const v = vueDefaults(c.vue || 'Ds' + pascal(name));
  if (!r && !v) { skipped.push(`${name}: нет кода (React ${rFns.join(', ')}, Vue ${c.vue || 'Ds' + pascal(name)})`); continue; }
  for (const [a, vals] of Object.entries(s.axes)) {
    if (a === 'State' || def[a] == null) continue;
    if (c.only && !c.only.includes(a)) { explained.push(`${name}.${a}: в коде только ${c.only.join(', ')}`); continue; }
    const bool = vals.length <= 2 && vals.every((x) => /^(on|off|true|false)$/i.test(x));
    const want = bool ? String(/^(on|true)$/i.test(def[a])) : val(def[a]);
    for (const [k, o] of [['React', r], ['Vue', v]]) {
      const side = k.toLowerCase();
      const pick = (m) => { const x = m && m[a]; return x && typeof x === 'object' ? x[side] : x; };
      const why = pick(c.inherit) || pick(c.logic);
      if (why) { explained.push(`${name}.${a} (${k}): ${why}`); continue; }
      if (!o) { skipped.push(`${name}.${a}: нет кода ${k}`); continue; }
      const pm = c.props && c.props[a];
      const p = (pm && typeof pm === 'object' ? pm[side] : pm) || camel(a);
      if (!(p in o)) { skipped.push(`${name}.${a}: ${k} — нет prop \`${p}\``); continue; }
      let got = o[p];
      if (got === undefined && bool && k === 'React') got = 'false'; // prop без умолчания = undefined → выключено
      const nm = PENDING.get(`${name}.${a}`);
      if (got === undefined) {
        const msg = `${name}: ${k} \`${p}\` без умолчания, контракт / Figma ${a} = ${def[a]}`;
        if (nm) { pending.push(`${msg} — ${nm}`); pendingUsed.add(`${name}.${a}`); } else errors.push(`${msg} (задать умолчание или CODE.inherit / logic с причиной)`);
        continue;
      }
      if (c.values && c.values[a] && got in c.values[a]) got = c.values[a][got];
      compared++;
      if (got !== want) {
        const msg = `${name}: ${k} \`${p}\` = ${o[p]}, контракт / Figma ${a} = ${def[a]} (${want})`;
        if (nm) { pending.push(`${msg} — ${nm}`); pendingUsed.add(`${name}.${a}`); } else errors.push(msg);
      }
    }
  }
}
// 4b. Булевы свойства из очереди next-major (пара [набор, свойство], а не ось): умолчание кода против Figma (манифест props[].def).
// 04.12: ⓘ по умолчанию Off (Stat card Info, Account widget / Profile block Show info) — код держит прежнее true до major (NM-16). См. docs/LESSONS.md#l-081
const BOOL_PROP = { 'Stat card': { Info: 'info' }, 'Account widget': { 'Show info': 'showInfo' }, 'Profile block': { 'Show info': 'showInfo' }, 'Tab bar': { 'Show action': 'showAction' } }; // L-081: NM-19
let boolCompared = 0;
for (const it of NEXT.items) for (const [name, prop] of it.contract || []) {
  const s = sets.get(name); if (!s || (s.axes && prop in s.axes)) continue;
  const fp = (s.props || []).find((x) => x.name === prop && x.type === 'BOOLEAN');
  if (!fp) { errors.push(`next-major ${it.id}: у ${name} нет оси или булева свойства «${prop}»`); continue; }
  const c = CODE[name] || {}; const p = (BOOL_PROP[name] && BOOL_PROP[name][prop]) || camel(prop);
  const want = String(fp.def);
  for (const [k, o] of [['React', (c.react || [pascal(name)]).map(reactDefaults).filter(Boolean)[0]], ['Vue', vueDefaults(c.vue || 'Ds' + pascal(name))]]) {
    if (!o || !(p in o)) { skipped.push(`${name}.${prop}: ${k} — нет prop \`${p}\``); continue; }
    const got = o[p] === undefined ? 'false' : o[p];
    compared++; boolCompared++;
    if (got !== want) { pending.push(`${name}: ${k} \`${p}\` = ${got}, Figma ${prop} = ${fp.def} — ${it.id}`); pendingUsed.add(`${name}.${prop}`); }
  }
}
console.log(`булевы свойства из очереди next-major сверено: ${boolCompared}`);
console.log(`объяснено (не сверяется по причине): ${explained.length}`);
for (const e of explained) console.log(`  · ${e}`);
console.log(`пропущено (оси нет в коде): ${skipped.length}`);
for (const e of skipped) console.log(`  – ${e}`);

console.log(`ждёт major (docs/migration/next-major.md): ${pending.length}`);
for (const e of pending) console.log(`  ⏳ ждёт major: ${e}`);
for (const [k, id] of PENDING) if (!pendingUsed.has(k) && !explained.some((e) => e.startsWith(k + ' ') || e.startsWith(k + ':'))) warns.push(`next-major ${id}: ${k} в очереди, а код уже = контракт — снять из docs/migration/next-major.json?`);
for (const w of warns) console.log(`! ${w}`);
for (const e of errors) console.log(`✗ ${e}`);
console.log(`defaults-check: props сверено ${compared}, объяснено ${explained.length}, пропущено ${skipped.length}, ждёт major ${pending.length}, ошибок ${errors.length}, предупреждений ${warns.length}`);
process.exit(errors.length ? 1 : 0);
