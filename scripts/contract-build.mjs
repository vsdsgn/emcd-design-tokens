// Контракты компонентов. E2 (GOAL-6, 07.12): один источник — docs/contracts/<id>.json (схема docs/contracts/schema.json).
// Шаг 1: источники → JSON (scripts/contract-json.mjs: манифест Figma, contract-data, contract-draft-data, сочетания вариантов, код, Claude DS, legacy).
// Шаг 2: JSON → docs/components/<id>.md (этот файл; разметка, без собственных данных). Плюс docs/contracts/index.json — реестр.
// Запуск: node scripts/contract-build.mjs [--check]
//   --check: ничего не пишет, код 1, если JSON или md на диске отличаются от сборки, JSON не проходит схему или данных не хватает
//   (сочетания разреженной матрицы не сняты, служебный набор без contract-data). Отсутствие данных ≠ успех.
//   Рукописные контракты баз (field-base, selection-control, list-row, overlay-surface, service-layers) и deprecated search / select-compact не трогает.
//   Kind: full (beta / stable / service — contract-data), draft (заготовка), deprecated / template / platform — только JSON (md не пишется).
import fs from 'node:fs';
import path from 'node:path';
import { buildContracts, loadContracts, sortSizes } from './contract-json.mjs';
import { validate } from './contract-schema.mjs';
import { SYSTEM } from './system-contracts.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
process.chdir(ROOT);
const check = process.argv.includes('--check');
const DIR = 'docs/contracts';

const list = (a) => (a && a.length ? a.map((x) => `- ${x}`).join('\n') : '- —');
const code = (a) => a.map((x) => `\`${x}\``).join(', ');
const SERVICE_LAYERS = /^(focus ring|state layer|hit area|safe area)/;
const ROLE = { f: 'заливка / цвет', s: 'обводка', sw: 'толщина обводки', r: 'радиус', p: 'отступы', gap: 'интервал', h: 'высота', w: 'ширина', minw: 'мин. ширина', o: 'прозрачность', visible: 'видимость', effects: 'эффект' };
const TYPO = new Set(['fontFamily', 'fontSize', 'fontWeight', 'lineHeight']);
const typoName = (t) => t.replace(/\/(size|line-height)$/, '');
const TYPE_RU = { boolean: 'булево', text: 'текст', 'instance-swap': 'замена экземпляра', slot: 'слот' };
const cell = (x) => (x === '—' ? '«—»' : x);

function tokensBlock(c) {
  const rows = []; const service = new Set();
  for (const [layer, items] of Object.entries(c.tokens.layers)) {
    const byRole = {};
    for (const it of items) {
      const i = it.indexOf(':'); const k = it.slice(0, i); const t = it.slice(i + 1);
      const role = TYPO.has(k) ? 'типографика' : (ROLE[k] || k);
      (byRole[role] = byRole[role] || new Set()).add(TYPO.has(k) ? typoName(t) : t);
    }
    const text = Object.entries(byRole).map(([r, set]) => `${r} ${code([...set].sort())}`).join('; ');
    if (SERVICE_LAYERS.test(layer)) { service.add(`\`${layer}\`: ${text}`); continue; }
    rows.push(`- \`${layer === '(root)' ? 'корень' : layer}\`: ${text}.`);
  }
  if (service.size) rows.push(`- Служебные слои (общие правила — \`service-layers.md\`): ${[...service].join(' · ')}.`);
  const mm = c.tokens.minmax.map((m) => m.replace(/^(minw|maxw|minh|maxh)=/, (x, k) => ({ minw: 'minWidth ', maxw: 'maxWidth ', minh: 'minHeight ', maxh: 'maxHeight ' }[k])).replace(' RAW', ' числом'));
  if (mm.length) rows.push(`- Min / max корня: ${mm.join(', ')}.`);
  return rows.join('\n') || '- —';
}

