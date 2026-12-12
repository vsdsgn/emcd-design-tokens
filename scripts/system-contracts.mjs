// Системные контракты (GOAL-7, Q4 + Q5, 08.12): общие договорённости, которые реализуют несколько наборов.
// Это НЕ компоненты и не слияние компонентов: набор остаётся отдельным, контракт задаёт общее поведение.
// Источник (править здесь): SYSTEM — состав контрактов; DECLARED — какие контракты реализует каждый набор; NONE — почему ни одного.
// Правила контрактов (MUST / SHOULD / MAY / MUST NOT, исключения) — docs/rules.json (поле contract).
// Потребители: scripts/contract-json.mjs (поле system каждого docs/contracts/<id>.json), scripts/rules-build.mjs
// (docs/contracts-system/*.md, docs/contracts-system/index.json), scripts/contract-schema.mjs (каждый набор объявил контракты).
// Набор без записи в DECLARED и без причины в NONE — ошибка сборки: отсутствие данных ≠ «контрактов нет».

export const SYSTEM = [
  { id: 'field', name: 'Field', title: 'Поле ввода и выбора',
    governs: 'Ввод и выбор значения в форме: подпись, подсказка, пределы значения, проверка, ошибка, состояния Disabled / Read-only / Loading, связь поля с сообщением для читалки.',
    notGoverns: 'Выбор-фильтр с немедленным результатом (Chip, Segmented, Tabs) — это не поле формы; раскладка формы и кнопки — Action placement; формат чисел — Data presentation.' },
  { id: 'overlay', name: 'Overlay', title: 'Модальный слой',
    governs: 'Слои, которые забирают фокус и закрывают фон: окно, шторка, боковая панель. Открытие и закрытие, ловушка фокуса, вложенность, размеры, прокрутка тела, необратимый шаг.',
    notGoverns: 'Немодальные всплывающие слои (меню, подсказка, тост) — Floating layer; что лежит внутри окна — конструкция (docs/patterns.md §6.3).' },
  { id: 'floating-layer', name: 'Floating layer', title: 'Плавающий слой',
    governs: 'Немодальные слои поверх содержимого: всплывающие у якоря (меню, список выбора, подсказка, тултип графика), сообщения (тост) и закреплённые у края экрана (панель действий, плавающая кнопка). Порядок слоёв, позиция у якоря, закрытие, автоскрытие, отступ содержимого под панелью.',
    notGoverns: 'Модальные слои — Overlay; навигация каркаса (Sidebar, Tab bar, Top bar) — Adaptivity.' },
  { id: 'metric', name: 'Metric', title: 'Показатель',
    governs: 'Показ одного числа или группы чисел со смыслом: подпись, значение, единица, изменение, порог и перегрузка, состояния показателя.',
    notGoverns: 'Формат самого числа, усечение и состояния данных — Data presentation; цвет тона — Semantic indicator.' },
  { id: 'semantic-indicator', name: 'Semantic indicator', title: 'Смысловой индикатор (статус, тон, важность)',
    governs: 'Как система сообщает смысл: словарь тонов, статус объекта, важность сообщения и выбор компонента по важности; дублирование цвета подписью, иконкой или формой.',
    notGoverns: 'Цвет серий графика (палитра data/*) — не смысловой тон; тон кнопки разрушающего действия — Action placement.' },
  { id: 'data-presentation', name: 'Data presentation', title: 'Представление данных',
    governs: 'Состояния данных (загрузка, ноль, нет данных, устарело, ошибка, частично), формат чисел, единицы, точность, даты и часовые пояса, усечение, маскирование чувствительных данных, пропуски и отрицательные значения на графиках.',
    notGoverns: 'Состояния контрола (Hover, Disabled…) — State management; смысл тона — Semantic indicator.' },
  { id: 'action-placement', name: 'Action placement', title: 'Размещение действий',
    governs: 'Главное, второстепенное и разрушающее действие: место на странице, в окне и в строке; порядок кнопок, подписи, последствия, уровни подтверждения, необратимые действия, защита от повторной отправки, вложенные действия.',
    notGoverns: 'Денежные операции целиком — Financial operations; облик кнопки — контракт Button.' },
  { id: 'adaptivity', name: 'Adaptivity', title: 'Адаптивность',
    governs: 'Поведение на вьюпортах и платформах: что меняется (форма) и что не меняется (состав данных и функций), перестройка рядов, каркас и навигация, зоны касания, безопасные зоны, RTL.',
    notGoverns: 'Числа сетки и отступов — docs/patterns.md §1–§2 (источник); масштаб текста и клавиатура — Accessibility.' },
  { id: 'state-management', name: 'State management', title: 'Состояния',
    governs: 'Единый словарь состояний контрола и блока, их источник (платформа, данные, значение), допустимые сочетания осей, сохранение введённого, несохранённые изменения.',
    notGoverns: 'Состояния данных (ноль, нет данных, устарело) — Data presentation.' },
  { id: 'financial-operations', name: 'Financial operations', title: 'Финансовые операции',
    governs: 'Вывод, перевод, обмен, пополнение: порядок шагов, сумма и её точность, адрес и сеть, комиссия и итог, подтверждение вторым фактором, результат операции, защита от повторной отправки.',
    notGoverns: 'Вход, регистрация и KYC — docs/patterns.md §6.14; общий порядок кнопок — Action placement.' },
  { id: 'accessibility', name: 'Accessibility', title: 'Доступность',
    governs: 'WCAG 2.2 AA для Web (APCA — целевой уровень): контраст, клавиатура и фокус, доступное имя, зона нажатия, масштаб текста, объявление статусов, альтернатива жестам.',
    notGoverns: 'Смысл «не только цветом» — Semantic indicator; уменьшение движения — Motion & interaction.' },
  { id: 'motion-interaction', name: 'Motion & interaction', title: 'Движение и отклик',
    governs: 'Длительности и кривые на токенах, отклик на нажатие, появление и уход слоёв, задержки, уменьшение движения и прозрачности, хаптики.',
    notGoverns: 'Порядок слоёв — Floating layer; автоскрытие сообщений как правило доступности — Floating layer и Accessibility.' },
];
export const SYSTEM_IDS = SYSTEM.map((s) => s.id);

