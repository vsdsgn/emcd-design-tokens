// E4 (GOAL-6, 08.12): сквозная сверка цепочки Figma → tokens/ → build/ → манифест → docs/contracts → docs/components → код → Claude DS → агентный слой.
// Каждая сверка — в обе стороны; данных нет — ошибка, а не пропуск. См. docs/LESSONS.md#l-103, #l-107, #l-092.
// Запуск: node scripts/chain-check.mjs [--json]   (входит в npm run contracts:check)
//
// Звенья и коды ошибок:
//   FIGMA    figma/foundations-snapshot.json (чтение Foundations плагином) ↔ figma/export-*.json: число, хеш имён и значений по коллекциям.
//            Расхождение = экспорт устарел после Publish (или снимок устарел) — переснять обоими чтениями.
//   TOKENS   export-*.json ↔ tokens/**: каждая переменная в каждом режиме есть в DTCG-файле слоя, лишних листьев нет (npm run convert).
//   BUILD    tokens/** ↔ build/css: у каждого токена есть CSS-переменная --<путь>, у каждой переменной build/css есть токен
//            (кроме BUILD_ONLY с причиной); tokens/** (не примитивы) ↔ build/json (Flutter): camelCase-ключ в каждом файле и наоборот.
//   SYNTAX   code syntax Figma (правило + исключения снимка) = имя в коде: WEB = var(--<CSS-переменная build>), iOS / ANDROID = ключ Flutter JSON;
//            у примитивов iOS / ANDROID пусты. Исключение снимка, не совпавшее с кодом, — ошибка.
//   CODE     каждая var(--x) в коде (packages/styles, packages/react, packages/vue, claude-ds/components/*/style.css, claude-ds/bundle)
//            определена в build/css или в самом коде; запасное значение var(--x, 6px) не спасает — токена нет, значит ошибка.
//            Локальная переменная кода не переопределяет токен build/css (тень токена).
//   ORPHAN   CSS-переменная, объявленная в коде, нигде не читается (мёртвое объявление).
//   SETS     наборы docs/ds-manifest.json ↔ docs/contracts/*.json и index.json (кроме «_…» без Status — приватные части, не публикуются);
//            статус контракта = статус набора; у контракта есть docs/components/<id>.md.
//   IMPL     implementations.react / vue контракта = наличие кода (экспорт packages/react/src/index.js, файл packages/vue/src/Ds*.vue);
//            props контракта есть в коде (index.d.ts / defineProps); компонент кода без контракта — ошибка (кроме MERGED / HELPERS).
//   CDS      claude-ds/status.json = статус контракта (template → draft); implementations.claudeDs = status.json; папка Claude DS ↔ контракт;
//            компоненты claude-ds/bundle = экспорты React.
//   CTOKEN   токены контракта (tokens.layers, из манифеста Figma) есть среди переменных Foundations.
//   DOCREF   `путь/токена` в docs/components/*.md, README Claude DS и docs/agent-brief-ds2.md — переменная, группа переменных, иконка или
//            имя из NON_TOKEN; иначе ошибка.
//   DEPRECATED (отчёт, не ошибка) — deprecated-переменные Figma в коде, образцах (claude-ds/components/*/preview.html, demo/), документах
//            и привязках компонентов; deprecated-компоненты в образцах.
// docs/chain-baseline.json: accepted — { match: начало строки ошибки, reason, until: ГГГГ-ММ-ДД, e: E-NNN }; просроченная или
// несработавшая строка — ошибка.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = (f) => path.join(ROOT, f);
const ex = (f) => fs.existsSync(P(f));
const rd = (f) => fs.readFileSync(P(f), 'utf8');
const rj = (f) => JSON.parse(rd(f));
const ls = (d) => (ex(d) ? fs.readdirSync(P(d)) : []);
const asJson = process.argv.includes('--json');

