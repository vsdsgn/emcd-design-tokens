#!/usr/bin/env node
// Сравнение публичного API кода с эталоном текущего major (docs/LESSONS.md#l-081). Ничего не пишет, кроме режима --snapshot.
//   Эталон: docs/migration/api-snapshot.json — снимок до ломающих правок 03.12 (git 0e32f3f^). Снимается заново только при выпуске major.
//   API: React — экспорт, умолчания props (packages/react/src/index.js), props и допустимые значения из типов (packages/react/index.d.ts);
//        Vue — компоненты, props и умолчания (packages/vue/src/Ds*.vue); CSS — классы emcd-* (packages/styles/components.css).
//   Ломающее: компонент / prop / значение / класс пропал, умолчание сменилось. Новое (prop, значение, класс, компонент) — не ломает.
//   Ломающее, которого нет в очереди docs/migration/next-major.json (поле api), — ошибка, код 1. Из очереди — «в очереди next-major».
// Запуск: npm run api-diff · снимок: node scripts/api-diff.mjs --snapshot <git-rev> (только при выпуске major, вместе с очисткой очереди).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SNAP = 'docs/migration/api-snapshot.json';
const args = process.argv.slice(2);
const snapRev = args.includes('--snapshot') ? args[args.indexOf('--snapshot') + 1] : null;
const rootArg = args.includes('--root') ? path.resolve(args[args.indexOf('--root') + 1]) : ROOT; // для проверки на копии

// Источник файлов: рабочее дерево или git-ревизия
function source(rev) {
  if (!rev) {
    const rd = (p) => fs.readFileSync(path.join(rootArg, p), 'utf8');
    return { rd, vueFiles: fs.readdirSync(path.join(rootArg, 'packages/vue/src')).filter((f) => /^Ds\w+\.vue$/.test(f)) };
  }
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  return { rd: (p) => git('show', `${rev}:${p}`), vueFiles: git('ls-tree', '--name-only', `${rev}:packages/vue/src`).split('\n').filter((f) => /^Ds\w+\.vue$/.test(f)) };
}

const lit = (x) => { x = x.trim(); const m = x.match(/^'([^']*)'$/) || x.match(/^"([^"]*)"$/); return m ? m[1] : /^(true|false|-?\d+(\.\d+)?)$/.test(x) ? x : null; };

