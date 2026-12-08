# Журнал изменений компонентов DS 2.0

Формат: дата · что · где. Пишется после каждой группы правок.

## 2026-12-08 — GOAL-7 ит. 2 (код после Figma-шага, L-092): место отметки давности, высоты состояний, Segments Overload
- **Stat strip** (React, Vue, CSS): `state="stale"` — отметка давности в строке подписи у дальнего края (Row — колонка `emcd-stat-strip__stats-row`, Stack — `__label-line`, Hero — `__hero-line`); строка `__updated` под показателями убрана (добавлена 08.12 в ит. 1, в релиз не входила). Высота = Default.
- **Chart gauge**: `state="overload"` / `percent > 100` у `type="segments"` — итог `text/danger` и Badge под подписью.
- **Fleet summary, Status bar**: No data — «Нет данных» Label/SM на месте легенды (`__foot`, `__legend--ghost`), высота = Default; у «—» нет единицы; в Overload в легенде «Превышение» без числа (число — `title`).
- **Key-value row**: Stale — высота строки = Default.
- Тесты: `tests/code/q2.mjs` 473, `tests/xbrowser/state-heights.mjs` (Chromium). Превью Claude DS: `scripts/preview-q2.mjs`.

## 2026-12-08 — GOAL-7 ит. 2 (Figma): состояния данных у оставшихся вариантов, Stat strip Stale, образцы API-ключа и ссылки наблюдателя
- **Fleet summary** (`2774:1053`, 14 → 20 вар.): No data и Stale у Capacity Stack и Hashrate Row / Stack; высота = Default; набор — сеткой State × (Type, Layout); доля `used` = 69 / 115; «Всего устройств» 30 561.
- **Stat strip** (`3032:545`): Stale — одна отметка давности в строке подписи у дальнего края, высота = Default во всех Layout; значения Stale — `text/secondary`.
- **Key-value row** (`199:227`, 16 → 24): No data и Stale у Total и Muted. **Chart tooltip** (`101:974`, 5 → 8): No data у Rows 2–4. **Chart gauge** (`2617:113`, 5 → 6): Segments Overload.
- **Chart plot** (`97:921`, 37 → 54): Error и Empty у всех типов, Negative и Gaps у составных типов, Hover над пропуском (Line). **Sparkline** (`2480:3080`, 11 → 20): Negative и Gaps.
- **Борды** 16 наборов Q2 пересобраны по живым наборам; борды и примеры отодвинуты от наборов.
- **Конструкции:** §7.7.1 и §7.7.2 пересобраны (маска секрета, 2FA, отзыв; список ссылок, форма, публичная страница, истёкшая ссылка); §Q2-2 — новые варианты в Compact, Dark и на брендах; стенд §Q2 — значок USDT, Table row с чекбоксом, поле 8 у Chart axis.
- Код не менялся (L-092): высоты и новые состояния в CSS / React / Vue — отдельным шагом по этому отчёту. Манифест переснят (18 страниц), `figma-variants.json` — 3 набора.

## 2026-12-08 — код после Figma итерации 2 GOAL-6 (L-092): Top bar, Status summary, слои layer/*
- **Top bar (CSS, NM-22, E-445):** под `:where(.emcd-fit)` — `min-height: var(--size-top-bar-height)` (Mobile web 52 · iOS / Android 64 · Web 48 по `data-platform`) и поля `space/4`, как Figma 08.12; без класса — прежние 56 и `space/8`.
- **Status summary (CSS, NM-23, E-410):** под `emcd-fit` Column — плитки и `tiles` по содержимому (`flex: none`), «Все воркеры» сразу под плитками; рядом тянется Chart card. Row не меняется. Контракт: строка про «Все воркеры» только в Row исправлена (E-198 — оба).
- **Слои (CSS, NM-24, E-418):** под `emcd-fit` z-index на `--layer-*`: Action bar / Tab bar / Tab bar · deprecated — sticky, меню Select / Select compact / Breadcrumbs и панель Date range field — dropdown, Sheet — modal, Toast — toast, Tooltip — tooltip. `chain-check` LAYERS: число без такого перехода — ошибка.
- React / Vue API без изменений (только JSDoc / комментарии); очередь — `docs/migration/next-major.md` NM-22…NM-24.

## 2026-12-06 — находки адаптации: Button FILL, Promo card без медиа, Date range field Label position, Page header Tabs only, Fleet summary Stack, Account widget 4 действия
- **Figma · Button** (`218:16966`, 112 вар.): `label` HUG (WIDTH_AND_HEIGHT) + `maxWidth` 288, ENDING / 1 строка — в кнопке на всю ширину иконка и подпись парой по центру (legacy `baseButton`); умолчания свойств не менялись. Код — без изменений (уже `justify-content: center`).
- **Figma · Promo card** (`1662:1174`): `text` FILL, `title` без `maxWidth`; новый слой `media reserve` в `body` (видимость = Show media; S 26 · M 25 · L 125, Center 0.01) — без медиа текст на всю ширину. Код — уже так (`--text-w` только с `--media`).
- **Figma · Date range field** (`1611:115`): ось Label position On border (умолчание) | Above — 9 новых вариантов, вложенный Input Label position=Above.
- **Figma · Page header** (`67:410`): ось Content Title (умолчание) | Tabs only — 2 новых варианта (Large 1120×80: слот Tabs с Tabs Page + слот Actions с Button Link M, линия `border/subtle`; Compact 375: Tabs M + Icon button M); слоты привязаны к прежним свойствам Tabs / Actions, Show tabs в Tabs only не действует (`partial-bound.mjs`).
- **Figma · Fleet summary** (`2774:1053`): ось Layout Row (умолчание) | Stack — 3 новых варианта 343, метрики столбиком.
- **Figma · Account widget** (`2741:2791`): «action · Обменять» (`icon/refresh`) вторым в `action group` всех 6 вариантов, виден у Main; Main Compact — поля сегментов `space/2` (подписи целиком на 343).
- Борды v3 пересобраны (6), манифест — дельта, контракты — `npm run contracts`.

## 2026-12-03 — Stat strip: Layout Row · Stack · Hero и шапка; Stacked bar widget → deprecated; Modal: прокрутка Body (решения 03.12)
- **Figma · Stat strip** (набор `3032:545`; прежний компонент `2771:9037` стал вариантом Layout=Row — узел прежний, экземпляры не отвязались): ось Layout — Row (прежний вид) · Stack (1:1 основной майнинг mobile web 127811:87013: столбиком, итог последним за Divider Horizontal, Label/MD, зазоры 12 · 4, поля 20, radius/container, 343) · Hero (1:1 App 112802:82270: крупное значение Label/SM + Display/MD по центру, Divider Horizontal, ячейки stat 3 | stat 4 через Divider Vertical, Label/SM tertiary + Label/MD Bold). Новые свойства: Show header (Off), Title («Доход»), слот Header trailing (по умолчанию — селектор Button Tertiary S + chevron-down, бывший Select compact). Один скелет слоёв (30 путей) во всех 3 вариантах, свойства 3 / 3.
- **Figma · Stacked bar widget** (`2736:1037`): имя «Stacked bar widget · deprecated», описание с DEPRECATED и рецептом замены (patterns §7.10); не удалён.
- **Figma · Modal** (`81:829`): слот Body во всех 48 вариантах — clip + overflow Vertical; правило высоты и прокрутки в описании.
- **Код** (только добавлено, L-081): StatStrip / DsStatStrip — `layout` (row по умолчанию | stack | hero), `showHeader`, `title`, `headerTrailing` (Vue — слот `#header-trailing`); без них — прежняя разметка. Modal — `max-height` окна (экран − 2 × `layout-margin`), `overflow-y: auto` у тела, API прежний. StackedBarWidget / DsStackedBarWidget — `@deprecated`, предупреждение в разработке; удаление — NM-14.
- **Борды v3** пересобраны генератором: Stat strip `3034:551`, Stacked bar widget · deprecated `3035:976`, Modal `3036:2728` (старые удалены); раздел 12 — стенды 560 для каждого Layout (Row / Stack / Hero с шапкой и длинным текстом) и для Modal — окно 480 с прокруткой Body.

## 2026-12-03 — Fleet summary: Type Hashrate; Table summary bar: подпись (P2, шаг 7)
- **Figma · Fleet summary** (`2774:1053`, ключ прежний): новый вариант Type=Hashrate — 1:1 по WL B2B «Analytics → Mining», карточка «Hashrates» (7479:120012): заголовок «Хешрейт» (Label/LG `text/primary`, FILL «…»), три числа «Средний хешрейт 24.14 TH/s · Текущий хешрейт 14.14 TH/s · Реджекты 12 %», Status bar «Воркеры» из трёх статусов (Отключенные 65 · Нестабильные 571 · Активные 12 271, без «Выкл»), зазор карточки `space/20`. Системные отличия от продукта: подпись над числом, единица `text/tertiary` (как Statuses / Capacity), порядок легенды — Status bar (Сбой → Норма). Скелет = Statuses + `title` + `value/unit`. Числа и единицы всех вариантов — HUG, `minWidth` 24 / 16, без усечения (noWidthLimit 9 → 0).
- **Figma · Table summary bar** (`2770:13`): подпись — HUG, `maxWidth` 160 (= `size/legend-item/max`; было 96 — «Всего устройств» по умолчанию усекалась до «Всего устрой…»).
- **Код** (только добавлено, L-081): React / Vue Fleet summary — `type: 'hashrate'`, `title` (у любого type; без него — прежний вид), класс `emcd-fleet__title`, `data-type="hashrate"` — зазор 20. Table summary bar — `max-width` подписи в `emcd-fit` 96 → `var(--size-legend-item-max, 160px)`. api-diff 0 ломающих.
- **Борды v3** пересобраны: Fleet summary `3005:973`, Table summary bar `3006:3224` (старые удалены генератором); раздел 12 — стенд 560 поправлен руками: числа (значения легенды, Total) — длинными числами вместо прозы, Fleet — второй экземпляр Hashrate с длинными заголовком и подписями, Table — 1 статус + «+3» (правило «что не помещается — в +N»).

