# Chart plot — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/chart-plot.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Chart plot`. Status: beta. Level: molecule.
- Figma: Components, страница «Chart plot» (`2093:1266`), набор `97:921`. Платформы: Web, Mobile web, iOS, Android.
- Молекула (docs/levels.md, 02.12); область графика внутри Chart card. Матрица 28 из 40: Empty и Disabled — у базовых типов Bars, Line, Area и Empty у Range bars; Skeleton — у базовых, Line + Bars и Range bars. Вложены Chart crosshair и Chart tooltip (в Hover).
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Область графика: серии данных, сетка и состояния. В коде — библиотека графиков с теми же токенами (`data/1…8`, `border/subtle` для сетки, `text/tertiary` для подписей).
- Когда использовать: график внутри Chart card.
- Когда нет: таблица данных — таблица из Table row (patterns §3.5); один показатель — Stat card.
- Правило выбора варианта:
  - Skeleton у Line + Bars (19.11) — как у Line: силуэт без сетки (решение 15.11)
  - Type: Bars — выплаты, начисления; Line — хешрейт; Area — хешрейт WL, мощность Monitoring; Line + Bars — хешрейт + реджекты на второй оси Y; Multi-line — несколько однородных рядов (температура плат); Dual area — две величины (хешрейт пула + курс монеты); Stacked bars — доли целого по статусам (пользователи WL Users).
  - State: Default — данные есть; Hover — выбрана точка (Chart crosshair + Chart tooltip); Skeleton — загрузка; Empty — данных за период нет; Disabled — график недоступен.
  - Составные типы (Multi-line, Dual area, Stacked bars) — только Default и Hover; Line + Bars — ещё Skeleton; Range bars — Default, Hover, Skeleton, Empty. Остальные состояния берутся у базового типа.
  - Ось X — по времени, не больше 6 меток; у столбцов нулевая база; цвета серий — `data/*`.
  - Values (08.12, GOAL-7): Positive | Negative — линия нуля `border/strong` сплошная, столбцы и область строятся от нуля, а не от низа; цвет серии от знака не зависит | Gaps — пропуск не равен нулю: линия рвётся с точками на концах, соединять через пропуск и интерполировать нельзя, под пропуском полоса `border/subtle`; ноль у Bars и столбцовой части Line + Bars — столбец 2 px. Нулевые сегменты Stacked bars в коде не рисуются: полностью нулевая стопка не Empty, но без видимых столбцов. State=Error — «Не удалось загрузить» и «Повторить» поверх сетки (сетка остаётся — высота не прыгает).
  - E-627 (11.12): в Figma и коде линия и область заканчиваются в последней конечной точке перед пропуском и начинаются в первой конечной точке после него. Полоса занимает слоты пропуска. Точки отмечают концы линии; заливка и штриховка области заканчиваются в той же позиции.
  - E-670 (11.12): шаг автоматической шкалы сохраняет малые дробные деления, включая минимальные единицы BTC. У собственных делений десятичная точность учитывает числа, заданные в экспоненциальной записи.
  - E-671 (11.12): в типах React данные ряда используют `ChartDatum = number | null | undefined | ''`. Для пропущенных точек форматтер значения не вызывается. Форматтеры чисел и деления шкалы сохраняют числовой тип.
- Не делаем: ось X не по времени или больше 6 меток; столбцы без нулевой базы; серии только цветом, без штриха и маркера; свои цвета серий вместо `data/*`.

## 3. Anatomy
- Корень — зазор `space/4`; 473 × 140 числом.
- `grid` — `border/subtle` × `border/width/default`, пунктир.
- `bar` — `border/accent` (Line + Bars — `data/4`), `radius/2xs`; в Hover невыбранные столбцы с прозрачностью 0.35.
- `line` и `line 1` — штрих `border/accent` (серия 1 — бренд, 17.11), `line 2…4` — `data/2…4` × `chart/stroke`; `area` — `border/accent` / `data/4`, прозрачность 0.45; `segment 1…4` — `data/1…4`, `radius/2xs`.
- Skeleton — `skeleton/base`; Disabled — `action/disabled`; Empty — «Нет данных за период» (`type/body/md`, `text/tertiary`) на сетке.
- Hover — Chart crosshair (точка `border/accent`, кольцо `surface/current` × `border/width/focus`, ореол 0.24) + Chart tooltip.
- Вложено: `Chart crosshair` ×8, `Chart tooltip` ×9, `Button` ×8.
- Служебные слои (вариантов из 54): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): График: Hover — Chart crosshair + Chart tooltip; Skeleton — загрузка; Empty — нет данных; Disabled — `action/disabled`.
- Default — серии цветами `data/*`, сетка.
- Hover — перекрестие в выбранной точке и тултип со значениями серий; у Bars — подсветка столбца, Chart crosshair Target=Bar и тултип (исправлено 2026-11-15).
- Skeleton — заглушка `skeleton/base`: у Bars столбцы ровной «пилой» (не данные), у Line / Area — силуэт без сетки (исправлено 2026-11-15; токены разные — `skeleton/base` и `action/disabled`, в Light значения совпадают; визуально не разводим, различие — формой и сеткой, в коде — блик (решение Стефана 15.11)).
- Empty — сетка и «Нет данных за период» по центру.
- Disabled — серии `action/disabled`. Отличие от Skeleton — реальная форма данных и сетка.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Bars · Line · Area · Line + Bars · Multi-line · Dual area · Stacked bars · Range bars | Bars |
| State | Default · Hover · Skeleton · Empty · Disabled · Error | Default |
| Values | Positive · Negative · Gaps | Positive |

