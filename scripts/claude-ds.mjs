#!/usr/bin/env node
// Claude DS: обновляет дизайн-систему для Claude Design из репо.
// Берёт текущие файлы артефакта (--base <папка project/ из Artifact read>) и сливает с репо:
//   значения токенов   ← build/json/emcd.{dark,light}.ios.json (подписи токенов и прозу README сохраняет)
//   компоненты репо    ← claude-ds/components/<Comp>/{README.md,preview.html,style.css}
//   статусы            ← claude-ds/status.json (карточка, README компонента, блок в README)
//   контракт           ← docs/contracts/<id>.json: блок <!-- claude-ds:contract --> в README компонента (E2, 07.12; cdsContractBlock)
// Пишет только изменившиеся файлы в --out (по умолчанию claude-ds/out/project) и печатает список.
// Публикация — «обнови Claude DS» (docs/claude-ds.md).
import fs from 'node:fs';
import path from 'node:path';
import { loadContracts, cdsContractBlock, cdsFolder } from './contract-json.mjs';
import { buildSections } from './claude-ds-sections.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base');
const OUT = path.resolve(arg('--out', path.join(ROOT, 'claude-ds/out/project')));
if (!BASE) { console.error('Нужен --base <папка project/ артефакта> (Artifact read). docs/claude-ds.md'); process.exit(2); }
const BRAND = 'emcd';
const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const read = (p) => fs.readFileSync(p, 'utf8');
const exists = (p) => fs.existsSync(p);

const kebab = (k) => k.replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/([0-9])([A-Z])/g, '$1-$2').toLowerCase();
const loose = (n) => n.replace(/-/g, ''); // data1 ≡ data-1, space3xs ≡ space-3xs
const isColor = (v) => typeof v === 'string' && /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i.test(v.trim());
const px = (v) => (typeof v === 'number' ? `${v}px` : String(v));

const base = readJSON(path.join(BASE, 'tokens.json'));
const themes = base.color?.themes?.length ? base.color.themes : [{ id: 'dark', name: 'Dark' }, { id: 'light', name: 'Light' }];
const build = Object.fromEntries(themes.map((t) => [t.id, readJSON(path.join(ROOT, `build/json/${BRAND}.${t.id}.ios.json`))]));
const src = build[themes[0].id];
const status = readJSON(path.join(ROOT, 'claude-ds/status.json')).components;

const GROUP_USAGE = [
  [/^surface-level/, 'Уровень поверхности: L0 страница → L3. Контрол — на уровень выше подложки.'],
  [/^(bg|surface)-/, 'Поверхности и фоны.'], [/^text-/, 'Цвет текста.'], [/^icon-/, 'Цвет иконок.'],
  [/^border-/, 'Обводки и разделители.'], [/^action-/, 'Заливки действий (кнопки).'],
  [/^state-/, 'Слой состояний Hover / Pressed поверх заливки.'], [/^control-/, 'Контролы: поля, чекбоксы, переключатели, сегменты.'],
  [/^status-/, 'Статусы — никогда только цветом, рядом иконка или подпись.'], [/^data-/, 'Серии графиков (без брендовых и статусных цветов).'],
  [/^(glow|light|material|edge|decor)-/, 'Декор Expressive (только pool и Monitoring на мощных устройствах).'],
  [/^(accent|highlight)-/, 'Бренд: акцент и супер-акцент.'], [/^(shadow|skeleton|scrollbar|fade)-/, 'Служебные: тени, скелетоны, скроллбар, затухание края.'],
  [/^fixed-/, 'Не зависит от темы.'], [/^space-/, 'Отступ по шкале.'], [/^radius-/, 'Скругление по роли.'],
];