const F = 'field', O = 'overlay', L = 'floating-layer', M = 'metric', S = 'semantic-indicator', D = 'data-presentation', A = 'action-placement', R = 'adaptivity', T = 'state-management', $ = 'financial-operations', Y = 'accessibility', V = 'motion-interaction';

// Предметные контракты набора — объявляются явно (ключ — имя набора в Figma, как в docs/ds-manifest.json).
// Сквозные (Accessibility, State management, Motion & interaction, Adaptivity) добавляются по фактам набора — см. derive().
export const DECLARED = {
  'Accordion': [],
  'Account widget': [M, D, A, $, R],
  'Action bar': [L, A, R],
  'Address': [D, $],
  'Amount · deprecated': [M, D, $, S],
  'Authorization widget': [F, A, R],
  'Avatar group': [],
  'Avatar': [],
  'Badge': [S, D],
  'Breadcrumb item': [],
  'Breadcrumbs': [R],
  'Bulk action bar': [L, A, R],
  'Button': [A, R],
  'Calendar': [F, R],
  'Card': [],
  'Chart axis': [D],
  'Chart card': [M, D, R],
  'Chart crosshair': [L, D],
  'Chart gauge': [M, S, D],
  'Chart metric': [M, S, D],
  'Chart plot': [D],
  'Chart tooltip': [L, D],
  'Checkbox': [F],
  'Chip': [],
  'Code cell': [F],
  'Code input': [F, $],
  'Currency item': [M, D, $, R],
  'Date cell': [F],
  'Date range field': [F, L, D],
  'Date range panel': [F, L, D, A, R],
  'Divider': [],
  'Dropdown panel': [L, A, R],
  'Empty state': [D, A, R],
  'File upload': [F, A],
  'Fleet summary': [M, S, D, R],
  'Floating button': [L, A, R],
  'Icon button': [A],
  'Input amount': [F, D, $],
  'Input': [F, R],
  'Key-value row': [M, D],
  'Legend item': [S, D],
  'List item': [D, A],
  'Marker': [S],
  'Menu item': [A],
  'Menu': [L, A, R],
  'Modal': [O, A, R],
  'Multiselect option': [F],
  'Multiselect': [F, L],
  'Nav item': [R],
  'Notification': [S, D, A],
  '_Page dot': [],
  'Page header': [A, R],
  'Page indicator': [],
  'Pagination item': [],
  'Pagination': [D, R],
  'Password field': [F],
  'Period grid · Desktop': [F, R],
  'Period grid item · Desktop': [F, R],
  'Period grid item · Mobile': [F, R],
  'Period grid · Mobile': [F, R],
  'Profile block': [D, R],
  'Progress circle': [M, S],
  'Progress': [M, S],
  'Promo card': [A, R],
  'Promo carousel': [R],
  'Radio card': [F],
  'Radio': [F],
  'Scrollbar': [],
  'Search · deprecated': [F],
  'Section header': [A],
  'Segment': [],
  'Segmented': [R],
  'Select compact · deprecated': [F, L],
  'Select': [F, L],
  'Selection group': [F],
  'Sheet': [O, A, R],
  'Side panel': [O, A, R],
  'Sidebar': [D, R],
  'Skeleton': [D],
  'Slider': [F],
  'Sparkline': [M, D],
  'Stacked bar widget · deprecated': [M, S, D],
  'Stat card': [M, S, D],
  'Stat strip': [M, D, R],
  'Status bar': [M, S, D],
  'Status screen · Fullscreen · Details': [S, A, $, R],
  'Status screen · Fullscreen': [S, A, $, R],
  'Status screen': [S, A, $, R],
  'Status summary': [M, S, D, R],
  'Status': [S],
  'Step progress': [S, R],
  '_Step segment': [S],
  'Step symbol': [S],
  'Step text vertical': [S],
  'Step trail': [S],
  'Step': [S],
  'Stepper vertical': [S, R],
  'Suggest': [S, A, R],
  'Tab bar item': [R],
  'Tab bar': [R],
  'Tab': [],
  'Table cell': [D],
  'Table header cell': [D],
  'Table row': [D, A, R],
  'Table summary bar': [M, D],
  'Tabs': [R],
  'Text block': [],
  'Textarea': [F],
  'Time picker wheel': [F, R],
  'Toast': [L, S, A, R],
  'Toggle': [F],
  '_Tooltip arrow': [L],
  'Tooltip tour': [L, A],
  'Tooltip': [L, R],
  'Top bar': [D, A, R],
  'Transaction': [S, D, $, R],
};

