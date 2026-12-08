#!/usr/bin/env node
// Реестр Claude DS ↔ Figma Components (E9 GOAL-6, 08.12).
// Каждый набор Figma со статусом beta / stable (docs/ds-manifest.json) должен быть в Claude DS:
//   карточка (claude-ds/components/<Папка> или карточка базы артефакта из claude-ds/live-snapshot.json),
//   или строка claude-ds/registry.json: spec (карточка-спецификация без кода), covered (показан в чужой карточке), excluded (причина).
//   node scripts/cds-registry.mjs --write  — README карточек spec из контрактов docs/contracts/*.json (руками не править)
//   node scripts/cds-registry.mjs --check  — сверка (exit 1 при расхождении); без флага — отчёт
// См. docs/LESSONS.md#l-112
import fs from 'node:fs';
import path from 'node:path';
import { loadContracts, cdsFolder } from './contract-json.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = (f) => path.join(ROOT, f);
const rj = (f) => JSON.parse(fs.readFileSync(P(f), 'utf8'));
const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const CHECK = args.includes('--check');

const manifest = rj('docs/ds-manifest.json');
const reg = rj('claude-ds/registry.json');
const status = rj('claude-ds/status.json').components;
const live = fs.existsSync(P('claude-ds/live-snapshot.json')) ? new Set(rj('claude-ds/live-snapshot.json').components) : new Set();
const repo = new Set(fs.readdirSync(P('claude-ds/components')).filter((d) => fs.existsSync(P(`claude-ds/components/${d}/README.md`))));
const contracts = loadContracts();
const errs = [];
const err = (m) => errs.push(m);

const GEN = '<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->';
const list = (a) => (a || []).filter(Boolean).map((x) => `- ${x}`).join('\n');
function specReadme(c) {
  const I = c.implementations;
  const axes = c.properties.axes.map((a) => `${a.name} ${a.values.join(' · ')}${a.default ? ` (по умолчанию ${a.default})` : ''}`).join('; ');
  const props = (c.properties.props || []).filter((p) => !p.service).map((p) => p.name);
  const tokens = [...new Set(Object.values(c.tokens?.layers || {}).flat().map((t) => t.replace(/^[a-zA-Z]+:/, '')))].sort();
  const L = [GEN, `# ${c.name}`, '', c.intent.purpose || '', '',
    '**Статус: —**', '',
    `**Кода нет** (React — ${I.react.status}, Vue — ${I.vue.status}, DSP Vue — ${I.dspVue.status}, Flutter — ${I.flutter.status}). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах \`emcd-*\` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.`, ''];
  if (axes) L.push(`**Оси (Figma «${c.identity.figmaName}»):** ${axes}.${props.length ? ` Свойства: ${props.join(', ')}.` : ''}`, '');
  if (c.intent.choice?.length) L.push('**Когда какой:**', list(c.intent.choice), '');
  if (c.anatomy?.parts?.length) L.push('**Анатомия:**', list(c.anatomy.parts), '');
  if (c.states?.items?.length) L.push(`**Состояния:** ${c.states.group || ''}`, list(c.states.items), '');
  if (c.behavior?.items?.length) L.push('**Поведение и движение:**', list(c.behavior.items), '');
  if (c.a11y?.length) L.push('**Доступность:**', list(c.a11y), '');
  if (c.platforms?.notes?.length) L.push('**Платформы:**', list(c.platforms.notes), '');
  if (c.code?.props?.length) L.push(`**API будущего кода (имена по правилам Figma → код):** \`${c.code.react}\` / \`${c.code.vue}\` — ${c.code.props.join('; ')}.`, '');
  if (tokens.length) L.push(`**Токены (${tokens.length}):** ${tokens.map((t) => `\`${t}\``).join(', ')}.`, '');
  return L.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

const sets = manifest.pages.flatMap((p) => p.sets.map((s) => ({ ...s, page: p.page, level: p.level })));
const active = sets.filter((s) => s.status === 'beta' || s.status === 'stable');
const known = new Set(sets.map((s) => s.name));
const spec = new Set(reg.spec || []);
const cardOf = (name) => cdsFolder(name);
const hasCard = (folder) => repo.has(folder) || live.has(folder);

// --write: карточки spec
let written = 0;
if (WRITE) {
  for (const n of spec) {
    const c = contracts.get(n);
    if (!c) { err(`spec ${n}: контракта нет`); continue; }
    const dir = P(`claude-ds/components/${cardOf(n)}`);
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'README.md');
    const txt = specReadme(c);
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== txt) { fs.writeFileSync(f, txt); written++; }
    repo.add(cardOf(n));
  }
}

const rows = [];
for (const s of active) {
  const F = cardOf(s.name);
  let how = null;
  if (spec.has(s.name)) {
    how = `spec → ${F}`;
    if (!repo.has(F)) err(`${s.name}: в registry.spec, карточки claude-ds/components/${F} нет — node scripts/cds-registry.mjs --write`);
    else if (!fs.readFileSync(P(`claude-ds/components/${F}/README.md`), 'utf8').startsWith(GEN)) err(`${s.name}: в registry.spec, а README ${F} не сгенерирован (руками?)`);
    if (status[F] !== s.status) err(`${s.name}: claude-ds/status.json «${status[F] || '—'}» ≠ Figma «${s.status}»`);
  } else if (reg.covered?.[s.name]) {
    const card = reg.covered[s.name].card;
    how = `в карточке ${card}`;
    if (!hasCard(card) && !spec.has([...spec].find((x) => cardOf(x) === card) || '')) err(`${s.name}: covered → ${card}, такой карточки нет`);
  } else if (reg.excluded?.[s.name]) how = `исключён: ${reg.excluded[s.name]}`;
  else if (hasCard(F)) how = `карточка ${F}`;
  else err(`${s.name} (${s.status}, ${s.page}): в Claude DS нет карточки и нет строки в claude-ds/registry.json`);
  rows.push([s.name, s.status, how || '✗']);
}
// устаревшие строки реестра
const activeNames = new Set(active.map((s) => s.name));
for (const n of [...spec, ...Object.keys(reg.covered || {}), ...Object.keys(reg.excluded || {})]) {
  if (!known.has(n)) err(`registry: «${n}» — набора в манифесте нет`);
  else if (!activeNames.has(n)) err(`registry: «${n}» — набор не beta / stable (статус ${sets.find((s) => s.name === n).status}), строка не нужна`);
}
for (const n of spec) if (hasCard(cardOf(n)) && !repo.has(cardOf(n))) err(`registry: ${n} в spec, а карточка ${cardOf(n)} уже есть в артефакте (не из реестра)`);

const by = (k) => rows.filter((r) => r[2].startsWith(k)).length;
console.log(`cds-registry: наборов beta / stable ${active.length} — карточка ${by('карточка')}, spec ${by('spec')}, в чужой карточке ${by('в карточке')}, исключено ${by('исключён')}${WRITE ? `; README spec записано ${written}` : ''}`);
if (!CHECK && !WRITE) for (const r of rows) console.log('  ' + r.join(' | '));
for (const e of errs) console.log('  ✗ ' + e);
console.log(errs.length ? `Ошибок: ${errs.length}` : 'ок — расхождений 0');
if (errs.length && (CHECK || WRITE)) process.exit(1);