// Умолчание оси: контракт (`defaults` contract-data) или Figma; расхождение помечается (допускается только из FIGMA_FIX scripts/defaults-check.mjs).
function propsBlock(c) {
  const out = []; const P = c.properties;
  if (P.axes.length) {
    out.push('Оси (варианты):', '', '| Ось | Значения | По умолчанию |', '|---|---|---|');
    for (const a of P.axes) {
      const own = a.default, fig = a.figmaDefault;
      const v = own && fig && own !== fig ? `${cell(own)} (в Figma сейчас ${cell(fig)} — исправить в Figma)` : cell(own || fig || '—');
      out.push(`| ${a.name} | ${sortSizes(a.values).map(cell).join(' · ')} | ${v} |`);
    }
    out.push('');
    out.push(P.variants === P.full ? `Матрица полная: ${P.variants} вариантов.` : `Матрица: ${P.variants} из ${P.full}.`);
  } else out.push('Осей нет: один компонент.');
  if (P.props.length) {
    out.push('', 'Свойства:', '', '| Свойство | Тип | По умолчанию | Привязано в вариантах |', '|---|---|---|---|');
    for (const p of P.props) out.push(`| ${p.name} | ${TYPE_RU[p.type] || p.type} | ${p.type === 'text' ? `«${p.default}»` : p.type === 'boolean' ? (p.default ? 'вкл' : 'выкл') : p.default === null ? '—' : `\`${p.default}\``} | ${p.boundIn} из ${P.variants}${p.service ? ' · служебное' : ''}${p.partialReason ? ' · так задумано: ' + p.partialReason : ''} |`);
  }
  return out.join('\n');
}

function codeBlock(c) {
  const k = c.code; const name = k.react;
  const localStyle = `packages/styles/src/${name}.css`;
  const css = fs.existsSync(localStyle) ? localStyle : `claude-ds/components/${name}/style.css`;
  const out = [k.inRepo
    ? `Код в репо: React \`packages/react/src/index.js\` (\`${name}\`), Vue \`packages/vue/src/Ds${name}.vue\`, CSS \`${css}\`; проверка — \`npm run test:code\`. Прод (DSP / ui-emcd-web, Flutter) — сверка через \`scripts/parity.mjs\`, когда появится манифест кода.`
    : `Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (\`docs/dsp-check-2026-11-12.md\`). Ожидаемый API по правилам имён \`scripts/parity.mjs\`.`, ''];
  out.push(`- Vue: \`<${k.vue}>\`; Flutter: \`${k.flutter}\`.`);
  if (k.service) out.push('- Служебный набор: в публичный API библиотеки не выходит — внутренняя часть родителя.');
  out.push(`- Props: ${k.props.join('; ') || 'нет'}.`);
  if (k.states) {
    const st = k.states; const parts = st.platform.length ? [`${st.platform.join(', ')} — из платформы, не props`] : [];
    if (st.inner.length) parts.push(`${st.inner.join(', ')} — из значения или внутреннее, не props`);
    if (st.note) parts.push(st.note); else if (st.props.length) parts.push(`${st.props.join(', ')} — props`);
    out.push(`- Состояния (${st.values.join(', ')}): ${parts.join('; ')}.`);
  }
  for (const x of k.notes) out.push(`- ${x}`);
  return out.join('\n');
}

const head = (c) => {
  const A = c.anatomy; const l = A.serviceLayers;
  return {
    svc: [['кольцо фокуса', l.ring], ['зона Web', l.hitWeb], ['зона касания', l.hitApp], ['безопасное поле', l.safe]].map(([n, x]) => `${n} ${x || 0}`).join(' · '),
    nested: Object.entries(A.nested).map(([n, x]) => `${n === '(icons)' ? 'иконки' : `\`${n}\``} ×${x}`).join(', '),
    type: c.identity.figmaType === 'component-set' ? 'набор' : 'компонент',
    proj: c.identity.figmaType === 'component-set' ? `Набор \`${c.identity.figmaName}\`, вариантов ${c.properties.variants} из ${c.properties.full}` : `Компонент \`${c.identity.figmaName}\``,
    axes: c.properties.axes.map((a) => a.name).join(', ') || 'нет',
    board: c.figma.board ? `«${c.figma.board.name}», разделов ${c.figma.board.sections.length}` : 'шаблона v3 нет',
  };
};