const errors = [];
const report = { deprecated: [], layers: [], notes: [] };
const err = (code, msg) => errors.push(`${code} ${msg}`);
const need = (f) => { if (!ex(f)) { err('MISSING', `${f}: файла нет — звено цепочки без данных`); return false; } return true; };
const djb2 = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); };
const round = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
const kebabPath = (p) => p.replace(/\//g, '-');
// Style Dictionary name/camel (lodash camelCase): слова — буквы / цифры между разделителями. Проверено на 494 ключах build/json.
const camel = (p) => p.split(/[^a-zA-Z0-9]+/).filter(Boolean).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w.toLowerCase())).join('');
const pascal = (s) => s.replace(/ · deprecated$/i, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

// Слои Figma → tokens/ (как scripts/figma-to-dtcg.mjs)
const LAYERS = { PC: ['primitives', () => 'color', ''], PS: ['primitives', () => 'scale', ''], B: ['brand', (m) => slug(m), 'brand/'],
  T: ['theme', (m) => slug(m), ''], PL: ['platform', (m) => slug(m), ''], VP: ['viewport', (m) => slug(m), ''], ST: ['style', (m) => slug(m), ''], SC: ['surface', (m) => slug(m), ''] };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
// Переменные build/css, которых нет в Figma (собирает scripts/build.mjs): имя → причина.
const BUILD_ONLY = { '--font-features-ui': 'OpenType-фичи шрифта (build/css/type-features.css), в Figma переменной нет — свойство текстового стиля' };
// Слитые наборы: код → набор Figma (как scripts/parity.mjs). HELPERS — экспорты кода, которые не компоненты набора.
const MERGED = { Coin: 'Avatar', CoinStack: 'AvatarGroup', Counter: 'Badge', LegendSwatch: 'Marker', Spinner: 'ProgressCircle', PeriodGrid: 'PeriodGridDesktop' };
const ARCHIVED = { TabBarDeprecated: 'Tab bar · deprecated' };
// Не токены, хотя начинаются как токен: иллюстрации и наборы иконок (Illustrations / Icons).
// Объявления-якоря: класс без своих правил должен быть в components.css (tests/code/ssr.mjs), переменная никем не читается — так задумано.
const ANCHOR = { '--marker': 'якорь класса-модификатора без правил (Stepper vertical Type, Account widget Main / Mining) — tests/code проверяет наличие класса' };
const NON_TOKEN = { 'status/pending': 'иллюстрация Status (Illustrations)' };

// ── 1. FIGMA: снимок ↔ export-*.json
const snapF = 'figma/foundations-snapshot.json';
const exportFiles = ls('figma').filter((f) => /^export-\d+\.json$/.test(f)).sort();
if (!exportFiles.length) err('MISSING', 'figma/export-*.json: экспорта Foundations нет');
const collections = exportFiles.flatMap((f) => rj(`figma/${f}`));
const vars = []; // { coll, name, type, modes, values, path }
for (const c of collections) {
  const L = LAYERS[c.c];
  if (!L) { err('FIGMA', `коллекция ${c.c} в экспорте не известна цепочке (LAYERS)`); continue; }
  for (const [name, type, values] of c.v) vars.push({ coll: c.c, name, type, modes: c.m, values, path: L[2] + name });
}
const varByPath = new Map(vars.map((v) => [v.path, v]));
const varByKey = new Map(vars.map((v) => [`${v.coll}:${v.name}`, v]));
let snap = null;
if (need(snapF)) {
  snap = rj(snapF);
  const seen = new Set();
  for (const c of collections) {
    const s = snap.collections?.[c.c];
    seen.add(c.c);
    if (!s) { err('FIGMA', `${c.c}: коллекции нет в снимке ${snapF}`); continue; }
    const names = djb2(c.v.map((r) => r[0]).sort().join('\n'));
    const values = djb2(c.v.map((r) => JSON.stringify([r[0], r[1], Array.isArray(r[2]) ? r[2].map(round) : round(r[2])])).sort().join('\n'));
    if (s.count !== c.v.length) err('FIGMA', `${c.c} (${s.name}): в Figma ${s.count} переменных, в экспорте ${c.v.length} — переэкспортировать Foundations`);
    else if (s.names !== names) err('FIGMA', `${c.c} (${s.name}): имена переменных в экспорте ≠ Figma (хеш ${names} ≠ ${s.names}) — переэкспортировать`);
    if (s.values !== values) err('FIGMA', `${c.c} (${s.name}): значения в экспорте ≠ Figma (хеш ${values} ≠ ${s.values}) — переэкспортировать Foundations после Publish`);
  }
  for (const k of Object.keys(snap.collections || {})) if (!seen.has(k)) err('FIGMA', `${k}: в снимке Figma есть, в экспорте нет`);
}

// ── 2. TOKENS: export ↔ tokens/**
const tokenLeaves = new Map(); // файл → Set(путь)
const walk = (o, p, out) => {
  if (!o || typeof o !== 'object') return;
  if ('$value' in o) { out.add(p.join('/')); return; }
  for (const k of Object.keys(o)) if (!k.startsWith('$')) walk(o[k], [...p, k], out);
};
for (const d of ls('tokens')) for (const f of ls(`tokens/${d}`)) { const s = new Set(); walk(rj(`tokens/${d}/${f}`), [], s); tokenLeaves.set(`${d}/${f}`, s); }
if (!tokenLeaves.size) err('MISSING', 'tokens/: токенов нет — npm run convert');
const expected = new Map(); // файл → Set(путь)
for (const v of vars) {
  const [dir, file] = LAYERS[v.coll];
  for (const m of v.modes) { const k = `${dir}/${file(m)}.json`; if (!expected.has(k)) expected.set(k, new Set()); expected.get(k).add(v.path); }
}
for (const [f, want] of expected) {
  const have = tokenLeaves.get(f);
  if (!have) { err('TOKENS', `tokens/${f}: файла нет (режим Figma без DTCG) — npm run convert`); continue; }
  for (const p of want) if (!have.has(p)) err('TOKENS', `tokens/${f}: нет ${p} (есть в Figma) — npm run convert`);
  for (const p of have) if (!want.has(p)) err('TOKENS', `tokens/${f}: лишний ${p} (в Figma нет) — npm run convert`);
}
for (const f of tokenLeaves.keys()) if (!expected.has(f)) err('TOKENS', `tokens/${f}: режима нет в Figma — npm run convert`);
const allTokens = new Set([...tokenLeaves.values()].flatMap((s) => [...s]));

// ── 3. BUILD: tokens ↔ build/css, tokens ↔ build/json
const buildCss = new Map(); // --var → Set(файл)
for (const f of ls('build/css').filter((x) => x.endsWith('.css'))) {
  for (const m of rd(`build/css/${f}`).matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)) { if (!buildCss.has(m[1])) buildCss.set(m[1], new Set()); buildCss.get(m[1]).add(f); }
}
if (!buildCss.size) err('MISSING', 'build/css: переменных нет — npm run build');
const cssOfToken = new Map([...allTokens].map((t) => [`--${kebabPath(t)}`, t]));
for (const [cssVar, t] of cssOfToken) if (!buildCss.has(cssVar)) err('BUILD', `${t}: в build/css нет ${cssVar} — npm run build`);
for (const [cssVar, files] of buildCss) if (!cssOfToken.has(cssVar) && !BUILD_ONLY[cssVar]) err('BUILD', `${cssVar} (${[...files][0]}): в build/css есть, токена / переменной Figma нет`);
for (const k of Object.keys(BUILD_ONLY)) if (!buildCss.has(k)) err('BUILD', `BUILD_ONLY ${k}: в build/css больше нет — убрать из scripts/chain-check.mjs`);
// По режиму (E-465): объединение файлов прячет переменную, пропавшую в одном режиме (тема dark, бренд). См. docs/LESSONS.md#l-113
// tokens/<коллекция>/<режим>.json ↔ build/css/<коллекция>-<режим>.css — те же переменные; сводные файлы (primitives.css,
// surface-context.css, viewport.css) — каждая переменная коллекции определена столько раз, сколько режимов.
const cssDefCount = (f) => { const m = new Map(); for (const x of rd(`build/css/${f}`).matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)) m.set(x[1], (m.get(x[1]) || 0) + 1); return m; };
const AGG = { primitives: ['primitives.css', 'once'], surface: ['surface-context.css', 'modes'], viewport: ['viewport.css', 'modes'] };
const byDir = new Map(); // коллекция → [[режим, Set(путь)]]
for (const [f, leaves] of tokenLeaves) { const [d, m] = f.split('/'); if (!byDir.has(d)) byDir.set(d, []); byDir.get(d).push([m.replace(/\.json$/, ''), leaves]); }
for (const [d, modes] of byDir) {
  for (const [m, leaves] of modes) {
    const f = `${d}-${m}.css`;
    if (!ex(`build/css/${f}`)) { if (!AGG[d]) err('BUILD', `tokens/${d}/${m}.json: файла build/css/${f} нет — npm run build`); continue; }
    const have = cssDefCount(f);
    for (const t of leaves) if (!have.has(`--${kebabPath(t)}`)) err('BUILD', `${d}/${m}: в build/css/${f} нет --${kebabPath(t)} (в tokens/${d}/${m}.json есть) — npm run build`);
    const want = new Set([...leaves].map((t) => `--${kebabPath(t)}`));
    for (const v of have.keys()) if (!want.has(v) && !BUILD_ONLY[v]) err('BUILD', `${d}/${m}: в build/css/${f} лишняя ${v} (в tokens/${d}/${m}.json нет)`);
  }
  if (!AGG[d] || !ex(`build/css/${AGG[d][0]}`)) continue;
  const [f, kind] = AGG[d]; const have = cssDefCount(f);
  const need = new Map(); for (const [, leaves] of modes) for (const t of leaves) need.set(`--${kebabPath(t)}`, (need.get(`--${kebabPath(t)}`) || 0) + 1);
  for (const [v, n] of need) { const want = kind === 'once' ? 1 : n; const got = have.get(v) || 0; if (got < want) err('BUILD', `${d}: в build/css/${f} ${v} определена ${got} раз из ${want} (режимов ${modes.length}) — npm run build`); }
}
const jsonFiles = ls('build/json').filter((f) => f.endsWith('.json') && f !== 'perf-tiers.json');
if (!jsonFiles.length) err('MISSING', 'build/json: Flutter JSON нет — npm run build');
const nativeVars = vars.filter((v) => v.coll !== 'PC' && v.coll !== 'PS');
const jsonKeys = new Map();
for (const f of jsonFiles) jsonKeys.set(f, new Set(Object.keys(rj(`build/json/${f}`))));
const keyOfVar = new Map(nativeVars.map((v) => [camel(v.path), v]));
for (const [k, v] of keyOfVar) {
  const miss = [...jsonKeys].filter(([, keys]) => !keys.has(k)).map(([f]) => f);
  if (miss.length) err('BUILD', `${v.coll}:${v.name}: ключа ${k} нет в Flutter JSON (${miss.length} из ${jsonKeys.size} файлов build/json)`);
}
for (const [f, keys] of jsonKeys) for (const k of keys) if (!keyOfVar.has(k)) err('BUILD', `build/json/${f}: ключ ${k} без переменной Figma`);

