// Дерево решений «задача → каркас / конструкция / компонент» для агентов (P5, 07.12) — раздел 7 в docs/agent-brief-ds2.md.
// Вход: docs/ds-manifest.json (опубликованные наборы), docs/components/*.md («Когда использовать» / «Когда нет» из контрактов),
//       docs/patterns.md (заголовки конструкций §3 и §7). Рукописная часть — группы задач TASKS ниже и шаги 1–4 в шаблоне.
// Выход: блок между <!-- tree:start --> и <!-- tree:end --> в docs/agent-brief-ds2.md.
// Запуск: node scripts/agent-tree.mjs [--check]
//   --check: ничего не пишет; код 1, если опубликованный набор не стоит ни в одной группе TASKS, если в TASKS есть имя,
//   которого нет среди опубликованных наборов, если конструкция §3 / §7 не попала в дерево, или если блок на диске
//   отличается от сборки (дерево не синхронизировано с манифестом и контрактами).
// Опубликованный набор = набор манифеста без «_» в начале и без deprecated (draft, beta, stable, platform, template — входят).
import fs from 'node:fs';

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
// Наборы без контракта: текст здесь (платформа — системные элементы; шаблон экрана — не Base).
const NO_CONTRACT = {
  'Status screen': ['итог длинной операции на Web: вывод, пополнение, верификация (шаблон экрана, не Base; patterns §3.8).', 'результат мелкого действия — Toast; пустой раздел — Empty state; Compact — Status screen · Fullscreen.'],
};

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

// Конструкции — заголовки §3 и §7 patterns.md (служебные разделы §7 — карта, виджеты, расхождения, кандидаты, образцы — не конструкции).
const patterns = fs.readFileSync('docs/patterns.md', 'utf8');
const SERVICE7 = /^7\.(1|10|11|12|13)$/;
const constructions = [...patterns.matchAll(/^### ((?:3|7)\.\d+[a-z]?) (.+)$/gm)]
  .filter((m) => !SERVICE7.test(m[1]))
  .map((m) => ({ id: m[1], title: m[2].replace(/\s*\((?:\d\d\.\d\d|04\.12|19\.11|26\.11|02\.12)[^)]*\)\s*$/, '').replace(/`/g, '').trim() }))
  .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));

const errors = [];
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
L.push('5. Флоу = экраны: вывод, пополнение, перевод, мастер, форма из нескольких полей — отдельный экран (Compact `Layout / Compact` Kind=Flow / Inner), не Sheet и не цепочка модалок.');
L.push('6. Sheet = аналог выпадающего списка на Compact: выбор значения, фильтры, меню, сортировка, быстрый просмотр, короткое подтверждение.');
L.push('7. Окна — не больше 2 слоёв: окно (Modal / Side panel / Sheet) + одно подтверждение (Modal SM) (patterns §6.3a).');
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
L.push('### 7.2 Каркас (patterns §1.2, §1.7)');
L.push('| Платформа и страница | Каркас |');
L.push('|---|---|');
L.push('| Web: дашборд, обзор раздела, список | `Layout / Web` Page=Section (вкладки раздела — в Page header) |');
L.push('| Web: объект с разделами | `Layout / Web` Page=Details (Breadcrumbs + Tabs) |');
L.push('| Web: админка — заголовок + таблица (Мониторинг, WL B2B) | `Layout / Web` Page=Table |');
L.push('| Web: вход, регистрация | `Layout / Web` Page=Auth |');
L.push('| Web: статус на весь экран (доступ закрыт, ошибка) | `Layout / Web` Page=Status |');
L.push('| Мобильный веб: корневой раздел | `Layout / Compact` Kind=Mobile web (Top bar + Tabs, бургер → Mobile web · Menu; Tab bar нет) |');
L.push('| App: корневой раздел | `Layout / Compact` Kind=App · Root · Tabs или App · Root (Tab bar) |');
L.push('| Compact: вложенный экран, детали | Kind=Inner (Mobile web · Inner / App · Inner) |');
L.push('| Compact: флоу (вывод, пополнение, мастер, форма) | Kind=Flow |');
L.push('| Compact: вход / итог операции | Kind=Auth / Kind=Status |');
L.push('');
L.push('Viewport Web: Large 1440 — основной; XLarge 1920, Expanded 1024, Medium 768 (Sidebar свёрнут). Свой каркас не собираем: экран — экземпляр каркаса, содержимое в слот Content (L-088). Окна — поверх каркаса.');
L.push('');
L.push('### 7.3 Разделы страницы (patterns §2.1, §2.2)');
L.push('Сверху вниз, Web и Compact одинаково: 1) Page header → 2) тулбар (необязательно; глобальный период — Segmented) → 3) сообщение страницы — одно Suggest Strip (необязательно) → 4) главный блок-сводка → 5) рабочие блоки (Chart card, таблица / список, формы) → 6) вторичное (одна Promo card на экран, «Как начать», Accordion). Отступы: шапка → блок и между карточками `layout/gutter`, между разделами `space/section`, поле `layout/margin`.');
L.push('');
L.push('### 7.4 Конструкции (patterns §3, §7; где детали и формы — §6.3, состояния — §6.1, подтверждения — §6.2)');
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
  console.log(`agent-tree --check: ок — наборов ${published.length}, групп ${TASKS.length}, конструкций ${constructions.length}`);
} else {
  fs.writeFileSync(BRIEF, next);
  console.log(`agent-tree: записано — наборов ${published.length}, групп ${TASKS.length}, конструкций ${constructions.length}`);
}
