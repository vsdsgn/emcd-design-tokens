// Контракты компонентов из манифеста Figma. Вход: docs/ds-manifest.json + scripts/contract-data.mjs (рукописная часть:
// назначение, правила, анатомия, поведение, a11y, результаты проверок, миграция). Выход: docs/components/<name>.md.
// Запуск: node scripts/contract-build.mjs [--date=ГГГГ-ММ-ДД] [--check]
//   Разделы 1, 4 (оси состояний), 5, 10, 12, 13 собираются из манифеста — поэтому контракт не расходится с Figma.
//   Пишет наборы, перечисленные в contract-data.mjs; рукописные контракты (field-base, selection-control, list-row, …) не трогает; Input и Textarea — в contract-data с 19.11.
//   Draft (платформа и deprecated — нет; организмы и виджеты — с 03.12): наборы не в beta без записи в contract-data — контракт-заготовка из манифеста, выжимки описаний
//   Figma (scripts/contract-draft-data.txt) и замечаний scripts/draft-findings.mjs. Наборы в Figma не меняет.
//   --check: ничего не пишет, код 1, если файл на диске отличается от сборки (для CI).
//   Status из описания набора: beta / stable — контракт только из contract-data; draft — заготовка (кроме организмов);
//   service (служебный «_…», не публикуется) — только из contract-data, без записи — ошибка; template (шаблон экрана,
//   не Base) — контракта нет.
import fs from 'node:fs';
import path from 'node:path';
const ROOT_CB = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
import { DATA } from './contract-data.mjs';
import { findings } from './draft-findings.mjs';
import { PARTIAL_BOUND } from './partial-bound.mjs';

const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const check = process.argv.includes('--check');
const manifest = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));
const date = arg('date') || manifest.generated || new Date().toISOString().slice(0, 10);
// 02.12: устаревший набор переименован «<Имя> · deprecated» (Amount) — контракт ищет его и по старому имени.
const sets = new Map(manifest.pages.flatMap((p) => p.sets.flatMap((s) => { const v = { ...s, level: p.level, page: p.page, pageId: p.pageId, boards: p.boards || [], boardMissing: p.boardMissing || [] }; const bare = s.name.replace(/ · deprecated$/i, ''); return bare !== s.name ? [[s.name, v], [bare, v]] : [[s.name, v]]; })));