## 2026-12-03 — Profile block: Layout Stack | Row (P2, шаг 6)
- **Figma** (`2995:1584`; прежний компонент `2746:56577` стал вариантом Layout=Stack — узел и ключ варианта прежние, у набора ключ новый): ось Layout (Stack · Row), 1:1 по Web App «Профиль» — Row (Web): шапка с UUID справа, ячейки в ряд, шеврон у подписи; Stack (mobile web): UUID под логином, ячейки строками через Divider, шеврон справа (`icon/size/lg`). Верификация — Badge S вместо Status M (Badge M усекал «Не верифицирован»: подпись ≤ 112), безопасность — Badge S «Низкая». Show security по умолчанию вкл. Новые: Show UUID + UUID (пилюля `surface/level-2`, `radius/full`, Icon button Link S «копировать»), Show currency + Currency (Avatar XS «₽» + название). Один скелет слоёв (49 путей), 9 свойств × 2 / 2. Row 1110, подписи HUG ≤ 240, UUID ≤ 360, «Последний вход» FILL.
- **Код** (только добавлено, L-081): React / Vue — `layout` (row | stack; без него — прежний вид), `uuid`, `showUuid`, `onCopyUuid` / событие `copy-uuid`, `copyUuidLabel`, `showCurrency`, `currency { symbol, label }`, `currencyLabel`, `onCurrency` / событие `currency`; классы `--row`, `--stack`, `__head`, `__uuid`, `__uuid-text`, `__facts`, `__cell`, `__row`, `__body`, `__currency`, `__chevron--inline`, `__chevron--end`. Умолчания `layout` и `showSecurity` — NM-13. api-diff 0 ломающих.
- **Борда v3** пересобрана (`2998:1382`), стенд 560 в 12 — генератором (Stack; Row — только ширина Web).

## 2026-12-03 — Transaction: ось Content (P2, шаг 5)
- **Figma** (набор и ключ прежние, `172:832`): новая ось Content (Accrual · Payout · Wallet), 78 вариантов (матрица неполная, 78 из 216). Прежние 72 варианта = Content=Wallet (те же узлы, вид не изменился). Новые 6 — Accrual × State и Payout × State (Type=Reward / Withdrawal, Status=Completed, Layout=Row), 1:1 по App «История → Начисления / Выплаты» 92319:8612 / 92319:10140: «PPLNS начисление» / дата · «+0.00004480 LTC» / «≈ $62.89»; «Кошелек EMCD» / дата · «0.00004480 ETC» без знака / Button Link S «В Explorer» + `icon/arrow-new-tab`. База `_List row` M прежняя; Show leading вложенной базы = Off, в слоте Leading — Avatar Coin L 40 (как в App). Вариант по умолчанию — Content=Accrual. Скелет вне слотов у Accrual и Wallet один (0 расхождений путей). Свойства набора Show icon / Show status не заведены: Figma не даёт привязать свойство набора к слою внутри вложенного экземпляра и его слотов («Cannot set component property references on instance sublayer», «Slot property cannot be applied»). Icon = Show leading вложенного `_List row` (открыт), Status = ось Status (у Completed статуса нет).
- **Код** (только добавлено, L-081): React / Vue — `content` (accrual | payout | wallet), `explorerHref`, `explorerLabel`, `onExplorer` / событие `explorer`; при accrual / payout `showLeading` по умолчанию false, иконка Coin XL 40; payout со ссылкой — строка `div role="button"` (без вложенных интерактивных); классы `emcd-tx--accrual`, `emcd-tx--payout`, `emcd-tx__explorer`. Без `content` — прежний вид (Wallet), предупреждение в разработке; умолчания `content` accrual / `type` reward — NM-12. api-diff 0 ломающих.
- **Борда v3** пересобрана (`2987:4794`, старая `2831:16237` удалена генератором); раздел 12 — к стенду 560 дописаны руками Payout и Wallet Pending с длинным заголовком и датой.

## 2026-12-03 — Account widget: Type × Layout (P2, шаг 4)
- **Figma** (набор и ключ прежние, `2741:2791`): Type (Main · Trading · Mining) × Layout (Compact · Web), 6 вариантов; прежние 3 варианта стали Layout=Compact (те же узлы, вид не изменился), Web — новые, 1:1 по Web App «Все счета» 49380:48203: сумма слева, Button L справа (Пополнить Primary · Обменять · Вывести, отдельно Перевести), подсчета полосой `surface/level-2` с отводом от суммы (точка + линия `border/default`), «На выводе» справа. Один скелет слоёв во всех вариантах (68 путей): top (lead · buttons) · panel (list: connector · strip — accounts · pending; actions) · transfer. Новые булевы Show sub-balances, Show pending (вкл); все 7 свойств привязаны 6 / 6. Mining — без действий (кнопки, сегменты и transfer скрыты вариантом). Числа — DISABLED + minWidth, подписи Web — HUG ≤ 160 / ≤ 240 «…».
- **Код** (только добавлено, L-081): React / Vue — `layout` (compact по умолчанию = прежний вид | web), `showSubBalances`, `showPending`, `showInfo`, `showBadge`; классы `--web`, `__lead`, `__buttons`, `__button-group`, `__sub`, `__connector`, `__strip`, `__accounts`, `__sep`. `showChanges` по умолчанию true ≠ Figma Off — NM-11. api-diff 0 ломающих.
- **Борда v3** пересобрана (`2978:7072`); раздел 12 — стенд 560 поправлен руками: генератор ставит длинный текст в числа Amount / Decimals — заменены на суммы, длинные заголовок и подписи подсчетов, второй экземпляр Trading + Show changes.

## 2026-12-03 — Currency item: Trailing × Layout (P2, шаг 3)
- **Figma** (прежний компонент стал вариантом Trailing=Rate, Layout=Row; новый набор `2964:358`, ключ набора новый, ключ компонента прежний): Trailing (Rate · Balance) × Layout (Row · Inline), 4 варианта, один скелет слоёв (9 путей: lead / coin / text / title / name, trailing / value / caption / change). 1:1 по основному майнингу: Web App «Дашборд» mobile 168514:47867 (монета 32, тикер Label/LG, справа курс и изменение), «Начисления и выплаты» 170525:168573 (название, изменение плашкой) и 170525:200766 (сумма + ≈ $ в строку), App 33968:20614 / тикер 112802:82270. Токены: space/12 · 8 · 4, `size/card/min` у Row, text/primary · secondary, стили Label/LG, Body/MD, Body/SM. Изменение — вложенный Badge Subtle S (открыт, тон Success / Danger по знаку). Свойства: Ticker, Name + Show name (вкл), Value, Caption (новые id свойств — переопределения старых экземпляров на борде сброшены, борда пересобрана).
- **Код** (только добавлено, L-081): React / Vue — `layout` (row | inline), `trailing` (rate | balance), `ticker`, `showName`, `caption`, `change`, `changeTone`; без `layout` — прежний вид Geometria (NM-10), api-diff 0 ломающих.
- **Борда v3** пересобрана (`2966:214`); раздел 12 — стенд 560 дописан руками: генератор ставит длинный текст и в число Value — заменено на число, 5 экземпляров (Row FILL, Inline по содержимому, Danger).

## 2026-12-03 — Authorization widget: Container × Step × Switch × State (P2, шаг 1)
- **Figma** (набор и ключ прежние, расширен): оси Container (Card 480 · Panel 585 · Screen 375, минимум 812 · Bare 400 = `size/modal/sm`) × Step (Welcome · Sign in · Registration · Activation · Reset request · New password · Code) × Switch (Tabs · Link · None) × State (Default · Error); 36 вариантов — только 18 пар Container × Step из продуктов, Error у каждого шага с полями. Прежние Type=Sign in / Registration / Reset password → Card · Sign in / Registration · Tabs и Card · Reset request · None (те же узлы). Show external login → Show providers; новые булевы Show forgot, promo code, legal note, support link, org ID, paste; слот Providers (SLOT во всех 36). Поля identifier / password / password confirm / code — открытые вложенные экземпляры. Один скелет слоёв во всех вариантах (38 путей), заголовок Display/MD до 2 строк. Источники 1:1 — Web App, App, WL B2C / B2B, Geometria Web / App, Мониторинг, Mining US (описание набора).
- **Код** (только добавлено, L-081): React / Vue — `container`, `step` / `defaultStep` / `onStepChange` (`v-model:step`), `switch`, `state` + `error`, `providers`, `showProviders` и остальные булевы, `identifier`, `codeLength`; прежние `type` / `defaultType` / `onTypeChange`, `showExternalLogin`, поля и умолчания без изменений (api-diff: ломающих 0). Прежний вид card с Tabs и сброса по `type` сохранён; выравнивание с Figma — NM-09.
- **Борда v3** пересобрана (`2957:21149`), раздел 12 — стенды 560: Panel · Sign in · Error, Card · Activation · Error, Screen · Registration с длинной почтой и паролем.

## 2026-12-03 — мягкая миграция: ломающее в коде → «Следующий major» (L-081)
- **Код возвращён к прежнему API** (текущий major): Spinner `s` 16 · `m` 20 · `l` 24, по умолчанию `s` (`xs` — синоним `s`); LegendSwatch — Bar · серия 1 · поле 12 (новый `size` — по желанию); Icon button `tertiary`; Floating button `icon` · `l`; размеры по умолчанию — Chip / Status / Progress / Segmented / Promo card `s`, Avatar / Avatar group `xs`, List item / Empty state `l`; Slider `labels=false`; Button `xl` — 56 с предупреждением, виджеты Authorization / Account — 56.
- **Текст:** перенос, как до 03.12; одна строка «…» и line-clamp — под `:where(.emcd-fit)` (класс на `<html>` или контейнере). Оставлено: подпись Button и Divider («…» — текст раньше выходил за компонент), значение Progress ≤ 200, бейдж Sidebar, инициалы Avatar, Modal Illustration, Table summary bar «+N».
- **Предупреждения:** без свойства, чьё умолчание сменится, — одно `console.warn` `[EMCD DS next-major] …` в разработке (React `NODE_ENV`, Vue `import.meta.env.DEV` / `NODE_ENV`).
- **Проверки:** `npm run api-diff` (снимок `docs/migration/api-snapshot.json` ← 0e32f3f^, очередь `next-major.json`; в `contracts:check` и CI); `npm run defaults` — «ждёт major» для осей из очереди; `test:code` — предупреждения next-major ожидаемы и сверяются.

### Следующий major (перенесено из записей 03.12 ниже; подробно — `docs/migration/next-major.md`)
- NM-01 **Spinner:** имена `size` = Figma `xs` 16 · `s` 20 · `m` 24, по умолчанию `m`; классы `--m` → `--s`, `--l` → `--m`.
- NM-02 **LegendSwatch:** умолчание Dot · Success · M.
- NM-03 **Icon button:** `type="primary"` по умолчанию. NM-04 **Floating button:** `layout="extended"`, `size="m"`.
- NM-05 **Размер по умолчанию `m`:** Chip, Status, Progress, Segmented, Promo card, Avatar, Avatar group, List item, Empty state.
- NM-06 **Slider:** `labels=true`. NM-07 **Button:** `xl` удалён → `l`, виджеты — L 48.
- NM-08 **Всё умещается** без `emcd-fit`: подписи 1 строка «…», описания line-clamp, Key-value row название 1, пресеты Date range panel 1, Table summary bar без переноса (зазор 12, подпись ≤ 96), Chart card итог без предела 200.
- NM-22 **Top bar:** высота `size/top-bar/height` и поля `space/4` без `emcd-fit`. NM-23 **Status summary Column:** плитки по содержимому. NM-24 **Слои:** z-index на `layer/*`.

