# Sparkline — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/sparkline.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Sparkline`. Status: draft. Level: molecule.
- Figma: Components, страница «Sparkline» (`2480:2976`), набор `2480:3080`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Мини-график тренда без осей и сетки — в строке таблицы, плитке, List item. Типы — все виды Chart plot (Line, Area, Bars, Line + Bars, Multi-line, Dual area, Stacked bars), цвета серий те же. 80 × 24, растягивается. Values (08.12): Positive; Negative — линия нуля, столбцы от нуля; Gaps — разрыв и полоса border/subtle, пропуск не равен нулю.
- Когда использовать: тренд рядом с числом (хешрейт по монете, доход за 7 дней), когда шкала и точные значения не нужны.
- Когда нет: нужен анализ, период, подсказка по точке — Chart card / Chart plot.
- Правило выбора варианта:
  - Type — по данным, как у Chart plot рядом: Line — тренд одной величины; Area — объём; Bars — дискретные периоды; Line + Bars — две величины (вторая — `data/4`); Multi-line — сравнение серий; Dual area — две серии-объёма; Stacked bars — состав по периодам.
  - End point: On — у Line и Area, когда рядом текстом показано последнее значение (как в WL B2B «Last 7 days»).
- Не делаем: оси, сетку и подписи внутри спарклайна; подсказку по точке и выбор периода — это Chart plot / Chart card

## 3. Anatomy
- Корень 80 × 24 по умолчанию, без осей, сетки и подписей; растягивается (слои Scale).
- Серии: `line`, `area`, `bar`, `line N`, `segment N` — цвета серий Chart plot (серия 1 — `border/accent`, далее `data/2…8`), толщина линии — `chart/stroke`.
- End point: `point` 8 + `halo` 16 (24 %) на последнем значении.
- Слои с токенами: `line`, `halo`, `point`, `bar`, `area`, `line 1`, `line 2`, `line 3`, `line 4`, `segment 1`, `segment 2`, `segment 3`, `segment 4`, `zero line`, `gap`, `bar · zero`, `empty marker`.
- Служебные слои (вариантов из 27): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Bars · Line · Area · Line + Bars · Multi-line · Dual area · Stacked bars | Line |
| Values | Positive · Negative · Gaps · Empty | Positive |

Матрица: 27 из 28.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| End point | булево | выкл | 6 из 27 · так задумано: только линейные типы (Line, Area): у столбиков и составных типов точки конца нет |

## 6. Content / slots
- Текста внутри нет: значение и подпись — рядом, текстом родителя. Empty (09.12, E-575): пустой ряд или ряд без конечных значений — короткий нейтральный маркер icon/tertiary, space/12 × space/2 по центру при сохранённой высоте; ноль остаётся данными. Внутренний маркер скрыт от читалки, описание отсутствия данных передаёт родитель через label или соседний текст.
- RTL: ось времени не зеркалится (как у Chart plot).

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Неинтерактивный: без Hover, фокуса и подсказки; данные меняются без анимации.

## 9. Accessibility
- рядом с числом — aria-hidden; если несёт смысл — role=img + aria-label («Хешрейт за 7 дней: рост на 12 %»).

## 10. Tokens
- `line`: обводка `border/accent`; толщина обводки `chart/stroke`.
- `halo`: заливка / цвет `border/accent`.
- `point`: заливка / цвет `border/accent`; обводка `surface/current`; толщина обводки `border/width/focus`.
- `bar`: заливка / цвет `border/accent`, `data/4`; радиус `radius/2xs`.
- `area`: заливка / цвет `border/accent`, `data/4`; прозрачность `chart/opacity/area`.
- `line 1`: обводка `border/accent`; толщина обводки `chart/stroke`.
- `line 2`: обводка `data/2`, `data/4`; толщина обводки `chart/stroke`.
- `line 3`: обводка `data/3`; толщина обводки `chart/stroke`.
- `line 4`: обводка `data/4`; толщина обводки `chart/stroke`.
- `segment 1`: заливка / цвет `border/accent`; радиус `radius/2xs`.
- `segment 2`: заливка / цвет `data/2`; радиус `radius/2xs`.
- `segment 3`: заливка / цвет `data/3`; радиус `radius/2xs`.
- `segment 4`: заливка / цвет `data/4`; радиус `radius/2xs`.
- `zero line`: заливка / цвет `border/strong`.
- `gap`: заливка / цвет `border/subtle`.
- `bar · zero`: заливка / цвет `border/accent`; высота `space/2`.
- `empty marker`: заливка / цвет `icon/tertiary`; высота `space/2`; ширина `space/12`.
- Значений без переменной: 69 (напр. `(root):w=80`, `(root):h=24`, `halo:o=0.24`, `area:o=0.45`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Sparkline`, вариантов 27 из 28; оси: Type, Values.
- Борда: «Sparkline — борда · шаблон v3», разделов 11.
- Описание: 2139 знаков, разделы: Status: Level: Sparkline: Размер: Когда использовать: Когда нет: A11y: Поиск: End point (28. Values (08. Values, 08. Empty (09.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Sparkline`), Vue `packages/vue/src/DsSparkline.vue`, CSS `claude-ds/components/Sparkline/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSparkline>`; Flutter: `DsSparkline`.
- Props: `type`: bars | line | area | line-bars | multi-line | dual-area | stacked-bars = line; `data`: массив значений одной серии; `series`: [{ data, name? }] — несколько серий; если передан, имеет приоритет над `data`; `width`: number | fill = 80; `height`: number = 24; `label`: доступное имя; без него график скрыт от читалки; `className`, `style`.
- Values (Positive, Negative, Gaps, Empty) — результат данных, не prop `values`: нет ни одной конечной точки — Empty; ноль остаётся данными. Свойства Figma End point в публичном API кода нет; prop `endPoint` не поддерживается.
- E-671 (11.12): `data` и `series[].data` в типах React принимают `ChartDatum`, как у Chart plot. `null`, `undefined` и пустая строка обозначают пропуск.
- Ноль у Bars и столбцовой части Line + Bars — столбец 2 px. Нулевые сегменты Stacked bars не рисуются: полностью нулевая стопка не Empty, но не содержит видимых столбцов. Линия и область заканчиваются в последней конечной точке перед пропуском и начинаются в первой после него, без интерполяции к краям полосы; полоса занимает полный слот пропущенной точки. В Figma образцы Gaps пока обрезаны по краям полосы — открытый остаток E-627, точное совпадение геометрии не подтверждено.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:
  - MATRIX: 27 из 28
  - RAW: `halo:o=0.24`, `area:o=0.45`

## 15. Migration
- Legacy: —