// Системные контракты набора (docs/contracts-system/, правила — docs/rules.json)
const SYS_NAME = Object.fromEntries(SYSTEM.map((s) => [s.id, s.name]));
const systemLine = (c) => (c.system.contracts.length
  ? `- Системные контракты (\`docs/contracts-system/\`): ${c.system.contracts.map((x) => `${SYS_NAME[x]} (\`${x}.md\`)`).join(', ')}.`
  : `- Системные контракты: нет — ${c.system.none}.`);

function renderFull(c, date) {
  const I = c.identity, N = c.intent, h = head(c), a = c.acceptance;
  const L = [];
  L.push(`# ${I.figmaName} — контракт (${date})`, '');
  L.push('Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.');
  L.push(`Собрано \`scripts/contract-build.mjs\` из \`docs/contracts/${c.id}.json\` (источники — \`docs/ds-manifest.json\` и \`scripts/contract-data.mjs\`) — править там, не здесь.`, '');
  L.push('## 1. Identity');
  L.push(`- Набор: \`${I.figmaName}\`. Status: ${I.status}. Level: ${I.level}.`);
  L.push(`- Figma: Components, страница «${I.page}» (\`${I.pageId}\`), ${h.type} \`${I.figmaId}\`. Платформы: ${I.platformsText || I.platforms.join(', ')}.`);
  for (const x of I.notes) L.push(`- ${x}`);
  L.push(systemLine(c));
  L.push('', '## 2. Intent');
  L.push(`- ${N.purpose}`);
  L.push(`- Когда использовать: ${N.when}`);
  L.push(`- Когда нет: ${N.whenNot}`);
  if (N.choice.length) { L.push('- Правило выбора варианта:'); for (const r of N.choice) L.push(`  - ${r}`); }
  if (N.never) L.push(`- Не делаем: ${N.never}`);
  L.push('', '## 3. Anatomy', list(c.anatomy.parts));
  if (h.nested) L.push(`- Вложено: ${h.nested}.`);
  L.push(`- Служебные слои (вариантов из ${c.properties.variants}): ${h.svc}.`);
  L.push('', '## 4. States');
  L.push(`- Группа модели состояний (\`docs/components.md\`): ${c.states.group}.`);
  L.push(list(c.states.items));
  L.push('', '## 5. Properties', propsBlock(c));
  if (c.properties.notes.length) L.push('', list(c.properties.notes));
  L.push('', '## 6. Content / slots', list(c.content));
  L.push('', '## 7. Events', list(c.events));
  L.push('', '## 8. Behavior', list(c.behavior.items));
  L.push('', '## 9. Accessibility', list(c.a11y));
  L.push('', '## 10. Tokens', tokensBlock(c));
  const T = c.tokens;
  if (T.rawCount) L.push(`- Значений без переменной: ${T.rawCount}${T.raw.length ? ` (напр. ${T.raw.slice(0, 4).map((x) => `\`${x}\``).join(', ')})` : ''} — размеры слоёв зон и то, что перечислено в разделе 14.`);
  L.push('', '## 11. Platforms', list(c.platforms.notes));
  L.push('', '## 12. Figma projection');
  L.push(`- ${h.proj}; оси: ${h.axes}.`);
  L.push(`- Борда: ${h.board}.`);
  L.push(`- Описание: ${c.figma.descriptionLength} знаков, разделы: ${c.figma.descriptionHeads.join(' ')}`);
  for (const x of c.figma.notes) L.push(`- ${x}`);
  L.push('', '## 13. Code projection', codeBlock(c));
  L.push('', `## 14. Acceptance (${date})`);
  L.push(`- \`audit.plugin.js\` — ${a.audit}.`);
  L.push(`- \`variables-check.plugin.js\` — ${a.variablesCheck}.`);
  L.push(`- \`audit-parity.plugin.js\` — ${a.auditParity}.`);
  L.push(`- \`npm run parity\` — токены набора есть в репо или ждут Publish (\`docs/parity-baseline.json\`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет \`npm run test:code\`.`);
  L.push(`- Не проверено: ${a.notChecked || 'стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката)'}.`);
  L.push('', '## 15. Migration', list(c.migration.notes));
  if (c.todo.length) L.push('', 'Осталось доделать (после пакета правок beta 2026-11-13):', list(c.todo));
  return L.join('\n') + '\n';
}