const kebab = (s) => s.replace(/^_/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
const pascal = (s) => s.replace(/ · deprecated$/i, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const camel = (s) => { const p = pascal(s); return p[0].toLowerCase() + p.slice(1); };
const val = (s) => String(s).trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
const list = (a) => (a && a.length ? a.map((x) => `- ${x}`).join('\n') : '- —');
const code = (a) => a.map((x) => `\`${x}\``).join(', ');

const SERVICE_PROPS = new Set(['Focus ring', 'Show hit area', 'Safe margin']);
// Строка Props раздела 13 — по коду, когда имя или форма prop в коде другие, чем свойство Figma (финальная волна 03.12, Modal: `width`, не `size`).
// Ключ — ось или свойство Figma; значение — текст для строки Props, null — свойства в коде нет (строка не пишется). Сверка умолчаний — scripts/defaults-check.mjs (CODE).
const CODE_PROPS = {
  Modal: { Size: '`width`: sm | md | lg', 'Header description': null, Body: '`children` (React) / слот по умолчанию (Vue)', 'Footer slot': '`actions` (React) / слот `footer` (Vue)', Description: '`description`: string или слот (описание под заголовком показывается, когда передано)', Illustration: '`illustration`: узел (React) / слот `illustration` (Vue)' },
};
const SERVICE_LAYERS = /^(focus ring|state layer|hit area|safe area)/;
const ROLE = { f: 'заливка / цвет', s: 'обводка', sw: 'толщина обводки', r: 'радиус', p: 'отступы', gap: 'интервал', h: 'высота', w: 'ширина', minw: 'мин. ширина', o: 'прозрачность', visible: 'видимость', effects: 'эффект' };
const TYPO = new Set(['fontFamily', 'fontSize', 'fontWeight', 'lineHeight']);

// «type/label/md/size» + «…/line-height» → «type/label/md»
const typoName = (t) => t.replace(/\/(size|line-height)$/, '');

function tokensBlock(s) {
  const rows = []; const service = new Set();
  for (const [layer, items] of Object.entries(s.tokens || {})) {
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
  const mm = (s.minmax || []).map((m) => m.replace(/^(minw|maxw|minh|maxh)=/, (x, k) => ({ minw: 'minWidth ', maxw: 'maxWidth ', minh: 'minHeight ', maxh: 'maxHeight ' }[k])).replace(' RAW', ' числом'));
  if (mm.length) rows.push(`- Min / max корня: ${mm.join(', ')}.`);
  return rows.join('\n') || '- —';
}

// 03.12 (координатор): у каждой оси в таблице — значение по умолчанию (defaultVariant набора из манифеста, первый вариант в Figma);
// размеры — по порядку XS, S, M, L, XL; значение «—» (Progress circle Progress) пишется «—» в кавычках, чтобы не читалось как «нет».
// Умолчание из contract-data (`defaults`), отличное от Figma, допускается только из FIGMA_FIX scripts/defaults-check.mjs и помечается.
const SIZE_ORDER = ['3XS', '2XS', 'XS', 'S', 'SM', 'M', 'MD', 'L', 'LG', 'XL', '2XL', 'Page'];
const sortSizes = (v) => (v.every((x) => SIZE_ORDER.includes(x)) ? [...v].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b)) : v);
const cell = (x) => (x === '—' ? '«—»' : x);
function propsBlock(s, own = {}) {
  const out = [];
  const axes = Object.entries(s.axes || {});
  if (axes.length) {
    out.push('Оси (варианты):', '', '| Ось | Значения | По умолчанию |', '|---|---|---|');
    const fig = s.defaultVariant || {};
    for (const [a, v] of axes) {
      const c = own[a] && fig[a] && own[a] !== fig[a] ? `${cell(own[a])} (в Figma сейчас ${cell(fig[a])} — исправить в Figma)` : cell(own[a] || fig[a] || '—');
      out.push(`| ${a} | ${sortSizes(v).map(cell).join(' · ')} | ${c} |`);
    }
    out.push('');
    out.push(s.variants === s.full ? `Матрица полная: ${s.variants} вариантов.` : `Матрица: ${s.variants} из ${s.full}.`);
  } else out.push('Осей нет: один компонент.');
  const props = (s.props || []);
  if (props.length) {
    out.push('', 'Свойства:', '', '| Свойство | Тип | По умолчанию | Привязано в вариантах |', '|---|---|---|---|');
    for (const p of props) out.push(`| ${p.name} | ${p.type === 'BOOLEAN' ? 'булево' : p.type === 'TEXT' ? 'текст' : p.type === 'INSTANCE_SWAP' ? 'замена экземпляра' : p.type === 'SLOT' ? 'слот' : p.type} | ${p.type === 'TEXT' ? `«${p.def}»` : p.type === 'BOOLEAN' ? (p.def ? 'вкл' : 'выкл') : p.def === undefined ? '—' : `\`${p.def}\``} | ${p.bound} из ${s.variants}${SERVICE_PROPS.has(p.name) ? ' · служебное' : ''}${p.bound < s.variants && PARTIAL_BOUND[s.name] && PARTIAL_BOUND[s.name][p.name] ? ' · так задумано: ' + PARTIAL_BOUND[s.name][p.name] : ''} |`);
  }
  return out.join('\n');
}

const CODE_REACT = new Set([...fs.readFileSync(path.join(ROOT_CB, 'packages/react/src/index.js'), 'utf8').matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]));
const CODE_VUE = new Set(fs.existsSync(path.join(ROOT_CB, 'packages/vue/src')) ? fs.readdirSync(path.join(ROOT_CB, 'packages/vue/src')).filter((f) => f.endsWith('.vue')).map((f) => f.slice(0, -4)) : []);

const ST_PLATFORM = new Set(['Hover', 'Pressed', 'Focus', 'Focused', 'Dragging']);
const ST_INNER = new Set(['Filled', 'Open', 'Copied', 'Authenticating']);

function codeBlock(s, d) {
  const name0 = pascal(s.name);
  const inRepo = CODE_REACT.has(name0) && CODE_VUE.has('Ds' + name0);
  const out = [inRepo
    ? `Код в репо: React \`packages/react/src/index.js\` (\`${name0}\`), Vue \`packages/vue/src/Ds${name0}.vue\`, CSS \`claude-ds/components/${name0}/style.css\`; проверка — \`npm run test:code\`. Прод (DSP / ui-emcd-web, Flutter) — сверка через \`scripts/parity.mjs\`, когда появится манифест кода.`
    : `Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (\`docs/dsp-check-2026-11-12.md\`). Ожидаемый API по правилам имён \`scripts/parity.mjs\`.`, ''];
  const name = pascal(s.name);
  const props = [];
  const cp = CODE_PROPS[s.name] || {};
  for (const [a, v] of Object.entries(s.axes || {})) { if (a === 'State') continue; if (a in cp) { if (cp[a]) props.push(cp[a]); continue; } const bool = v.length <= 2 && v.every((x) => /^(on|off|true|false)$/i.test(x)); props.push(`\`${camel(a)}\`: ${bool ? 'boolean' : sortSizes(v).map(val).join(' | ')}`); }
  for (const p of s.props || []) { if (SERVICE_PROPS.has(p.name) || p.type === 'INSTANCE_SWAP') continue; if (p.name in cp) { if (cp[p.name]) props.push(cp[p.name]); continue; } props.push(`\`${camel(p.name)}\`: ${p.type === 'BOOLEAN' ? `boolean = ${p.def}` : 'string или слот'}`); }
  // Состояния State делятся по источнику (ревью борд 03.12, Period grid item): платформа — не props; из значения / внутреннее — не props;
  // данные (Selected, Today, Error, Disabled…) — props и входят в строку Props, иначе «Props: нет» спорит со строкой состояний. См. docs/LESSONS.md#l-059
  const st = (s.axes || {}).State;
  const stPlat = [], stInner = [], stProps = [];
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
  }
  // 07.12 (E-147): d.codeProps — фактический API кода, когда он отличается от правил имён (состояния одним `state`, а не булевыми). См. docs/LESSONS.md#l-092
  const allProps = d.codeProps || [...props, ...stProps.filter((x) => !props.some((y) => y.split(':')[0] === x.split(':')[0]))];
  out.push(`- Vue: \`<Ds${name}>\`; Flutter: \`Ds${name}\`.`);
  if (s.status === 'service') out.push('- Служебный набор: в публичный API библиотеки не выходит — внутренняя часть родителя.');
  out.push(`- Props: ${allProps.join('; ') || 'нет'}.`);
  if (st) {
    // 03.12: платформенные состояния — только из значений оси State (у Period grid item Focus нет). См. docs/LESSONS.md#l-066
    // Focus — если он есть у набора: значение State или кольцо фокуса (свойство, слой, база с кольцом).
    const ring = (s.props || []).some((p) => p.name === 'Focus ring') || (s.layers && s.layers.ring > 0) || Object.keys(s.nested || {}).some((k) => /^_(Focus ring|Selection control|Field base|List row)$/.test(k));
    const plat = [...(ring || stPlat.some((v) => /^Focus/.test(v)) ? ['Focus'] : []), ...stPlat.filter((v) => !/^Focus/.test(v))];
    const parts = plat.length ? [`${plat.join(', ')} — из платформы, не props`] : [];
    if (stInner.length) parts.push(`${stInner.join(', ')} — из значения или внутреннее, не props`);
    if (d.codeStates) parts.push(d.codeStates); else if (stProps.length) parts.push(`${stProps.map((x) => x.split(':')[0]).join(', ')} — props`);
    out.push(`- Состояния (${st.join(', ')}): ${parts.join('; ')}.`);
  }
  for (const x of d.code || []) out.push(`- ${x}`);
  return out.join('\n');
}

