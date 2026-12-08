# State management — системный контракт: состояния (2026-12-08)

Собрано `scripts/rules-build.mjs` — править источники, не этот файл: правила — `docs/rules.json`; состав контракта и объявления наборов — `scripts/system-contracts.mjs`.

## 1. Что регулирует
- Регулирует: Единый словарь состояний контрола и блока, их источник (платформа, данные, значение), допустимые сочетания осей, сохранение введённого, несохранённые изменения.
- Не регулирует: Состояния данных (ноль, нет данных, устарело) — Data presentation.
- Контракт не сливает наборы: каждый набор остаётся отдельным компонентом со своим контрактом (`docs/contracts/<id>.json`), общее — только правила ниже.

## 2. Кто реализует (61 наборов, поле `system.contracts` в `docs/contracts/<id>.json`)
- beta / stable (49): `Accordion`, `Address`, `Avatar`, `Badge`, `Breadcrumb item`, `Button`, `Chart gauge`, `Chart metric`, `Chart plot`, `Checkbox`, `Chip`, `Code cell`, `Code input`, `Date cell`, `Date range field`, `Date range panel`, `Floating button`, `Icon button`, `Input`, `Input amount`, `Key-value row`, `Legend item`, `List item`, `Menu item`, `Multiselect`, `Multiselect option`, `Nav item`, `Notification`, `Pagination item`, `Password field`, `Radio`, `Radio card`, `Scrollbar`, `Segment`, `Select`, `Selection group`, `Stat card`, `Step`, `_Step segment`, `Step symbol`, `Step trail`, `Tab`, `Tab bar item`, `Table cell`, `Table header cell`, `Table row`, `Textarea`, `Toggle`, `Transaction`.
- draft (9): `Authorization widget`, `File upload`, `Fleet summary`, `Period grid item · Desktop`, `Period grid item · Mobile`, `Slider`, `Stat strip`, `Status bar`, `Step text vertical`.
- deprecated (3): `Amount · deprecated`, `Search · deprecated`, `Select compact · deprecated`.

## 3. Универсальная часть (9 правил)
Верна для любого продукта на DS: в правилах нет чисел, имён наборов и решений EMCD.

**MUST**

- `R-STM-01` — Значения оси State — только из общих словарей, с одним смыслом во всех наборах: интерактивные — Default, Hover, Pressed, Focus, Selected, Disabled, Loading, Error, Read-only, Skeleton; у полей к ним — Filled (R-FLD-07); проверка ввода — Invalid, Warning, Success; данные — Empty, No data, Stale, Overload (контракт data-presentation, R-DAT-01, R-MET-04). Значения вне словарей набор не вводит. _Источник: Правило 5 CLAUDE.md; модель состояний (docs/components.md «Модель состояний»). Проверка: `scripts/figma/audit-parity.plugin.js`._
- `R-STM-02` — Hover, Pressed, Focus приходят от платформы и не являются props; Error, Disabled, Read-only, Loading, Skeleton — данные. _Источник: E-173, 2026-12-07 (docs/components/input.md §13). Проверка: `npm run contracts:check`._
- `R-STM-03` — У блока одно состояние за раз, в месте блока; каркас (навигация, панель действий) живой во всех состояниях. _Источник: Паттерн «Состояния экрана и блока» (docs/patterns.md §6.1). Проверка: вручную._
- `R-STM-04` — Недопустимые сочетания осей перечислены в контракте набора; вариант по умолчанию — среди допустимых. _Источник: E2: единый контракт (states.combinations), 2026-12-07 (docs/contracts/schema.json). Проверка: `npm run contracts:check`._
- `R-STM-05` — Selected, Focus и Hover различимы, когда действуют одновременно; состояния проверяются в каждом контексте набора, а не на одном варианте. _Источник: Урок L-104 (docs/LESSONS.md#l-104). Проверка: вручную._
- `R-STM-06` — Введённое сохраняется при шаге «Назад» и при ошибке отправки. _Источник: Паттерн «Многошаговые сценарии» (E6), 2026-12-08 (docs/patterns.md §6.15). Проверка: вручную._
- `R-STM-07` — Выход из заполненной формы или флоу с несохранёнными данными — через подтверждение. _Источник: Паттерн «Подтверждения» (docs/patterns.md §6.2, §6.6). Проверка: вручную._
- `R-STM-08` — Loading не меняет размер: блок сохраняет высоту, кнопка — ширину. _Источник: Паттерн «Состояния экрана и блока» (docs/patterns.md §6.1). Проверка: вручную._

**SHOULD**

- `R-STM-09` — Loading объявляется одним способом во всех наборах. _Источник: E-383 (docs/ERRORS-LOG.md E-383). Проверка: вручную._
  - **EXCEPTION** `X-STM-09-1` (до 2027-06-30): Button — булево свойство Loading, Icon button и Floating button — ось (E-383); выравнивание — next-major.

## 4. Пресет EMCD (0 правил)
Числа, имена наборов и решения продукта. Другой продукт задаёт свои значения, универсальная часть при этом не меняется.

- Пресета нет: контракт целиком универсален.

## 5. Предложения по смягчению
- Нет.

## 6. Чего не хватает
- Новых правил без подтверждённой реализации нет.
- Проверка вручную: 6 из 9 правил.
- Исключений со сроком: 1.