const TBD = '- Не описано: заполнить при переводе в beta.';
function renderDraft(c, date) {
  const I = c.identity, N = c.intent, h = head(c), B = c.dependencies.base;
  const st = c.states.axis;
  const L = [];
  L.push(`# ${I.figmaName} — контракт · draft (${date})`, '');
  L.push(B && !B.props ? `Заготовка: собрана автоматически. Набор заменён на месте (${B.date}): фон, радиус и тень — слой \`overlay surface\`, нераскрытый экземпляр базы \`${B.name}\`; свойства набора не менялись. Поверхность, токены и приёмка базы — \`${B.doc}\`. Status остаётся draft до ручного чеклиста и «ок» Стефана.`
    : B ? `Заготовка: собрана автоматически. Набор заменён на месте надстройкой над базой \`${B.name}\` (${B.date}); свойства, слоты, токены и приёмка базы — \`${B.doc}\`. Status остаётся draft до ручного чеклиста и «ок» Стефана.`
    : 'Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.');
  L.push(`Собрано \`scripts/contract-build.mjs\` из \`docs/contracts/${c.id}.json\` (источники — \`docs/ds-manifest.json\`, \`scripts/contract-draft-data.txt\` (выжимка описания набора в Figma) и \`scripts/draft-findings.mjs\`) — править там, не здесь.`);
  L.push('При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.', '');
  L.push('## 1. Identity');
  L.push(`- Набор: \`${I.figmaName}\`. Status: ${I.status || 'не указан'}. Level: ${I.level}.`);
  L.push(`- Figma: Components, страница «${I.page}» (\`${I.pageId}\`), ${h.type} \`${I.figmaId}\`. Платформы: ${I.platforms.join(', ')}.`);
  L.push(systemLine(c));
  L.push('', '## 2. Intent');
  L.push(`- ${N.purpose || 'Не описано.'}`);
  L.push(`- Когда использовать: ${N.when || 'не описано'}`);
  L.push(`- Когда нет: ${N.whenNot || 'не описано'}`);
  if (N.choice.length) { L.push('- Правило выбора варианта:'); for (const x of N.choice) L.push(`  - ${x}`); } else L.push('- Правило выбора варианта: не описано — заполнить при переводе в beta.');
  if (N.never) L.push(`- Не делаем: ${N.never}`);
  L.push('', '## 3. Anatomy');
  for (const x of c.anatomy.parts) L.push(`- ${x}`);
  L.push(`- Слои с токенами: ${code(Object.keys(c.tokens.layers).filter((k) => k !== '(root)' && !SERVICE_LAYERS.test(k))) || '—'}.`);
  if (h.nested) L.push(`- Вложено: ${h.nested}.`);
  L.push(`- Служебные слои (вариантов из ${c.properties.variants}): ${h.svc}.`);
  L.push('', '## 4. States');
  L.push(st ? `- Ось State: ${st.join(' · ')}. Группа модели состояний (\`docs/components.md\`) — определить при переводе в beta.` : '- Оси State нет.');
  L.push('', '## 5. Properties', propsBlock(c));
  if (B && B.props) L.push('', `Свойства — на раскрытом экземпляре базы \`${B.name}\` (слой \`${B.name}\`): ${B.props}. Таблица — \`${B.doc}\`, раздел 5.`);
  L.push('', '## 6. Content / slots', c.content.length ? list(c.content) : TBD);
  L.push('', '## 7. Events', TBD);
  L.push('', '## 8. Behavior', c.behavior.items.length ? list(c.behavior.items) : TBD);
  L.push('', '## 9. Accessibility', c.a11y.length ? `- ${c.a11y[0]}` : TBD);
  L.push('', '## 10. Tokens', tokensBlock(c));
  const T = c.tokens;
  if (T.rawCount) L.push(`- Значений без переменной: ${T.rawCount}${T.raw.length ? ` (напр. ${T.raw.slice(0, 4).map((x) => `\`${x}\``).join(', ')})` : ''}.`);
  L.push('', '## 11. Platforms', TBD);
  L.push('', '## 12. Figma projection');
  L.push(`- ${h.proj}; оси: ${h.axes}.`);
  L.push(`- Борда: ${h.board}.`);
  L.push(`- Описание: ${c.figma.descriptionLength} знаков, разделы: ${c.figma.descriptionHeads.join(' ') || '—'}`);
  L.push('', '## 13. Code projection', codeBlock(c));
  L.push('', `## 14. Acceptance (${date})`);
  L.push(B && !B.props ? `- Плагины \`audit\`, \`variables-check\`, \`audit-parity\` прогнаны после замены (${B.date}): \`audit\` 0, OVERLAY и SERVICE 0; остаток (числа min / max и др.) — в замечаниях ниже и в \`${B.doc}\`, раздел 14. Стенд — на пилоте базы.`
    : B ? `- Плагины \`audit\`, \`variables-check\`, \`audit-parity\` прогнаны после замены (${B.date}): по набору 0; замечания базы — \`${B.doc}\`, раздел 14. Стенд — на пилоте базы.`
    : '- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.');
  const f = c.acceptance.findings;
  L.push(f.length ? '- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:' : '- Замечаний по манифесту нет.');
  for (const x of f) L.push(`  - ${x.code}: ${x.text}`);
  L.push('', '## 15. Migration', `- Legacy: ${c.migration.legacyText || 'не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах'}`);
  return L.join('\n') + '\n';
}