function build(d) {
  const s = sets.get(d.name);
  if (!s) throw new Error(`contract-build: набора «${d.name}» нет в манифесте`);
  const board = s.boards.find((b) => b.v3);
  const layers = s.layers || {};
  const svc = [['кольцо фокуса', layers.ring], ['зона Web', layers.hitWeb], ['зона касания', layers.hitApp], ['безопасное поле', layers.safe]].map(([n, c]) => `${n} ${c || 0}`).join(' · ');
  const nested = Object.entries(s.nested || {}).map(([n, c]) => `${n === '(icons)' ? 'иконки' : `\`${n}\``} ×${c}`).join(', ');
  const L = [];
  L.push(`# ${s.name} — контракт (${date})`, '');
  L.push('Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.');
  L.push('Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json` и `scripts/contract-data.mjs` — править там, не здесь.', '');
  L.push('## 1. Identity');
  L.push(`- Набор: \`${s.name}\`. Status: ${s.status}. Level: ${s.level}.`);
  L.push(`- Figma: Components, страница «${s.page}» (\`${s.pageId}\`), ${s.type === 'SET' ? 'набор' : 'компонент'} \`${s.id}\`. Платформы: ${d.platformsList || 'Web, Mobile web, iOS, Android'}.`);
  for (const x of d.identity || []) L.push(`- ${x}`);
  L.push('', '## 2. Intent');
  L.push(`- ${d.what}`);
  L.push(`- Когда использовать: ${d.use}`);
  L.push(`- Когда нет: ${d.dont}`);
  if (d.rule) { L.push('- Правило выбора варианта:'); for (const r of d.rule) L.push(`  - ${r}`); }
  if (d.never) L.push(`- Не делаем: ${d.never}`);
  L.push('', '## 3. Anatomy', list(d.anatomy));
  if (nested) L.push(`- Вложено: ${nested}.`);
  L.push(`- Служебные слои (вариантов из ${s.variants}): ${svc}.`);
  L.push('', '## 4. States');
  L.push(`- Группа модели состояний (\`docs/components.md\`): ${d.group}.`);
  L.push(list(d.states));
  L.push('', '## 5. Properties', propsBlock(s, d.defaults));
  if (d.propsNote) L.push('', list(d.propsNote));
  L.push('', '## 6. Content / slots', list(d.content));
  L.push('', '## 7. Events', list(d.events));
  L.push('', '## 8. Behavior', list(d.behavior));
  L.push('', '## 9. Accessibility', list(d.a11y));
  L.push('', '## 10. Tokens', tokensBlock(s));
  if (s.rawCount) L.push(`- Значений без переменной: ${s.rawCount}${s.raw && s.raw.length ? ` (напр. ${s.raw.slice(0, 4).map((x) => `\`${x}\``).join(', ')})` : ''} — размеры слоёв зон и то, что перечислено в разделе 14.`);
  // Фраза «Pressed остаётся» — только если Pressed есть в оси State набора (ревью борд 03.12).
  // Строку про Hover убираем, если в оси State нет Hover (Code cell, Selection group).
  const stAx = (s.axes || {}).State; const hasPressed = (stAx || []).includes('Pressed'); const noHover = stAx && !stAx.includes('Hover');
  L.push('', '## 11. Platforms', list((d.platforms || []).filter((x) => !(noHover && /^Hover — только с указателем/.test(x))).map((x) => (hasPressed ? x : x.replace(/, Pressed остаётся\./, '.')))));
  L.push('', '## 12. Figma projection');
  L.push(`- ${s.type === 'SET' ? `Набор \`${s.name}\`, вариантов ${s.variants} из ${s.full}` : `Компонент \`${s.name}\``}; оси: ${Object.keys(s.axes || {}).join(', ') || 'нет'}.`);
  L.push(`- Борда: ${board ? `«${board.name}», разделов ${board.sections.length}` : 'шаблона v3 нет'}.`);
  L.push(`- Описание: ${s.descLen} знаков, разделы: ${(s.descHeads || []).join(' ')}`);
  for (const x of d.figma || []) L.push(`- ${x}`);
  L.push('', '## 13. Code projection', codeBlock(s, d));
  L.push('', `## 14. Acceptance (${date})`);
  L.push(`- \`audit.plugin.js\` — ${d.accept.audit}.`);
  L.push(`- \`variables-check.plugin.js\` — ${d.accept.vc}.`);
  L.push(`- \`audit-parity.plugin.js\` — ${d.accept.ap}.`);
  L.push(`- \`npm run parity\` — токены набора есть в репо или ждут Publish (\`docs/parity-baseline.json\`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет \`npm run test:code\`.`);
  L.push(`- Не проверено: ${d.accept.not || 'стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката)'}.`);
  L.push('', '## 15. Migration', list(d.migration));
  if (d.todo && d.todo.length) L.push('', 'Осталось доделать (после пакета правок beta 2026-11-13):', list(d.todo));
  return L.join('\n') + '\n';
}

