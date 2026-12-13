# Chart tooltip — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/chart-tooltip.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Chart tooltip`. Status: beta. Level: molecule.
- Figma: Components, страница «Chart tooltip» (`1012:18`), набор `101:974`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Floating layer (`floating-layer.md`), Data presentation (`data-presentation.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Тултип точки графика: дата и время, под ними строки «маркер серии — название — значение».
- Когда использовать: значения серий в выбранной точке графика.
- Когда нет: пояснение элемента интерфейса — Tooltip.
- Правило выбора варианта:
  - Rows: 1–4 — по числу серий в точке; серий больше четырёх — показываем 4 главные и «+N».
  - Show date: On (по умолчанию) — разделитель и дата / время внизу (01.12, как legacy widget Graph tooltip); Off — без них.
  - Show fiat (01.12): под строкой серии — единица и сумма в фиате (`text/tertiary`, Body/SM, отступ 20 — под подписью).
  - Значение вне нормы — токеном статуса (`text/danger`, `text/warning`) в экземпляре.
  - Data=No data (08.12, GOAL-7): тултип над пропуском графика — значение «—» и строка «Нет данных»; маркер серии и дата остаются. Ноль показывается числом «0».
- Не делаем: больше четырёх строк; перекрывать курсор; использовать как подсказку к элементу интерфейса.

## 3. Anatomy
- Корень — карточка: `surface/raised`, обводка `border/default` (`border/width/default`, как у всех тултипов), `radius/sm`, тени `shadow/ambient` + `shadow/key`, отступы `space/10` / `space/12`, зазор `space/6`; ширина min `size/chart-tooltip/min` (168), max `size/tooltip/max` (320).
- `row N group` (зазор 2): `row N` + `fiat` (`unit` и `fiat value`, `text/tertiary`, Body/SM, отступ слева 20); `more` — «+N» (Show more); `divider` (`border/subtle`, 1) и `header` (по краям) — `date wrap` и `time`, `text/tertiary`, Body/MD, внизу; скрываются Show date.
- `row 1`…`row 4` (по краям): `label` (Marker Shape=Bar `size/legend-swatch` + `series` `text/secondary`, зазор `space/8`, отступ справа `space/16`) и `value` (`text/primary`); оба текста `type/label/sm`, medium.
- Вложено: `Marker` ×20.
- Служебные слои (вариантов из 8): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- Своих состояний нет: показан, пока выбрана точка графика, иначе скрыт.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Rows | 1 · 2 · 3 · 4 | 1 |
| Data | Value · No data | Value |

Матрица полная: 8 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show date | булево | вкл | 8 из 8 |
| Show more | булево | выкл | 8 из 8 |
| More | текст | «+2» | 8 из 8 |
| Show fiat | булево | вкл | 4 из 8 |

## 6. Content / slots
- Перед передачей в график форматируйте дату и время UTC-отсчёта по локали и зоне продукта. В `time` передаётся подпись со смещением точки, например `14:06 · GMT+03:00`. На оси и в Tooltip используется одна зона. Значения серий показываются с единицей и выравниваются по концу строки.
- Длинный текст: ширина тултипа — по содержимому от `size/chart-tooltip/min` до `size/tooltip/max` (320); дата и название серии — одна строка до 200 с многоточием, минимальный зазор до времени / значения — `space/16` (15.11); значение, время, единица и «+N» — одна строка, не усекаются (`maxLines` 1, 03.12): значение длиннее 8 знаков продукт сокращает до передачи (K / M, до 2 знаков после запятой).
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: дата и название серии одна строка до 200, «…»; маркер — у строки названия. RTL: строки зеркалятся (маркер и название — со стороны начала, значение — с конца), цифры и время — нет.
- Текст 200 %: те же пределы — ширина до `size/tooltip/max` (320), дата и название серии одна строка до 200, «…»; значение одна строка, не усекается (проверено 15.11).

## 7. Events
- Нет своих: показ, скрытие и положение выставляет график по выбранной точке. Esc — закрыть.

## 8. Behavior
- Появляется у выбранной точки, по возможности сбоку от перекрестия. В Chart plot подсказка учитывает границы графика и окна просмотра. Если видимая часть графика слишком мала, подсказка может выходить за линию области построения, оставаясь в пределах окна, когда помещается по размеру.

## 9. Accessibility
- `role=status` с `aria-live=polite`; текст содержит дату, серии и значения.
- Закрывается Esc.
- Серия не только цветом маркера: название серии всегда текстом.

## 10. Tokens
- `корень`: эффект `material/thick/blur`, `shadow/ambient`, `shadow/key`; заливка / цвет `material/thick/fill`; интервал `space/12`; maxw `size/tooltip/max`; мин. ширина `size/chart-tooltip/min`; отступы `space/12`; радиус `radius/sm`; обводка `border/default`; толщина обводки `border/width/default`.
- `row 1 group`: интервал `space/2`.
- `row 1`: интервал `space/8`.
- `label`: интервал `space/8`; отступы `space/16`.
- `swatch`: высота `size/legend-swatch`; ширина `size/legend-swatch`.
- `series`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `value`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `fiat`: отступы `space/20`.
- `unit`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `fiat value`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `more`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `divider`: заливка / цвет `border/subtle`; высота `border/width/default`.
- `header`: интервал `space/16`.
- `date wrap`: отступы `space/16`.
- `date`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `time`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `row 2 group`: интервал `space/2`.
- `row 2`: интервал `space/8`.
- `row 3 group`: интервал `space/2`.
- `row 3`: интервал `space/8`.
- `row 4 group`: интервал `space/2`.
- `row 4`: интервал `space/8`.
- `no data note`: отступы `space/20`.
- `note`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- Min / max корня: minWidth 168 size/chart-tooltip/min, maxWidth 320 size/tooltip/max.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Chart tooltip`, вариантов 8 из 8; оси: Rows, Data.
- Борда: «Chart tooltip — борда · шаблон v3», разделов 12.
- Описание: 1327 знаков, разделы: Status: Level: Тултип точки графика: Когда использовать: Когда нет: Правила: A11y: 01. Data (08. Data=No data, 08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ChartTooltip`), Vue `packages/vue/src/DsChartTooltip.vue`, CSS `claude-ds/components/ChartTooltip/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsChartTooltip>`; Flutter: `DsChartTooltip`.
- Props: `rows`: [{ label, value, unit, fiat, series, marker, tone, noData, noDataText }] — 1–4, больше — «+N»; `date`, `time`; `showDate`: boolean = true; `showFiat`: boolean = true; `showMore`, `moreLabel`; `live`: boolean = true; `noDataText` = «Нет данных»; ось Data — не prop: строка с `noData` показывает «—» и «Нет данных» — у любой из 1–4 строк, высота тултипа = Data=Value (ит. 2, E-543).
- Раскладка legacy (01.12): строка — Marker Bar + серия + значение, под ней `unit` и `fiat` строки (`showFiat`, по умолчанию true); «+N» — `showMore` (по умолчанию — когда строк больше 4) и `moreLabel`; разделитель и `date` / `time` — внизу (`showDate`).
- `rows` в коде — массив строк `{ label, value, marker?, series?, tone? }` (длина 1–4 ↔ ось Figma Rows; больше четырёх — 4 строки и «+N» через `moreLabel`); `showDate` + `date` / `time`.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- Тултипы в «Песочнице графиков» (monitoring, WL Users, mining) → Rows 1–4, Show date; маркер серии → Legend swatch.