Матрица: 54 из 144.

- Свойств нет; тексты — во вложенном Chart tooltip и в Empty.

## 6. Content / slots
- Подписи осей — вне плота (в Chart card); на плоте текст только в тултипе (Hover) и в Empty.
- Длинный текст и языки: у варианта по умолчанию (Bars · Default) текста нет — на стенде проверять нечего; правила тултипа — у Chart tooltip.
- RTL: ось времени не зеркалится. На стенде направление не переключается.
- Текст 200 %: те же пределы — «Нет данных за период» одна строка, «…» (03.12); тултип — по содержимому до `size/tooltip/max`, дата и серия — одна строка с многоточием (Chart tooltip, исправлено 15.11).

## 7. Events
- `pointermove` / тап по точке → Hover (перекрестие + тултип); уход указателя → Default.
- Стрелки — перемещение по точкам, Enter — зафиксировать точку, Esc — скрыть перекрестие и тултип.

## 8. Behavior
- Hover следует за указателем по точкам данных; тултип у края прижимается к границе графика.
- Skeleton → Default — по приходу данных; «Уменьшить движение» — без плавного движения перекрестия.

## 9. Accessibility
- `role=img` с `aria-label` — что показывает и за какой период; рядом доступна таблица данных. С Hover (в коде `interactive`) — `role=group` «график» в порядке Tab, точка озвучивается одной `aria-live=polite` областью графика (тултип внутри — `aria-hidden`).
- Фокус на графике; Стрелки — по точкам, Enter — фиксирует точку; значение точки озвучивается через Chart tooltip.
- Контраст серий с фоном не ниже 3:1; различимость не только цветом — штрих и маркер. Линия и контур области Series 4 используют штрих 6/3. Для такой серии в легенде и подсказке используют Marker Line с тем же штрихом.
- Заливки серий цвета 4 и 6 различаются диагональной и горизонтальной фактурами. Marker Bar с тем же номером серии повторяет фактуру. У нулевого столбца сохраняется сплошная отметка 2 px.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 10. Tokens
- `корень`: интервал `space/4`.
- `grid`: высота `border/width/default`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `bar`: заливка / цвет `action/disabled`, `border/accent`, `data/4`, `skeleton/base`; прозрачность `chart/opacity/inactive`; радиус `radius/2xs`.
- `line`: обводка `action/disabled`, `border/accent`, `skeleton/base`; толщина обводки `chart/stroke`.
- `area`: заливка / цвет `action/disabled`, `border/accent`, `data/4`, `skeleton/base`; прозрачность `chart/opacity/area`.
- `line 1`: обводка `border/accent`; толщина обводки `chart/stroke`.
- `line 2`: обводка `data/2`, `data/4`; толщина обводки `chart/stroke`.
- `line 3`: обводка `data/3`; толщина обводки `chart/stroke`.
- `line 4`: обводка `data/4`; толщина обводки `chart/stroke`.
- `segment 1`: заливка / цвет `border/accent`; радиус `radius/2xs`.
- `segment 2`: заливка / цвет `data/2`; радиус `radius/2xs`.
- `segment 3`: заливка / цвет `data/3`; радиус `radius/2xs`.
- `segment 4`: заливка / цвет `data/4`; радиус `radius/2xs`.
- `Chart tooltip`: эффект `material/thick/blur`, `shadow/ambient`, `shadow/key`; заливка / цвет `material/thick/fill`; интервал `space/12`; maxw `size/tooltip/max`; мин. ширина `size/chart-tooltip/min`; отступы `space/12`; радиус `radius/sm`; обводка `border/default`; толщина обводки `border/width/default`.
- `halo`: заливка / цвет `border/accent`; высота `chart/halo`; прозрачность `chart/opacity/halo`; ширина `chart/halo`.
- `point`: заливка / цвет `border/accent`; высота `size/dot/md`; обводка `surface/current`; толщина обводки `border/width/focus`; ширина `size/dot/md`.
- `Нет данных за период`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `day 1`: интервал `space/4`; прозрачность `chart/opacity/inactive`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `series 1`: ширина `size/track/md`.
- `range`: заливка / цвет `border/accent`, `data/2`, `data/3`, `skeleton/base`; радиус `radius/chip`; ширина `size/track/md`.
- `series 2`: ширина `size/track/md`.
- `series 3`: ширина `size/track/md`.
- `day 2`: интервал `space/4`; прозрачность `chart/opacity/inactive`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `day 3`: интервал `space/4`; прозрачность `chart/opacity/inactive`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `day 4`: интервал `space/4`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `day 5`: интервал `space/4`; прозрачность `chart/opacity/inactive`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `day 6`: интервал `space/4`; прозрачность `chart/opacity/inactive`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `day 7`: интервал `space/4`; прозрачность `chart/opacity/inactive`.
- `zero line`: высота `border/width/default`; обводка `border/strong`; толщина обводки `border/width/default`.
- `gap`: заливка / цвет `border/subtle`.
- `bar · zero`: заливка / цвет `border/accent`; радиус `radius/2xs`.
- `error`: интервал `space/8`.
- `Не удалось загрузить`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `retry`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- Значений без переменной: 171 (напр. `(root):w=473`, `(root):h=140`, `series 1:p=30`, `series 2:p=10`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — с указателем (Web); на касании — тап по точке, точка остаётся до тапа вне графика.

## 12. Figma projection
- Набор `Chart plot`, вариантов 54 из 144; оси: Type, State, Values.
- Борда: «Chart plot — борда · шаблон v3», разделов 12.
- Описание: 3628 знаков, разделы: Status: Level: Область графика (в коде — Type — State: Legacy: Когда использовать: Когда нет: Правила: A11y: Матрица: Range bars (30.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ChartPlot`), Vue `packages/vue/src/DsChartPlot.vue`, CSS `claude-ds/components/ChartPlot/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsChartPlot>`; Flutter: `DsChartPlot`.
- Props: `type`: bars | line | area | line-bars | multi-line | dual-area | stacked-bars (Range bars — только в Figma); `series`: [{ name, data, unit, format, marker }]; `labels`, `xTicks`, `yLeft`, `yRight`, `format`, `height`; `state`: default | skeleton | empty | disabled | error; `emptyText`; `errorText`, `retryLabel`, повтор — `onRetry` (React) / событие `retry` (Vue, `showRetry`); `interactive`: boolean = true; `index` (v-model:index), `dates`, `times`, `valueFormat`, `noDataText`; ось Values — не prop, а данные: отрицательное число → шкала со знаком и линия нуля; null / '' / NaN → пропуск.
- Состояния (Default, Hover, Skeleton, Empty, Disabled, Error): Hover — из платформы, не props; Skeleton, Empty, Disabled, Error — значения prop `state` у всех семи `type` (Error и Empty у составных типов в Figma — ит. 2, E-543); Empty ставится и сам, когда нет ни одной конечной точки (08.12, E-484). Отрицательные значения и пропуски — по данным у любого `type`; в Figma Negative нет у Stacked bars (в коде стопка со знаком строится — применять по решению продукта). Пропуск: полоса на слот точки, линия и область заканчиваются в последней точке перед ней (без интерполяции до края полосы), столбец с пропуском не рисуется; тултип над пропуском — «—» и «Нет данных».

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — размер корня 473 × 140 и прозрачности `area` 0.45 / `bar` 0.35 / `halo` 0.24 — числом.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web): полностью — EMCD Web L0–L3 в Light и Dark, длинный текст, 6 языков, 200 %; Geometria / WL — выборочно, iOS / Android — попиксельной сверкой с Web; у варианта по умолчанию текста нет; булевых свойств нет; RTL на стенде не зеркалится; кода нет — parity props пропущена.

## 15. Migration
- DS Web .graphics (state loading / default / hover / disabled / empty) и .charts (widget Graph, «Песочница графиков») → Chart plot (Type × State; loading → Skeleton).