// ---------- draft ----------
// 07.12 (E-163): у draft-наборов с кодом §13 — из кода, а не из свойств Figma: умолчания кода до major (пометка NM). См. docs/LESSONS.md#l-092
const DRAFT_CODE = {
  'Status bar': { codeProps: ['`caption`: строка или слот', '`showCaption`: boolean = true', '`showLegend`: boolean = true', '`segments`: [{ tone: danger | warning | success | neutral, label, count, value }] — вместо свойств Figma «Danger label», «Danger value», «Show danger» и т. д.: сегмент дорожки — при count > 0, пункт легенды — у каждого статуса, значение `value` или count, при нуле «—» (E-158); статуса нет в продукте — не передавать'] },
  'Account widget': { codeProps: ['`type`: main | trading | mining', '`layout`: compact | web', '`label`, `amount`, `decimals`: строка или слот', '`rows`, `pending`, `actions`, `changes`: данные', '`showInfo`: boolean = true (Figma Show info = Off; false — в следующем major, NM-16)', '`showBadge`: boolean = true', '`showChanges`: boolean = true (Figma Show changes = Off; false — в следующем major, NM-11)', '`showSubBalances`: boolean = true', '`showPending`: boolean = true', '`onTransfer`, `transferLabel`'] },
};
const TBD = '- Не описано: заполнить при переводе в beta.';
const DRAFT = new Map(fs.readFileSync('scripts/contract-draft-data.txt', 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))
  .map((l) => { const [name, what, use, dont, a11y, legacy, rule, anatomy, never, behavior, content] = l.split(' | ').map((x) => x.trim()); return [name, { what, use, dont, a11y, legacy, rule, anatomy, never, behavior, content }]; }));