## 2026-12-03 — код после волны 8: Avatar, Modal, Table summary bar, проверка умолчаний
- **Avatar (код):** до 2 инициалов — `initials` или первые буквы имени и фамилии; `2xs` / `xs` — 1; CSS — `max-width` круг − 2 × `space/4`, «…» внутри круга. Превью — «ST», «АС».
- **Modal (код):** `header="illustration"` + слот `illustration` (React prop, Vue `#illustration`): иллюстрация, заголовок и описание по центру, описание до 3 строк; классы `__hero`, `__media`, `__hero-text`, `__header--illustration`. Превью — пример SM.
- **Table summary bar (код):** [→ NM-08, `emcd-fit`] строка без переноса; подпись ≤ 120 «…», число не усекается; `maxStatuses` → «+N» (`showMore`, `more`, `moreLabel`).
- **Контракты:** Menu item «Не делаем» — описание длиннее 2 строк (было «длиннее строки» при пределе 2); размеры в прозе и в строках миграции — S → L (Accordion, Page header, Section header, Empty state, List item, Badge, Chip, Checkbox, Radio, Toggle, Segment, Tab, `_Selection control`); комментарии Vue и типы — тоже.
- **Spinner:** MAJOR-заметка для потребителей — `CHANGELOG.md`, README Spinner. → перенесено в «Следующий major» (NM-01), код прежний.
- **Проверка умолчаний (L-075):** `forwardRef` с переносом, оси «объяснено / пропущено» печатаются, prop без умолчания — ошибка; сверено 221 (было 188).

## 2026-12-03 — умолчания = Figma во всех контрактах, «Текст 200 % / Языки» без роста
- **[→ Следующий major, NM-01] Spinner:** имена `size` = Figma: `xs` 16 · `s` 20 · `m` 24 (по умолчанию = Figma M); было `s · m · l`. Классы `--m` → `--s`, `--l` → `--m`. Floating button в Loading — Spinner `m` (вид прежний).
- **[→ Следующий major, NM-02] LegendSwatch:** умолчание = Figma Marker Dot · Success · M (точка 8 `status/success/solid`); новый `size` s 6 · m 8 · l 12. Legend item, Chart tooltip, Fleet summary задают `bar` / `series` / `size="l"` явно — вид прежний.
- **[→ NM-08, `emcd-fit`] Date range panel:** пресеты — одна строка «…» (перенос на 2 строки снят), полный текст — `title`.
- **Контракты:** у каждой оси — умолчание из Figma (манифест `defaultVariant`); размеры XS → XL; базы `_Field base`, `_Selection control`, `_List row` — «по умолчанию», подпись 1 строка, описание 2; «Текст 200 % / Языки» — те же пределы строк, полный текст в Tooltip / деталях (без «растёт / переносится / обрезки нет»).
- **Проверка:** `npm run defaults` (L-071).

## 2026-12-03 — код и контракты: умолчания как в Figma, подписи контролов в одну строку
- **[→ Следующий major, NM-03 / NM-04 / NM-01] Умолчания кода = Figma:** Icon button `type="primary"` (было tertiary), Floating button `layout="extended"` (было icon), Spinner `size="m"` (было s); демо и превью передают тип / раскладку явно — вид не изменился.
- **[→ NM-08, `emcd-fit`] Checkbox, Radio, Toggle:** подпись — одна строка «…» (`.emcd-check__label`, полный текст в `title`), описание — до 2 строк, бейдж не переносится; подпись Radio group — одна строка.
- **[→ NM-08, `emcd-fit`] Chart card:** значение и итог — числа в одну строку без «…» (итог больше не режется на 200); сокращение K / M — до передачи.
- **Контракты:** Chart card, Tooltip (200 %), Modal (код), Progress circle (умолчание M, код Spinner), Icon button, Floating button.
- **lint-lite:** усечение проверяется и в базах `_*`, и в переопределениях вложенных экземпляров (`noTruncateNested`).

## 2026-12-03 — Figma: всё умещается, база полей S, порядок Size у Button
- **`_Field base` S:** слоты и ссылки свойств восстановлены (18 вариантов) — Input S снова отвечает на Label, Helper, слоты.
- **`_Selection control`:** подпись — одна строка «…», описание — до 2 строк; Checkbox, Radio, Toggle, Selection group тянут подпись по ширине экземпляра.
- **Date range panel:** Show today / Show reset работают и при Months=2.
- **Button:** порядок размеров XS, S, M, L. **Selection group:** варианты сеткой.
- **Миграция:** Button XL и Icon button XL во всех файлах миграции — 0.
- **Борды:** 26 пересобраны (раздел 12 — длинный текст без масштабирования, вложенные подписи), Checkbox и Radio — стенд длинного текста.

## 2026-12-03 — код: Button XL снят, умолчание M, усечение текста
- **[→ Следующий major, NM-07] Button:** `xl` снят из кода (React, Vue, CSS, типы, превью); виджеты Authorization / Account и превью Modal — `l`.
- **[→ Следующий major, NM-05] Умолчание `size="m"`** в коде: Chip, Status, Avatar, Avatar group, Progress, Segmented, List item, Promo card, Floating button, Empty state.
- **[→ Следующий major, NM-08, сейчас — класс `emcd-fit`] CSS по контрактам «Длинный текст»:** подписи — одна строка «…», описания — line-clamp; Key-value row — название в одну строку (было 2); новые обёртки текста у Tooltip, Divider, Slider.

## 2026-12-03 — размер по умолчанию M, Button XL снят во всех файлах
- **Умолчание Size=M** у 18 наборов с осью Size (контракты: `defaults`); Marker — Dot · Success · M, Floating button — Extended · M · Primary, Empty state — M · Vertical, Pagination item — M.
- **Button XL → L** в файлах миграции (76 экземпляров); описание Button: главная кнопка App — L.
- **Контракты:** «Focus — из платформы» только у наборов с фокусом (L-066); Sparkline End point — привязка у Line / Area так задумана (`scripts/partial-bound.mjs`).

## 2026-12-02 (вечер) — Button / Icon button по матрице 30.11, Status bar, виджеты Мониторинга и WL B2C, Modal LG
- **Button / Icon button:** в коде только типы Figma 30.11 — `primary` · `secondary` · `tertiary` · `link`; тон — Secondary (Default, Accent, Danger), Link (Default, Danger), у Primary и Tertiary только Default (тон вне матрицы не применяется). Сняты `tertiary-outline` (→ `tertiary`), `text` (→ `link`), `inverted`, у Icon button `ghost` (→ `link`): React, Vue, CSS, типы, контракты, превью, демо. Link — без подчёркивания на Hover (как Figma); Icon button Link — нейтральная иконка `icon/primary`, Danger `icon/danger`, подложка только слоем состояния; Secondary — иконка по тону.
- **Status bar:** вид Мониторинга 1:1 — подпись Label/MD, дорожка 16 (`radius/xs`), легенда Marker Bar M + Label/SM `text/tertiary` + число Body/SM, зазоры 6 / 24.
- **Новые виджеты (draft):** Table summary bar (`TableSummaryBar` / `DsTableSummaryBar`), Stat strip (`StatStrip` / `DsStatStrip`), Fleet summary (`FleetSummary` / `DsFleetSummary`, Type Statuses · Capacity) — из Legend item, Divider, Status bar, Legend swatch.
- **Modal:** Size LG (`size/modal/lg` 720, `width="lg"`) в контракте и превью; правило вложенности — не больше 2 слоёв (окно + одно подтверждение Modal SM).
- **Vue:** `DsAuthorizationWidget` добавлен в `packages/vue/src/index.js` (не экспортировался).

## 2026-12-02 — Authorization widget, Button Tertiary, синк Components
- **Authorization widget (новый, draft, виджет):** React `AuthorizationWidget`, Vue `DsAuthorizationWidget`, CSS `emcd-auth` — Type Sign in · Registration · Reset password из Segmented L, Input L, Password field L, Button XL, Divider «Или», Icon button «назад»; Show external login, Show resend. По Figma Components (1:1 по составу Geometria).
- **Button / Icon button · Tertiary:** обводка `control/border/default` (как в Figma, описание набора 30.11); подложка прозрачная, как было.
- **Password field:** первое требование — «Минимум 8 символов» (как в Figma и контракте; было «Не короче 8 символов»). Vue — `ariaLabel` для поля без видимой подписи.
- **Манифест:** Tab bar → beta, Amount → deprecated (набор «Amount · deprecated»), Transaction Card — `surface/next`; Платформа, Stepper vertical, Period grid, Status screen · Fullscreen — на токенах DS 2.0 (чужих переменных нет).

## 2026-11-26 — Suggest, Toast Snack, заголовки Compact (по флоу регистрации)
- **Suggest:** действие внутри — Tertiary S (было Primary). Полупрозрачная нейтральная подложка берёт оттенок сообщения и не спорит с тоном; 10 вариантов (Card и Strip × 5 тонов). Figma Components — ждёт Publish.
- **Toast · Snack:** подложка `surface/raised` с тенью, как у Toast Card (было — яркая инверсная заливка); тон передаёт только иконка, у Danger и Neutral иконки перекрашены под новую подложку. Snack — только быстрое действие в моменте («Скопировано», «Удалено · Отменить», «Изменено»); состояния и ошибки — Toast Card (Web), Informer (мобильный веб), Card сверху экрана (App). Figma Components — ждёт Publish.
- **Заголовок экрана шага (вход, регистрация, 2FA):** `Display/MD` (28/36) на всех платформах и во всех окнах (первая запись 26.11 — Web `Heading/XL`, Compact `Display/MD` — заменена: один и тот же дескриптор не должен стоять с разными заголовками). Было Heading/LG и Heading/MD (24 и 18): на телефоне читались мелко. Правило — `docs/patterns.md` 3.15.
- **Logo:** вариант Google Color (официальный знак «G») добавлен в набор Logo в Icons — ждёт Publish; в макетах флоу пока локальная копия.
- **Toast · Informer:** только нативное App; полоса идёт от верха экрана вместе со статус-баром (свойство Safe area). Web Mobile — Toast Card. Описание Toast обновлено; Figma Components — ждёт Publish.
- **Каретка:** 2 px, скругление 1, `border/accent` — в _Field base, Code cell, Code input, Input, Select. Figma Components — ждёт Publish.
- **Logo · Telegram Color:** пересобран как цветной SVG без привязки к токенам (был чёрный самолётик); Google Color — свой вариант пользователя. Figma Icons — ждёт Publish.
- **Контракты:** Toast, Suggest, Input обновлены (`scripts/contract-data.mjs`, `npm run contracts`, расхождений 0).
- **Button · отступ с иконкой (26.11):** с той стороны, где включена иконка, отступ растёт на 4 (спейсеры `edge L` / `edge R` во всех 220 вариантах, видимость — по `Icon left` / `Icon right`). Figma Components — ждёт Publish.
- **Toast · Snack (26.11):** добавлена обводка `border/subtle`, как у Card, — без неё плашка сливалась с кнопками. Figma Components — ждёт Publish.
- **Toast · Informer (заменяет запись «в потоке и сдвигает контент»):** накладывается на статус-бар и навбар, контент не сдвигается; Стефан 26.11: «пусть закрывают навбар».
- **Макеты флоу (26.11, вторая пересборка):** 2FA и экскурсия — поверх экрана продукта; единые поля Input L и кнопки XL; пароль на Input L с подписью на рамке; шевроны в карусели; способы входа — почта и телефон основные, затем «или» и Google, Apple, Telegram (на проде порядок другой: соцсети и телефон, затем почта); слайдер Web — картинки и тексты с прода; доска Toast Informer на странице состояний. В DS остаётся замечание: Password и Input имеют разные подписи по умолчанию (вложенный Input у Password — «Above») — выровнять в компоненте.
- **Макеты флоу (26.11):** split на Web, модалки, мобильный навбар с шагами, способы входа (почта и телефон основные), деструктивная модалка, 2FA по макетам, новые сценарии — звонок и почта после телефона, онбординг (страна, интересы, экскурсия), вход, сброс пароля. Правила — `docs/patterns.md` 3.15.
- **Макеты флоу:** файл «Registration flow · DS 2.0 (draft)» (Drafts, EMCD Tech), прототип `docs/prototypes/registration-flow.html`.