// Наборы без системных контрактов — только с причиной.
export const NONE = {
  'Cursor': 'только для макетов: курсор рисует платформа, в код не выходит',
};
const NONE_KIND = { platform: 'системный элемент ОС: показываем на макетах, поведение задаёт платформа' };

const ADAPTIVE_AXES = new Set(['Layout', 'Platform', 'Container', 'Collapsed']);

// Контракты набора: явные + сквозные по фактам. c — собранный контракт (до подсчёта версии).
export function derive(figmaName, c) {
  const reasonKind = NONE_KIND[c.kind];
  if (reasonKind) return { contracts: [], none: reasonKind, error: DECLARED[figmaName] ? `«${figmaName}»: набор уровня «${c.kind}» не объявляет системные контракты — убрать из DECLARED` : null };
  if (NONE[figmaName]) return { contracts: [], none: NONE[figmaName], error: DECLARED[figmaName] ? `«${figmaName}»: и в DECLARED, и в NONE` : null };
  const own = DECLARED[figmaName];
  if (!own) return { contracts: [], none: null, error: `«${figmaName}»: системные контракты не объявлены — добавить в DECLARED (или причину в NONE) scripts/system-contracts.mjs` };
  const set = new Set(own);
  const bad = own.filter((x) => !SYSTEM_IDS.includes(x));
  set.add(Y); // доступность — у каждого набора, который выходит в интерфейс
  if (c.states.axis) set.add(T);
  if (c.behavior.motion.length) set.add(V);
  if (c.properties.axes.some((a) => ADAPTIVE_AXES.has(a.name)) || c.identity.platforms.length < 4) set.add(R);
  return { contracts: SYSTEM_IDS.filter((x) => set.has(x)), none: null, error: bad.length ? `«${figmaName}»: неизвестный системный контракт ${bad.join(', ')}` : null };
}

// Сверка объявлений с фактами набора (вызывает scripts/contract-schema.mjs). Возвращает список ошибок.
export function factCheck(c) {
  const errs = []; const at = c.id; const sys = c.system;
  if (!sys) return [`${at}: нет раздела system`];
  if (!sys.contracts.length && !sys.none) errs.push(`${at}: системные контракты не объявлены и причины нет`);
  if (sys.contracts.length && sys.none) errs.push(`${at}: и контракты, и причина «нет»`);
  for (const x of sys.contracts) if (!SYSTEM_IDS.includes(x)) errs.push(`${at}: неизвестный системный контракт «${x}»`);
  if (sys.none) return errs;
  const has = (x) => sys.contracts.includes(x);
  const nested = c.dependencies.nested.map((n) => n.name);
  if (nested.includes('_Field base') && !has(F)) errs.push(`${at}: собран на _Field base, а Field не объявлен`);
  if (nested.includes('_Selection control') && !has(F)) errs.push(`${at}: собран на _Selection control, а Field не объявлен`);
  if (nested.includes('_Overlay surface') && !has(O) && !has(L)) errs.push(`${at}: собран на _Overlay surface, а ни Overlay, ни Floating layer не объявлен`);
  if (has(O) && has(L)) errs.push(`${at}: набор объявил и Overlay, и Floating layer — слой либо модальный, либо нет`);
  if (c.states.axis && !has(T)) errs.push(`${at}: есть ось State, а State management не объявлен`);
  if (c.behavior.motion.length && !has(V)) errs.push(`${at}: в контракте есть движение, а Motion & interaction не объявлен`);
  if (!has(Y)) errs.push(`${at}: Accessibility не объявлен`);
  const tone = c.properties.axes.find((a) => a.name === 'Tone');
  if (tone && tone.values.some((v) => /^(Success|Warning|Danger)$/i.test(v)) && !has(S) && !has(A) && !has(F)) errs.push(`${at}: ось Tone со смысловыми значениями, а ни Semantic indicator, ни Action placement, ни Field не объявлен`);
  return errs;
}