// Базы, над которыми собраны draft-наборы (замена на месте). Новая база — добавить сюда и в BASE_PROPS scripts/agent-docs.mjs.
const DRAFT_BASE = {
  '_List row': { date: '2026-11-13', doc: 'docs/components/list-row.md', props: 'Label, Description, Show description, Subvalue, Show leading, Show trailing, слоты Leading и Trailing, Selected, Show selection, Selection control, Divider, Focus ring, Show hit area, Safe margin' },
  // Панели: база — нераскрытый слой `overlay surface` (фон, радиус, тень); свойства остаются у набора (props нет).
  '_Overlay surface': { date: '2026-11-13', doc: 'docs/components/overlay-surface.md' },
};

function buildDraft(s) {
  const d = DRAFT.get(s.name) || {};
  const board = s.boards.find((b) => b.v3);
  const layers = s.layers || {};
  const svc = [['кольцо фокуса', layers.ring], ['зона Web', layers.hitWeb], ['зона касания', layers.hitApp], ['безопасное поле', layers.safe]].map(([n, c]) => `${n} ${c || 0}`).join(' · ');
  const nested = Object.entries(s.nested || {}).map(([n, c]) => `${n === '(icons)' ? 'иконки' : `\`${n}\``} ×${c}`).join(', ');
  const st = (s.axes || {}).State;
  const f = findings(s);
  // Набор, заменённый на месте надстройкой над базой: свойства и токены живут в базе, плагины по набору прогнаны.
  const base = Object.keys(DRAFT_BASE).find((k) => (s.nested || {})[k] === s.variants);
  const L = [];
  L.push(`# ${s.name} — контракт · draft (${date})`, '');
  const B = base && DRAFT_BASE[base];
  L.push(base && !B.props ? `Заготовка: собрана автоматически. Набор заменён на месте (${B.date}): фон, радиус и тень — слой \`overlay surface\`, нераскрытый экземпляр базы \`${base}\`; свойства набора не менялись. Поверхность, токены и приёмка базы — \`${B.doc}\`. Status остаётся draft до ручного чеклиста и «ок» Стефана.`
    : base ? `Заготовка: собрана автоматически. Набор заменён на месте надстройкой над базой \`${base}\` (${DRAFT_BASE[base].date}); свойства, слоты, токены и приёмка базы — \`${DRAFT_BASE[base].doc}\`. Status остаётся draft до ручного чеклиста и «ок» Стефана.`
    : 'Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.');
  L.push('Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.');
  L.push('При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.', '');
  L.push('## 1. Identity');
  L.push(`- Набор: \`${s.name}\`. Status: ${s.status || 'не указан'}. Level: ${s.level}.`);
  // Платформы — как у beta по умолчанию: без строки шапка борды выходит без поля «Платформы» (ревью 03.12: Slider).
  L.push(`- Figma: Components, страница «${s.page}» (\`${s.pageId}\`), ${s.type === 'SET' ? 'набор' : 'компонент'} \`${s.id}\`. Платформы: Web, Mobile web, iOS, Android.`);
  L.push('', '## 2. Intent');
  L.push(`- ${d.what || 'Не описано.'}`);
  L.push(`- Когда использовать: ${d.use || 'не описано'}`);
  L.push(`- Когда нет: ${d.dont || 'не описано'}`);
  // Необязательные столбцы 7–11 (волна 3, 03.12: Slider, Sparkline): правило выбора, анатомия, «не делаем», поведение, длинный текст / локали; пункты — через « ;; ».
  const many = (x) => (x || '').split(' ;; ').map((y) => y.trim()).filter(Boolean);
  if (many(d.rule).length) { L.push('- Правило выбора варианта:'); for (const x of many(d.rule)) L.push(`  - ${x}`); } else L.push('- Правило выбора варианта: не описано — заполнить при переводе в beta.');
  if (d.never) L.push(`- Не делаем: ${d.never}`);
  L.push('', '## 3. Anatomy');
  for (const x of many(d.anatomy)) L.push(`- ${x}`);
  L.push(`- Слои с токенами: ${code(Object.keys(s.tokens || {}).filter((k) => k !== '(root)' && !SERVICE_LAYERS.test(k))) || '—'}.`);
  if (nested) L.push(`- Вложено: ${nested}.`);
  L.push(`- Служебные слои (вариантов из ${s.variants}): ${svc}.`);
  L.push('', '## 4. States');
  L.push(st ? `- Ось State: ${st.join(' · ')}. Группа модели состояний (\`docs/components.md\`) — определить при переводе в beta.` : '- Оси State нет.');
  L.push('', '## 5. Properties', propsBlock(s));
  if (base && B.props) L.push('', `Свойства — на раскрытом экземпляре базы \`${base}\` (слой \`${base}\`): ${DRAFT_BASE[base].props}. Таблица — \`${DRAFT_BASE[base].doc}\`, раздел 5.`);
  L.push('', '## 6. Content / slots', many(d.content).length ? list(many(d.content)) : TBD);
  L.push('', '## 7. Events', TBD);
  L.push('', '## 8. Behavior', many(d.behavior).length ? list(many(d.behavior)) : TBD);
  L.push('', '## 9. Accessibility', d.a11y ? `- ${d.a11y}` : TBD);
  L.push('', '## 10. Tokens', tokensBlock(s));
  if (s.rawCount) L.push(`- Значений без переменной: ${s.rawCount}${s.raw && s.raw.length ? ` (напр. ${s.raw.slice(0, 4).map((x) => `\`${x}\``).join(', ')})` : ''}.`);
  L.push('', '## 11. Platforms', TBD);
  L.push('', '## 12. Figma projection');
  L.push(`- ${s.type === 'SET' ? `Набор \`${s.name}\`, вариантов ${s.variants} из ${s.full}` : `Компонент \`${s.name}\``}; оси: ${Object.keys(s.axes || {}).join(', ') || 'нет'}.`);
  L.push(`- Борда: ${board ? `«${board.name}», разделов ${board.sections.length}` : 'шаблона v3 нет'}.`);
  L.push(`- Описание: ${s.descLen} знаков, разделы: ${(s.descHeads || []).join(' ') || '—'}`);
  L.push('', '## 13. Code projection', codeBlock(s, DRAFT_CODE[s.name] || {}));
  L.push('', `## 14. Acceptance (${date})`);
  L.push(base && !B.props ? `- Плагины \`audit\`, \`variables-check\`, \`audit-parity\` прогнаны после замены (${B.date}): \`audit\` 0, OVERLAY и SERVICE 0; остаток (числа min / max и др.) — в замечаниях ниже и в \`${B.doc}\`, раздел 14. Стенд — на пилоте базы.`
    : base ? `- Плагины \`audit\`, \`variables-check\`, \`audit-parity\` прогнаны после замены (${DRAFT_BASE[base].date}): по набору 0; замечания базы — \`${DRAFT_BASE[base].doc}\`, раздел 14. Стенд — на пилоте базы.`
    : '- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.');
  L.push(f.length ? '- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:' : '- Замечаний по манифесту нет.');
  for (const [c, x] of f) L.push(`  - ${c}: ${x}`);
  L.push('', '## 15. Migration', `- Legacy: ${d.legacy || 'не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах'}`);
  return L.join('\n') + '\n';
}

