// E2 (GOAL-6, 07.12): единый машиночитаемый контракт компонента — docs/contracts/<id>.json по схеме docs/contracts/schema.json.
// Один JSON на набор манифеста (кроме служебных «_…» без строки Status). Из JSON собираются docs/components/*.md (scripts/contract-build.mjs),
// дерево агентов (scripts/agent-tree.mjs), сверка «Когда» с Figma и README Claude DS (scripts/when-check.mjs), docs/api.md / design.md (scripts/agent-docs.mjs).
// Источники (править там, не в JSON):
//   docs/ds-manifest.json                 — Figma: набор, оси, свойства, умолчания, токены, вложенность, борды, описание;
//   docs/contracts/sources/figma-variants.json — какие сочетания осей есть у разреженных матриц (снимок Figma, read-only);
//   scripts/contract-data.mjs             — рукописная часть beta / service (назначение, правила, анатомия, состояния, поведение, a11y, приёмка, миграция);
//   scripts/contract-draft-data.txt       — выжимка описаний draft-наборов; scripts/draft-findings.mjs — замечания draft;
//   scripts/no-contract.mjs               — «Когда» шаблона экрана; scripts/partial-bound.mjs — частичные привязки «так задумано»;
//   docs/when-figma.json                  — снимок описаний и бордов Figma («Когда» = контракт?);
//   packages/react/index.d.ts, packages/react/src/index.js, packages/vue/src/*.vue — props кода; claude-ds/status.json, claude-ds/components/* — Claude DS;
//   scripts/system-contracts.mjs          — системные контракты набора (Field, Overlay, …; правила — docs/rules.json);
//   docs/migration/legacy-inventory.csv   — legacy-источники; docs/migration/next-major.json — ломающие правки следующего major.
// DSP Vue и Flutter: манифеста кода нет (docs/code-manifest.json) — статус «unknown», не «есть».
// Запуск: импорт buildContracts() из scripts/contract-build.mjs (npm run contracts / contracts:check). Схема — scripts/contract-schema.mjs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA } from './contract-data.mjs';
import { findings } from './draft-findings.mjs';
import { PARTIAL_BOUND } from './partial-bound.mjs';
import { NO_CONTRACT } from './no-contract.mjs';
import { derive as systemOf, DECLARED as SYSTEM_DECLARED, NONE as SYSTEM_NONE } from './system-contracts.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ex = (f) => fs.existsSync(path.join(ROOT, f));

export const SCHEMA_VERSION = '1.0.0';
export const kebab = (s) => s.replace(/^_/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
export const bare = (s) => s.replace(/ · deprecated$/i, '');
const pascal = (s) => bare(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const camel = (s) => { const p = pascal(s); return p[0].toLowerCase() + p.slice(1); };
const val = (s) => String(s).trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
const folder = (n) => n.replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('');
export const SIZE_ORDER = ['3XS', '2XS', 'XS', 'S', 'SM', 'M', 'MD', 'L', 'LG', 'XL', '2XL', 'Page'];
export const sortSizes = (v) => (v.every((x) => SIZE_ORDER.includes(x)) ? [...v].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b)) : v);
const DEFAULT_PLATFORMS = 'Web, Mobile web, iOS, Android';