## 2026-11-24 — борды v3 по эталону Checkbox
- **Борды (87 из 92):** вместо полной матрицы набора — срез, как на ручной борде Checkbox. 02 — превью по оси облика + таблица «Размеры» (высота, ширина); 03 — «Раскладка и содержимое»: каждая ось раскладки отдельно (Label position, Header, Footer, Align…); 04 — состояния: строки — оси облика (Type, Tone, Style, Selected, Status…), столбцы — State, Size = M, прочее — по умолчанию; состояние, которое есть у одной строки (Skeleton у Badge), — строкой под матрицей; 06 — представители по оси облика; 07 — не больше двух самых компактных примеров; 05 «Зоны» убраны у широких и высоких надстроек (Sidebar, Modal, Chart card, Page header, Status summary) — зоны у вложенных баз. Button 15 262 → 9 719 px, Card 16 032 → 6 848, Icon button 24 592 → 10 569. Ручные борды (Checkbox, Radio, File upload, Side panel, Status screen) не тронуты.
- **Инструменты:** `scripts/figma/board-v3.plugin.js` — те же правила для новой сборки; `scripts/figma/board-v3-patch.plugin.js` — пересборка визуальных разделов на месте без данных контракта.
- **Найдено:** у Button, Icon button, Avatar, Avatar group вариант по умолчанию — XS (левый верхний в сетке): новый экземпляр из библиотеки ставится XS. См. OPEN-QUESTIONS.

## 2026-11-22 — сверка App с production
- **Amount:** S / M — значение и тикер Medium (было Regular), фиат Regular — по частоте в production (Web и App: суммы Medium / SemiBold, Regular нет). Figma — ждёт Publish.
- **Tab bar item · Action:** стиль Expressive — плашка `surface-level-2`, градиентная обводка `border-accent` из углов (production App); Base — как было. Figma — ждёт Publish.
- **Top bar App:** `addIcon` (минор) — иконка действия справа; дашборд майнинга — `settings` (production), остальные — `plus`.
- **Chart card · легенда:** две серии на двух осях — по краям (space-between), как в production и коде; контракт дополнен, Figma — экраны майнинга Web / мобильный веб / App.
- **Chip:** содержимое по центру (Fill-ширина в периоде Compact). Figma — ждёт Publish.
- **Экраны App (Figma):** Style=Expressive на всех «… · App · DS 2.0» — как демо (`data-style="expressive"`) и production (плашка E).
- **Экраны:** App «Дашборд · вывод» — во всю высоту: график хешрейта (Chip M период равными долями), Status summary, Promo card; Legend «Реджекты» — серия 4 (как столбики Chart plot и код; было 2 на Web-экранах майнинга).

## 2026-11-20
- **Tabs:** `fill` (минор) — на Compact вкладки делят ширину поровну, если помещаются; на Web — по содержимому (решение Стефана 20.11; правило в описании Figma, контракте, patterns). Зазор в коде приведён к Figma: M — `space/16` (было 20), S — `space/20` (было 16) — PATCH, вид мобильных табов плотнее.
- **Publish 20.11:** Top bar Mobile web — знак EMCD по умолчанию; Transaction — Amount Align=End; Tab bar item — знак EMCD в предпочтительных.

## 2026-11-19 (вечер) — после второго Publish
- **Transaction:** `showLeading` (false — без плашки типа, история начислений App); сумма — Amount M (как в Figma: 14 / 14, было S). Figma: вложенный Amount — Align=End во всех 36 вариантах (было Start; ждёт Publish).
- **Button:** снят `max-width: 280` в коде (в контракте ограничения нет: ширина растёт до контейнера, min 64).
- **Иконки кода:** + `devices` (Майнинг в Tab bar App).
- **Icons:** новый вариант Logo · Network=EMCD, Style=Mono. В коде — иконка `logo-emcd` (заливка `currentColor`, файл `icons/symbols/logo/emcd.svg`).
- **Top bar:** логотип по умолчанию — `logo-emcd` (было — буква «E»); App — «+» Icon button Tertiary (было Secondary), монета — в правом блоке.
- **Tab bar item:** `type: 'action'` без `icon` — знак EMCD.
- **Promo card Center:** ряд «бейдж + заголовок» без переноса, заголовок на всю ширину (с бейджем заголовок рвался по буквам).

## 2026-11-17 — 2026-11-19 (ревью экранов майнинга; выпуск для разработки)

**MAJOR (ломает макеты / API):**
- **XL снят на уровне системы:** Icon button, Segment / Segmented, Input / Select / Textarea, `_Field base` — вариантов XL нет (замена → L); Modal → Button L; **Tab / Tabs XL → Page** (табы-разделы страницы). Button XL — только App (одна главная кнопка экрана).
- **Моно только в осях графиков:** Amount, Key-value row, Progress, Progress circle → шрифт текста с табличными цифрами (Address — исключение).

**Foundations:** Theme Dark `text|icon/secondary` 72 → 56 %, `text|icon/tertiary` 56 → 48 % (тише, как в продукте; контраст AA на L0–L3). Описания переменных обновлены.

**Новые свойства (минор):**
- Stat card — `Align` Start | Center (Center: поля `space/4`, низ `space/32`), `Link` (Icon button XS со стрелкой), Tone, без min-width.
- Promo card — `Align` Start | Center (Center: анонс без картинки, бейдж над заголовком); S / M / L, Accent — градиентная обводка, Badge, перенос заголовка.
- Tab, Chip — `Status dot`; Table header cell — `Sortable` (нейтральная `icon/sort`); Button / Icon button — Size XS 24.

**Изменения вида:**
- Chip Selected — инверсная белая плашка (`action/inverse/default`), подпись `text/inverse`, счётчик `text/inverse-secondary`.
- Amount L — `type/heading/lg` Bold (Web 24, Compact 20), тикер Medium; Amount S — строки Compact (12), M — таблицы Web и карточки (14).
- Nav item — подпись `type/label/lg` 16 (бейдж остался 12); Button — зазор иконка → подпись 10, поля M 12; Chart metric — подпись и единица `text/tertiary`.
- Counter Neutral и Badge Subtle Neutral — квадрат / обводка `border/subtle`, текст `text/secondary`.
- Графики: серия 1 — `border/accent`, маркер легенды в цвет серии; единицы в легенде, на осях — только значения.
- Suggest Strip — `radius/inner`, заголовок цвета тона, без иконки.
- `_List row` Type=List — описание по Show description (в List item по умолчанию On).

**Новые наборы (draft, конструкции):** Top bar (Mobile web), Status summary (Layout Column | Row), Promo carousel (слот Slides + Page indicator), Action bar (Actions 1 | 2).

**Иконки:** `icon/chart-bar` (действие «График» в таблице). Выгрузка отчёта — `icon/file-excel`.

**Правила (`docs/patterns.md`):** лестница отступов 40 / 32 / 24 / 16; иерархия навигации (период — Chip, вид данных — Segmented, Tabs Page → M → S); конструкции (раздел 0.2).

## 2026-11-16

- **Suggest — MAJOR:** булево Leading → Show leading; иконка слева — в слоте Leading (можно логотип или Coin). **Foundations (ждут Publish):** `surface/accent`, `surface/inverse` — некликабельные заливки (Tooltip / Tooltip tour Accent, точка Notification, Toast Informer Neutral) вместо `action/primary|inverse/default`.

- **Борды:** пересобраны 39 отстававших (Counter, Badge, Button, Tab, Toggle, Status, Spinner, Circle timer, Coin, Coin stack, Step, Step symbol, Step trail, Progress, Scrollbar, Avatar, Avatar group, Chart metric, Chart plot, Code input, Select compact, Menu item, Menu, List item, Transaction, Notification, Address, Password field, Floating button, Accordion, Toast, Suggest, Calendar, Date range panel, Dropdown panel, Sheet, Page header, Empty state, Tab bar). **Coin stack:** «+N» — `surface/next` (как у Avatar group).

- **Моя часть остатка:** Accordion — слот Content Fill (шеврон у края в узком контейнере); `_List row` Trailing — max-width 240, текст в одну строку с многоточием (List item); Date range panel — «Сбросить» до 140 с многоточием; Floating button — подпись до 200 с многоточием; Multiselect — разные пункты меню (BTC, ETH, KAS, LTC, USDT). Стенд перепроверки: группы выбора 200 %, Transaction, Step progress Dark L0 / Light L3, Dropdown panel, Tooltip tour 200 %, Table cell — в порядке.

- **По рекомендациям:** Step symbol Bullet · Default и Step trail Default — `border/strong` (видны в Dark на L0). **Step trail — MAJOR:** ось Border удалена (Default — пунктир, Current / Success — сплошная). **Circle timer:** Progress=0. **Progress:** ось Mode (Indeterminate — только Accent, 10 из 16). **Coin:** XS · Network=On удалены (18 из 20). **Toast:** Card Neutral без иконки. **Suggest:** основная кнопка Primary на Info / Success / Warning / Danger. **Chart metric:** иконка в цвет значения. **Tab bar item:** радиус слоя состояния — `radius/control`.
- **Foundations (ждут Publish):** `size/sidebar/expanded` 240, `size/sidebar/collapsed` 72, `size/menu/max-height` 320, `size/overlap/xs|sm|md|lg` −4 / −6 / −8 / −10.