// ---- tokens.json: значения из репо, подписи и всё прочее — из артефакта ----
const log = { changed: [], added: [], kept: [] };
function merge(family, entries) {
  const old = base[family]?.tokens || [];
  const byLoose = new Map(old.map((t) => [loose(t.name), t]));
  const seen = new Set();
  const out = entries.map(({ name, value }) => {
    const prev = byLoose.get(loose(name));
    if (prev) seen.add(prev.name);
    const usage = prev?.usage || GROUP_USAGE.find(([re]) => re.test(name))?.[1] || '';
    if (!prev) log.added.push(name);
    else if (JSON.stringify(prev.value) !== JSON.stringify(value) || prev.name !== name) log.changed.push(prev.name === name ? name : `${prev.name} → ${name}`);
    return { ...(prev || {}), name, value, usage };
  });
  for (const t of old) if (!seen.has(t.name)) { log.kept.push(t.name); out.push(t); } // нет в репо: оставляем, перечисляем
  return out;
}
const colors = Object.entries(src).filter(([k, v]) => !k.startsWith('brand') && isColor(v))
  .map(([k, v]) => ({ name: kebab(k), value: Object.fromEntries(themes.map((t) => [t.id, String(build[t.id][k] ?? v).toLowerCase()])) }));
const lengths = (re) => Object.entries(src).filter(([k, v]) => re.test(k) && (typeof v === 'number' || /^\d/.test(String(v)))).map(([k, v]) => ({ name: kebab(k), value: px(v) }));
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const tokens = {
  ...base,
  meta: { ...(base.meta || {}), source: 'github', repo: 'vsdsgn/emcd-design-tokens', paths: { tokens: [`build/json/${BRAND}.{${themes.map((t) => t.id)}}.ios.json`] }, components: 'claude-ds/components' },
  color: { ...base.color, themes, tokens: merge('color', colors) },
  spacing: { ...(base.spacing || {}), tokens: merge('spacing', lengths(/^space/)) },
  radius: { ...(base.radius || {}), tokens: merge('radius', lengths(/^radius/)) },
};
if (base.type) {
  const fam = src.brandFontFamilyText;
  if (fam && tokens.type.families?.sans && !tokens.type.families.sans.includes(`'${fam}'`)) log.changed.push(`font sans → ${fam}`);
  tokens.type = { ...base.type, groups: base.type.groups.map((g) => ({ ...g, styles: g.styles.map((s) => {
    const key = 'type' + camel('-' + s.name.replace(/-strong$/, ''));
    const size = src[key + 'Size'], lh = src[key + 'LineHeight'];
    return { ...s, ...(size != null && { fontSize: px(size) }), ...(lh != null && { lineHeight: px(lh) }) };
  }) })) };
}

// ---- компоненты ----
const STATUS = {
  stable: { e: '🟢', group: '🟢 Stable', note: 'сделан в коде и сверен с макетом — можно брать.' },
  beta: { e: '🟡', group: '🟡 Beta', note: 'дизайн готов — в макеты и разработку; правки ещё возможны.' },
  draft: { e: '🟠', group: '🟠 Draft — в макеты не брать', note: 'дизайн в работе — в макеты не брать, только по прямой просьбе.' },
  deprecated: { e: '🔴', group: '🔴 Deprecated', note: 'не брать.' },
};
const files = new Map([['tokens.json', JSON.stringify(tokens, null, 1) + '\n']]);
const baseComp = path.join(BASE, 'components');
const repoComp = path.join(ROOT, 'claude-ds/components');
const names = new Set([...(exists(baseComp) ? fs.readdirSync(baseComp) : []), ...fs.readdirSync(repoComp)]
  .filter((n) => n !== 'Cover' && (exists(path.join(baseComp, n, 'README.md')) || exists(path.join(repoComp, n)))));