const SERVICE_PROPS = new Set(['Focus ring', 'Show hit area', 'Safe margin']);
// Строка Props раздела 13 — по коду, когда имя или форма prop в коде другие, чем свойство Figma (финальная волна 03.12, Modal: `width`, не `size`).
// Ключ — ось или свойство Figma; значение — текст для строки Props, null — свойства в коде нет. Сверка умолчаний — scripts/defaults-check.mjs (CODE).
const CODE_PROPS = {
  Modal: { Size: '`width`: sm | md | lg', 'Header description': null, Body: '`children` (React) / слот по умолчанию (Vue)', 'Footer slot': '`actions` (React) / слот `footer` (Vue)', Description: '`description`: string или слот (описание под заголовком показывается, когда передано)', Illustration: '`illustration`: узел (React) / слот `illustration` (Vue)' },
};
// 07.12 (E-163): у draft-наборов с кодом §13 — из кода, а не из свойств Figma: умолчания кода до major (пометка NM). См. docs/LESSONS.md#l-092
const DRAFT_CODE = {
  Sparkline: {
    codeProps: ['`type`: bars | line | area | line-bars | multi-line | dual-area | stacked-bars = line', '`data`: массив значений одной серии', '`series`: [{ data, name? }] — несколько серий; если передан, имеет приоритет над `data`', '`width`: number | fill = 80', '`height`: number = 24', '`label`: доступное имя; без него график скрыт от читалки', '`className`, `style`'],
    code: ['Values (Positive, Negative, Gaps, Empty) — результат данных, не prop `values`: нет ни одной конечной точки — Empty; ноль остаётся данными. Свойства Figma End point в публичном API кода нет; prop `endPoint` не поддерживается.', 'E-671 (11.12): `data` и `series[].data` в типах React принимают `ChartDatum`, как у Chart plot. `null`, `undefined` и пустая строка обозначают пропуск.', 'Ноль у Bars и столбцовой части Line + Bars — столбец 2 px. Нулевые сегменты Stacked bars не рисуются: полностью нулевая стопка не Empty, но не содержит видимых столбцов. Линия и область заканчиваются в последней конечной точке перед пропуском и начинаются в первой после него, без интерполяции к краям полосы; полоса занимает полный слот пропущенной точки. В Figma образцы Gaps пока обрезаны по краям полосы — открытый остаток E-627, точное совпадение геометрии не подтверждено.'],
  },
  'Fleet summary': { codeProps: ['`type`: statuses | capacity | hashrate', '`layout`: row | stack', '`title`, `metrics`: [{ label, value, unit }], `caption`, `segments`', '`capacity`: { caption, used, total, unit, usedLabel, restLabel, overLabel, excessLabel, excessValue, usedInfo, restInfo, excessInfo }', '`state`: default | no-data | stale (перегрузка — только по данным: `capacity.used` > `capacity.total`; Figma State=Overload — тот же случай)', '`updated`: давность для stale; `noDataText`', '`label`'], codeStates: 'No data, Stale — значения prop `state` у всех `type` и `layout` (ит. 2, E-543): высота = Default — «Нет данных» стоит на месте легенды, единица у «—» не выводится; Overload (capacity) — только по данным, при used > total: в легенде «Превышение» без числа (число — метрика продукта, `title` и имя дорожки); предел 0 или неизвестен — «Нет данных» (08.12, E-485)' },
  'Stat strip': { codeProps: ['`stats`: [{ label, value, caption, info }] — до 4 (больше — предупреждение разработки, E-494)', '`layout`: row | stack | hero', '`showCaptions`: boolean = true', '`showDivider`: boolean = true', '`showHeader`: boolean = false; `title`, `headerTrailing`', '`state`: default | no-data | stale', '`updated`: давность для stale; Row под emcd-fit — отдельной строкой над показателями без сужения числовых ячеек (E-625 / NM-30), обычный Row — отдельной колонкой; Stack/Hero — прежнее размещение; `noDataText`', '`label`'], codeStates: 'No data, Stale — значения prop `state`. E-625 / NM-30: под emcd-fit Row сохраняет ширину числовых ячеек Default; давность отдельной строкой в потоке над показателями, длинный текст переносится; высота увеличивается на строку давности и зазор space/8. Равная высота E-544 относится к коротким примерам, не к любому тексту. Обычный режим, Stack и Hero сохраняют прежнее размещение. Без updated отметки нет' },
  'Status bar': { codeProps: ['`caption`: строка или слот', '`showCaption`: boolean = true', '`showLegend`: boolean = true', '`segments`: [{ tone: danger | warning | success | neutral, label, count, value }] — вместо свойств Figma «Danger label», «Danger value», «Show danger» и т. д.: сегмент дорожки — при count > 0, пункт легенды — у каждого статуса, значение `value` или count: известный ноль — «0», count не задан — «—» (08.12, E-499; E-158 пересмотрена); статуса нет в продукте — не передавать', '`state`: default | no-data | stale; `updated`: давность для stale; `noDataText` = «Нет данных»'], codeStates: 'No data, Stale — значения prop `state` (08.12, GOAL-7 Q2); No data: «Нет данных» (Label/SM) на месте легенды, высота = Default и при переносе пунктов (ит. 2, E-543)' },
  'Account widget': { codeProps: ['`type`: main | trading | mining', '`layout`: compact | web', '`label`, `amount`, `decimals`: строка или слот', '`rows`, `pending`, `actions`, `changes`: данные', '`showInfo`: boolean = true (Figma Show info = Off; false — в следующем major, NM-16)', '`showBadge`: boolean = true', '`showChanges`: boolean = true (Figma Show changes = Off; false — в следующем major, NM-11)', '`showSubBalances`: boolean = true', '`showPending`: boolean = true', '`onTransfer`, `transferLabel`'] },
};
// Базы, над которыми собраны draft-наборы (замена на месте). Новая база — добавить сюда и в BASE_PROPS scripts/agent-docs.mjs.
const DRAFT_BASE = {
  '_List row': { date: '2026-11-13', doc: 'docs/components/list-row.md', props: 'Label, Description, Show description, Subvalue, Show leading, Show trailing, слоты Leading и Trailing, Selected, Show selection, Selection control, Divider, Focus ring, Show hit area, Safe margin' },
  // Панели: база — нераскрытый слой `overlay surface` (фон, радиус, тень); свойства остаются у набора (props нет).
  '_Overlay surface': { date: '2026-11-13', doc: 'docs/components/overlay-surface.md' },
};
const ST_PLATFORM = new Set(['Hover', 'Pressed', 'Focus', 'Focused', 'Dragging']);
const ST_INNER = new Set(['Filled', 'Open', 'Copied', 'Authenticating']);
const PROP_TYPE = { BOOLEAN: 'boolean', TEXT: 'text', INSTANCE_SWAP: 'instance-swap', SLOT: 'slot', VARIANT: 'variant' };
const DRAFT_NOT_RUN = 'стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката)';
const MOTION_RE = /motion\/|анимац|движени|reduced motion|уменьшить движение|переход/i;
const LIMIT_RE = /max-width|min-width|maxWidth|minWidth|не больше|не более|не меньше|до \d|≤|≥|усечени|многоточ|строк[иа]?\b|переполн|переносит/i;