function model({ rd, vueFiles }) {
  const out = { react: {}, types: {}, vue: {}, css: [] };
  // React: экспорт и умолчания деструктуризации
  const src = rd('packages/react/src/index.js');
  for (const m of src.matchAll(/^export (?:const (\w+) = React\.forwardRef\(function \w+|function (\w+))\(\s*(\{[^}]*\})?/gm)) {
    const name = m[1] || m[2]; const d = {};
    if (m[3]) for (const x of m[3].slice(1, -1).matchAll(/(?:^|,)\s*(\w+)(?:\s*:\s*\w+)?(?:\s*=\s*('[^']*'|true|false|-?\d+|\[\]|\{\}|[^,]+))?(?=\s*(?:,|$))/g)) {
      if (x[1] === 'rest' || x[0].includes('...')) continue;
      d[x[1]] = x[2] == null ? null : (lit(x[2]) ?? x[2].trim());
    }
    out.react[name] = d;
  }
  // Типы: interface XProps — props и литеральные значения
  const dts = rd('packages/react/index.d.ts');
  for (const m of dts.matchAll(/^export interface (\w+)Props\b[^{]*\{([\s\S]*?)^\}/gm)) {
    const props = {};
    const body = m[2].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    for (const p of body.matchAll(/^\s{2}(\w+)\??:\s*([\s\S]*?);\s*$/gm)) {
      const parts = p[2].split('|').map((x) => lit(x));
      props[p[1]] = parts.every((x) => x !== null) ? parts.sort() : '*';
    }
    out.types[m[1]] = props;
  }
  // Vue: defineProps
  for (const f of vueFiles) {
    const t = rd(`packages/vue/src/${f}`); const o = {};
    const block = (t.match(/defineProps\(\{([\s\S]*?)\n\}\)/) || [])[1] || '';
    for (const x of block.matchAll(/^\s*(\w+):\s*(Boolean|String|Number|Array|Object|Function|\[[^\]]*\])\s*,/gm)) o[x[1]] = x[2] === 'Boolean' ? 'false' : null;
    for (const x of block.matchAll(/^\s*(\w+):\s*\{([^}]*)\}/gm)) {
      const d = x[2].match(/default:\s*('([^']*)'|true|false|-?\d+|undefined)/);
      o[x[1]] = d ? (d[1] === 'undefined' ? null : d[2] ?? d[1]) : /type:\s*Boolean/.test(x[2]) ? 'false' : null;
    }
    for (const x of t.matchAll(/defineModel\((?:'(\w+)'\s*,\s*)?(\{[^}]*\})?\)/g)) {
      const d = (x[2] || '').match(/default:\s*('([^']*)'|true|false|-?\d+)/);
      o[x[1] || 'modelValue'] = d ? (d[2] ?? d[1]) : /Boolean/.test(x[2] || '') ? 'false' : null;
    }
    out.vue[f.replace(/\.vue$/, '')] = o;
  }
  const css = rd('packages/styles/components.css').replace(/\/\*[\s\S]*?\*\//g, '');
  out.css = [...new Set([...css.matchAll(/\.(emcd-[\w-]+)/g)].map((m) => m[1]))].sort();
  return out;
}

if (snapRev) {
  const snap = { about: `Эталон публичного API текущего major: git ${snapRev}. Снимать заново только при выпуске major (node scripts/api-diff.mjs --snapshot <rev>).`, rev: snapRev, ...model(source(snapRev)) };
  fs.writeFileSync(path.join(ROOT, SNAP), JSON.stringify(snap, null, 1) + '\n');
  console.log(`api-diff: снимок ${SNAP} ← ${snapRev}: React ${Object.keys(snap.react).length}, типы ${Object.keys(snap.types).length}, Vue ${Object.keys(snap.vue).length}, классов ${snap.css.length}`);
  process.exit(0);
}

const old = JSON.parse(fs.readFileSync(path.join(ROOT, SNAP), 'utf8'));
const cur = model(source(null));
const NEXT = JSON.parse(fs.readFileSync(path.join(rootArg, 'docs/migration/next-major.json'), 'utf8'));
const queued = new Map();
for (const it of NEXT.items) for (const k of it.api || []) queued.set(k, it.id);

const breaking = []; let added = 0;
const brk = (subject, msg) => breaking.push({ subject, msg });
const show = (v) => (v === null || v === undefined ? '—' : JSON.stringify(v));
for (const [c, d] of Object.entries(old.react)) {
  if (!(c in cur.react)) { brk(c, `React ${c}: экспорт пропал`); continue; }
  for (const [p, v] of Object.entries(d)) {
    if (!(p in cur.react[c])) { if (!(old.types[c] && p in old.types[c] && cur.types[c] && p in cur.types[c])) brk(`${c}.${p}`, `React ${c}.${p}: prop пропал`); continue; }
    if (cur.react[c][p] !== v) brk(`${c}.${p}`, `React ${c}.${p}: умолчание ${show(v)} → ${show(cur.react[c][p])}`);
  }
  added += Object.keys(cur.react[c]).filter((p) => !(p in d)).length;
}
added += Object.keys(cur.react).filter((c) => !(c in old.react)).length;
for (const [c, props] of Object.entries(old.types)) {
  if (!cur.types[c]) { brk(c, `Типы ${c}Props: интерфейс пропал`); continue; }
  for (const [p, vals] of Object.entries(props)) {
    const now = cur.types[c][p];
    if (now === undefined) { brk(`${c}.${p}`, `Типы ${c}Props.${p}: prop пропал`); continue; }
    if (vals === '*' || now === '*') continue;
    const gone = vals.filter((x) => !now.includes(x));
    if (gone.length) brk(`${c}.${p}`, `Типы ${c}Props.${p}: значения пропали — ${gone.join(', ')}`);
    added += now.filter((x) => !vals.includes(x)).length;
  }
}
for (const [c, d] of Object.entries(old.vue)) {
  if (!cur.vue[c]) { brk(c, `Vue ${c}: компонент пропал`); continue; }
  for (const [p, v] of Object.entries(d)) {
    if (!(p in cur.vue[c])) { brk(`${c}.${p}`, `Vue ${c}.${p}: prop пропал`); continue; }
    if (cur.vue[c][p] !== v) brk(`${c}.${p}`, `Vue ${c}.${p}: умолчание ${show(v)} → ${show(cur.vue[c][p])}`);
  }
  added += Object.keys(cur.vue[c]).filter((p) => !(p in d)).length;
}
for (const k of old.css) if (!cur.css.includes(k)) brk('.' + k, `CSS .${k}: класс пропал`);
added += cur.css.filter((k) => !old.css.includes(k)).length;

const inQueue = breaking.filter((b) => queued.has(b.subject));
const errors = breaking.filter((b) => !queued.has(b.subject));
for (const b of inQueue) console.log(`  ⏳ в очереди next-major ${queued.get(b.subject)}: ${b.msg}`);
for (const b of errors) console.log(`✗ ${b.msg} — нет в docs/migration/next-major.json (вернуть прежнее или поставить в очередь с путём миграции)`);
console.log(`api-diff (эталон ${old.rev}): ломающих ${breaking.length} — в очереди ${inQueue.length}, ошибок ${errors.length}; новое (не ломает): ${added}`);
process.exit(errors.length ? 1 : 0);