const inData = new Set(DATA.map((d) => d.name));
const NO_DRAFT = new Set(['beta', 'stable', 'service', 'template']);
const noData = [...sets.values()].filter((s) => s.status === 'service' && !inData.has(s.name)).map((s) => s.name);
if (noData.length) throw new Error(`contract-build: служебные наборы без записи в contract-data.mjs: ${noData.join(', ')}`);
// 03.12: заготовки и для организмов и виджетов (платформа — нет: рамки для макетов). Deprecated — без заготовки (раньше давал
// дубль «amount-deprecated.md»: набор лежит в sets дважды — по имени и без суффикса). Служебные «_…» без строки Status — тоже нет.
const drafts = [...new Set(sets.values())].filter((s) => !NO_DRAFT.has(s.status) && s.status !== 'deprecated' && s.level !== 'platform' && !inData.has(s.name) && !(s.status == null && s.name.startsWith('_')));
const out = [...DATA.map((d) => [d.name, () => build(d)]), ...drafts.map((s) => [s.name, () => buildDraft(s)])];

let changed = 0;
fs.mkdirSync('docs/components', { recursive: true });
for (const [name, make] of out) {
  const file = `docs/components/${kebab(name)}.md`;
  const text = make();
  // 07.12 (E-159): сокращение чисел до K / M делает продукт — в коде DS форматирования нет; контракт не приписывает коду поведение, которого нет. См. docs/LESSONS.md#l-094
  if (/код (DS )?сокращает/.test(text)) throw new Error(`contract-build: ${file} — «код сокращает»: в коде DS сокращения чисел нет, пишите «продукт сокращает до передачи» (E-159)`);
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (old === text) continue;
  changed++;
  if (check) console.log(`✗ ${file}: отличается от сборки — node scripts/contract-build.mjs`);
  else fs.writeFileSync(file, text);
}
console.log(`contract-build: наборов ${DATA.length}, draft ${drafts.length}, ${check ? 'расходится' : 'записано'} ${changed}`);
process.exit(check && changed ? 1 : 0);