const warn = [];
// Код: бандл React (window.EMCD) и типы — из claude-ds/bundle (npm run code)
const bundleJs = exists(path.join(ROOT, 'claude-ds/bundle/bundle.js')) ? read(path.join(ROOT, 'claude-ds/bundle/bundle.js')) : '';
const CODE = new Set(((bundleJs.match(/@ds-bundle: (\{.*?\}) \*\//) || [])[1] ? JSON.parse(bundleJs.match(/@ds-bundle: (\{.*?\}) \*\//)[1]).components.map((x) => x.name) : []));
if (bundleJs) { files.set('components/bundle.js', bundleJs); files.set('components/index.d.ts', read(path.join(ROOT, 'claude-ds/bundle/index.d.ts'))); }
const pick = (c, f) => (exists(path.join(repoComp, c, f)) ? read(path.join(repoComp, c, f)) : exists(path.join(baseComp, c, f)) ? read(path.join(baseComp, c, f)) : null);
const CONTRACT_MARK = /<!-- claude-ds:contract -->[\s\S]*?<!-- \/claude-ds:contract -->/;
const CONTRACT_BY_FOLDER = new Map([...new Set(loadContracts().values())].filter((k) => k.kind === 'full' || k.kind === 'draft').map((k) => [cdsFolder(k.name), k]));
for (const c of [...names].sort()) {
  const st = status[c] || (warn.push(`нет статуса у ${c} в claude-ds/status.json — draft`), 'draft');
  const S = STATUS[st];
  let html = pick(c, 'preview.html');
  if (html) {
    html = html.replace(/^<!--\s*@dsCard([^>]*)-->/, (m, attrs) => {
      const g = (attrs.match(/group="([^"]*)"/) || [])[1] || '';
      let sub = (attrs.match(/subtitle="([^"]*)"/) || [])[1] || '';
      const already = /^(🟢|🟡|🟠|🔴)/.test(g);
      if (!already && g) sub = sub ? `${g} · ${sub}` : g;
      const rest = attrs.replace(/\s*group="[^"]*"/, '').replace(/\s*subtitle="[^"]*"/, '').trim();
      return `<!-- @dsCard group="${S.group}"${sub ? ` subtitle="${sub}"` : ''}${rest ? ' ' + rest : ''} -->`;
    });
    files.set(`components/${c}/preview.html`, html);
  }
  let md = pick(c, 'README.md');
  if (md) {
    const line = `**Статус: ${S.e} ${st}** — ${S.note}`;
    if (/^\*\*Статус: .*$/m.test(md)) md = md.replace(/^\*\*Статус: .*$/m, line);
    else { const p = md.split(/\n\n/); p.splice(p[0].startsWith('#') ? 2 : 1, 0, line); md = p.join('\n\n'); }
    if (CODE.has(c)) {
      const codeLine = `**Код:** React — \`${c}\` из \`window.EMCD\` (props — карточка API); Vue 3 — \`<Ds${c}>\` (\`packages/vue\`). Классы и токены те же.`;
      md = /^\*\*Код:\*\* .*$/m.test(md) ? md.replace(/^\*\*Код:\*\* .*$/m, codeLine) : md.replace(/^(\*\*Статус: .*)$/m, `$1\n\n${codeLine}`);
    }
    const k = CONTRACT_BY_FOLDER.get(c);
    if (k) { const block = cdsContractBlock(k, md.replace(CONTRACT_MARK, '')); md = CONTRACT_MARK.test(md) ? md.replace(CONTRACT_MARK, block) : `${md.trimEnd()}\n\n${block}\n`; }
    files.set(`components/${c}/README.md`, md);
  }
}
// bundle.css: блоки компонентов из репо заменяют свои секции
let css = exists(path.join(baseComp, 'bundle.css')) ? read(path.join(baseComp, 'bundle.css')) : '';
for (const c of fs.readdirSync(repoComp)) {
  const p = path.join(repoComp, c, 'style.css');
  if (!exists(p)) continue;
  const block = `/* @claude-ds:begin ${c} */\n${read(p).trim()}\n/* @claude-ds:end ${c} */\n\n`;
  const marked = new RegExp(`/\\* @claude-ds:begin ${c} \\*/[\\s\\S]*?/\\* @claude-ds:end ${c} \\*/\\n*`);
  if (marked.test(css)) css = css.replace(marked, block);
  else {
    // заголовок секции: «/* Comp */» или общий «/* Comp & Other */» — блок встаёт на место секции
    // «ListItem» ↔ «List item», «Select» ↔ «Select (native)»
    const spaced = c.replace(/([a-z])([A-Z])/g, '$1 $2');
    const start = css.search(new RegExp(`^/\\* (${c}|${spaced})( \\([^)]*\\))?( &[^*]*)? \\*/`, 'mi'));
    // новый блок — в конец через одну пустую строку (02.12: '\n' + block копил пустые строки, второй прогон давал изменение)
    if (start < 0) css = (css ? css.replace(/\n*$/, '\n\n') : '') + block;
    else {
      const after = css.slice(start + 1).search(/^\/\* (@claude-ds:begin )?[A-Z][A-Za-z &()]* \*\/$/m);
      const end = after < 0 ? css.length : start + 1 + after;
      css = css.slice(0, start) + block + css.slice(end);
    }
  }
}
if (css) files.set('components/bundle.css', css);

// README: проза сохраняется, блок статусов — генерируется
const DEP_REPLACE = { Amount: 'текст с табличными цифрами (patterns §0.4)', SelectCompact: 'Select (выбор монеты в поле суммы — Button Tertiary S + Menu, как в InputAmount)', Search: 'Input с иконкой поиска в Leading и Clear (patterns §6.5)', TabBarDeprecated: 'TabBar' };
// deprecated — тоже строкой таблицы: иначе deprecated-наборы из бандла выглядят как обычные (E-467)
const order = Object.keys(STATUS);
const rows = order.map((k) => [k, [...names].sort().filter((c) => (status[c] || 'draft') === k)]).filter(([, l]) => l.length);
const blockMd = ['<!-- claude-ds:status -->', '## Статусы компонентов', '',
  'Статус совпадает с эмодзи страницы в Figma Components. Собирая экраны, бери 🟢 stable и 🟡 beta; 🟠 draft — только если об этом прямо попросили (компонент ещё поменяется).', '',
  '| Статус | Компоненты |', '|---|---|', ...rows.map(([k, l]) => `| ${STATUS[k].e} ${k} | ${l.join(', ')} |`), '',
  'Система собирается из репозитория `vsdsgn/emcd-design-tokens` (docs/claude-ds.md). Правки — в репо, не на этой странице: следующая синхронизация их перезапишет.',
  '<!-- /claude-ds:status -->'].join('\n');
let readme = read(path.join(BASE, 'README.md'));
const MARK = /<!-- claude-ds:status -->[\s\S]*?<!-- \/claude-ds:status -->/;
readme = MARK.test(readme) ? readme.replace(MARK, blockMd) : `${readme.trimEnd()}\n\n${blockMd}\n`;
const codeMd = ['<!-- claude-ds:code -->', '## Код: React и Vue', '',
  `Компоненты с кодом (${[...CODE].filter((c) => status[c] !== 'deprecated').join(', ')}) — React 18: \`window.EMCD.<Имя>\` (бандл \`components/bundle.js\`, props — карточки API); Vue 3: \`<Ds<Имя>>\` из \`packages/vue\` репозитория. Разметка, классы \`emcd-*\` (\`components/bundle.css\`) и токены — одни на HTML, React и Vue.`, '',
  'Собирая экран, бери компонент из бандла, если он есть и не 🔴 deprecated; остальные — по README компонента (HTML и классы). Своих стилей поверх компонентов не пиши.', '',
  `🔴 Deprecated в бандле — только для старых экранов, в новых не брать: ${[...CODE].filter((c) => status[c] === 'deprecated').map((c) => `${c} → ${DEP_REPLACE[c] || 'см. README карточки'}`).join('; ')}.`,
  '<!-- /claude-ds:code -->'].join('\n');
const CODE_MARK = /<!-- claude-ds:code -->[\s\S]*?<!-- \/claude-ds:code -->/;
if (CODE.size) readme = CODE_MARK.test(readme) ? readme.replace(CODE_MARK, codeMd) : readme.replace(MARK, (m) => `${codeMd}\n\n${m}`);
// E9 (08.12): разделы *.md (каркасы, конструкции, паттерны, движение, платформы, бренды, иконки, спецификация переноса) и блоки README
// режимы Concept / Production-ready, реестр, список разделов — scripts/claude-ds-sections.mjs. См. docs/LESSONS.md#l-112
const sec = buildSections({ CODE, status });
for (const [k, block] of sec.blocks) {
  const M = new RegExp(`<!-- claude-ds:${k} -->[\\s\\S]*?<!-- /claude-ds:${k} -->`);
  readme = M.test(readme) ? readme.replace(M, block) : readme.replace(MARK, (m) => `${block}\n\n${m}`);
}
for (const [f, txt] of sec.files) files.set(f, txt);
// E-467: проза README (живёт в артефакте) не называет deprecated-компонент способом. Известные формулировки — заменой, остальные — стоп.
readme = readme.replace('Крипто-суммы — компонент Amount: тикер через неразрывный пробел', 'Крипто-суммы — текстом по правилу (компонент Amount снят, patterns §0.4): тикер через неразрывный пробел');
const depNames = Object.entries(status).filter(([, s]) => s === 'deprecated').map(([n]) => n);
const depProse = readme.replace(/<!-- claude-ds:(\w+) -->[\s\S]*?<!-- \/claude-ds:\1 -->/g, '').split('\n')
  .filter((l) => depNames.some((d) => new RegExp(`(компонент|бери|набор)\\s+\\**\`?${d}\\b`).test(l)) && !/deprecated|снят|не брать/i.test(l));
if (depProse.length) { console.error(`claude-ds: проза README называет deprecated-компонент способом (E-467) — исправить формулировку:\n${depProse.map((l) => '  ' + l.slice(0, 160)).join('\n')}`); process.exit(1); }
files.set('README.md', readme);

// ---- проверка var() без значения ----
const declared = new Set(['color', 'spacing', 'radius', 'shadow'].flatMap((f) => (tokens[f]?.tokens || []).map((t) => t.name))
  .concat(Object.keys(tokens.type?.families || {}).map((k) => `font-${k}`)));
const all = [...files.entries()].filter(([p]) => /\.(css|html)$/.test(p));
for (const n of fs.readdirSync(baseComp || '.')) { const p = path.join(baseComp, n, 'preview.html'); if (exists(p) && !files.has(`components/${n}/preview.html`)) all.push([`components/${n}/preview.html`, read(p)]); }
const local = new Set(all.flatMap(([, t]) => [...t.matchAll(/(^|[;{\s"'])--([a-z0-9-]+)\s*:/g)].map((m) => m[2])));
const missing = new Map();
for (const [p, t] of all) for (const m of t.matchAll(/var\(--([a-z0-9-]+)\s*\)/g)) if (!declared.has(m[1]) && !local.has(m[1])) missing.set(m[1], [...new Set([...(missing.get(m[1]) || []), p.split('/')[1] || p])]);

// ---- запись только изменившегося ----
fs.rmSync(OUT, { recursive: true, force: true });
const changedFiles = [];
for (const [rel, txt] of files) {
  const bp = path.join(BASE, rel);
  if (exists(bp) && read(bp) === txt) continue;
  const op = path.join(OUT, rel); fs.mkdirSync(path.dirname(op), { recursive: true }); fs.writeFileSync(op, txt);
  changedFiles.push(rel);
}
console.log(`claude-ds: изменено файлов ${changedFiles.length} → ${path.relative(ROOT, OUT) || OUT}`);
for (const f of changedFiles) console.log('  · ' + f);
console.log(`токены: изменено ${log.changed.length}, добавлено ${log.added.length}, нет в репо (оставлены) ${log.kept.length}`);
if (log.added.length) console.log('  + ' + log.added.join(', '));
if (log.kept.length) console.log('  ? нет в репо: ' + log.kept.join(', '));
for (const w of warn) console.warn('  ! ' + w);
if (missing.size) { console.warn(`  ! var() без значения (${missing.size}):`); for (const [n, w] of missing) console.warn(`    --${n} (${w.join(', ')})`); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(path.join(path.dirname(OUT), 'changed.json'), JSON.stringify(changedFiles, null, 1));