- **Address:** свойство Show QR (On — только адреса пополнения). **Password field:** свойство Show requirements (Off — вход). Минор: новые свойства, макеты не ломаются.
- **Spinner M:** дорожка на `icon/size/control`, как корень. **Table row:** варианты разложены сеткой Density × Selected × State.
- **Toast:** Informer — заголовок всегда виден (Show title только у Card); Card max-width `size/toast/max`. **Notification:** min-width `size/toast/min`.
- **Chart plot:** точки Hover у Line / Area / составных — обводка `surface/current`.
- **Описания:** Toggle / Checkbox / Radio group (зазоры по набору, перенос подсказки; у Toggle только Vertical), Table header cell (Label/LG), Chart plot (`data/*`), Card (Legacy), Sidebar (промо под Header), Legend item / Select / Table header cell — Focus ring у Skeleton и Disabled не включать.
- **Правила:** Empty state — Horizontal только в широкой области от 560; Transaction Exchange — сумма без знака; «размер образца» (`docs/components.md`).

## 2026-11-15 (вечер: манифест и борды)

- **Tooltip tour:** `description` — высота по содержимому (было FILL → обрезка по рамке), до 3 строк с многоточием; правило и раздел «Контент» контракта согласованы.
- **Манифест** переснят целиком (14 батчей); 28 борд пересобраны по контрактам.
- **Мелочи вида (п. 7):** Input amount — рамка Error `border/width/default` (было 2 px); Chart crosshair — обводка точки `surface/current` (было `surface/level-1`, светлый ободок на L2–L3); Address — в Copied `status` встаёт на место `label`, высота не растёт.

## 2026-11-15 (после Publish)

- **`surface/next` привязан:** Promo card (Neutral), Stat card, Chart card, Address (`row`), Notification (плашка иконки), Radio card, Avatar group («+N»). Карточка всегда на уровень выше подложки (L3 → `surface/raised`); проверено мини-стендом Light / Dark × L0–L3. `data/4`, `data/7` — новые значения в библиотеке.

## 2026-11-15 (ночь, решения «по рекам»)

- **Foundations (ждут Publish):** новый `surface/next` (Surface context); `data/4` — Light amber/800, Dark amber/500; `data/7` — Dark orange/400 (различимость серий: 2↔4 Light ΔE 29→35, 3↔7 Dark 18→28; при протанопии и дейтеранопии 2↔4 больше не путаются). CSS: `--surface-next` в `surface-context.css`.
- **Promo card:** действие — Button Text в S и M; новое свойство Show close (Icon button Ghost S, по умолчанию On); заголовок до 2 строк, описание до 3.
- **Tooltip tour:** Title до 2 строк, Description до 3.
- **Modal:** Divider — рамка с отступом снизу `space/16`, Body после линии через 24; Header=Empty — только с крестиком.
- **Checkbox / Radio / Toggle group:** правило Show label = Off (только при внешнем заголовке, `aria-labelledby`).

## 2026-11-15 (ночь: todo атомов и молекул)

- **Порядок вариантов** (Default — левый верхний, состояния Default → Hover → Pressed → Focus → Filled → Error → Disabled → Skeleton): Password field (по умолчанию стоял Error), Input amount, Multiselect option, Pagination item (M первым), Floating button (Disabled в своих рядах), Select compact, Accordion. Порядок значений в панели свойств Figma API не меняет.
- **Input amount:** Balance — одна строка до 160 с многоточием; Value и Description — одна строка с многоточием; Message в Error переносится.
- **Password field:** Focus — введённые символы `text/primary` (были `text/tertiary`).
- **Code cell:** корень клипует содержимое. **Divider:** линии у Label=On на целом пикселе (обёртка `line` 16, линия на y=8).
- **Описания:** строки Legacy — Code cell, _Dot, _Page dot, Pagination item, Skeleton, _Step segment, Floating button, Key-value row, _Tooltip arrow; Code cell Empty — «пусто»; Divider — правило Style; Multiselect option — описание до 2 строк; числа — «табличные цифры» (Key-value row, Chart tooltip); Code input — одна строка про хаптик вместо дубля Motion.
- Манифест по этим наборам пропатчен (длина описаний, разделы), полный пересъём N3, N5, N7, N9, N10 — в следующий раз; борды этих наборов не пересобирались.

## 2026-11-15 (вечер)

- **Tab bar:** компонент вынесен из старой борды, борда v3 собрана генератором.
- **Sidebar:** иконка выбранного пункта при Collapsed=Off — `icon/accent` (в экземпляре было переопределение `icon/secondary`).
- **Chart tooltip:** растёт по содержимому (min `size/chart-tooltip/min`, max `size/tooltip/max`); дата и серия — одна строка до 200 с многоточием; минимальный зазор до времени / значения `space/16`; при 200 % не рвётся.
- **Modal:** ширина привязана к `size/modal/md`. **Chart card:** min-width `size/card/min`.
- **Chart plot:** Skeleton и Disabled визуально не разводим (решение Стефана).
- Доска «⚑ Решение · Modal» (страница 🟡 Modal): пустая шапка без крестика и отступ после Divider — ждут решения.
- Борды пересобраны: Chart tooltip, Modal, Chart card, Chart plot, Sidebar.

## 2026-11-15 (организмы, пакет 2)

- **Chart card, Chart plot, Empty state, Page header, Modal, Sidebar, Sheet, Tab bar → beta** по стенду: контракты в `scripts/contract-data.mjs`, борды v3 пересобраны (кроме Tab bar: старая борда, компонент лежит в ней), страницы 🟡. В draft остались только парковка: Pagination, File upload, Snack, Side panel.
- **Chart card:** легенда в Bottom переносится, итог — одна строка до 200 px с многоточием.
- **Chart plot:** Bars · Hover — Chart crosshair (Target=Bar) и тултип, как у остальных типов; Skeleton отличается от Disabled формой (у Bars ровные столбцы-заглушки, у Line / Area — без сетки); в описании Loading → Skeleton.
- **Empty state:** описание — иллюстрация L 200 (было 160 в правилах).
- **Page header:** у Compact ряд действий переносится (слот Actions — Fill + перенос); описание Compact уточнено.
- **Modal:** крестик в Header=Empty · Footer=Single / Stacked был `icon/on-accent` (белый) → `icon/primary`; описание — `surface/level-1`, ширина 560.
- **Sheet:** удалено непривязанное свойство Items (меню действий — Menu item L в Body); добавлен слой `safe area` (`os/safe-area/bottom`).
- **Sidebar:** Nav — Fill с клипом, распорка удалена; при 200 % Footer не выталкивается.
- **Tab bar:** `safe area` был вынесен абсолютом за низ — теперь в потоке (iOS +34, Android +24, Web 0); описание без старых имён `surface/glass`.

## 2026-11-15 (организмы, пакет 1)

- **Calendar, Date range panel, Dropdown panel, Menu → beta** по стенду: контракты в `scripts/contract-data.mjs`, борды пересобраны, страницы 🟡.
- **Calendar:** заголовок месяца — одна строка с многоточием; шапка и подписи дней недели растут по высоте (мин. 32 / 20) — при 200 % больше не срезаются.
- **Date range panel:** вложенный Calendar без своей карточки (подложка, тень, отступы, радиус сняты — одна поверхность); футер прижат к концу (без «Сбросить» «Применить» остаётся справа); в образце выбран пресет «7 дней» под диапазон 12–18.
- **Dropdown panel:** ширина 460 → 480; вкладки занимают остаток шапки и клипуются, «Сбросить всё» всегда видна.
- **Menu:** подпись группы — одна строка с многоточием; описание: подпись группы `type/label/sm`, `text/secondary` (было «Overline, text/tertiary»). В уже вставленных Menu слот Items хранит старую копию подписи.

## 2026-11-15 (решения Стефана по перепроверке: «делай всё по своим рекомендациям»)

- **Удалены:** Overlay (это токен затемнения), Chart axis label (подписи осей — текст в Chart card / Chart plot), 7 аддонов Input (содержимое слотов `_Field base`: текст единицы, иконка, Icon button, Button, Counter), 13 наборов `Table cell / *`.
- **MAJOR для макетов:** Table cell — один набор со слотом Content (свойства Primary / Secondary / Show secondary удалены); Transaction и Notification — надстройки над `_List row` (свои свойства удалены, Status у Transaction — справа под суммой, Notification 108 → 76); Segment без тонов Success / Danger, Accent выбранный — тинт; Skeleton без Button / Input / Chip; List item без Style=Card; Sheet без Type=Menu и Chart card без Type — теперь отдельные компоненты; Step symbol без Type=Checked (Numbered + Success — галочка); Input amount: Filled → State=Filled; Dot, Page dot, Step segment → служебные `_…`; Status screen → страница шаблонов (не Base).
- **Токен:** `status/neutral/subtle` заведён в Foundations, ждёт Publish.
- **Борды:** 37 пересобраны; генератор понимает слоты.

## 2026-11-14

- **Перепроверка всех наборов** (аудиты состояний, цветов, структуры, опоры на прод): правки — `docs/stand-review/FIXES.md` «2026-11-14»; решения на «ок» Стефана — `OPEN-QUESTIONS.md` «Перепроверка 14.11» (20 пунктов).
- **MAJOR для макетов:** Nav item, Pagination item, Table row, Legend item — `State=Selected` → `Selected=On` (экземпляры переименовываются автоматически); Password field — значения State переименованы; Badge — удалены свойства Focus ring, Close · deprecated, Chevron · deprecated; Sidebar — свойство Balance → Promo.
- **Контракты:** Button / Icon button — Danger у всех типов, кроме Inverted (и Ghost); §15 «Миграция» заполнен у 34 наборов из legacy-таблиц (Floating button, Progress, Multiselect, Password field, Radio group — аналоги в legacy есть; Breadcrumbs — legacy нет).
- **Генератор борд v3** — `scripts/figma/board-v3.plugin.js` + `scripts/board-data.mjs`; раздел 07 «Примеры в составе».
- **Snack:** подпись действия — `text/link-inverse` (новый токен, опубликован 14.11).
- **Новые оси / свойства (не MAJOR, экземпляры получают значение по умолчанию):** Floating button — Loading; Coin stack — Show more, More; Key-value row — Leader.
- **Борды:** 65 v3-борд пересобраны генератором; манифест — новые id и разделы борд.

## 2026-11-13

