// Дерево решений «задача → каркас / конструкция / компонент» для агентов (P5, 07.12) — раздел 7 в docs/agent-brief-ds2.md.
// Вход: docs/ds-manifest.json (опубликованные наборы; раздел layouts — оси каркасов Layout / Web и Layout / Compact),
//       docs/components/*.md («Когда использовать» / «Когда нет» из контрактов; без контракта — scripts/no-contract.mjs),
//       docs/levels.md (в каких разделах patterns живут конструкции), docs/patterns.md (заголовки конструкций).
// Рукописная часть — группы задач TASKS, строки каркасов LAYOUT_ROWS и правила 7.0 в шаблоне.
// Выход: блок между <!-- tree:start --> и <!-- tree:end --> в docs/agent-brief-ds2.md.
// Запуск: node scripts/agent-tree.mjs [--check]
//   --check: ничего не пишет; код 1, если (а) опубликованный набор не стоит ни в одной группе TASKS или в TASKS есть имя не из манифеста;
//   (б) в манифесте нет раздела layouts, у значения оси Page (Layout / Web) или Kind (Layout / Compact) нет строки в LAYOUT_ROWS,
//   или в LAYOUT_ROWS есть строка для значения, которого нет в Figma; (в) строка «Конструкция» в docs/levels.md не называет разделы
//   patterns или названный раздел пуст; (г) у конструкции §3 / §7 нет строки «Образец» (Figma «📐 Конструкции»);
//   (д) блок на диске отличается от сборки. См. docs/LESSONS.md#l-100 (E-296: проверка обещала то, чего не делала).
//   (е) рецепт конструкции (§3 / §6 / §7, кроме строк «Где / Расхождения / Источник / сверки») или «Когда / Когда нет» контракта называет набор не из манифеста,
//   deprecated или снятый (Amount, Search, Counter, Select compact, Table, List…). См. docs/LESSONS.md#l-101 (E-324, E-332, E-333).
// Опубликованный набор = набор манифеста без «_» в начале и без deprecated (draft, beta, stable, platform, template — входят).
import fs from 'node:fs';
import { NO_CONTRACT } from './no-contract.mjs';

const check = process.argv.includes('--check');
const BRIEF = 'docs/agent-brief-ds2.md';
const manifest = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));
const sets = manifest.pages.flatMap((p) => p.sets.map((s) => ({ ...s, level: p.level })));
const published = sets.filter((s) => !/^_/.test(s.name) && s.status !== 'deprecated' && !/deprecated/i.test(s.name) && s.status !== 'service');
const byName = new Map(published.map((s) => [s.name, s]));

// Группы задач. Новый набор в манифесте → добавить сюда (иначе --check падает). Порядок внутри группы — от частого к редкому.
const TASKS = [
  ['Запустить действие', ['Button', 'Icon button', 'Floating button', 'Action bar', 'Bulk action bar']],
  ['Ввести значение', ['Input', 'Textarea', 'Password field', 'Code input', 'Code cell', 'Input amount', 'Date range field', 'File upload', 'Slider']],
  ['Выбрать из вариантов', ['Select', 'Segmented', 'Segment', 'Chip', 'Checkbox', 'Radio', 'Toggle', 'Selection group', 'Radio card', 'Multiselect', 'Multiselect option', 'Menu', 'Menu item', 'Dropdown panel']],
  ['Выбрать дату или период', ['Calendar', 'Date cell', 'Date range panel', 'Period grid · Desktop', 'Period grid · Mobile', 'Time picker wheel', 'Period grid item · Desktop', 'Period grid item · Mobile']],
  ['Перейти между разделами', ['Sidebar', 'Nav item', 'Top bar', 'Tab bar', 'Tab bar item', 'Tabs', 'Tab', 'Page header', 'Breadcrumbs', 'Breadcrumb item', 'Pagination', 'Pagination item', 'Page indicator', 'Scrollbar']],
  ['Показать данные', ['Stat card', 'Key-value row', 'List item', 'Table row', 'Table cell', 'Table header cell', 'Transaction', 'Address', 'Card', 'Accordion', 'Section header', 'Text block', 'Divider', 'Avatar', 'Avatar group', 'Badge', 'Status', 'Marker', 'Legend item']],
  ['Показать график', ['Chart card', 'Chart plot', 'Chart axis', 'Chart metric', 'Chart crosshair', 'Chart tooltip', 'Chart gauge', 'Sparkline', 'Status bar']],
  ['Показать сущность EMCD (виджет, сводка)', ['Account widget', 'Stat strip', 'Fleet summary', 'Status summary', 'Table summary bar', 'Currency item', 'Profile block', 'Authorization widget']],
  ['Показать прогресс, загрузку или итог', ['Progress', 'Progress circle', 'Skeleton', 'Step', 'Step symbol', 'Step trail', 'Step progress', 'Stepper vertical', 'Step text vertical', 'Empty state', 'Status screen', 'Status screen · Fullscreen', 'Status screen · Fullscreen · Details']],
  ['Сообщить, подсказать, предложить', ['Toast', 'Suggest', 'Notification', 'Tooltip', 'Tooltip tour', 'Promo card', 'Promo carousel']],
  ['Открыть окно поверх страницы', ['Modal', 'Sheet', 'Side panel']],
  ['Показать систему в макете (не код)', ['OS status bar', 'Home indicator', 'Browser bar', 'Keyboard', 'iOS Face ID prompt', 'iOS Permission alert', 'Cursor']],
];

