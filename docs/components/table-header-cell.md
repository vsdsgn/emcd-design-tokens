# Table header cell — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/table-header-cell.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Table header cell`. Status: beta. Level: molecule.
- Figma: Components, страница «Table header cell» (`2093:1270`), набор `62:67`. Платформы: Web, Mobile web, iOS, Android.
- Часть Table (страница «Table», молекула). Вне таблицы не используется.
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Заголовок колонки таблицы; у сортируемой колонки — кнопка сортировки со стрелкой.
- Когда использовать: заголовок колонки таблицы (ряд над строками Table row).
- Когда нет: заголовок блока или карточки — текстовый стиль Heading; вне таблицы не используется.
- Правило выбора варианта:
  - Select all (22.11): Checkbox перед подписью — только в первой колонке таблицы с выбором строк; Off / Indeterminate (выбрана часть) / On (все строки страницы); строки выбираются Checkbox первой ячейкой, выбранная — Table row Selected=On; при выборе — Bulk action bar.
  - Sortable (18.11, по продукту): у сортируемой колонки в Sort=None — иконка `icon/sort` (`text/tertiary`) перед подписью; Descending — `icon/sort-line-down`, Ascending — `icon/sort-line-up` (`text/primary`); Sortable = Off — колонка без сортировки, без иконки
  - Align: Start — текст, даты, статусы; End — числа и суммы (заголовок у конца строки, стрелка перед текстом). Start / End — логические стороны, в RTL зеркалятся.
  - Sort: None — колонка не отсортирована или не сортируется (`text/tertiary`); Ascending / Descending — активная сортировка (`text/primary` + стрелка).
  - Клик по сортируемому заголовку: None → Descending → Ascending.
  - Show filter — у колонки есть фильтр (иконка перед подписью, у End — перед стрелкой); Show info — у заголовка есть пояснение (иконка после подписи).
  - Ширина — по колонке.
  - Подпись — `type/label/md` (14, 16.11 — по продукту Web App «Воркеры»; было `type/label/lg` 16); несортированная колонка — `text/tertiary`, отсортированная — `text/primary`.
  - Align=Start (17.11, по продукту): стрелка сортировки перед подписью, как в Web App «Воркеры».
- Не делаем: активная сортировка без стрелки; Align End для текстовых колонок; заголовок вне таблицы.

## 3. Anatomy
- Корень: высота `size/table/header`, отступы `space/12`, зазор `space/4`, min-width `size/table-cell/min`, ширина — по колонке.
- `label` — Align=Start: по содержимому, стрелка сортировки сразу после подписи (16.11, по продукту); Align=End: Fill с выравниванием к концу; `type/label/md/*`, `font-weight/medium`; стрелка сортировки, иконки фильтра и info (Show filter / Show info).
- Служебные: `state layer` (`state/layer` × `state/hover` / `state/pressed`), `focus ring` (внутри ячейки), зоны `hit area · web` / `· app`, `safe area · outer`; `skeleton` (`skeleton/base`, `radius/chip`).
- Вложено: `Checkbox` ×20, иконки ×36.
- Служебные слои (вариантов из 20): кольцо фокуса 20 · зона Web 20 · зона касания 20 · безопасное поле 20.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`; Skeleton — загрузка.
- Skeleton — полоса вместо текста, только при Sort=None (Start / End), отсюда 20 из 24.
- Default — покой; Hover — слой `state/hover`; Pressed — `state/pressed`; Hover и фокус — только у сортируемого заголовка.
- Disabled нет: несортируемая колонка — Sort=None без Hover.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо — внутри ячейки, без смещения (исключение, `docs/exceptions.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Align | Start · End | Start |
| Sort | None · Ascending · Descending | None |
| State | Skeleton · Default · Hover · Pressed | Default |

Матрица: 20 из 24.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Сумма» | 20 из 20 |
| Focus ring | булево | выкл | 20 из 20 · служебное |
| Show hit area | булево | выкл | 20 из 20 · служебное |
| Safe margin | булево | выкл | 20 из 20 · служебное |
| Show info | булево | выкл | 18 из 20 |
| Select all | булево | выкл | 20 из 20 |
| Focus ring · info | булево | выкл | 18 из 20 |

- Label — текст заголовка (по умолчанию «Сумма»); Focus ring, Show hit area, Safe margin — служебные; Show filter, Show info — нет у Skeleton.

## 6. Content / slots
- Длинный текст: одна строка, усечение многоточием по ширине колонки (в коде — `min-width: 0` + `text-overflow: ellipsis`; в Figma у Align=Start подпись по содержимому — длинную сокращать в макете); полный текст — в `title` / тултипе.
- Языки (de, ar, hi, th, ja, kk): те же пределы — одна строка, «…» по ширине колонки.
- Текст 200 %: те же пределы — подпись одна строка, «…» по ширине колонки; полный текст — `title` / тултип.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- `click` по сортируемому заголовку — смена Sort (None → Descending → Ascending).

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `th scope="col"` с `aria-sort`; сортировка — кнопка внутри `th`.
- Клавиатура: Tab — по сортируемым заголовкам, Enter / Space — сменить сортировку.

## 10. Tokens
- `корень`: интервал `space/4`; высота `size/table/header`; мин. ширина `size/table-cell/min`; отступы `space/12`.
- `select all`: maxw `size/field/max`.
- `sort`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `label`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `info icon`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `skeleton`: заливка / цвет `skeleton/base`; радиус `radius/chip`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/sm`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`.
- Min / max корня: minWidth 80 size/table-cell/min.
- Значений без переменной: 60 (напр. `(root):w=160`, `hit area · web:w=160`, `hit area · web:h=44`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Table header cell`, вариантов 20 из 24; оси: Align, Sort, State.
- Борда: «Table header cell — борда · шаблон v3», разделов 12.
- Описание: 1972 знаков, разделы: Status: Level: Правила: Длинный текст: A11y: Часть Table. Поиск: Legacy: Когда использовать: Когда нет: Матрица: Иконки:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TableHeaderCell`), Vue `packages/vue/src/DsTableHeaderCell.vue`, CSS `claude-ds/components/TableHeaderCell/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTableHeaderCell>`; Flutter: `DsTableHeaderCell`.
- Props: `align`: start | end; `sort`: none | ascending | descending; `label`: string или слот; `showInfo`: boolean = false; `selectAll`: boolean = false; `focusRingInfo`: boolean = false; `skeleton`: boolean.
- Состояния (Skeleton, Default, Hover, Pressed): Focus, Hover, Pressed — из платформы, не props; `skeleton` — props.
- Сортировка (01.12): иконка — только у активной колонки (`sort` descending | ascending → `sort-line-down` / `sort-line-up`); у `none` — без иконки, клик по подписи сортирует. `selectAll` + `selectStatus` (off | on | indeterminate) + `onSelectAll` — Checkbox перед подписью; `showInfo` — «i» отдельной кнопкой после подписи (своя остановка Tab, `onInfo` / Vue `info` — открыть Tooltip, `infoLabel` — имя). `showFilter` — устарело (фильтр — в шапке блока).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; усечение подписи после правки стендом не перепроверено; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- DS Web `.table` / column title → Table header cell (Align, Sort, State; Show filter, Show info).