// ---------- код ----------
function reactProps() {
  // построчно: «export interface XProps … {» — до строки «}»; однострочный интерфейс «{ a: …; b?: … }» — поля из той же строки
  const out = {}; let cur = null;
  for (const line of rd('packages/react/index.d.ts').split('\n')) {
    const m = line.match(/^export interface (\w+)Props\b[^{]*\{(.*)$/);
    if (m) {
      if (/\}\s*$/.test(m[2])) { out[m[1]] = [...m[2].matchAll(/(?:^|[;{])\s*(\w+)\??:/g)].map((x) => x[1]); cur = null; } else { cur = m[1]; out[cur] = []; }
      continue;
    }
    if (!cur) continue;
    if (/^\}/.test(line)) { cur = null; continue; }
    const p = line.match(/^ {2}(\w+)\??:/); if (p) out[cur].push(p[1]);
  }
  return out;
}
function vueProps(file) {
  const t = rd(file); const m = t.match(/defineProps\(\{([\s\S]*?)\n\}\)/) || t.match(/defineProps\(\{([\s\S]*?)\}\)/);
  if (!m) return [];
  return [...m[1].matchAll(/^\s{2}(\w+):/gm)].map((x) => x[1]);
}

export function buildContracts() {
  const manifest = JSON.parse(rd('docs/ds-manifest.json'));
  const date = manifest.generated;
  const pages = manifest.pages;
  const all = pages.flatMap((p) => p.sets.map((s) => ({ ...s, level: p.level, page: p.page, pageId: p.pageId, boards: p.boards || [], boardMissing: p.boardMissing || [] })));
  const byName = new Map(); for (const s of all) { byName.set(s.name, s); if (bare(s.name) !== s.name) byName.set(bare(s.name), s); }
  const data = new Map(DATA.map((d) => [d.name, d]));
  for (const d of DATA) if (!byName.has(d.name)) throw new Error(`contract-json: набора «${d.name}» (contract-data) нет в манифесте`);
  const dataBySet = new Map(DATA.map((d) => [byName.get(d.name).name, d]));
  const DRAFT = new Map(rd('scripts/contract-draft-data.txt').split('\n').filter((l) => l && !l.startsWith('#'))
    .map((l) => { const [name, what, use, dont, a11y, legacy, rule, anatomy, never, behavior, content] = l.split(' | ').map((x) => x.trim()); return [name, { what, use, dont, a11y, legacy, rule, anatomy, never, behavior, content }]; }));
  const variantsSnap = JSON.parse(rd('docs/contracts/sources/figma-variants.json'));
  const when = ex('docs/when-figma.json') ? JSON.parse(rd('docs/when-figma.json')) : { sets: {} };
  const reactExports = new Set([...rd('packages/react/src/index.js').matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]));
  const rProps = reactProps();
  const vueDir = 'packages/vue/src';
  const vueFiles = new Set(ex(vueDir) ? fs.readdirSync(path.join(ROOT, vueDir)).filter((f) => f.endsWith('.vue')).map((f) => f.slice(0, -4)) : []);
  const cdsStatus = (JSON.parse(rd('claude-ds/status.json')).components) || {};
  const codeManifest = ex('docs/code-manifest.json') ? JSON.parse(rd('docs/code-manifest.json')) : null;
  const nextMajor = ex('docs/migration/next-major.json') ? JSON.parse(rd('docs/migration/next-major.json')).items || [] : [];
  const legacyRows = parseCsv(rd('docs/migration/legacy-inventory.csv'));
  const errors = [];

  // Кто кого вкладывает (обратные зависимости)
  const usedBy = {};
  for (const s of all) for (const n of Object.keys(s.nested || {})) if (n !== '(icons)') (usedBy[n] = usedBy[n] || []).push(s.name);

  const NO_DRAFT = new Set(['beta', 'stable', 'service', 'template']);
  const out = [];
  const ids = new Map();
  for (const s of all) {
    if (s.status == null && s.name.startsWith('_')) continue; // служебные без Status — не контракт
    const d = dataBySet.get(s.name);
    let kind;
    if (d) kind = 'full';
    else if (s.status === 'deprecated') kind = 'deprecated';
    else if (s.status === 'template') kind = 'template';
    else if (s.level === 'platform') kind = 'platform';
    else if (!NO_DRAFT.has(s.status)) kind = 'draft';
    else { errors.push(`«${s.name}» (${s.status}): нет записи в scripts/contract-data.mjs`); continue; }
    const name = d ? d.name : bare(s.name);
    const id = kebab(name);
    if (ids.has(id)) throw new Error(`contract-json: id «${id}» у «${name}» и «${ids.get(id)}»`);
    ids.set(id, name);
    const c = kind === 'full' ? full(s, d) : kind === 'draft' ? draft(s) : minimal(s, kind);
    out.push(c);
  }

  function base(s, kind, name) {
    const axes = Object.entries(s.axes || {});
    const fig = s.defaultVariant || {};
    const board = s.boards.find((b) => b.v3);
    return {
      $schema: './schema.json', schemaVersion: SCHEMA_VERSION, id: kebab(name), name, version: '', revised: date, kind,
      identity: { name, figmaName: s.name, figmaId: s.id, figmaType: s.type === 'SET' ? 'component-set' : 'component', status: s.status ?? null, level: s.level, page: s.page, pageId: s.pageId, platforms: DEFAULT_PLATFORMS.split(', '), platformsText: null, notes: [] },
      intent: { purpose: null, when: null, whenNot: null, choice: [], never: null, limits: { figma: [...(s.minmax || [])], text: [] } },
      anatomy: { parts: [], nested: { ...(s.nested || {}) }, serviceLayers: { ring: s.layers?.ring || 0, hitWeb: s.layers?.hitWeb || 0, hitApp: s.layers?.hitApp || 0, safe: s.layers?.safe || 0 } },
      states: { group: null, items: [], axis: (s.axes || {}).State || null, combinations: combos(s) },
      properties: {
        axes: axes.map(([a, v]) => ({ name: a, values: [...v], default: fig[a] ?? null, figmaDefault: fig[a] ?? null })),
        variants: s.variants, full: s.full,
        props: (s.props || []).map((p) => ({ name: p.name, type: PROP_TYPE[p.type] || p.type, default: p.def === undefined ? null : p.def, boundIn: p.bound, service: SERVICE_PROPS.has(p.name), partialReason: (p.bound < s.variants && PARTIAL_BOUND[s.name] && PARTIAL_BOUND[s.name][p.name]) || null })),
        notes: [],
      },
      slots: (s.props || []).filter((p) => p.type === 'SLOT' || p.type === 'INSTANCE_SWAP').map((p) => ({ name: p.name, type: PROP_TYPE[p.type] })),
      content: [], events: [], behavior: { items: [], motion: [] }, a11y: [],
      tokens: { layers: Object.fromEntries(Object.entries(s.tokens || {}).map(([k, v]) => [k, [...v]])), all: [...new Set(Object.values(s.tokens || {}).flat().map((x) => x.slice(x.indexOf(':') + 1)))].sort(), minmax: [...(s.minmax || [])], rawCount: s.rawCount || 0, raw: [...(s.raw || [])] },
      dependencies: { nested: Object.entries(s.nested || {}).map(([n, count]) => ({ name: n === '(icons)' ? 'icons' : n, count })), base: null, usedBy: [...new Set(usedBy[s.name] || [])].sort() },
      platforms: { notes: [] },
      figma: { board: board ? { name: board.name, id: board.id, sections: [...board.sections] } : null, descriptionLength: s.descLen, descriptionHeads: [...(s.descHeads || [])], whenSync: whenSync(s.name, name), notes: [] },
      code: null,
      implementations: impls(s, name, kind),
      acceptance: { date, audit: null, variablesCheck: null, auditParity: null, notChecked: null, findings: [], done: [] },
      tests: { commands: [] },
      migration: { notes: [], legacy: legacyFor(name), nextMajor: nextMajor.filter((it) => (it.contract || []).some(([set]) => set === name || set === s.name)).map((it) => ({ id: it.id, title: it.title, axes: (it.contract || []).filter(([set]) => set === name || set === s.name).map(([, a]) => a) })), deprecated: null, merged: null },
      todo: [],
      sources: ['docs/ds-manifest.json'],
    };
  }

  function combos(s) {
    const axes = Object.entries(s.axes || {});
    if (!axes.length) return { complete: true, variants: s.variants, full: s.full, allowed: 'all', forbidden: [], forbiddenPairs: [], source: 'docs/ds-manifest.json' };
    if (s.variants === s.full) return { complete: true, variants: s.variants, full: s.full, allowed: 'all', forbidden: [], forbiddenPairs: [], source: 'docs/ds-manifest.json' };
    const snap = variantsSnap.sets[s.name];
    const names = axes.map(([a]) => a);
    if (!snap) { errors.push(`«${s.name}»: матрица ${s.variants} из ${s.full}, а в docs/contracts/sources/figma-variants.json сочетаний нет — переснять (read-only)`); return { complete: false, variants: s.variants, full: s.full, allowed: null, forbidden: null, forbiddenPairs: null, source: 'нет снимка' }; }
    const okAxes = JSON.stringify(snap.axes) === JSON.stringify(names) && snap.variants.length === s.variants && snap.id === s.id;
    if (!okAxes) { errors.push(`«${s.name}»: снимок сочетаний (${snap.variants.length}, оси ${snap.axes.join('/')}) ≠ манифест (${s.variants}, ${names.join('/')}) — переснять figma-variants.json`); return { complete: false, variants: s.variants, full: s.full, allowed: null, forbidden: null, forbiddenPairs: null, source: 'снимок устарел' }; }
    const fmt = (vals) => names.map((a, i) => `${a}=${vals[i]}`).join(', ');
    const allowedT = snap.variants.map((v) => v.split(' · '));
    const allowedSet = new Set(allowedT.map((v) => v.join('\u0000')));
    // полный крест
    let cross = [[]];
    for (const [, v] of axes) cross = cross.flatMap((c) => v.map((x) => [...c, x]));
    const forb = cross.filter((c) => !allowedSet.has(c.join('\u0000')));
    // запрещённые пары: значения двух осей, которые вместе не встречаются ни в одном варианте
    const pairs = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (const x of axes[i][1]) for (const y of axes[j][1]) {
      if (!allowedT.some((v) => v[i] === x && v[j] === y)) pairs.push({ [names[i]]: x, [names[j]]: y });
    }
    const byPair = (c) => pairs.some((p) => Object.entries(p).every(([a, v]) => c[names.indexOf(a)] === v));
    return { complete: false, variants: s.variants, full: s.full, allowed: allowedT.map(fmt).sort(), forbidden: forb.map(fmt), forbiddenPairs: pairs, forbiddenOther: forb.filter((c) => !byPair(c)).map(fmt), source: `docs/contracts/sources/figma-variants.json (${variantsSnap.generated})` };
  }

  function whenSync(setName, name) {
    const f = when.sets[setName] || when.sets[name];
    return f ? { snapshot: when.generated, description: true, board: !!when.sets['board:' + setName] } : { snapshot: when.generated || null, description: false, board: false };
  }

  function impls(s, name, kind) {
    const P = pascal(name);
    const na = kind === 'platform' || kind === 'template';
    const react = reactExports.has(P);
    const vue = vueFiles.has('Ds' + P);
    const cds = cdsStatus[folder(name)];
    const cm = codeManifest && codeManifest.components && codeManifest.components[P];
    return {
      figma: { status: s.status ?? 'unknown', id: s.id },
      react: react ? { status: 'implemented', name: P, file: 'packages/react/src/index.js', props: rProps[P] || null } : { status: na ? 'not-applicable' : 'absent' },
      vue: vue ? { status: 'implemented', name: 'Ds' + P, file: `packages/vue/src/Ds${P}.vue`, props: vueProps(`packages/vue/src/Ds${P}.vue`) } : { status: na ? 'not-applicable' : 'absent' },
      claudeDs: cds || ex(`claude-ds/components/${folder(name)}`) ? { status: cds || 'unknown', folder: `claude-ds/components/${folder(name)}`, readme: ex(`claude-ds/components/${folder(name)}/README.md`) } : { status: 'absent' },
      dspVue: cm ? { status: 'implemented', source: 'docs/code-manifest.json' } : { status: 'unknown', note: 'манифеста кода DSP нет (docs/code-manifest.json); прод — только чтение, docs/dsp.md' },
      flutter: { status: 'unknown', note: 'данных о Flutter-реализации в репо нет' },
    };
  }

  function legacyFor(name) {
    return legacyRows.filter((r) => r.ds2_component && r.ds2_component.split(/ \/ |; /).map((x) => x.replace(/\s+\S+=.*$/, '').trim()).includes(name)).map((r) => ({ source: r.source, set: r.legacy_set, status: r.ds2_status, origin: r.origin || null }));
  }

  function full(s, d) {
    const c = base(s, 'full', d.name);
    c.sources.push('scripts/contract-data.mjs');
    // платформы — массивом; свободный текст («по родителю (Tooltip — Web)») — в platformsText, массив — платформы из текста
    const pl = d.platformsList || DEFAULT_PLATFORMS; const known = DEFAULT_PLATFORMS.split(', ');
    const parts = pl.split(', ');
    if (parts.every((x) => known.includes(x))) c.identity.platforms = parts;
    else { c.identity.platforms = known.filter((x) => new RegExp(`\\b${x}\\b`).test(pl)); c.identity.platformsText = pl; }
    c.identity.notes = [...(d.identity || [])];
    c.intent = { purpose: d.what, when: d.use, whenNot: d.dont, choice: [...(d.rule || [])], never: d.never ?? null, limits: { figma: [...(s.minmax || [])], text: [] } };
    c.anatomy.parts = [...(d.anatomy || [])];
    c.states.group = d.group; c.states.items = [...(d.states || [])];
    const own = d.defaults || {};
    for (const a of c.properties.axes) if (own[a.name] !== undefined) a.default = own[a.name];
    c.properties.notes = [...(d.propsNote || [])];
    c.content = [...(d.content || [])]; c.events = [...(d.events || [])];
    c.behavior = { items: [...(d.behavior || [])], motion: (d.behavior || []).filter((x) => MOTION_RE.test(x)) };
    c.a11y = [...(d.a11y || [])];
    c.intent.limits.text = [...(d.content || []), ...(d.behavior || []), ...(d.rule || [])].filter((x) => LIMIT_RE.test(x));
    // Платформы: фраза «Pressed остаётся» — только если Pressed есть в оси State; строку про Hover убираем, если в оси State нет Hover.
    const stAx = (s.axes || {}).State; const hasPressed = (stAx || []).includes('Pressed'); const noHover = stAx && !stAx.includes('Hover');
    c.platforms.notes = (d.platforms || []).filter((x) => !(noHover && /^Hover — только с указателем/.test(x))).map((x) => (hasPressed ? x : x.replace(/, Pressed остаётся\./, '.')));
    c.figma.notes = [...(d.figma || [])];
    c.code = codeOf(s, d, d.name);
    c.acceptance = { ...c.acceptance, audit: d.accept.audit, variablesCheck: d.accept.vc, auditParity: d.accept.ap, notChecked: d.accept.not || null };
    c.migration.notes = [...(d.migration || [])];
    c.migration.deprecated = d.deprecated ?? null; c.migration.merged = d.merged ?? null;
    c.todo = [...(d.todo || [])];
    finish(c, s);
    return c;
  }

  function draft(s) {
    const d = DRAFT.get(s.name) || {};
    const name = bare(s.name);
    const c = base(s, 'draft', name);
    c.sources.push('scripts/contract-draft-data.txt', 'scripts/draft-findings.mjs');
    const many = (x) => (x || '').split(' ;; ').map((y) => y.trim()).filter(Boolean);
    c.intent = { purpose: d.what || null, when: d.use || null, whenNot: d.dont || null, choice: many(d.rule), never: d.never || null, limits: { figma: [...(s.minmax || [])], text: [...many(d.content), ...many(d.behavior), ...many(d.rule)].filter((x) => LIMIT_RE.test(x)) } };
    c.anatomy.parts = many(d.anatomy);
    c.content = many(d.content);
    c.behavior = { items: many(d.behavior), motion: many(d.behavior).filter((x) => MOTION_RE.test(x)) };
    c.a11y = d.a11y ? [d.a11y] : [];
    const b = Object.keys(DRAFT_BASE).find((k) => (s.nested || {})[k] === s.variants);
    if (b) c.dependencies.base = { name: b, date: DRAFT_BASE[b].date, doc: DRAFT_BASE[b].doc, props: DRAFT_BASE[b].props || null };
    c.code = codeOf(s, DRAFT_CODE[s.name] || {}, name);
    c.acceptance.findings = findings(s).map(([code, text]) => ({ code, text }));
    c.migration.legacyText = d.legacy || null;
    finish(c, s);
    return c;
  }

  function minimal(s, kind) {
    const name = bare(s.name);
    const c = base(s, kind, name);
    if (kind === 'template' && NO_CONTRACT[s.name]) { c.intent.when = NO_CONTRACT[s.name][0]; c.intent.whenNot = NO_CONTRACT[s.name][1]; c.sources.push('scripts/no-contract.mjs'); }
    if (ex(`docs/components/${kebab(name)}.md`)) c.sources.push(`docs/components/${kebab(name)}.md (рукописный)`);
    finish(c, s);
    return c;
  }

  function codeOf(s, d, name) {
    const P = pascal(s.name);
    const inRepo = reactExports.has(P) && vueFiles.has('Ds' + P);
    const props = [];
    const cp = CODE_PROPS[s.name] || {};
    for (const [a, v] of Object.entries(s.axes || {})) { if (a === 'State') continue; if (a in cp) { if (cp[a]) props.push(cp[a]); continue; } const bool = v.length <= 2 && v.every((x) => /^(on|off|true|false)$/i.test(x)); props.push(`\`${camel(a)}\`: ${bool ? 'boolean' : sortSizes(v).map(val).join(' | ')}`); }
    for (const p of s.props || []) { if (SERVICE_PROPS.has(p.name) || p.type === 'INSTANCE_SWAP') continue; if (p.name in cp) { if (cp[p.name]) props.push(cp[p.name]); continue; } props.push(`\`${camel(p.name)}\`: ${p.type === 'BOOLEAN' ? `boolean = ${p.def}` : 'string или слот'}`); }
    // Состояния State делятся по источнику: платформа — не props; из значения / внутреннее — не props; данные — props. См. docs/LESSONS.md#l-059
    const st = (s.axes || {}).State;
    const stPlat = [], stInner = [], stProps = [];
    let states = null;
    if (st) {
      const groups = {};
      for (const v of st) {
        if (v === 'Default') continue;
        if (ST_PLATFORM.has(v)) { stPlat.push(v); continue; }
        if (v === 'Read-only') { stProps.push('`readonly`: boolean'); continue; }
        if (ST_INNER.has(v)) { stInner.push(v); continue; }
        const m = v.match(/^(\S+) (\S+)$/);
        if (m) (groups[m[1]] = groups[m[1]] || []).push(m[2]); else stProps.push(`\`${camel(v)}\`: boolean`);
      }
      for (const [g, vs] of Object.entries(groups)) stProps.push(vs.length > 1 ? `\`${camel(g)}\`: ${vs.map(val).join(' | ')}` : `\`${camel(g + ' ' + vs[0])}\`: boolean`);
      if ((s.props || []).some((p) => p.name === 'Loading') && !st.includes('Loading') && !props.some((x) => x.startsWith('`loading`'))) stProps.push('`loading`: boolean');
      // 03.12: платформенные состояния — только из значений оси State; Focus — если у набора есть кольцо фокуса. См. docs/LESSONS.md#l-066
      const ring = (s.props || []).some((p) => p.name === 'Focus ring') || (s.layers && s.layers.ring > 0) || Object.keys(s.nested || {}).some((k) => /^_(Focus ring|Selection control|Field base|List row)$/.test(k));
      const plat = [...(ring || stPlat.some((v) => /^Focus/.test(v)) ? ['Focus'] : []), ...stPlat.filter((v) => !/^Focus/.test(v))];
      states = { values: [...st], platform: plat, inner: stInner, props: stProps.map((x) => x.split(':')[0]), note: d.codeStates || null };
    }
    // 07.12 (E-147): d.codeProps — фактический API кода, когда он отличается от правил имён. См. docs/LESSONS.md#l-092
    const allProps = d.codeProps || [...props, ...stProps.filter((x) => !props.some((y) => y.split(':')[0] === x.split(':')[0]))];
    return { inRepo, react: P, vue: 'Ds' + P, flutter: 'Ds' + P, service: s.status === 'service', props: allProps, propsSource: d.codeProps ? 'code' : 'figma-naming-rules', states, notes: [...(d.code || [])] };
  }

  function finish(c, s) {
    // Критерии «Готово» (docs/component-contract.md §14): статус по данным, без данных — unknown / not-run (отсутствие данных ≠ успех).
    const a = c.acceptance;
    const plug = (t) => (t == null ? 'unknown' : /^0 замечаний|^0\b|^0 —|^ок\b/i.test(t) ? 'pass' : /не прогонял|не прогонялись/i.test(t) ? 'not-run' : 'issues');
    const done = [];
    if (c.kind === 'full') {
      done.push({ id: 'figma-audit', status: plug(a.audit), evidence: a.audit });
      done.push({ id: 'figma-variables-check', status: plug(a.variablesCheck), evidence: a.variablesCheck });
      done.push({ id: 'figma-audit-parity', status: plug(a.auditParity), evidence: a.auditParity });
      done.push({ id: 'stand', status: a.notChecked ? 'partial' : 'not-run', evidence: a.notChecked || DRAFT_NOT_RUN });
    } else if (c.kind === 'draft') {
      done.push({ id: 'figma-plugins', status: c.dependencies.base ? 'pass' : 'not-run', evidence: c.dependencies.base ? `после замены на базу ${c.dependencies.base.name} (${c.dependencies.base.date})` : 'набор draft' });
      done.push({ id: 'manifest-findings', status: a.findings.length ? 'issues' : 'pass', evidence: `${a.findings.length} замечаний npm run draft-audit` });
      done.push({ id: 'stand', status: 'not-run', evidence: 'набор draft' });
    }
    if (c.kind !== 'platform' && c.kind !== 'template') {
      done.push({ id: 'description-when', status: c.figma.whenSync.description ? 'checked-by-when-check' : c.intent.when ? 'not-captured' : 'no-contract-text', evidence: `docs/when-figma.json ${c.figma.whenSync.snapshot || '—'}` });
      done.push({ id: 'code-tests', status: c.implementations.react.status === 'implemented' && c.implementations.vue.status === 'implemented' ? 'available' : 'no-code', evidence: 'npm run test:code' });
      done.push({ id: 'dsp-parity', status: c.implementations.dspVue.status === 'implemented' ? 'available' : 'unknown', evidence: 'npm run parity --code=docs/code-manifest.json' });
      done.push({ id: 'combinations', status: c.states.combinations.allowed === null ? 'unknown' : 'known', evidence: c.states.combinations.source });
    }
    a.done = done;
    c.tests.commands = ['npm run contracts:check', 'npm run parity', ...(c.implementations.react.status === 'implemented' ? ['npm run test:code'] : []), ...(c.kind === 'draft' ? ['npm run draft-audit'] : [])];
    const sources = new Set(c.sources);
    if (c.states.combinations.source.startsWith('docs/contracts/sources')) sources.add('docs/contracts/sources/figma-variants.json');
    sources.add('docs/when-figma.json');
    if (c.implementations.react.status === 'implemented') sources.add('packages/react/index.d.ts');
    if (c.implementations.vue.status === 'implemented') sources.add('packages/vue/src');
    if (c.implementations.claudeDs.status !== 'absent') sources.add('claude-ds/status.json');
    if (c.migration.legacy.length) sources.add('docs/migration/legacy-inventory.csv');
    if (c.migration.nextMajor.length) sources.add('docs/migration/next-major.json');
    // Системные контракты набора (GOAL-7 Q4, 08.12): явные объявления + сквозные по фактам — scripts/system-contracts.mjs
    const sys = systemOf(c.identity.figmaName, c);
    if (sys.error) errors.push(sys.error);
    c.system = { contracts: sys.contracts, none: sys.none };
    sources.add('scripts/system-contracts.mjs');
    c.sources = [...sources];
    // версия = хеш содержимого без version / revised: меняется тогда и только тогда, когда меняется контракт
    const { version, revised, ...rest } = c;
    c.version = crypto.createHash('sha256').update(JSON.stringify(rest)).digest('hex').slice(0, 12);
  }

  // объявление для набора, которого нет в сборке, — устаревшая запись (сверка в обе стороны, L-103)
  const known = new Set(out.map((c) => c.identity.figmaName));
  for (const n of [...Object.keys(SYSTEM_DECLARED), ...Object.keys(SYSTEM_NONE)]) if (!known.has(n)) errors.push(`scripts/system-contracts.mjs: «${n}» — набора нет в сборке контрактов`);

  out.sort((a, b) => a.id.localeCompare(b.id));
  return { contracts: out, errors, date };
}