const kebab = (s) => s.replace(/^_/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
const usage = (name) => {
  const f = `docs/components/${kebab(name)}.md`;
  if (fs.existsSync(f)) {
    const t = fs.readFileSync(f, 'utf8');
    const u = (t.match(/^- Когда использовать: (.*)$/m) || [])[1];
    const n = (t.match(/^- Когда нет: (.*)$/m) || [])[1];
    if (u && n && !/^не описано/.test(u)) return [u, n];
  }
  if (NO_CONTRACT[name]) return NO_CONTRACT[name];
  // нет контракта (платформа) — из описания в манифесте не берём: только ссылка на страницу
  return null;
};
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

// Конструкции: разделы patterns — из строки «Конструкция» docs/levels.md (сейчас §3, §6, §7); служебные разделы §7 (карта, виджеты,
// расхождения, кандидаты, образцы) — не конструкции. Образец в Figma обязателен для §3 и §7 (§6 — паттерны взаимодействия, образец на страницах экранов).
const errors = [];
const patterns = fs.readFileSync('docs/patterns.md', 'utf8');
const levelsRow = (fs.readFileSync('docs/levels.md', 'utf8').match(/^\| \*\*Конструкция\*\*.*$/m) || [''])[0];
const SECTIONS = [...((levelsRow.match(/`docs\/patterns\.md` ((?:§\d+(?:, )?)+)/) || [])[1] || '').matchAll(/§(\d+)/g)].map((m) => m[1]);
if (!SECTIONS.length) errors.push('docs/levels.md: в строке «Конструкция» не названы разделы `docs/patterns.md` §N — откуда брать конструкции');
const SERVICE7 = /^7\.(1|10|11|12|13)$/;
const heads = [...patterns.matchAll(/^### ((\d+)\.\d+[a-z]?) (.+)$/gm)];
const constructions = heads.filter((m) => SECTIONS.includes(m[2]) && !SERVICE7.test(m[1]))
  .map((m) => ({ id: m[1], sec: m[2], title: m[3].replace(/\s*\((?:\d\d\.\d\d|04\.12|19\.11|26\.11|02\.12|22\.11)[^)]*\)\s*$/, '').replace(/`/g, '').trim(),
    body: patterns.slice(m.index).split(/\n#{2,3} /)[0] }))
  .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
for (const sec of SECTIONS) if (!constructions.some((c) => c.sec === sec)) errors.push(`patterns §${sec}: levels.md называет раздел конструкций, а заголовков «### ${sec}.N» нет`);
for (const c of constructions) if (c.sec !== '6' && !/\*\*Образец:\*\*/.test(c.body)) errors.push(`patterns §${c.id} «${c.title}»: нет строки «**Образец:**» (Figma «📐 Конструкции»)`);

// (е) Имена наборов в правилах (E-324, E-332, E-333; См. docs/LESSONS.md#l-101): рецепт конструкции и «Когда / Когда нет» контракта
// не называют набор, которого нет, deprecated или слитый. Строки-описания продуктов («Где», «Расхождения», «Источник», сверки) не судим —
// там старые имена — факт продукта. В рецептах `имя` в обратных кавычках с заглавной латинской буквы — набор манифеста (любой статус, кроме
// deprecated) или каркас; всё остальное — ошибка. Плюс список снятых имён (без кавычек тоже), с подсказкой замены.
const allSets = new Map(sets.map((s) => [s.name, s]));
const OK_NAMES = new Set(['Layout / Web', 'Layout / Compact', 'Status screen', 'Top bar']);
const GONE = [
  [/\bSelect compact\b/, 'Select compact — deprecated: селектор — `Button` Tertiary + chevron-down (§7.2)'],
  [/\bStatus dot\b/, 'Status dot — набора нет: `Status`'],
  [/\bToggle group\b/, 'Toggle group — набора нет: `Toggle` / `Selection group`'],
  [/\bOutline\b/, 'Button Outline — типа нет: Secondary / Tertiary'],
  [/\bBanner\b/, 'Banner — набора нет: `Suggest` / `Promo card`'],
  [/(?<!Input )\bAmount\b/, 'Amount — deprecated: сумма текстом (§0.4)'],
  [/\bCounter\b/, 'Counter — слит в `Badge` Content=Number'],
  [/(?<![\w/-])Search\b(?! \+)/, 'Search — снят: `Input` с иконкой поиска (§6.5)'],
  [/\bStacked bar widget\b/, 'Stacked bar widget — deprecated'],
  [/\bTable\b(?! (row|cell|header cell|summary bar))/, 'Table — набора нет: таблица (`Table row`, §3.5)'],
  [/\bList\b(?! item)/, 'List — набора нет: список (`List item`)'],
  [/\bSnack\b|\bAlert\b|\bPopover\b/, 'Snack / Alert / Popover — слиты или сняты (Toast, Suggest, Tooltip)'],
  [/Compact — XL|\bXL внизу/, 'XL у Button снят (BUILD-RULES §2): App — L, мобильный веб — M'],
  [/Button Text\b|Type=Text\b/, 'у Button нет Type=Text — Type=Link'],
];
const DESCRIPTIVE = /^\s*(?:- )?\*\*(?:Где|Расхожд|Источник|Основной майнинг|Сверка|В продукте|Продукты|Образец|Не путать|Связь|Майнинг-счёт)|^\s*- (?:Расхождения продуктов|Основной майнинг)/i;
const nameErrors = (where, raw) => {
  const out = [];
  // упоминание старого имени как истории («бывший Select compact», «вместо Search») — не правило
  const text = raw.replace(/(?:бывш\p{L}*|вместо|слит\p{L}*|снят\p{L}*|было)\s+[^;,.)»]*/gu, '');
  for (const [re, hint] of GONE) if (re.test(text)) out.push(`${where}: ${hint}`);
  for (const m of text.matchAll(/`([A-Z][A-Za-z][^`]*?)`/g)) {
    const n = m[1].replace(/ (?:[A-Z]{1,2}|Type=.*|Size=.*|Layout=.*|Tone=.*|Kind=.*|Page=.*)$/, '').trim();
    const s = allSets.get(n) || allSets.get(m[1]);
    if (OK_NAMES.has(n) || OK_NAMES.has(m[1])) continue;
    if (!s) { if (!/[=/]/.test(m[1]) && !/\b(?:ON|OFF|PNG|CSV|XLS|PDF)\b/.test(m[1])) out.push(`${where}: \`${m[1]}\` — нет набора в манифесте`); continue; }
    if (s.status === 'deprecated' || /deprecated/i.test(s.name)) out.push(`${where}: \`${m[1]}\` — deprecated`);
  }
  return out;
};
for (const c of constructions) c.body.split('\n').slice(1).forEach((line) => { if (!DESCRIPTIVE.test(line)) errors.push(...nameErrors(`patterns §${c.id}`, line.replace(/~~[^~]*~~/g, ''))); });
for (const s of published) { const u = (() => { const f = `docs/components/${s.name.replace(/^_/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase()}.md`; if (!fs.existsSync(f)) return null; const t = fs.readFileSync(f, 'utf8'); return [(t.match(/^- Когда использовать: (.*)$/m) || [])[1] || '', (t.match(/^- Когда нет: (.*)$/m) || [])[1] || '']; })() || NO_CONTRACT[s.name];
  if (u) for (const line of u) errors.push(...nameErrors(`контракт «${s.name}» Когда`, line).filter((e) => !/нет набора в манифесте/.test(e))); }

// Каркасы: строка дерева на каждое значение оси Page (Layout / Web) и Kind (Layout / Compact) из манифеста (раздел layouts).
const LAYOUT_ROWS = {
  'Layout / Web|Page=Section': 'Web: дашборд, обзор раздела, список (вкладки раздела — в Page header)',
  'Layout / Web|Page=Details': 'Web: объект с разделами (Breadcrumbs + Tabs)',
  'Layout / Web|Page=Table': 'Web: админка — заголовок + таблица (Мониторинг, WL B2B)',
  'Layout / Web|Page=Auth': 'Web: вход, регистрация',
  'Layout / Web|Page=Status': 'Web: статус на весь экран (доступ закрыт, ошибка)',
  'Layout / Compact|Kind=Mobile web': 'Мобильный веб: корневой раздел (Top bar + Tabs раздела, бургер → Mobile web · Menu; Tab bar нет)',
  'Layout / Compact|Kind=Mobile web · Inner': 'Мобильный веб: вложенный экран, детали и флоу — вывод, пополнение, мастер, форма (Top bar «назад» + Action bar, кнопки M)',
  'Layout / Compact|Kind=Mobile web · Menu': 'Мобильный веб: меню по бургеру (Sidebar Layout=Fullscreen)',
  'Layout / Compact|Kind=App · Root · Tabs': 'App: корневой раздел со вкладками (лист L1, Tab bar)',
  'Layout / Compact|Kind=App · Root': 'App: корневой раздел без вкладок (карточки на L0, Tab bar)',
  'Layout / Compact|Kind=App · Inner': 'App: вложенный экран, детали (Top bar «назад», главная кнопка L)',
  'Layout / Compact|Kind=Flow': 'App: флоу — вывод, пополнение, перевод, мастер, форма (Top bar «назад» + Action bar, кнопка L; 2FA — Sheet поверх)',
  'Layout / Compact|Kind=Auth': 'Compact: вход, регистрация (Authorization widget Screen)',
  'Layout / Compact|Kind=Status': 'Compact: итог операции с деньгами — Status screen · Fullscreen (без деталей) / · Details (сумма и строки), пересобраны на токенах 07.12 (E-340); образец patterns §3.8',
};
const LAYOUT_AXIS = { 'Layout / Web': 'Page', 'Layout / Compact': 'Kind' };
const layouts = manifest.layouts || [];
const layoutRows = [];
if (!layouts.length) errors.push('манифест: нет раздела layouts (Layout / Web, Layout / Compact) — снять scripts/figma/manifest-desc.plugin.js с ARGS.layouts и влить scripts/manifest-desc-delta.mjs');
for (const [set, axis] of Object.entries(LAYOUT_AXIS)) {
  const L = layouts.find((l) => l.name === set);
  if (!L) { if (layouts.length) errors.push(`манифест layouts: нет набора «${set}»`); continue; }
  for (const v of (L.axes || {})[axis] || []) { const k = `${set}|${axis}=${v}`; if (!LAYOUT_ROWS[k]) errors.push(`каркас «${set}» ${axis}=${v}: нет строки в LAYOUT_ROWS scripts/agent-tree.mjs`); else layoutRows.push([LAYOUT_ROWS[k], `\`${set}\` ${axis}=${v}`]); }
}
for (const k of Object.keys(LAYOUT_ROWS)) { const [set, av] = k.split('|'); const [axis, v] = av.split('='); const L = layouts.find((l) => l.name === set); if (L && !((L.axes || {})[axis] || []).includes(v)) errors.push(`LAYOUT_ROWS: «${k}» — такого значения нет в Figma (манифест layouts)`); }
const viewports = ((layouts.find((l) => l.name === 'Layout / Web') || {}).axes || {}).Viewport || [];

const placed = new Map();
for (const [task, names] of TASKS) for (const n of names) {
  if (!byName.has(n)) errors.push(`TASKS: «${n}» (${task}) — нет среди опубликованных наборов манифеста`);
  if (placed.has(n)) errors.push(`TASKS: «${n}» в двух группах (${placed.get(n)}, ${task})`);
  placed.set(n, task);
}
for (const s of published) if (!placed.has(s.name)) errors.push(`опубликованный набор «${s.name}» (${s.level}, ${s.status}) не стоит в дереве — добавь в TASKS scripts/agent-tree.mjs`);

const L = [];
L.push('<!-- tree:start -->');
L.push(`<!-- Собрано scripts/agent-tree.mjs из docs/ds-manifest.json (${manifest.generated}), docs/components/*.md и docs/patterns.md — править там, не здесь. -->`);
L.push('');
L.push('## 7. Дерево решений «задача → каркас / конструкция / компонент» (P5, 07.12)');
L.push('');
L.push('Для агента, который собирает экран. Идём сверху вниз; на каждом шаге — одна задача, один способ. Людям то же самое — Figma Components → «📖 Как собрать экран».');
L.push('');
L.push('### 7.0 Правила на каждом шаге');
L.push('1. Одна задача — один способ: два компонента под одну задачу на экране — ошибка; выбираем по «Когда / Когда нет» ниже.');
L.push('2. Всё умещается: подписи и значения — одна строка с «…» (полный текст — Tooltip / детали); числа не усекаются; кнопки не переносятся (`docs/BUILD-RULES.md` §2).');
L.push('3. По умолчанию — M; App — поля и главная кнопка L; S — таблицы и тулбары.');
L.push('4. ⓘ — исключение: Show info = Off; только расчёты, комиссии, PPS+ / PPLNS, прогноз.');
L.push('5. Флоу = экраны: вывод, пополнение, перевод, подключение, мастер, форма из нескольких полей — на Compact отдельный экран: App — `Layout / Compact` Kind=Flow, мобильный веб — Kind=Mobile web · Inner; не Sheet и не цепочка модалок. Web (порог, patterns §4.4): одна форма или до 2 шагов — Modal MD; мастер от 3 шагов или с документами (KYC, §3.13) — отдельная страница `Layout / Web` Page=Section. Итог — в том же окне (Web) / экран без Top bar (Compact), patterns §3.8.');
L.push('6. Sheet = аналог выпадающего списка на Compact: выбор значения, фильтры, меню, сортировка, быстрый просмотр, короткое подтверждение, 2FA (Code input) поверх экрана флоу. Форма из нескольких полей — не Sheet (п. 5).');
L.push('7. Окна — не больше 2 слоёв: окно + одно подтверждение поверх. Web — Modal SM поверх Modal / Side panel; Compact — Sheet поверх экрана флоу (Modal на Compact не ставим); подтверждение поверх открытого Sheet — не решено (OPEN-QUESTIONS «07.12 — P5» п.1) (patterns §6.3a).');
L.push('');
L.push('### 7.1 Задача → уровень (`docs/levels.md`)');
L.push('| Задача | Уровень | Где решение |');
L.push('|---|---|---|');
L.push('| ввести, выбрать или показать одно значение / одну строку | атом, молекула | §7.5 ниже |');
L.push('| область со своей структурой и состояниями, без предметной области | организм | §7.5 ниже (окна — «Открыть окно поверх страницы») |');
L.push('| конкретная сущность EMCD с контрактом данных | виджет | §7.5, группа «Показать сущность EMCD» |');
L.push('| раздел страницы под задачу пользователя | конструкция (рецепт) | §7.4 ниже, образцы — Figma «📐 Конструкции» |');
L.push('| скелет страницы | каркас | §7.2 ниже |');
L.push('| цепочка экранов к одной цели | флоу | экраны по §7.2–7.5 + ветки отмена / ошибка / успех, окна ≤ 2 слоёв |');
L.push('| нужного нет | — | сначала legacy DS Web / App и продукты (L-055), затем парковка OPEN-QUESTIONS; локальных компонентов на экране не заводим (L-027) |');
L.push('');
L.push('### 7.2 Каркас (patterns §1.2, §1.7; строки — по осям Page / Kind из Figma, манифест layouts)');
L.push('| Платформа и страница | Каркас |');
L.push('|---|---|');
for (const [a, b] of layoutRows) L.push(`| ${cell(a)} | ${b} |`);
L.push('');
L.push(`Viewport Web: ${viewports.join(', ') || '—'} (Large 1440 — основной, Medium 768 — Sidebar свёрнут). Свой каркас не собираем: экран — экземпляр каркаса, содержимое в слот Content (L-088). Окна — поверх каркаса.`);
L.push('');
L.push('### 7.3 Разделы страницы (patterns §2.1, §2.2)');
L.push('Сверху вниз, Web и Compact одинаково: 1) Page header → 2) тулбар (необязательно; глобальный период — Segmented) → 3) сообщение страницы — одно Suggest Strip (необязательно) → 4) главный блок-сводка → 5) рабочие блоки (Chart card, таблица / список, формы) → 6) вторичное (промо — Promo card: дашборд — ряд до 3 (App — Promo carousel, мобильный веб — столбик), остальные экраны — одна, patterns §3.10; «Как начать», Accordion). Отступы: шапка → блок и между карточками `layout/gutter`, между разделами `space/section`, поле `layout/margin`.');
L.push('');
L.push(`### 7.4 Конструкции (patterns ${SECTIONS.map((x) => '§' + x).join(', ')} — по docs/levels.md)`);
L.push('| Конструкция | Раздел |');
L.push('|---|---|');
for (const c of constructions) L.push(`| ${cell(c.title)} | patterns §${c.id} |`);
L.push('');
L.push('Адаптация Web → Compact (L-087): все блоки Web есть на Compact или их отсутствие записано; тот же порядок; таблица → List item, выбор → Sheet, ряд → столбец, главное действие → Action bar / Floating button; флоу — экран.');
L.push('');
L.push('### 7.5 Компонент: задача → набор («Когда использовать» / «Когда нет» — из контрактов `docs/components/*.md`)');
for (const [task, names] of TASKS) {
  L.push('');
  L.push(`#### ${task}`);
  L.push('| Набор | Уровень · статус | Когда использовать | Когда нет |');
  L.push('|---|---|---|---|');
  for (const n of names) {
    const s = byName.get(n); if (!s) continue;
    const u = usage(n);
    if (!u && s.level !== 'platform') errors.push(`«${n}»: нет «Когда использовать / Когда нет» в docs/components/${kebab(n)}.md`);
    const [a, b] = u || ['только макеты: системный элемент платформы (описание набора в Figma).', 'в коде — это система, не компонент DS.'];
    L.push(`| \`${n}\` | ${s.level} · ${s.status || '—'} | ${cell(a)} | ${cell(b)} |`);
  }
}
L.push('');
L.push('### 7.6 Проверка экрана');
L.push('Одно состояние на макет (по умолчанию / Skeleton / Empty state / Suggest Danger); `layout-audit.plugin.js` (ARGS.screens) = 0; 0 отвязанных копий, legacy и локальных компонентов; Web и Compact рядом — чек-лист L-087 + «флоу — экран»; patterns §0.3 глазами; каждая ошибка — строка в `docs/ERRORS-LOG.md`.');
L.push('<!-- tree:end -->');
const block = L.join('\n');

const brief = fs.readFileSync(BRIEF, 'utf8');
const re = /<!-- tree:start -->[\s\S]*<!-- tree:end -->/;
const next = re.test(brief) ? brief.replace(re, block) : brief.replace(/\s*$/, '\n\n') + block + '\n';
if (errors.length) { console.error('agent-tree: ' + errors.length + ' ошибок\n' + errors.join('\n')); process.exit(1); }
if (check) {
  if (next !== brief) { console.error(`agent-tree --check: ${BRIEF} не синхронизирован с манифестом / контрактами / patterns — запусти npm run agent-tree`); process.exit(1); }
  console.log(`agent-tree --check: ок — наборов ${published.length}, групп ${TASKS.length}, каркасов ${layoutRows.length}, конструкций ${constructions.length} (patterns ${SECTIONS.map((x) => '§' + x).join(', ')})`);
} else {
  fs.writeFileSync(BRIEF, next);
  console.log(`agent-tree: записано — наборов ${published.length}, групп ${TASKS.length}, каркасов ${layoutRows.length}, конструкций ${constructions.length}`);
}