- **Стенд и перевод в beta (ночь):** 70 атомов и молекул → beta после стенда и правок (`docs/stand-review/FIXES.md`); обводка оверлеев перенесена на `overlay surface` (была невидима); Select Open — шеврон вверх, без каретки; Table cell / Star — звезда стала Icon button; Promo card — картинка в потоке; Password field — «глаз» в слоте Trailing; Counter — высота по содержимому (min — токен). Перевод не MAJOR: свойства не переименованы, оси не менялись (кроме порядка Pressed у Select compact).
- **После Publish Foundations (28 `size/*`)** — привязано в Components: `bind-sizes-extra` 38 min / max (Code input, Select compact, Legend item, Step, Chart metric, Chart tooltip, Chart axis label, Page header), `bind-dims` 363 размера (Avatar, Coin, Step symbol / trail / segment / progress, Progress, Progress circle, Scrollbar, Legend swatch, Code cell, Nav item, Select compact, Table header cell, Table row, Table cell / *, Transaction). Значения не менялись. Временные строки реестра, `MINMAX_OK`, `SIZE_PENDING` сняты.
- **Foundations: `surface/raised` в Dark** `neutral/850` → `neutral/700` (#1a1a1a → #262626; ок Стефана 13.11): поповеры, тултипы, тосты были вровень с L1 и темнее L2 / L3. Ждёт Publish.
- **Amount** — draft → beta (стенд, контракт `docs/components/amount.md`). Правок набора нет.
- **Avatar** — draft → beta. Точка статуса: обводка `surface/current` (была `surface/level-1`), толщина `border/width/strong` (была `border/width/focus`); круг — `radius/full` (был `radius/chip`). В описании: инициалы — 1 буква, круг не растёт при увеличении текста.
- **Input** — набор заменён на месте: варианты = раскрытый экземпляр `_Field base` (слой `Field`); свойства набора удалены, значения 272 экземпляров перенесены. MAJOR для макетов.
- **Textarea** — то же: 27 вариантов, 14 свойств удалены, 152 экземпляра. Описание набора переписано (было сломанное экранирование).
- **`_Field base`** — `helper row` видна только при Show helper; Skeleton скрывает слоты, подсказку и счётчик.
- **Password field** — рамка Error 92, глаз по центру (после замены Input).
- **Checkbox, Radio, Toggle** — наборы заменены на месте: варианты = раскрытый экземпляр `_Selection control`; свойства наборов удалены, значения экземпляров перенесены; ось `Control = Left | Right` → `Control position = Start | End`. MAJOR. Описания (кольцо 2 px, «Когда использовать:», строка «Сборка») и раздел 03 борд v3 обновлены.
- **Menu item, Multiselect option, List item** — наборы заменены на месте: варианты = раскрытый экземпляр `_List row`; свойства наборов удалены, значения, слоты и привязки языков перенесены. MAJOR: `Title` → `Label` (List item), `Checkbox` → `Show selection` (Menu item), `Leading · swap` → слот Leading и `State = Selected` → булево `Selected` (Multiselect option, вариант удалён, набор переложен). Описания и борды v3 обновлены.
- **Tooltip, Menu, Dropdown panel, Toast, Modal, Sheet** — наборы заменены на месте: фон, радиус и тень — слой `overlay surface` (экземпляр `_Overlay surface`), у корня — обводка, радиус, отступы. Свойства не менялись. Тени Menu / Dropdown panel → Elevation/2, Sheet → Elevation/4. Tooltip: Text привязан во всех 24 вариантах (было 8). Привязаны числа: толщина обводки Dropdown panel и Toast, интервалы Dropdown panel, слотов Modal и Sheet. Описания дополнены строкой «Поверхность».
- **Пакет правок beta** (экземпляры и свойства не менялись): умолчания Button Size M, Icon button Ghost / M, Badge State Default; описания по шаблону у Button, Icon button, Badge, Segment, Tab, Tab bar item, Breadcrumb item, Dot (`Status: beta`), Input addon / Unit, Max, Chevron, Stepper, Counter; порядок осей Segment — Size, Selected, Tone, State; min / max корня привязаны к `size/*` у Button, Counter, Badge, Chip, Menu, Sheet, Table header cell, Table cell / *. Временные исключения: Counter max 40, Tooltip min 58, Toast min 280, Dropdown panel max-высота списка 320.
- **Tooltip** (draft) — MAJOR: Placement `Left | Right` → `Start | End` (решение Стефана 13.11, отменяет «Tooltip не меняем» от 09.11); 153 экземпляра целы; описание и борда.
- **Icon button** — MAJOR: `State = Loading` → ось `Loading = False | True` (свойство, как у Button); оси Type, Tone, Size, Loading, State; 240 вариантов из 448; 16 экземпляров перенесены.
- **Foundations** — 8 новых переменных Platform (опубликованы 13.11, в репо): `size/counter/max` 40, `size/tooltip/min` 58, `size/toast/min` 280, `size/dropdown-panel/max-height` 320, `size/row/min` 40, `size/row/content-min` 120, `size/field/multi-min` 96, `size/selection/label-max` 436.
- **Привязка `size/*` после Publish Foundations** (значения не менялись, 262 привязки): Counter max, Tooltip min-ширина и min-высота, Tooltip tour min, тултип Icon button, Toast min, список Dropdown panel, `_List row` (min-высота, min-ширина текста), `_Field base` (min-высота многострочного поля), экземпляры `counter` в Tab и Nav item. `size/selection/label-max` не привязан (текстовый слой).
- **Table header cell, Table cell / Text** (draft) — MAJOR: `Align = Left | Right` → `Start | End` (решение 5 доски).
- **Table cell / Star** (draft) — MAJOR: ось `Active` → `Status` (Off / On).
- **Badge** — свойства `Close · deprecated`, `Chevron · deprecated` (решение 9 доски; интерактивный бейдж — Chip). Экземпляры целы.
- **min / max корня → `size/*`** — 114 узлов: группы Checkbox / Radio / Toggle, Date range field, Input amount, Password field, Select, Notification, Snack, Stat card, Tooltip tour, Menu, Sheet, ячейки Table. Значения не менялись.
- **Зазоры, отступы, обводки → переменные** — 231 привязка (`bind-raw.plugin.js`). Значения не менялись.
- **Card** — в описании `Status: draft`. **Breadcrumb item** — Current: стиль Label/MD.
- **Foundations** — 8 новых переменных Platform, не опубликованы: `size/code-input/max`, `size/select-compact/max`, `size/legend-item/max`, `size/step/max`, `size/chart-metric/max`, `size/chart-tooltip/min`, `size/chart-axis-label/max`, `size/page-header/text-min`.
- **Date range field, Password field** (draft) — собраны на Input (раскрытый экземпляр); служебные слои — из базы.
- **Input amount** (draft) — порядок осей: State последняя; зоны нажатия и безопасное поле.
- **Code cell, Radio card, Select compact, Table row, File upload** (draft) — добавлены `hit area · web / app`, `safe area · outer`; свойства `Show hit area`, `Safe margin`.
- **File upload** — Disabled: токены вместо прозрачности.
- **Divider, Tab bar, Key-value row** — обводки привязаны. **Chart plot** — радиус столбиков `radius/2xs`.
- **Фиксированные размеры → переменные** (`bind-dims.plugin.js`): Pagination item, Floating button, Date cell, Input addon / Clear, Page dot, Spinner, Circle timer. Значения не менялись.
- **Описания** — строки «Матрица:» у наборов с неполной матрицей; шаблон описания у draft-наборов.
- **Snack** — своя борда v3; борда Toast очищена от Snack. На бордах — блок «Не собрано в этой версии» с причинами.
- **Select** — Disabled: шеврон `icon/disabled` (был `icon/primary`); Multiselect наследует.
- **Foundations** — ещё 20 переменных Platform, не опубликованы: `size/media/*`, `size/track/*`, `size/progress-circle/*`, `size/legend-swatch`, `size/scrollbar`, `size/code-cell/*`, `size/row/compact`, `size/row/lg`, `size/table/*`.
- Архив: у тултипов с Arrow = Start / End текст теперь из свойства Text (ширина изменилась).
- Архив: `icon/wallet` возвращён в два экземпляра; у трёх экземпляров Input потеряно содержимое Trailing.

## 2026-10-31 — 2026-11-05
- **2026-11-05, новые:** Coin (атом, XS–XL, монета сети), Coin stack (2–4), Radio card (карточка-выбор с деталями), Date range field (диапазон дат); борды v3. Input: `Show inline` по умолчанию выкл.
- **2026-11-05, имя:** объединённый компонент сообщений — **Suggest** (страница «🟠 Suggest», набор Suggest); Toast отдельный. В записи ниже «Banner» = Suggest.
- **2026-11-05, решение Стефана:** Alert и Banner → один **Banner** (Layout=Card|Strip × Tone=Neutral|Accent|Info|Success|Warning|Danger, слот слева `media/status/*` / логотип / монета, 0–2 кнопки, крестик absolute top-right); Alert deprecated, страница в архиве. **Toast** снова отдельный: Layout=Card (Web) | Header (мобильный) × Tone, иконки `media/status/*`. Название Banner — на подтверждении.
- (заменено записью выше) **Alert + Toast → Alert:** Layout=Inline | Toast | Header × Tone, нейтральный контейнер, иконка по тону, крестик absolute top-right 8; Header — цветная шапка для мобильного. Toast deprecated, страница в архиве.
- **Banner:** цветная подложка с кнопками (suggest); глифы по тону, обводка `border/subtle`.
- **Multiselect option:** строка списка (Leading + Leading · swap, Description + Show description, check справа у Selected). **Multiselect (контейнер):** Display Count | Chips × State.
- **Table cell · Transaction:** Direction Debit → Unexpected. **Skeleton:** shimmer скрыт в мастерах.
- Страницы по алфавиту внутри АТОМЫ / МОЛЕКУЛЫ / ОРГАНИЗМЫ.
- **Icons (11-05):** фиат убран из Symbols в архив; Symbols = 26 монет; флаги и логотипы систем → `media/flag/*`, `media/os/*`; страница «🔶 Media» (+ `media/status/*`).

## 2026-10-19 (чат 2 · пункт 1 порядка работ: починка вёрстки)
- «12 · Локали и RTL» (Checkbox, Radio, Toggle, Chip, Badge, Status, Tab, Segment, Breadcrumb item, Tab bar item, Button): подпись режима переносится, длинный режим `long` переносит текст внутри карточки (раньше вылезал за край), `ar` прижат вправо, карточки сетки одной высоты. Проверено скриншотом на Checkbox.
- Таблицы бордов (18 бордов Button … Progress circle): ячейки с превью компонента выровнены влево (раньше центрировались и «плыли» между строками M / S). Матрицы состояний не затронуты (проверено на Checkbox).
- Карточки анатомии: высота выровнена по строке на 32 бордах (Button … Card, Scrollbar … Segmented).
- Таблицы: строки с фиксированной высотой больше не обрезают высокое превью (Skeleton Rect, Progress circle, Card, Tab, Radio, Scrollbar, Chart crosshair, Code cell); колонка превью Progress расширена под инстанс 360 (значение не налезает на «Толщину»); те же проходы на Scrollbar … Segmented (13 бордов).
- «11 · Код и токены», блок «Пример»: превью 360 больше не переполняется — внутри стопка вместо строки, высоты блоков выровнены (Progress, Skeleton, Avatar group, Tabs, Segmented, Card и др.).
- Date cell, таблица свойств: чипы значений State переносятся внутри колонки (раньше налезали на «Правило»). То же правило применено на Tooltip.
- **Avatar Type=Image** (мастер, `108:1270`, 4 размера): прямоугольник картинки был смещён (−22…−40) внутри круга → x=0, y=0, на весь круг; плейсхолдер по центру. Попадёт в продукты после публикации Components.
- Проверено скриншотом: Checkbox (02, 04, 12), Skeleton 02, Progress 02 и 11, Badge 02 и 03, Card 11, Tab 02, Chart crosshair 02, Scrollbar 02, Date cell 03, Avatar 02 и 03, Page dot 02. Остальные борды получили общие правки без визуальной проверки.
- **Segmented** (борд 02, превью): инстанс был масштабирован дважды (сегменты 64 при контейнере 48, подложка ниже выбранного сегмента) → пересоздан из мастера с масштабом 1.5, подписи сохранены.
- **Tab bar item, мастер Selected=On:** иконка была `icon/primary`, как у Off → привязан `icon/accent` (по правилу «выбранный — icon/accent и text/primary»). Попадёт в продукты после публикации.
- Проверено скриншотом: Step symbol 02, Legend swatch 02, Tabs 02, Segmented 02, Breadcrumb item 02, Tab bar item 02 — вёрстка в порядке. Замечания по данным: Breadcrumb item — во всех строках «60 × 24», Hover визуально не отличается от Default, в Current подпись «Воркер 12»; Tabs XL — до следующей колонки 20 px.
- Таблицы 20 бордов: последние колонки подогнаны, таблицы не выходят за блок раздела (было +20…+60 px).
- **Слияние групп:** на Tab, Segment, Avatar добавлен раздел «08 · Группа: Tabs / Segmented / Avatar group» (клон разделов 02 и 03 бордов групп). Борды Tabs `658:76360`, Segmented `658:78623`, Avatar group `655:72464` перенесены в 🗄 Archive с пометкой «↪ слито в …» (откат — вернуть борду на её страницу). Counter / Badge / точка не трогал.
- Tabs и Segmented: инстансы были уже содержимого (обрезали вкладки) — расширены; колонки матрицы расширены.
- **Порядок страниц Figma (Components):** добавлены разделители-страницы «━━ АТОМЫ · в проработке ━━», «━━ МОЛЕКУЛЫ · в проработке ━━», «━━ ОРГАНИЗМЫ · в проработке ━━», «━━ НЕ ТРОНУТЫ · молекулы ━━», «━━ НЕ ТРОНУТЫ · организмы и виджеты ━━»; страницы с бордами v3 — сверху, без бордов — ниже. Статусы-эмодзи не менялись. Классификация по уровням — моя (по `HANDOFF` «Атомы» и карте), Стефан поправит.
- **Step symbol, мастера Type=Icon / Checked × State=Current / Success:** иконка была `icon/primary` (чёрная на зелёном и фиолетовом) → `icon/on-accent`. Проверено на матрице. Попадёт в продукты после публикации.
- **Status, Tone=Neutral (S, M):** точка была `icon/tertiary` (чёрный 56 %) → `border/strong` (чёрный 48 %, контраст ≈ 3.7:1, всё ещё ≥ 3:1 для графики). Токена `status/neutral/solid` в Foundations нет — временно `border/strong`, нужен свой токен. Проверено на матрице тонов.
- **Divider, новое свойство Style = Solid · Dotted** (мастер `107:1275`): добавлены Dotted (пунктир 1 / 3, `border/subtle`) для горизонтального, с подписью и вертикального; существующие варианты стали Style=Solid, 45 инстансов на борде не затронуты. На борде 03 добавлена строка Style; правило применения Dotted — на ревью (не придумано). Проверено тестовым инстансом (удалён).
- **Card, новое значение Level = 0** (мастер `664:73999`, +18 вариантов: Radius × Padding × Border, заливка `surface/level-0`; всего 72). Мастер раскрыт до размера содержимого. На борде 03: чип «0» в таблице свойств и строка Level 0 в матрице. Правило применения Level 0 — на ревью (в таблице пометка; текст «страница L1…» не менял). Проверено скриншотом.
- **Chip, новые свойства Trailing icon (boolean) и Trailing icon · swap** (мастер `47:364`, слой `icon trailing` после `meta`, во всех 16 вариантах): иконка справа от подписи и меты; цвета берёт у варианта (инверсия у On, серый у Disabled). Проверено тестовыми инстансами: Off/On/Hover/Disabled, S/M, с иконкой слева и метой (тест удалён). На борде 03 — строка Trailing icon; правило применения — на ревью. Badge: справа уже есть Close и Chevron — отдельное свойство не добавлял (решение за Стефаном).
- **Skeleton, слой `shimmer`** (мастер `34:14`, 7 форм): градиент был горизонтальный, пик 8 % → теперь диагональный (25°), шире (5 стопов 0 · 4 · 9 · 4 · 0 %). Проверено усилением контраста на Rect: полоса диагональная. **Важно:** блик белый (`#fff`, 9 %), на светлой теме при `skeleton/base` = `#f5f5f5` он практически не виден (разница ≈ 2 из 255) — виден только на тёмной; нужно решение (см. OPEN-QUESTIONS, подложка Skeleton).
- **Skeleton, блик — решение Стефана «заметнее» (19.10):** белый градиент 9 % со смешиванием **Difference** (`blendMode`) во всех 7 формах, `clipsContent` включён. Светлая тема: фон ≈ 245 → центр блика ≈ 225 (темнее); тёмная: 32 → 48 (светлее). Диагональ 25° и ширина — как выше. Проверено на тестовых инстансах в режимах Light / Dark (пиксели + картинка). Привязка стопов к `state/layer` не вышла: переменная в стопе принудительно даёт альфу 1.
- **Avatar group — решение Стефана «аватары непрозрачные»:** под заливкой каждого круга в группе (4 аватара + «+N», 6 вариантов) добавлена непрозрачная подложка `surface/default`; у «+N» обводка `surface/level-1` → `surface/default` (как у остальных). Проверено на превью и матрице Size × More. Сам Avatar (атом) не менялся.
- **Раздел «08 · Движение» добавлен на 18 бордов** (структура Checkbox 08; значения из `docs/motion.md` и бордов): Tab, Segment, Pagination item, Date cell, Breadcrumb item, Tab bar item, Badge, Counter, Status, Progress, Progress circle, Spinner, Skeleton, Scrollbar, Page dot, Step symbol, Chart crosshair, Code cell. Строка «Уменьшить движение» везде. Без раздела: Avatar, Divider, Card, Legend swatch. Проверено скриншотами: Tab, Code cell, Progress, Step symbol, Badge, Crosshair. **На ревью:** Progress / Progress circle — 300 мс (токена длительности нет; в `motion.md` 120 / 200 / 320); Code cell «фокус сразу» и Scrollbar «4 → 8 px за 120 мс» — по поведению в бордах, в `motion.md` не зафиксированы.
- **Нумерация групп:** слитые разделы на Tab и Segment — «13 · Группа: …» (в конце борда), на Avatar — «07 · Группа: Avatar group», чтобы «08» везде было «Движение».
- **Skeleton, блик — откат «грязи» (ревью Стефана 19.10):** пик Difference 9 % → 3 % (стопы 0 · 1,5 · 3 · 1,5 · 0 %). Свет: фон 245 → центр блика 238 (разница 7, раньше 20); тёмная ≈ +6 по расчёту. «Минимальное отличие, но заметное».
- **Скругления Button и Icon button — пропорционально (решение Стефана 19.10):** размеры L и XL: корпус и `state layer` `radius/control` (12) → `radius/container` (16), `focus ring` `radius/focus-ring` (14) → `radius/focus-ring-lg` (18). S 10 (`control-sm`) и M 12 (`control`) без изменений → доли 31 / 30 / 33 / 29 %. Button: 72 варианта L/XL, Icon button: 100 вариантов. Проверено на таблице размеров Icon button. Новых токенов не заводили.
- **Новый атом `Dot`** (страница 🟠 Status, мастер `720:75926`, Size S 6 · M 8 × Tone Success · Warning · Danger · Info · Neutral, 10 вариантов): точки вынесены из Status; в 10 вариантах Status ellipse заменён инстансом Dot того же размера и тона (размеры Status не изменились: 60×16 / 72×20). Решение Стефана «Status + Dot по предложению» (19.10, «попробуем»). Dot далее подключать в Tab bar item (badge dot), Legend swatch, Step symbol (bullet) — не сделано. Борды Status и отдельная борда Dot — не обновлены.
- **Chip, превью раздела 02:** инстанс пересоздан из мастера в состоянии Default (Selected=Off) с масштабом 1.5 (раньше показывал On / чёрный). Проверено скриншотом.
- **Решения Стефана по структуре (19.10):** Badge и Counter — разные компоненты, развести (не сделано); Progress bar и Progress circle — разные компоненты (борды и страницы уже раздельные, правка названий и содержимого — не сделана).
- **Единая ширина таблиц данных (ревью Стефана 19.10, «таблицы сверстаны по разным правилам»):** замер 10 бордов — высота шапки 29 и отступы строк 14 / 14 уже одинаковые у всех таблиц данных; различалась ширина (часть обрывалась на 1040–1160, часть шла на 1680). Правило: таблица данных = вся ширина блока (1680), лишнее уходит в последнюю колонку («Правило» / «Где»). Применено к 102 таблицам на 28 бордах (шапка 29). Матрицы состояний и Level × Border (другая шапка) не трогал. Проверено скриншотом: Checkbox 02, Pagination item 02. **Не унифицировано:** порядок и ширины внутренних колонок (разные наборы колонок по компонентам), шрифты внутри ячеек и разделители — отдельный проход после решения Стефана, что считать эталоном (таблица Button?).
- **Foundations (опубликовано Стефаном 26.10):** создан токен `status/neutral/solid` (Theme: Light → `color/alpha/black/48`, Dark → `color/alpha/white/40`, как `border/strong`) — Dot · Neutral (S, M) привязан к нему, Status Neutral наследует через Dot. `skeleton/base` стал полупрозрачным: Light → `color/alpha/black/8` (было `neutral/100`), Dark → `color/alpha/white/8` (было `neutral/800`), чтобы кирпичи читались на L0–L3. Нужен DSP-экспорт Foundations.
- **Skeleton, борда 02:** превью заменено на четыре карточки на слоях L0 · L1 · L2 · L3 (кружок + заголовок + строка + прямоугольник, подписи «Слой Ln», обводка `border/subtle`, чтобы L1 читался на серой подложке превью). Проверено скриншотом: на всех слоях кирпичи видны.
- **Прототипы движения (решение Стефана):** на вариантах 8 компонентов реакции interactive components, Smart Animate на `cubic-bezier(0.2, 0, 0, 1)`: наведение → Hover (120 мс), нажатие → Pressed (120 мс), клик и Space → Off ↔ On (200 мс; Radio — только Off → On, Checkbox: Indeterminate → On). Button 72/144 вариантов, Icon button 80/200, Checkbox 72/96, Radio 40/64, Toggle 24/32, Chip 12/16, Tab 24/36, Segment 12/36. **Present открывал всю борду** (замечание Стефана) → создана страница «🧪 Прототипы · Движение»: 8 компактных кадров «Прототип · …» только с компонентом (Button, Icon button, Checkbox, Radio, Toggle, Chip, Tab, Segment), заданы стартовые точки потоков; в разделе 08 каждой борды вместо живого экземпляра — ссылка на кадр. Воспроизведение через API проверить нельзя — реакции прочитаны, поведение смотреть в Present на странице прототипов.
- **Примеры на бордах (замечание Стефана «не вижу»):** Divider 03 — в матрице строки «Horizontal · Dotted» и «Vertical · Dotted» (пунктир усилен: `border/default`, штрих 2 / 3); Chip 03 — строка «Chip · M · иконка справа» (Off / On); Card 02 — превью пересоздано без масштабирования (капсула → карточка 480×140) и ряд «Примеры слоёв» (Level 0 на L1, Level 1 на L0, Level 2 на L1, Level 3 на L2).
- **Progress / Progress circle, движение (по лучшей практике):** 300 мс → 200 мс (`motion/duration/enter` + `motion/easing/standard`, правило 5 `motion.md`), в анатомии, таблице «Движение» и чипе. **Crosshair:** смена периода — «200 мс (Web) / 320 мс (App)» (`motion/duration/overlay`).
- **Правила применения вместо «на ревью» (предложения, подтвердить):** Divider · Dotted — мягкое разделение внутри карточек и плотных списков, границу секции пунктиром не делаем; Card · Level 0 — белая карточка на подложке L1 с обводкой On, на странице L0 без обводки не ставим; Chip · Trailing icon — иконка справа (стрелка раскрытия, ссылка, действие), одна, вместе с Remove не ставим. Badge: отдельное свойство иконки справа не нужно — справа вставляется любая иконка тем же способом, что слева (пометка в таблице свойств).
- **Решения Стефана 26.10:** таблица «Размеры» Button — эталон таблиц (не везде подойдёт); кольцо фокуса (нейтральное) — оставить; для Avatar, Divider, Card, Legend swatch раздел «Движение» не нужен; Code cell и Scrollbar — движение как есть; Progress motion — по лучшим практикам; Badge — иконка справа любая, отдельного свойства не нужно.
- **Locales: 14 режимов (ревью Стефана 27.10):** к en · ru · de · ar · th · ja · hi · long · short добавлены ka (грузинский, Noto Sans Georgian), zh (китайский упрощённый), ko, he (иврит, RTL, Noto Sans Hebrew), vi — на 11 бордах (Button, Chip, Badge, Tab, Segment, Breadcrumb item, Tab bar item, Status, Checkbox, Radio, Toggle), тексты переведены под подпись каждой борды. Бирманский убран (Padauk рисовался тонко; остаётся стресс-тест шрифта в коде). **В Figma не рисуются** (нет шрифта): армянский, сингальский, амхарский — проверять в коде (Noto Sans Armenian / Sinhala / Ethiopic). Описание раздела 12 обновлено.
- **Правило long (решение Стефана 27.10):** у кнопок и подобных (Button, Chip, Badge, Tab, Segment, Breadcrumb item, Status) подпись не режем и не переносим — компонент растёт до максимальной ширины, текст подгоняют под неё («короткий глагол»); обрезка «…» только в инпутах, селектах, списках. Checkbox, Radio, Toggle — перенос. Tab bar item — обрезанных и длинных подписей нет (HIG, Material), карточка long удалена.
- **Button — максимальная ширина 280 px** (вьюпорт мобилки за вычетом отступов, решение Стефана): `maxWidth` = 280 на всех 144 вариантах; long-подпись «Auszahlung beantragen und bestätigen» (277 px). Chip: max 240 в мастере (было); остальные максимумы — открытый вопрос.
- **Button — баланс отступов при иконке (ревью Стефана 27.10):** сторона с иконкой на 4 px уже, чистый текст прежней ширины. Без переноса подписи (чтобы не потерять тексты на экземплярах): padding −4 (S 10 → 6, M 12 → 8, L 16 → 12, XL 20 → 16), `itemSpacing` 6 → 2, распорки `pad L` / `pad R` 2×1 px по бокам `label`. Все 144 варианта. Проверено на S, M, L: ширины текст / иконка слева / справа / обе 78/96/96/114, 82/100/100/118, 98/120/120/142.
- **Chip и Badge — баланс отступов не сделан:** справа цепочка (meta, иконка, remove / счётчик, крестик, стрелка) с разными зазорами, одинаковый `itemSpacing` и распорки не работают. Варианты: (1) ось вариантов «Icons» (None / Left / Right / Both): Badge 39 → 156, Chip 16 → 64; (2) оставить симметрию. Решение за Стефаном.
- **Badge (ревью «сломано многое»):** превью раздела 02 — инстанс был 236×32 (внутри 24 / 30) → пересоздан из мастера Size=L со всеми слоями и масштабом 1.5 (221×48); карточка long — «Zahlung offen» (max 160, у label 112 — длиннее переносится); экземпляры в локалях были Size L (32), стали M (24). Разделы 01, 06, 07, 11, 12 просмотрены — в порядке. Что ещё «сломано», Стефан уточнит.
- **Выноски 1–6 на превью раздела 02** (12 бордов: Button, Icon button, Checkbox, Radio, Toggle, Chip, Badge, Counter, Status, Tab, Segment, Progress): чёрные кружки 20 px с номером, как в карточках анатомии, и линия к части компонента; для слоя состояния и кольца фокуса (в превью скрыты) выноска у границы компонента. Группа `выноски` внутри кадра превью. Проверено на Button, Checkbox, Toggle; остальные — без скриншота по каждой.
- **Молекулы и организмы — разведка (27.10, по просьбе Стефана перейти к ним):** на страницах 30 молекул и организмов лежат только черновые доски в старом формате (не v3), наборов компонентов почти нет (есть Tooltip, Tabs, Segmented, Page indicator, Menu item). **Input 2.0 уже собран** внутри черновой доски (набор «Input» в рамке «Матрица», 54 варианта: Size M / L / XL × Label position Above / On border × 9 состояний, слоты Leading / Inline / Trailing, подпись, подсказка, счётчик; токены привязаны). Старая версия — Archive «Input · deprecated». Legacy-источники: DS Web `FIGMA_FILE_KEY_REDACTED` (Input 64 варианта, Modals, Menu, List, Datepicker, Accordion, Slider, Banner, Toast и др.). Очередь: поля (Input, Textarea, Password field, Input amount, Select, Multiselect, File upload) → списки и меню (Menu, List item, Accordion, Slider) → сообщения (Alert, Toast, Banner, Notification, Step progress) → оверлеи (Modal, Sheet, Side panel) → организмы (Table, Stat card, Empty state, Header, Navigation, Amount, Address, Transaction, Payout summary).
- **Input — борда v3 (в работе):** страница «🟠 Input», борда «Input — борда · шаблон v3» (клон каркаса Checkbox, переписываются разделы). Готово: шапка, 01 «Когда применять», 02 «Превью и анатомия» (выноски 1–6, таблица размеров M / L / XL). Осталось: 03 свойства и варианты, 04 состояния, 05 зоны, 06 поверхности, 07 раскладка, 08 движение, 09 правила, 10 доступность, 11 код и токены, 12 локали. Известные огрехи: в таблице размеров лейбл экземпляра заходит на разделитель строки (ячейки фиксированной высоты).
- Найдено, не исправлено: курсор в Hover / Pressed перекрывает подпись; превью Skeleton почти не видно на серой подложке; таблица Tab, строки S и XL: в «Подпись» стоят «—» и «20» (ошибка данных билдера?); в Scrollbar «перетаскивание» переносится по слогам (узкая колонка); Page dot и Crosshair: нет полного примера и контекста (пункт 3 порядка работ).

## 2026-10-19
- Tab: Off Hover и Pressed получили серую полоску снизу (Hover — `border/default`, Pressed — `control/border/default`); цвет текста не меняется на акцентный. Решение Стефана.
- Segment: тени убраны из Base (4 эффекта); для Expressive вернуть позже.
- Борды v3: курсоры в сетках состояний пересажены на центр инстанса (Checkbox, Radio, Toggle, Chip, Icon button, Tab, Segment, Pagination item, Date cell, Breadcrumb item, Tab bar item); 34 лишних курсора в ячейках «нет» удалены.
- Card: создан мастер (Level 1–3 × Radius Surface 24 · Container 16 · Inner 8 × Padding S/M/L × Border), борда 664:74000.
- Badge: L = 32 (было 36).
- Борды v3: Segment, Progress, Skeleton, Scrollbar, Page dot, Legend swatch, Step symbol, Chart crosshair, Avatar group, Spinner, Progress circle, Code cell, Pagination item, Date cell, Breadcrumb item, Tab bar item, Tabs, Segmented, Card.
- Блок «12 · Локали и RTL» на 11 бордах; коллекция Locale samples: режимы long и short.
- Icons: 8 направленных иконок помечены «RTL: зеркалится».
- Foundations (Brand): `font/family/fallback-arabic`, `-devanagari`, `-thai`, `-japanese` — черновик, не опубликовано.
- Принят первый фидбек Стефана: FEEDBACK-2026-10-19.md.

## 2026-10-18
- Борды v3: Checkbox, Radio, Toggle, Chip (без Vertical), Icon button, Badge, Counter, Status, Divider, Avatar, Tab; старые борды v2 → 🗄 Старые доски.


## 2026-11-16 — после Publish токенов

- MAJOR Suggest, Badge: тон Info удалён (Info = цвет бренда, `status/info/*` → accent); экземпляры Info → Accent.
- Tooltip, `_Tooltip arrow`, Tooltip tour Accent, точка Notification → `surface/accent`; Toast Informer Neutral → `surface/inverse`.
- Avatar group, Coin stack — нахлёст `size/overlap/*` (Coin stack M −7 → −8); Sidebar — ширины `size/sidebar/*`; Menu `Items` — max-height `size/menu/max-height`; Avatar — корень `size/media/*`.

## 2026-11-16 — пилот экранов

- Select: внутренний `field` — Fill по ширине корня (было 320 числом, экземпляр не растягивался); кольцо фокуса тянется по ширине.
- Key-value row: значение Total — `font/family/mono`, Medium (как Default — числа в столбце выравниваются).