function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; } else if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (ch !== '\r') f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...r] = rows; return r.filter((x) => x.length > 1).map((x) => Object.fromEntries(h.map((k, i) => [k, x[i] ?? ''])));
}

// Чтение готовых контрактов (для потребителей: agent-tree, when-check, agent-docs, contract-build)
export function loadContracts(dir = path.join(ROOT, 'docs/contracts')) {
  const m = new Map();
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'schema.json' && x !== 'index.json').sort()) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); m.set(c.name, c); if (c.identity.figmaName !== c.name) m.set(c.identity.figmaName, c);
  }
  return m;
}
// «Когда использовать» / «Когда нет» из контракта: [use, not] или null (нет текста, платформа).
export function usageOf(contracts, name) {
  const c = contracts.get(name);
  if (!c || !c.intent.when || !c.intent.whenNot) return null;
  return [c.intent.when, c.intent.whenNot];
}

// Блок контракта в README компонента Claude DS (scripts/claude-ds.mjs при синхронизации; E2, 07.12): из JSON, не руками.
// «Когда / Когда нет» — только если в README нет своих строк (свои сверяет when-check). Сочетания — запрещённые пары и остаток.
const IMPL_RU = { implemented: 'есть', absent: 'нет', unknown: 'нет данных', 'not-applicable': 'не нужен' };
export function cdsContractBlock(c, readme) {
  const L = ['<!-- claude-ds:contract -->', `**Контракт:** \`docs/contracts/${c.id}.json\` (текст — \`docs/components/${c.id}.md\`). Статус в Figma: ${c.identity.status}.`];
  const own = /^\*\*Когда(?: использовать)?:\*\* /m.test(readme);
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  if (!own && c.intent.when && c.intent.whenNot) L.push('', `**Когда:** ${cap(c.intent.when)}`, '', `**Когда нет:** ${cap(c.intent.whenNot)}`);
  const k = c.states.combinations;
  if (c.properties.axes.length) {
    if (k.complete) L.push('', `**Сочетания осей:** матрица полная (${k.variants}) — любое сочетание допустимо.`);
    else if (Array.isArray(k.allowed)) {
      const pairs = k.forbiddenPairs.map((p) => Object.entries(p).map(([a, v]) => `${a}=${v}`).join(' × '));
      const other = k.forbiddenOther || [];
      L.push('', `**Сочетания осей:** ${k.variants} из ${k.full}. Не сочетаются: ${pairs.join('; ') || '—'}${other.length ? `; ещё нет вариантов: ${other.length > 8 ? `${other.length} (список — в контракте)` : other.join('; ')}` : ''}.`);
    } else L.push('', '**Сочетания осей:** нет данных (снимок Figma не снят) — брать только варианты из Figma.');
  }
  const I = c.implementations;
  L.push('', `**Реализации:** React — ${IMPL_RU[I.react.status] || I.react.status}; Vue — ${IMPL_RU[I.vue.status] || I.vue.status}; DSP Vue — ${IMPL_RU[I.dspVue.status] || I.dspVue.status}; Flutter — ${IMPL_RU[I.flutter.status] || I.flutter.status}.`);
  L.push('<!-- /claude-ds:contract -->');
  return L.join('\n');
}
export const cdsFolder = (n) => n.replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('');