// ---------- сборка ----------
const { contracts, errors, date } = buildContracts();
const json = (o) => JSON.stringify(o, null, 1) + '\n';
let changed = 0;
const problems = [...errors];
const schemaErr = validate(contracts);
problems.push(...schemaErr);
fs.mkdirSync(DIR, { recursive: true });
const want = new Map(contracts.map((c) => [`${DIR}/${c.id}.json`, json(c)]));
const index = { $comment: 'Реестр контрактов (scripts/contract-build.mjs). Один файл на набор: docs/contracts/<id>.json, схема docs/contracts/schema.json.', schemaVersion: contracts[0]?.schemaVersion, generated: date, count: contracts.length,
  contracts: contracts.map((c) => ({ id: c.id, name: c.name, figmaName: c.identity.figmaName, kind: c.kind, status: c.identity.status, level: c.identity.level, version: c.version, file: `${c.id}.json`, md: c.kind === 'full' || c.kind === 'draft' ? `docs/components/${c.id}.md` : null })) };
want.set(`${DIR}/index.json`, json(index));
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json') && x !== 'schema.json')) if (!want.has(`${DIR}/${f}`)) { changed++; if (check) console.log(`✗ ${DIR}/${f}: лишний файл (набора нет в сборке)`); else fs.unlinkSync(`${DIR}/${f}`); }
for (const [file, text] of want) {
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (old === text) continue;
  changed++;
  if (check) console.log(`✗ ${file}: отличается от сборки — node scripts/contract-build.mjs`); else fs.writeFileSync(file, text);
}
// md — только из JSON на диске (в --check — из того, что лежит в репо: так md не может разойтись с JSON)
const disk = loadContracts();
let md = 0;
for (const c of new Set(disk.values())) {
  if (c.kind !== 'full' && c.kind !== 'draft') continue;
  md++;
  const file = `docs/components/${c.id}.md`;
  const text = c.kind === 'full' ? renderFull(c, c.revised) : renderDraft(c, c.revised);
  // 07.12 (E-159): контракт не приписывает коду поведение, которого нет. См. docs/LESSONS.md#l-094
  if (/код (DS )?сокращает/.test(text)) problems.push(`${file} — «код сокращает»: в коде DS сокращения чисел нет, пишите «продукт сокращает до передачи» (E-159)`);
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (old === text) continue;
  changed++;
  if (check) console.log(`✗ ${file}: отличается от docs/contracts/${c.id}.json — node scripts/contract-build.mjs`); else fs.writeFileSync(file, text);
}
for (const p of problems) console.error(`✗ ${p}`);
const kinds = contracts.reduce((o, c) => ({ ...o, [c.kind]: (o[c.kind] || 0) + 1 }), {});
console.log(`contract-build: JSON ${contracts.length} (${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(', ')}), md ${md}, схема ${schemaErr.length ? `✗ ${schemaErr.length}` : 'ок'}, ${check ? 'расходится' : 'записано'} ${changed}${problems.length ? `, ошибок ${problems.length}` : ''}`);
process.exit((check && changed) || problems.length ? 1 : 0);