// ── 4. SYNTAX: code syntax Figma = имена кода
if (snap) {
  const exc = snap.codeSyntax?.exceptions || {};
  for (const k of Object.keys(exc)) if (!varByKey.has(k)) err('SYNTAX', `${k}: исключение code syntax в снимке, переменной в Figma нет`);
  for (const v of vars) {
    const key = `${v.coll}:${v.name}`;
    const prim = v.coll === 'PC' || v.coll === 'PS';
    const cs = exc[key] || { WEB: `var(--${kebabPath(v.path)})`, iOS: prim ? '' : camel(v.path), ANDROID: prim ? '' : camel(v.path) };
    const web = cs.WEB.match(/^var\((--[\w-]+)\)$/);
    if (!web) err('SYNTAX', `${key}: code syntax WEB «${cs.WEB}» — не var(--…)`);
    else if (!buildCss.has(web[1])) err('SYNTAX', `${key}: WEB ${cs.WEB} — в build/css такой переменной нет (код: --${kebabPath(v.path)})`);
    else if (cssOfToken.get(web[1]) !== v.path) err('SYNTAX', `${key}: WEB ${cs.WEB} ведёт на токен ${cssOfToken.get(web[1]) || '—'}, а не на ${v.path}`);
    for (const os of ['iOS', 'ANDROID']) {
      if (prim) { if (cs[os]) err('SYNTAX', `${key}: у примитива ${os} «${cs[os]}», а примитивы во Flutter JSON не выходят`); continue; }
      if (!cs[os]) err('SYNTAX', `${key}: ${os} пуст — Dev Mode без имени для натива`);
      else if (cs[os] !== camel(v.path)) err('SYNTAX', `${key}: ${os} «${cs[os]}» ≠ ключ Flutter JSON «${camel(v.path)}»`);
    }
  }
}
const deprecatedVars = new Map((snap?.deprecated || []).map((k) => [k, varByKey.get(k)]));
for (const [k, v] of deprecatedVars) if (!v) err('FIGMA', `${k}: в снимке deprecated, переменной в экспорте нет`);
const deprecatedCss = new Map([...deprecatedVars].filter(([, v]) => v).map(([k, v]) => [`--${kebabPath(v.path)}`, k]));
const deprecatedName = new Map([...deprecatedVars].filter(([, v]) => v).flatMap(([k, v]) => [[v.name, k], [v.path, k]]));

