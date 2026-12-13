# Transaction — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/transaction.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Transaction`. Status: beta. Level: widget.
- Figma: Components, страница «Transaction» (`364:4553`), набор `172:832`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Transaction», уровень — виджет (docs/levels.md, 02.12). С 2026-11-15 — надстройка над `_List row` (Type=List, Size=M), как Menu item: в каждом варианте раскрытый экземпляр базы (слой `_List row`), свойства набора удалены. В слотах — иконка типа, Amount и Status. 03.12 (P2, шаг 5): ось Content (Accrual · Payout · Wallet) — строки основного майнинга 1:1 (App «История → Начисления / Выплаты» 92319:8612 / 10140, mobile web 141366:71317 / 73240, кошелёк 95249:32162 / 129278:36004); прежние 72 варианта = Wallet; набор и ключ прежние.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Financial operations (`financial-operations.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Строка операции в истории — только Compact (App, mobile web): начисление и выплата майнинга, операция кошелька. Нажимается целиком — открывает детали в Sheet.
- Когда использовать: история начислений, выплат и операций кошелька списком в App и mobile web.
- Когда нет: Web — Table row (сумма текстом в Table cell, §0.4; раскрытие строки на месте в Web App — расхождение §0 п.8); детали операции — Sheet из Key-value row по нажатию на строку, не раскрытие.
- Правило выбора варианта:
  - Content (03.12): Accrual — начисление майнинга: тип («PPLNS начисление») / дата · «+сумма тикер» / «≈ $»; Payout — выплата: получатель («Кошелек EMCD», «На Coinhold») / дата · сумма без знака / Link S «В Explorer ↗»; Wallet — операция кошелька: тип / дата · сумма со знаком / Status (оси Type × Status × Layout).
  - Icon (03.12): Show leading вложенного `_List row` — у Accrual и Payout выкл. по умолчанию (монета Avatar Coin L 40, как в App); у Wallet — плашка типа.
  - Status (03.12): у Accrual и Payout не показываем (в продукте нет); у Wallet — по правилу ниже.
  - Детали (03.12): по нажатию на строку — Sheet «Детали начисления / выплаты»: заголовок, сумма, список Key-value row (Добыто, Начислено, Комиссия пула, За какой день, Средний хешрейт, Сложность, Дневная доходность; у выплаты — TxID с копированием, кошелёк, комиссия), как App 92319:12160.
  - Сумма (19.11): Amount M по концу строки (Align=End) — значение и фиат 14; в коде `showLeading={false}` — без плашки типа (история начислений App).
  - Status (19.11): у Completed статус не показываем — справа сумма и фиат «≈ $…» (как в App «История»); Status — только у незавершённых (Pending, Failed и т. п.)
  - Type: Withdrawal — вывод (стрелка вверх); Deposit — пополнение (стрелка вниз); Reward — начисление за майнинг (молния); Exchange — обмен (две стрелки); сумма Exchange — без знака: баланс не прибавляет и не убавляет, меняется монета (правило 2026-11-16).
  - Status: Completed — «Выполнено» (точка success); Pending — «В обработке» (точка warning); Failed — «Отклонено» (точка danger). Статус — Status: точка и слово, не только цвет.
  - State: Default · Hover · Pressed — отклик нажатия; вся строка — одна цель.
  - Layout (01.12): Row — строка списка (история на Web и в App, по умолчанию); Card — карточка App (legacy txn-card-history): дата и Badge статуса сверху, монета + сумма, подпись снизу; поверхность `surface/level-2`, в Light кладётся только на L1 (`surface/level-2` = `surface/level-0`). Hover / Pressed у Card — слой 6 / 10 %.
  - Сумма — Amount в конце строки, со знаком: «−» у вывода, «+» у пополнения и начислений; у Failed — без знака. Exchange — без знака (правило Type).
  - Заголовок — действие и монета («Вывод BTC», «Обмен BTC → USDT»), одна строка.
  - Вложенный `_List row` открыт (17.11): Show leading = Off — история начислений App без плашки типа.
- Не делаем: статус только цветом; сумма без знака у выполненной или ожидающей операции (кроме обмена); отдельная кнопка «Подробнее» в строке — нажимается вся строка.

## 3. Anatomy
- Layout=Row — корень: раскрытый экземпляр `_List row` (Type=List, Size=M), высота 64. Layout=Card (343 × 120) — своя анатомия: дата + Badge S сверху, Coin M + сумма, подпись снизу; без `_List row`.
- Слоты базы: Leading — плашка `status/neutral/subtle` (`size/media/lg`, `radius/chip`) с иконкой типа `icon/size/md` (`arrow-up` / `arrow-down` / `lightning` / `exchange`); Label — действие + монета; Description — дата; Trailing — вложенный Amount со знаком по Type и Status + вложенный Status.
- Служебные слои и свойства Focus ring, Show hit area, Safe margin — на базе `_List row` (`list-row.md`).
- Вложено: `_List row` ×42, `Badge` ×36, `Avatar` ×36.
- Служебные слои (вариантов из 78): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` / `state/pressed`; Disabled нет.
- State: Default; Hover — слой × `state/hover`; Pressed — слой × `state/pressed`. Status — данные операции, не состояние строки (78 вариантов: Wallet — Type × Status × State × Layout, 72; Accrual и Payout — × State, по 3).
- Focus ring — свойство базы `_List row`: кольцо 2 px снаружи корня, радиус `radius/focus-ring`. Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Content | Accrual · Payout · Wallet | Accrual |
| Type | Withdrawal · Deposit · Reward · Exchange | Reward |
| Status | Completed · Pending · Failed | Completed |
| State | Default · Hover · Pressed | Default |
| Layout | Row · Card | Row |

Матрица: 78 из 216.

- Свойства — на раскрытом экземпляре базы `_List row` (слой `_List row`): Label, Description, слоты Leading и Trailing, Focus ring, Show hit area, Safe margin. Таблица — `list-row.md`, раздел 5.

## 6. Content / slots
- Заголовок — действие + монета; дата — по локали («5 окт, 09:25»); сумма — по правилу Amount (не усекается).
- В сгруппированной истории часы в строках используют пояс, подписанный у блока. В Sheet детали повторяют полные местные дату и время выбранной операции и подпись пояса. Источник — UTC-метка операции, отображение в EMCD — в зоне аккаунта (`R-DAT-14`, `R-DAT-15`, §6.16a).
- Длинный текст: Label и Description — одна строка, многоточие (правила `_List row`); Trailing (Amount + Status) не сжимается и виден всегда.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. На стенде зеркалирование не проверено.
- Языки (de, ar, hi, th, ja, kk): те же пределы — заголовок и описание одна строка, «…».
- Текст 200 %: те же пределы — заголовок и описание одна строка, «…» (03.12; полный текст — экран деталей); сумма не усекается: до 8 знаков после запятой, при нехватке ширины в коде сумма и статус переходят под заголовок (Trailing слота `_List row` — до 240).

## 7. Events
- `click` по строке — открыть детали операции в Sheet (Key-value row); у Payout со ссылкой — по названию (Link).
- `explorer` (Payout) — Link «В Explorer»: транзакция в обозревателе, новая вкладка; детали строки не открывает.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Pressed: слой → `state/pressed`.
- Смена Status — без анимации.
- Зоны нажатия web / app (проверка — Show hit area) и безопасное поле (Safe margin) — служебные слои базы `_List row`.

## 9. Accessibility
- Строка — одна цель (кнопка или ссылка); доступное имя одной фразой: «Вывод BTC, 5 октября 09:25, выполнено, минус 0,005 BTC»; Accrual — «PPLNS начисление, 16 февраля 11:38, плюс 0,00004480 LTC».
- Payout: Link «В Explorer» — отдельная цель; строка тогда обычный контейнер (без role и tabindex), детали — название строки как Link (первым в порядке Tab), ссылка — вторым, «открывается в новой вкладке». Вложенных интерактивных элементов нет (03.12).
- Статус и знак — словами, не только цветом. Иконка типа — `aria-hidden`.
- Клавиатура: Tab — фокус, Enter (+ Пробел у кнопки) — открыть детали.

## 10. Tokens
- `корень`: заливка / цвет `surface/next`; интервал `space/12`; мин. ширина `size/card/min`; отступы `space/16`; радиус `radius/control`.
- `_List row`: интервал `space/12`; отступы `control/padding-x/lg`, `space/12`.
- `date`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `status`: заливка / цвет `status/danger/subtle`, `status/success/subtle`, `status/warning/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `coin`: высота `size/media/sm`; ширина `size/media/sm`.
- `asset`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `value`: заливка / цвет `text/primary`, `text/success`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `ticker`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- Служебные слои (общие правила — `service-layers.md`): `state layer`: заливка / цвет `text/primary`; радиус `radius/control`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 174 (напр. `(root):w=400`, `(root):w=343`, `main:gap=8`, `amount:gap=4`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Transaction`, вариантов 78 из 216; оси: Content, Type, Status, State, Layout.
- Борда: «Transaction — борда · шаблон v3», разделов 12.
- Описание: 1848 знаков, разделы: Status: Level: Content (03. Icon: Когда использовать: Когда нет: State: A11y: Правила: Layout (01.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Transaction`), Vue `packages/vue/src/DsTransaction.vue`, CSS `claude-ds/components/Transaction/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTransaction>`; Flutter: `DsTransaction`.
- Props: `content`: accrual | payout | wallet; `type`: withdrawal | deposit | reward | exchange; `status`: completed | pending | failed; `layout`: row | card.
- Состояния (Default, Hover, Pressed): Focus, Hover, Pressed — из платформы, не props.
- Content (03.12, P2 шаг 5) — только добавлено: `content="accrual"` — `label` / `description` слева, справа Amount «+» + `ticker` и `fiat`; `content="payout"` — Amount без знака + Link S «В Explorer» (`explorerHref` / `explorerLabel`, событие `onExplorer` / `explorer`; `explorerHref` → `<a>`, только `onExplorer` → `<button>`). Строка со ссылкой — обычный контейнер, без вложенных интерактивных (03.12): детали — название как Link `.emcd-tx__details` (`href` → `<a>`, только `onClick` → `<button>`), NM-15; `content="wallet"` — прежняя строка. Без `content` — прежний вид (Wallet); умолчание `accrual` — следующий major (NM-12). При `content` accrual / payout `showLeading` по умолчанию `false`, иконка — Coin XL 40.
- Layout (01.12): `layout="row"` (по умолчанию) — строка списка; `layout="card"` — карточка App (legacy txn-card-history): `date` + Badge S статуса сверху, Coin M 24 (`coin`) + `asset` + сумма со знаком и `ticker`, `label` снизу; `surface/level-2`, `radius/control`, поля 16, зазор 12; Hover / Pressed — слой 6 / 10 %. В Light `surface/level-2` = `surface/level-0` — карточку кладём на поверхность L1.
- `fiat` — фиат «≈ $…» под суммой, только у `status="completed"` (Status не рендерится, 19.11); у pending / failed — Amount без фиата + Status (`statusLabel` — своё слово).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; ось State (Hover / Pressed), свойства Focus ring / Show hit area / Safe margin, пересадка на `_List row` 2026-11-15 — плагинами и стендом не перепроверена; код — HTML/CSS.

## 15. Migration
- Ось Content (03.12) — новая: прежние 72 варианта = Wallet (экземпляры получают Content=Wallet, вид прежний); вариант по умолчанию теперь Content=Accrual (новые экземпляры — строка начисления без иконки). Код: без `content` — прежний вид, умолчание — NM-12.
- DS App `txn-card-history` → Transaction (List item + Amount + Status); DS Web — нет; табличный вариант — DS Web `table / transaction` → Table cell с Amount в слоте.
- Ось State (Default | Hover | Pressed) — новая; экземпляры получают State=Default.
- MAJOR 2026-11-15: надстройка над `_List row`; свойства набора (Focus ring, Show hit area, Safe margin) удалены → свойства базы; Status перенесён из строки даты в Trailing рядом с Amount.
