// Разделы Claude DS из репо (E9 GOAL-6, 08.12): *.md в корне project/ артефакта (не больше 24) и блоки README.
// Источники: docs/patterns.md (каркасы, конструкции, паттерны), docs/motion.md, docs/platforms.md, docs/levels.md,
// build/json (бренды и темы), icons/ (иконки, монеты, логотипы), claude-ds/sections/*.md (руками: спецификация переноса),
// docs/contracts/*.json (режимы Concept и Production-ready), claude-ds/registry.json (реестр).
// Руками в артефакте не правим: следующая синхронизация перезапишет. См. docs/LESSONS.md#l-112
import fs from 'node:fs';
import path from 'node:path';
import { loadContracts, cdsFolder } from './contract-json.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const rj = (f) => JSON.parse(rd(f));
const ex = (f) => fs.existsSync(path.join(ROOT, f));
const HEAD = (src) => `<!-- claude-ds: раздел собран из репо (${src}); правки — в репо, следующая синхронизация перезапишет -->\n`;

// Срез markdown по заголовкам уровня 2: от заголовка, начинающегося с `from`, до следующего «## » не из списка `keep`.
function slice(md, starts) {
  const lines = md.split('\n');
  const out = [];
  let on = false;
  for (const l of lines) {
    if (/^## /.test(l)) on = starts.some((s) => l.startsWith(`## ${s}`));
    if (on) out.push(l);
  }
  return out.join('\n').replace(/^## /gm, '## ').trim();
}
const demote = (md) => md.replace(/^(#{1,5}) /gm, '#$1 ');

export function buildSections({ CODE, status }) {
  const files = new Map();
  const patterns = rd('docs/patterns.md');
  const manifest = rj('docs/ds-manifest.json');

  // 1. Каркасы (лейауты)
  const layouts = manifest.layouts || [];
  files.set('layouts.md', HEAD('docs/patterns.md §1–§2, docs/ds-manifest.json layouts') + ['# Каркасы и разделы страницы', '',
    'Экран собирается в каркасе: Web — `Layout / Web`, Compact (App и мобильный веб) — `Layout / Compact`. Каркас задаёт сетку, поля, место Sidebar / Top bar / Tab bar / Action bar; разделы и блоки — внутри (раздел «Конструкции»).', '',
    `## Каркасы-компоненты Figma (${layouts.length})`, '', '| Каркас | Оси | Вариантов | Правило |', '|---|---|---|---|',
    ...layouts.map((l) => `| ${l.name} | ${Object.entries(l.axes || {}).map(([a, v]) => `${a}: ${v.join(' · ')}`).join('; ')} | ${l.variants ?? '—'} | ${(l.desc || '').replace(/\|/g, '/').replace(/\n+/g, ' ').slice(0, 400)} |`), '',
    demote(slice(patterns, ['1.', '2.']))].join('\n') + '\n');

  // 2. Конструкции (блоки, шаблоны, конструкции по продуктам)
  files.set('constructions.md', HEAD('docs/patterns.md §0.2, §3, §4, §7') + ['# Конструкции: блоки, шаблоны экранов, конструкции по продуктам', '',
    'Конструкция — устойчивое сочетание компонентов под задачу (баланс, ряд показателей, график с периодом, статусы воркеров, фильтры + таблица…). Собирая экран, сначала ищи конструкцию здесь, потом компоненты.', '',
    demote(slice(patterns, ['0.2', '3.', '4.', '7.']))].join('\n') + '\n');

  // 3. Паттерны и правила выбора
  files.set('patterns.md', HEAD('docs/patterns.md §0, §0.0, §0.3, §0.4, §6') + ['# Паттерны и правила выбора', '',
    'Обязательные решения и единый набор паттернов §6: у каждого — правило, пределы, верно / неверно, платформы. Одна задача — один способ.', '',
    demote(slice(patterns, ['0. ', '0.0', '0.3', '0.4', '6.']))].join('\n') + '\n');

  // 4. Движение, платформы, уровни
  files.set('motion.md', HEAD('docs/motion.md') + rd('docs/motion.md'));
  files.set('platforms.md', HEAD('docs/platforms.md, docs/levels.md') + rd('docs/platforms.md').trim() + '\n\n' + demote(rd('docs/levels.md')).trim() + '\n');

  // 5. Бренды и темы
  const brands = [['emcd', 'EMCD'], ['geometria', 'Geometria'], ['wl-default', 'WL Default']];
  const themes = ['dark', 'light'];
  const J = {};
  for (const [b] of brands) for (const t of themes) { const f = `build/json/${b}.${t}.ios.json`; if (ex(f)) J[`${b}.${t}`] = rj(f); }
  const base = J['emcd.dark'] || {};
  const keys = Object.keys(base).filter((k) => !k.startsWith('brand') && brands.some(([b]) => themes.some((t) => J[`${b}.${t}`] && JSON.stringify(J[`${b}.${t}`][k]) !== JSON.stringify(J[`emcd.${t}`]?.[k]))));
  const kebab = (k) => k.replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/([0-9])([A-Z])/g, '$1-$2').toLowerCase();
  const fonts = brands.map(([b, n]) => `| ${n} | ${J[`${b}.dark`]?.brandFontFamilyText ?? '—'} | ${J[`${b}.dark`]?.brandFontFamilyDisplay ?? '—'} | ${['Xs', 'Sm', 'Md', 'Lg'].map((r) => J[`${b}.dark`]?.[`brandRadius${r}`] ?? '—').join(' · ')} |`);
  files.set('brands-themes.md', HEAD('build/json/<бренд>.<тема>.ios.json') + ['# Бренды и темы', '',
    'Бренд (EMCD · Geometria · WL Default) и тема (Dark · Light) — режимы токенов, компоненты одни. В токенах этого артефакта — EMCD; другой бренд в концепте — только заменой значений из таблиц ниже (CSS-переменные с теми же именами), без своих цветов.', '',
    '## Шрифты и скругления', '', '| Бренд | Текст | Display | radius xs · sm · md · lg |', '|---|---|---|---|', ...fonts, '',
    `## Семантические токены, которые меняются от бренда (${keys.length})`, '',
    `| Токен | ${brands.flatMap(([, n]) => themes.map((t) => `${n} ${t}`)).join(' | ')} |`, `|---|${brands.flatMap(() => themes.map(() => '---|')).join('')}`,
    ...keys.map((k) => `| \`${kebab(k)}\` | ${brands.flatMap(([b]) => themes.map((t) => String(J[`${b}.${t}`]?.[k] ?? '—'))).join(' | ')} |`), '',
    'Остальные семантические токены у брендов совпадают. Expressive (декор: свет, стекло) — отдельный слой, только pool и Monitoring на мощных устройствах; по умолчанию Base.'].join('\n') + '\n');

  // 6. Иконки, монеты, логотипы, иллюстрации
  const names = (d) => (ex(d) ? fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort() : []);
  const icons = names('icons/svg'), coins = names('icons/symbols/coin'), logos = names('icons/symbols/logo'), nav = names('icons/nav');
  const bundle = ex('claude-ds/bundle/bundle.js') ? rd('claude-ds/bundle/bundle.js') : '';
  const inCode = icons.filter((n) => bundle.includes(`"${n}"`) || bundle.includes(`'${n}'`) || bundle.includes(`${n}:`));
  files.set('icons.md', HEAD('icons/svg, icons/nav, icons/symbols, docs/icons.md') + ['# Иконки, монеты, логотипы, иллюстрации', '',
    `Иконки — ${icons.length} (Figma Icons = репо \`icons/svg\`), навигация (залитые активные) — ${nav.length}, монеты — ${coins.length}, логотипы — ${logos.length}. Файлы — в группах ассетов этого артефакта (Icons, Navigation, Coins, Logos). Иллюстраций в репо нет (нет данных): Empty state без иллюстрации или с иллюстрацией продукта — отклонение в спецификации переноса.`, '',
    `**В коде:** \`Icon\` (\`window.EMCD.Icon\`, \`name\`) знает ${inCode.length} из ${icons.length}; остальные в концепте — \`<img>\` из группы Icons с подписью «иконка вне реестра кода» в спецификации переноса. Монета — компонент Coin (\`Avatar\` Type=Coin в Figma), не иконка.`, '',
    demote(rd('docs/icons.md')).trim(), '',
    `## Иконки (${icons.length})`, '', icons.map((n) => `\`${n}\`${inCode.includes(n) ? '' : '°'}`).join(' · '), '', '° — нет в реестре кода `Icon` (scripts/icons-code.mjs LIST).', '',
    `## Навигация (${nav.length})`, '', nav.map((n) => `\`${n}\``).join(' · '), '',
    `## Монеты (${coins.length})`, '', coins.map((n) => `\`${n}\``).join(' · '), '',
    `## Логотипы (${logos.length})`, '', logos.map((n) => `\`${n}\``).join(' · ')].join('\n') + '\n');

  // 7. Спецификация переноса (руками, claude-ds/sections)
  if (ex('claude-ds/sections')) for (const f of fs.readdirSync(path.join(ROOT, 'claude-ds/sections')).filter((x) => x.endsWith('.md'))) files.set(f, HEAD(`claude-ds/sections/${f}`) + rd(`claude-ds/sections/${f}`));

  // README: режимы, реестр, разделы
  const contracts = [...new Set(loadContracts().values())];
  const prod = contracts.filter((c) => ['beta', 'stable'].includes(c.identity.status) && c.implementations.react?.status === 'implemented' && c.implementations.vue?.status === 'implemented')
    .map((c) => c.name).sort();
  const absent = contracts.filter((c) => ['beta', 'stable'].includes(c.identity.status) && c.implementations.react?.status === 'absent').map((c) => c.name).sort();
  const draftCode = contracts.filter((c) => c.identity.status === 'draft' && c.implementations.react?.status === 'implemented').map((c) => c.name).sort();
  const dsp = contracts.filter((c) => c.implementations.dspVue?.status === 'implemented').length;
  // Карточки с кодом без контракта (наборов Figma нет: Icon — библиотека Icons, Table — паттерн из Table header cell + Table row): статус — claude-ds/status.json (E-469)
  const withContract = new Set(contracts.map((c) => cdsFolder(c.name)));
  const MERGED_CODE = new Set(['Coin', 'CoinStack', 'Counter', 'LegendSwatch', 'Spinner']); // уже в строке «Слитые наборы»
  const noContract = (st) => Object.entries(status).filter(([n, s]) => s === st || (Array.isArray(st) && st.includes(s))).map(([n]) => n).filter((n) => CODE.has(n) && !withContract.has(n) && !MERGED_CODE.has(n)).sort();
  const NOTE = { Icon: 'Icon (иконки реестра кода — список в icons.md; иконка вне реестра — Concept)', Table: 'Table (паттерн: Table header cell + Table row)' };
  const prodExtra = noContract(['beta', 'stable']).map((n) => NOTE[n] || n);
  draftCode.push(...noContract('draft')); draftCode.sort();
  const fl = contracts.filter((c) => c.implementations.flutter?.status === 'implemented').length;
  const modes = ['<!-- claude-ds:modes -->', '## Режимы: Concept и Production-ready', '',
    'Перед сборкой назови режим. Не назван — **Concept**.', '',
    '**Concept** — быстрый интерактивный концепт. Можно: 🟢 stable и 🟡 beta, карточки-спецификации без кода (собирать по README на токенах), 🟠 draft — только по прямой просьбе. Каждый эксперимент (свой блок, компонент вне системы, draft, иконка вне реестра кода, отступ вне шкалы) помечается на экране тегом «Эксперимент» (Badge S Neutral) и строкой в спецификации переноса. Концепт без спецификации переноса не закончен (раздел «Спецификация переноса»).', '',
    '**Production-ready** — только наборы с проверенной реализацией на целевой платформе по статусам контрактов (`docs/contracts/*.json` → `implementations`): Figma beta / stable и реализация `implemented` (проверка — `npm run test:code`, SSR React и Vue). Экспериментов, draft, deprecated и карточек без кода нет; любое отклонение — стоп и вопрос, не самодеятельность.', '',
    '| Целевая платформа | Наборов с проверенной реализацией | Что можно |', '|---|---|---|',
    `| Web — пакеты репо React / Vue (\`window.EMCD\`, \`packages/vue\`) | ${prod.length + prodExtra.length} | ${prod.join(', ')}; без контракта: ${prodExtra.join(', ')} |`,
    `| DSP Vue (production Web) | ${dsp} | нет данных о реализации (манифеста кода DSP нет) — Production-ready под DSP не собирать, только Concept + спецификация переноса |`,
    `| Flutter (App) | ${fl} | нет данных — Production-ready под App не собирать, только Concept + спецификация переноса |`, '',
    'Слитые наборы с кодом под старым именем — тоже Production-ready на Web: Counter (= Badge Content=Number), Spinner (= Progress circle Mode=Indeterminate), LegendSwatch (= Marker), Coin (= Avatar Type=Coin), CoinStack (= Avatar group Type=Coin).', '',
    `Кода нет (Figma beta, React absent, ${absent.length}): ${absent.map((n) => (n === 'Marker' ? 'Marker (кроме Legend swatch — код LegendSwatch)' : n === 'Progress circle' ? 'Progress circle (кроме Indeterminate — код Spinner)' : n)).join(', ')} — только Concept.`, '',
    `Код есть, дизайн draft (${draftCode.length}): ${draftCode.join(', ')} — только Concept по прямой просьбе.`,
    '<!-- /claude-ds:modes -->'].join('\n');

  const reg = rj('claude-ds/registry.json');
  const regMd = ['<!-- claude-ds:registry -->', '## Реестр: Figma Components ↔ эта система', '',
    'Каждый набор Figma beta / stable — карточка здесь, карточка-спецификация без кода (раздел «Кода нет» в README карточки) или строка ниже. Сверка — `scripts/cds-registry.mjs --check`.', '',
    '**Слияния 22.11 (в макетах и спецификации переноса — имя Figma, в коде — имя кода):** Counter → Badge Content=Number (код `Counter`); Spinner, Circle timer → Progress circle Mode=Indeterminate / Timer (код `Spinner` — только Indeterminate); Legend swatch → Marker (код `LegendSwatch`); Coin → Avatar Type=Coin (код `Coin`); Coin stack → Avatar group Type=Coin (код `CoinStack`).', '',
    '| Набор Figma | Где в системе |', '|---|---|',
    ...Object.entries(reg.covered || {}).map(([n, v]) => `| ${n} | в карточке ${v.card} — ${v.why} |`),
    ...Object.entries(reg.excluded || {}).map(([n, v]) => `| ${n} | нет карточки: ${v} |`),
    '<!-- /claude-ds:registry -->'].join('\n');

  const secMd = ['<!-- claude-ds:sections -->', '## Разделы', '',
    '| Раздел | Что внутри |', '|---|---|',
    '| layouts.md | каркасы Web и Compact, сетка, разделы страницы |',
    '| constructions.md | конструкции: баланс, ряд показателей, график с периодом, статусы, фильтры + таблица, история…; шаблоны экранов; конструкции по продуктам |',
    '| patterns.md | обязательные решения и паттерны §6: состояния, подтверждения, формы, таблицы, поиск, навигация, выбор значения, графики, финансовые операции, вход / KYC / 2FA, мастера, UX writing |',
    '| motion.md | токены и правила движения, reduced motion |',
    '| platforms.md | Web · Mobile web · iOS · Android, уровни атом → флоу |',
    '| brands-themes.md | EMCD · Geometria · WL Default × Dark · Light |',
    '| icons.md | иконки, навигация, монеты, логотипы; что есть в коде |',
    '| transfer-spec.md | спецификация переноса концепта: шаблон и пример (дашборд Mining US) |',
    '<!-- /claude-ds:sections -->'].join('\n');
  return { files, blocks: [['modes', modes], ['registry', regMd], ['sections', secMd]] };
}