// ── 5. CODE / ORPHAN: CSS-переменные кода
const codeFiles = [
  'packages/styles/components.css', 'packages/react/src/index.js',
  ...ls('packages/vue/src').filter((f) => /\.(vue|js)$/.test(f)).map((f) => `packages/vue/src/${f}`),
  ...ls('claude-ds/components').map((d) => `claude-ds/components/${d}/style.css`).filter(ex),
  ...(ex('claude-ds/bundle/bundle.js') ? ['claude-ds/bundle/bundle.js'] : []),
];
for (const f of ['packages/styles/components.css', 'packages/react/src/index.js', 'claude-ds/bundle/bundle.js']) need(f);
const localDef = new Map(); const used = new Map();
const add = (M, k, f) => { if (!M.has(k)) M.set(k, new Set()); M.get(k).add(f); };
for (const f of codeFiles) {
  const t = rd(f);
  for (const m of t.matchAll(/(?<![\w-])(--[\w][\w-]*)\s*:/g)) add(localDef, m[1], f);
  for (const m of t.matchAll(/["'`](--[\w][\w-]*)["'`]/g)) add(localDef, m[1], f); // style={{ '--x': … }}, setProperty('--x', …)
  for (const m of t.matchAll(/var\(\s*(--[\w][\w-]*)/g)) add(used, m[1], f);
}
const where = (s) => { const a = [...s]; return a.slice(0, 2).join(', ') + (a.length > 2 ? ` +${a.length - 2}` : ''); };
for (const [v, files] of used) {
  if (buildCss.has(v) || localDef.has(v)) continue;
  err('CODE', `${v}: используется в коде (${where(files)}), не определена ни в build/css, ни в коде — токена нет, запасное значение скрывает ошибку`);
}
for (const [v, files] of localDef) {
  if (buildCss.has(v)) err('CODE', `${v}: код переопределяет токен build/css (${where(files)}) — значение должно идти из Foundations`);
  else if (!used.has(v) && !ANCHOR[v]) err('ORPHAN', `${v}: объявлена в коде (${where(files)}), нигде не читается`);
}
for (const k of Object.keys(ANCHOR)) if (!localDef.has(k)) err('ORPHAN', `ANCHOR ${k}: в коде больше нет — убрать из scripts/chain-check.mjs`);
for (const [v, files] of used) if (deprecatedCss.has(v)) report.deprecated.push(`код: ${v} (${deprecatedCss.get(v)}) — ${where(files)}`);

// Слои (z-index) в коде числами, а не токенами layer/* (sticky 100 · dropdown 1000 · overlay 1100 · modal 1200 · toast 1300 · tooltip 1400):
// отчёт для перевода шкалы одним пакетом (E-418); локальные 1–2 внутри компонента — не слои страницы, не считаются.
for (const d of ls('claude-ds/components')) {
  const f = `claude-ds/components/${d}/style.css`; if (!ex(f)) continue;
  const css = rd(f);
  const raw = [...css.matchAll(/z-index:\s*(\d+)/g)].map((m) => +m[1]).filter((n) => n >= 10);
  if (!raw.length) continue;
  // NM-24 (08.12): число допустимо до major, только если рядом есть путь на токен — `:where(.emcd-fit) … { z-index: var(--layer-*) }`. См. docs/LESSONS.md#l-111
  const optIn = /:where\(\.emcd-fit\)[^{]*\{[^}]*z-index:\s*var\(--layer-[a-z]+/.test(css);
  if (!optIn) err('LAYERS', `${d}: z-index ${[...new Set(raw)].join(', ')} числом без перехода на layer/* под emcd-fit (NM-24, E-418)`);
  report.layers.push(`${d}: z-index ${[...new Set(raw)].join(', ')}${optIn ? ' → layer/* под emcd-fit' : ''}`);
}

// ── 6. SETS: манифест ↔ контракты ↔ md
const manifest = need('docs/ds-manifest.json') ? rj('docs/ds-manifest.json') : { pages: [] };
const sets = manifest.pages.flatMap((p) => p.sets.map((s) => ({ ...s, page: p.page })));
const index = need('docs/contracts/index.json') ? rj('docs/contracts/index.json') : { contracts: [] };
const contracts = new Map();
for (const f of ls('docs/contracts').filter((x) => x.endsWith('.json') && !['index.json', 'schema.json'].includes(x))) {
  const c = rj(`docs/contracts/${f}`); contracts.set(c.id, c);
  if (`${c.id}.json` !== f) err('SETS', `docs/contracts/${f}: id «${c.id}» не равен имени файла`);
}
const byFigma = new Map([...contracts.values()].map((c) => [c.identity?.figmaName, c]));
const indexIds = new Set(index.contracts.map((c) => c.id));
for (const id of contracts.keys()) if (!indexIds.has(id)) err('SETS', `${id}: контракт есть, в docs/contracts/index.json нет`);
for (const c of index.contracts) {
  if (!contracts.has(c.id)) err('SETS', `${c.id}: в index.json есть, файла docs/contracts/${c.file} нет`);
  else if (contracts.get(c.id).version !== c.version) err('SETS', `${c.id}: версия в index.json ${c.version} ≠ контракт ${contracts.get(c.id).version} — npm run contracts`);
}
const privateNoStatus = [];
for (const s of sets) {
  const c = byFigma.get(s.name);
  if (!c) {
    if (s.name.startsWith('_') && s.status == null) { privateNoStatus.push(s.name); continue; }
    err('SETS', `«${s.name}» (${s.status || 'без Status'}): набор в манифесте, контракта docs/contracts/*.json нет`);
    continue;
  }
  if ((c.identity.status || null) !== (s.status || null)) err('SETS', `«${s.name}»: статус контракта «${c.identity.status}» ≠ Figma «${s.status}» — npm run contracts`);
  const md = index.contracts.find((x) => x.id === c.id)?.md;
  if (md === undefined) err('SETS', `${c.id}: в index.json нет поля md`);
  else if (md && !ex(md)) err('SETS', `${c.id}: нет ${md} — npm run contracts`);
  else if (!md && !['platform', 'template'].includes(c.kind)) err('SETS', `${c.id} (${c.kind}): md нет, а он нужен всем, кроме platform / template`);
}
if (privateNoStatus.length) report.notes.push(`приватные наборы «_…» без Status (части других наборов, контракт не нужен): ${privateNoStatus.join(', ')}`);
const setNames = new Set(sets.map((s) => s.name));
for (const c of contracts.values()) if (!setNames.has(c.identity?.figmaName)) err('SETS', `${c.id}: контракт есть, набора «${c.identity?.figmaName}» в манифесте нет`);

// ── 7. IMPL: контракт ↔ React / Vue
const reactSrc = ex('packages/react/src/index.js') ? rd('packages/react/src/index.js') : '';
const reactExports = new Set([...reactSrc.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]));
const dts = ex('packages/react/index.d.ts') ? rd('packages/react/index.d.ts') : '';
const vueFiles = new Set(ls('packages/vue/src').filter((f) => f.endsWith('.vue')).map((f) => f.slice(0, -4)));
const isComp = (n) => /^[A-Z]/.test(n);
const contractByCode = new Map();
for (const c of contracts.values()) {
  const I = c.implementations || {};
  const Pn = pascal(c.name);
  for (const [fw, has, name] of [['react', reactExports.has(Pn), Pn], ['vue', vueFiles.has(`Ds${Pn}`), `Ds${Pn}`]]) {
    const st = I[fw]?.status;
    if (!st) { err('IMPL', `${c.id}: implementations.${fw} без статуса`); continue; }
    if (has && st !== 'implemented') err('IMPL', `${c.id}: ${fw} «${st}», а ${name} в коде есть — npm run contracts`);
    if (!has && st === 'implemented') err('IMPL', `${c.id}: ${fw} «implemented», а ${name} в коде нет`);
    if (has) contractByCode.set(`${fw}:${name}`, c.id);
  }
  if (I.react?.status === 'implemented') {
    const iface = dts.match(new RegExp(`(?:interface|type) ${Pn}Props\\b[^{]*\\{([\\s\\S]*?)\\n\\}`));
    for (const p of I.react.props || []) if (!iface || !new RegExp(`\\b${p}\\??\\s*:`).test(iface[1])) err('IMPL', `${c.id}: prop React «${p}» из контракта нет в index.d.ts (${Pn}Props)`);
  }
  if (I.vue?.status === 'implemented' && ex(`packages/vue/src/Ds${Pn}.vue`)) {
    const src = rd(`packages/vue/src/Ds${Pn}.vue`);
    for (const p of I.vue.props || []) if (!new RegExp(`\\b${p}\\b`).test(src)) err('IMPL', `${c.id}: prop Vue «${p}» из контракта нет в Ds${Pn}.vue`);
  }
}
const contractPascal = new Set([...contracts.values()].map((c) => pascal(c.name)));
// Компоненты кода без своего набора Figma: имя → чей частью являются.
const CODE_PARTS = { RadioGroup: 'Radio (группа радиокнопок)', Icon: 'Icons (обёртка иконок)', Table: 'Table row / cell / header cell (паттерн)', SidebarNavItem: 'Sidebar (пункт навигации)' };
const freeComp = (n) => !contractPascal.has(n) && !MERGED[n] && !ARCHIVED[n];
for (const n of [...reactExports].filter(isComp)) if (freeComp(n) && !CODE_PARTS[n]) err('IMPL', `React ${n}: компонент кода без контракта и без записи в CODE_PARTS`);
for (const f of vueFiles) { const n = f.replace(/^Ds/, ''); if (freeComp(n) && !CODE_PARTS[n]) err('IMPL', `Vue ${f}: компонент кода без контракта и без записи в CODE_PARTS`); }
for (const n of Object.keys(CODE_PARTS)) if (!reactExports.has(n) && !vueFiles.has(`Ds${n}`)) err('IMPL', `CODE_PARTS ${n}: в коде больше нет — убрать из scripts/chain-check.mjs`);
for (const n of Object.keys(MERGED)) if (reactExports.has(n) && !contractPascal.has(MERGED[n])) err('IMPL', `${n}: слит с набором ${MERGED[n]}, контракта ${MERGED[n]} нет`);

// ── 8. CDS: Claude DS
const status = need('claude-ds/status.json') ? rj('claude-ds/status.json').components : {};
// Опубликованный Claude DS: claude-ds/live-snapshot.json (Artifact list, только чтение). Карточки базы артефакта без папки в репо — тоже карточки.
const live = need('claude-ds/live-snapshot.json') ? rj('claude-ds/live-snapshot.json') : null;
const liveCards = new Set(live?.components || []);
// Карточки без набора Figma (статуса в status.json нет, claude-ds.mjs ставит draft): имя → причина.
const NO_SET = { Cover: 'обложка артефакта', Icon: 'обёртка иконок (Icons), не набор Components', Table: 'паттерн из Table row / cell / header cell (patterns), не набор' };
if (live) {
  const sha = (f) => (ex(f) ? createHash('sha256').update(fs.readFileSync(P(f))).digest('hex').slice(0, 32) : null);
  if (sha('claude-ds/bundle/bundle.js') !== live.bundleJs) err('CDS', `claude-ds/bundle/bundle.js ≠ опубликованному (снимок ${live.snapshot}) — «обнови Claude DS» и переснять claude-ds/live-snapshot.json`);
  if (sha('claude-ds/bundle/index.d.ts') !== live.indexDts) err('CDS', `claude-ds/bundle/index.d.ts ≠ опубликованному (снимок ${live.snapshot}) — «обнови Claude DS»`);
  for (const d of ls('claude-ds/components')) if (!liveCards.has(d)) err('CDS', `${d}: папка в claude-ds/components есть, в опубликованном Claude DS карточки нет — «обнови Claude DS»`);
  for (const n of liveCards) if (!status[n] && !NO_SET[n]) err('CDS', `${n}: карточка в опубликованном Claude DS без статуса и без набора Figma (идёт как draft) — убрать при синхронизации или завести набор`);
  for (const n of Object.keys(status)) if (!liveCards.has(n) && !ex(`claude-ds/components/${n}`)) err('CDS', `${n}: статус в claude-ds/status.json есть, карточки нет ни в репо, ни в опубликованном Claude DS`);
}
const contractOfPascal = new Map([...contracts.values()].map((c) => [pascal(c.name), c]));
for (const [n, st] of Object.entries(status)) {
  if (ARCHIVED[n]) { if (st !== 'deprecated') err('CDS', `${n}: набор в архиве Figma — в status.json только deprecated`); continue; }
  const c = contractOfPascal.get(n) || contractOfPascal.get(MERGED[n]);
  if (!c && NO_SET[n]) { if (!['beta', 'stable'].includes(st)) err('CDS', `${n}: карточка без набора Figma (${NO_SET[n]}) — статус beta / stable, иначе агент не берёт её в концепт (E-469)`); continue; }
  if (!c) { err('CDS', `${n}: в claude-ds/status.json есть, контракта нет`); continue; }
  const want = c.identity.status === 'template' ? 'draft' : c.identity.status;
  if (st !== want) err('CDS', `${n}: status.json «${st}» ≠ контракт ${c.id} «${c.identity.status}»${MERGED[n] ? ` (слит с ${MERGED[n]})` : ''}`);
}
for (const c of contracts.values()) {
  const cds = c.implementations?.claudeDs;
  const Pn = pascal(c.name);
  if (!cds) { err('CDS', `${c.id}: implementations.claudeDs нет`); continue; }
  if (status[Pn] && cds.status !== status[Pn]) err('CDS', `${c.id}: implementations.claudeDs «${cds.status}» ≠ status.json «${status[Pn]}» — npm run contracts`);
  if (cds.status === 'absent' && ex(`claude-ds/components/${Pn}`)) err('CDS', `${c.id}: claudeDs «absent», а папка claude-ds/components/${Pn} есть`);
  if (cds.status !== 'absent' && !ex(cds.folder || `claude-ds/components/${Pn}`) && !liveCards.has(Pn)) err('CDS', `${c.id}: claudeDs «${cds.status}», а карточки ${Pn} нет ни в claude-ds/components, ни в опубликованном Claude DS`);
  if (cds.status === 'unknown') err('CDS', `${c.id}: папка Claude DS есть, статуса в status.json нет (карточка уйдёт как draft)`);
}
for (const d of ls('claude-ds/components')) {
  if (!ex(`claude-ds/components/${d}/README.md`)) continue;
  if (!contractOfPascal.has(d) && !MERGED[d] && !ARCHIVED[d] && !status[d] && !NO_SET[d]) err('CDS', `${d}: папка Claude DS без контракта, статуса и причины (NO_SET)`);
}
if (ex('claude-ds/bundle/bundle.js')) {
  const head = rd('claude-ds/bundle/bundle.js').match(/@ds-bundle: (\{.*?\}) \*\//);
  if (!head) err('CDS', 'claude-ds/bundle/bundle.js: нет заголовка @ds-bundle — npm run claude-ds');
  else {
    const names = JSON.parse(head[1]).components.map((c) => c.name);
    for (const n of names) if (!reactExports.has(n)) err('CDS', `bundle: компонент ${n} есть в Claude DS, экспорта React нет — npm run claude-ds`);
    for (const n of [...reactExports].filter((x) => isComp(x) && status[x] !== undefined)) if (!names.includes(n)) err('CDS', `bundle: ${n} есть в React и status.json, в бандле Claude DS нет — npm run claude-ds`);
  }
}

// ── 9. CTOKEN / DEPRECATED: токены контрактов (привязки Figma)
const figmaNames = new Set(vars.flatMap((v) => [v.name, v.path]));
for (const c of contracts.values()) {
  for (const list of Object.values(c.tokens?.layers || {})) for (const t of list) {
    const name = t.slice(t.indexOf(':') + 1);
    if (!figmaNames.has(name)) err('CTOKEN', `${c.id}: токен ${name} (привязка в Figma) — переменной в Foundations нет`);
  }
}
for (const s of [...sets, ...(manifest.bases || []).flatMap((p) => p.sets.map((x) => ({ ...x, tokens: { base: x.tokens } })))]) {
  const dep = new Set();
  for (const list of Object.values(s.tokens || {})) for (const t of list) { const name = t.slice(t.indexOf(':') + 1); if (deprecatedName.has(name)) dep.add(name); }
  if (dep.size) report.deprecated.push(`Figma ${s.name}: привязаны deprecated ${[...dep].join(', ')}`);
}

// ── 9a. DEPREF: живой контракт называет deprecated-набор своей частью (E-468: Input amount «Select compact»). См. docs/LESSONS.md#l-113
// Смотрим анатомию, назначение, состояния, события, контент, поведение, a11y; упоминание как история (deprecated, снят, было, вместо, E-NNN) — не правило;
// имя собственного свойства контракта (Menu Search=On, Account widget Amount) — не набор.
{
  const depSets = [...contracts.values()].filter((c) => c.identity?.status === 'deprecated').map((c) => c.name);
  const leaves = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') for (const v of Object.values(o)) leaves(v, out); return out; };
  const HIST = /deprecated|снят|был|бывш|вместо|E-\d+|Archive|не (?:брать|использ)/i;
  for (const c of new Set(contracts.values())) {
    if (!c.identity || c.identity.status === 'deprecated') continue;
    const own = new Set(leaves(c.properties || []).filter((s) => s.length < 40));
    const hits = new Set();
    for (const s of leaves([c.anatomy, c.intent, c.states, c.events, c.content, c.behavior, c.a11y])) for (const d of depSets) {
      if (own.has(d)) continue;
      for (let i = s.indexOf(d); i >= 0; i = s.indexOf(d, i + 1)) { if (!HIST.test(s.slice(Math.max(0, i - 80), i + d.length + 60))) hits.add(d); }
    }
    for (const d of hits) err('DEPREF', `${c.id}: контракт называет deprecated «${d}» частью набора (анатомия / поведение) — заменить по Figma (nested манифеста)`);
  }
}

// ── 10. DOCREF: упоминания токенов в документации и агентном слое
const prefixes = new Set(); const roots = new Set();
for (const n of figmaNames) { const p = n.split('/'); roots.add(p[0]); for (let i = 1; i < p.length; i++) prefixes.add(p.slice(0, i).join('/')); }
const icons = ex('icons/manifest.json') ? new Set(rj('icons/manifest.json').icons.map((i) => i.figma)) : new Set();
if (!icons.size) err('MISSING', 'icons/manifest.json: реестра иконок нет — DOCREF не различит иконку и токен');
const iconGroups = new Set(ls('icons').filter((d) => fs.statSync(P(`icons/${d}`)).isDirectory()).map((d) => `icon/${d}`));
const docFiles = ['docs/agent-brief-ds2.md', ...ls('docs/components').filter((f) => f.endsWith('.md')).map((f) => `docs/components/${f}`),
  ...ls('claude-ds/components').map((d) => `claude-ds/components/${d}/README.md`).filter(ex)];
for (const f of docFiles) {
  const t = rd(f);
  for (const m of t.matchAll(/`([a-z][a-z0-9-]*(?:\/[a-z0-9-]+)+)`/g)) {
    const n = m[1];
    if (!roots.has(n.split('/')[0])) continue;
    if (figmaNames.has(n) || prefixes.has(n) || icons.has(n) || iconGroups.has(n) || NON_TOKEN[n]) continue;
    err('DOCREF', `${f}: \`${n}\` — нет такой переменной, группы, иконки (правка — в источнике: scripts/contract-data.mjs / README)`);
  }
  for (const m of t.matchAll(/(?<![\w-])(--[a-z][\w-]*)/g)) if (deprecatedCss.has(m[1])) report.deprecated.push(`док: ${f} — ${m[1]}`);
}

// ── 11. DEPRECATED в образцах: переменные и компоненты
const sampleFiles = [...ls('claude-ds/components').map((d) => `claude-ds/components/${d}/preview.html`).filter(ex),
  ...ls('demo').flatMap((d) => ls(`demo/${d}`).filter((f) => /\.(html|css)$/.test(f)).map((f) => `demo/${d}/${f}`))];
const depComps = [...contracts.values()].filter((c) => c.identity.status === 'deprecated').map((c) => pascal(c.name));
for (const f of sampleFiles) {
  const t = rd(f);
  const vs = [...new Set([...t.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]).filter((v) => deprecatedCss.has(v)))];
  if (vs.length) report.deprecated.push(`образец: ${f} — ${vs.join(', ')}`);
  for (const n of depComps) if (new RegExp(`(<|EMCD\\.|\\b)${n}\\b[\\s(>/]`).test(t) && !f.includes(`/${n}/`)) report.deprecated.push(`образец: ${f} — компонент ${n} (deprecated)`);
}

// ── Baseline
const base = ex('docs/chain-baseline.json') ? rj('docs/chain-baseline.json') : { accepted: [] };
const today = new Date().toISOString().slice(0, 10);
const final = [];
const hit = new Set();
for (const e of errors) {
  const a = (base.accepted || []).find((x) => e.startsWith(x.match));
  if (a && a.until >= today) { hit.add(a.match); report.notes.push(`принято (${a.e}, до ${a.until}): ${e}`); } else final.push(e);
}
for (const a of base.accepted || []) {
  if (a.until < today) final.push(`BASELINE «${a.match}»: срок ${a.until} прошёл (${a.e}) — решить и убрать из docs/chain-baseline.json`);
  else if (!hit.has(a.match)) final.push(`BASELINE «${a.match}»: расхождения больше нет — убрать из docs/chain-baseline.json`);
}

const summary = { figmaVars: vars.length, tokens: allTokens.size, buildCss: buildCss.size, flutterKeys: keyOfVar.size, codeVarsUsed: used.size,
  codeVarsLocal: localDef.size, sets: sets.length, contracts: contracts.size, reactExports: reactExports.size, vueFiles: vueFiles.size,
  cdsStatus: Object.keys(status).length, docFiles: docFiles.length, samples: sampleFiles.length, snapshot: snap?.snapshot || null };
if (asJson) console.log(JSON.stringify({ summary, errors: final, ...report }, null, 2));
else {
  console.log(`chain-check: Figma ${summary.figmaVars} переменных (снимок ${summary.snapshot}) → tokens ${summary.tokens} → build/css ${summary.buildCss}, Flutter ${summary.flutterKeys} ключей → код ${summary.codeVarsUsed} var() / ${summary.codeVarsLocal} локальных → манифест ${summary.sets} наборов → контрактов ${summary.contracts} → React ${summary.reactExports} экспортов, Vue ${summary.vueFiles} → Claude DS ${summary.cdsStatus} статусов; документов ${summary.docFiles}, образцов ${summary.samples}`);
  for (const n of report.notes) console.log(`  · ${n}`);
  if (report.deprecated.length) { console.log(`DEPRECATED (отчёт, ${report.deprecated.length}):`); for (const d of report.deprecated) console.log(`  - ${d}`); }
  if (report.layers.length) console.log(`LAYERS (отчёт: z-index числом, не layer/*): ${report.layers.join(' · ')}`);
  if (final.length) { console.log(`Ошибок: ${final.length}`); for (const e of final) console.log(`  ✗ ${e}`); }
  else console.log('Ошибок: 0');
}
process.exit(final.length ? 1 : 0);
