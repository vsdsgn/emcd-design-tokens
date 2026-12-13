# Chart gauge — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/chart-gauge.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Chart gauge`. Status: draft. Level: organism.
- Figma: Components, страница «Chart gauge» (`2617:2`), набор `2617:113`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Chart gauge» (раздел ОРГАНИЗМЫ), draft с 28.11; Type Value — 01.12 (как legacy bar widget circle). Вложены Legend item (Marker Bar Size M) и Badge.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Полукольцо: распределение одного множества по 2–5 статусам с итогом в центре (Segments) или одно значение на шкале с порогами (Value).
- Когда использовать: распределение устройств, воркеров, пулов по статусам с общим итогом (Monitoring «Устройства», «pool status»); одно значение риска (LTV) на шкале.
- Когда нет: динамика во времени — Chart plot; одна доля — Progress; больше 5 категорий — строки List item или Chart plot Type=Stacked bars; доли статусов строкой — Status bar.
- Правило выбора варианта:
  - Type: Segments — сегменты `status/…/solid`, линия 16, скруглённые концы, зазор 10°; длина сегмента — доля от суммы, но не меньше 8 % дуги; порядок — от плохого к хорошему (Сбой → Риск → Норма → Выкл). Value — трек `control/track`, дуга статуса, значение Display/MD цвета статуса, Badge статуса, пороги Body/SM `text/tertiary` по краям.
  - State: Default; Empty — серая дуга `control/track`, «—», «Нет данных», в легенде «—» (не «0»: нет данных — не ноль; 08.12, E-499, E-518).
  - Легенда — Legend item со значением, 2 колонки (Show legend); клик по сегменту или пункту легенды — фильтр списка ниже.
  - Сборка: внутри Chart card (Top — заголовок блока, Content — Chart gauge, Bottom не нужен). Ширина по контейнеру, максимум 306 (как в CSS); в контейнере 343 компонент остаётся 306. Проверенная узкая ширина — 280 (09.12, E-643). Дуга адаптируется без уменьшения шрифтов.
- Не делаем: цвета не из статусов; больше 5 сегментов; сегмент тоньше 8 % дуги; число без подписи (Caption).

## 3. Anatomy
- Segments: `gauge` — `arc` с отношением 2:1 внутри отступов space/8; сегменты — векторы с обводкой 16, `status/danger|warning|success|neutral/solid`. Абсолютный `center` растягивается по ширине и выравнивает содержимое по центру: `value` Heading/XL `text/primary`, `caption` Body/MD `text/secondary`, зазор 4. Далее `legend` (зазор 24 между колонками, 8 между строками; отступ от дуги 16). При 306 высота gauge 161, при 280 — 148; обводка в Figma остаётся 16, SVG масштабируется пропорционально viewBox, точное совпадение на узкой ширине не заявляется.
- Value: корень сохраняет отношение 306:217; `track` и `value` — дуги (`control/track`, `status/success/solid`) масштабируются пропорционально. Центральный стек содержит `value` Display/MD `text/success` и `status` Badge S с неизменной высотой size/badge-height/sm (20); `min` / `max` / `t1` / `t2` — Body/SM `text/tertiary`, шрифты и высота строк не уменьшаются. Положение HUG-центра Figma на узкой ширине может отличаться от CSS на несколько пикселей.
- Вложено: `Legend item` ×12, `Badge` ×3.
- Служебные слои (вариантов из 6): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет у самого набора: данные, не контрол; пункты легенды — Legend item со своими состояниями.
- State: Default · Empty (данных нет). Загрузка — Skeleton карточки (Chart card).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Segments · Value | Segments |
| State | Default · Empty · Overload | Default |

Матрица полная: 6 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Value | текст | «20 561» | 4 из 6 |
| Caption | текст | «Всего устройств» | 2 из 6 |
| Show legend | булево | вкл | 3 из 6 |

## 6. Content / slots
- Value — итог числом с разделителем тысяч («20 561»); Caption — что считаем («Всего устройств»).
- Длинный текст (03.12): Value, min / max и пороги — одна строка, не усекаются (от 100 000 — K, от 1 000 000 — M, без дробной части; проценты — целые); Caption — одна строка ≤ `size/legend-item/max` (160), «…»; подпись легенды — Legend item, до 160, «…».
- Overload: в Figma подпись вложенного Badge — HUG, максимум 112; максимум самого Badge — 160. Текст «Перегрузка 112 %» сохраняется целиком на шрифтах брендов без увеличения пределов (09.12, E-602); общие правила Badge и произвольные длинные значения не меняются.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Дуга не зеркалится: шкала — слева направо от плохого к хорошему.

## 7. Events
- Клик по пункту легенды (или сегменту) — фильтр списка ниже (`onSegment`).

## 8. Behavior
- Смена данных — без анимации дуги (пока); «Уменьшить движение» не требуется.

## 9. Accessibility
- Segments — `role=group` с именем (Caption); легенда — список, значения словами. Value — `role=img` с именем «подпись, значение, статус».
- Цвет не единственный носитель: у каждого сегмента — подпись и число в легенде.

## 10. Tokens
- `gauge`: отступы `space/8`.
- `center`: интервал `space/8`.
- `value`: заливка / цвет `status/danger/solid`, `status/success/solid`, `text/danger`, `text/primary`, `text/success`, `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`, `type/heading/xl`.
- `caption`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `segment · Сбой`: обводка `status/danger/solid`.
- `segment · Риск`: обводка `status/warning/solid`.
- `segment · Норма`: обводка `status/success/solid`.
- `segment · Выкл`: обводка `status/neutral/solid`.
- `Legend item`: интервал `space/6`; maxw `size/legend-item/max`.
- `track`: заливка / цвет `control/track`; обводка `control/track`.
- `min`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `max`: заливка / цвет `text/danger`, `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `t1`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `t2`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `status`: заливка / цвет `status/danger/subtle`, `status/success/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxh `size/badge-height/sm`; maxw `size/badge/max`; minh `size/badge-height/sm`; отступы `space/8`; радиус `radius/control-xs`.
- Min / max корня: maxWidth 306 числом.
- Значений без переменной: 41 (напр. `(root):gap=16`, `(root):w=306`, `center:gap=4`, `segment · Сбой:sw=16`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Chart gauge`, вариантов 6 из 6; оси: Type, State.
- Борда: «Chart gauge — борда · шаблон v3», разделов 11.
- Описание: 2104 знаков, разделы: Status: Level: State: Сборка: Когда использовать: Когда нет: Правила: Type (01. State=Overload (08. Overload, 08. Адаптация (09.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ChartGauge`), Vue `packages/vue/src/DsChartGauge.vue`, CSS `claude-ds/components/ChartGauge/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsChartGauge>`; Flutter: `DsChartGauge`.
- Props: `type`: segments | value; `state`: default | empty | overload; `segments`: [{ tone, label, count, value }]; `value`, `caption`; `showLegend`: boolean = true; `tone`, `scale` — для type=value; `percent`, `badge` — type=value и перегрузка type=segments; `emptyCaption` = «Нет данных», `overloadLabel` = «Перегрузка»; `label`; выбор пункта легенды — `onSegment` (React) / `interactive` + событие `segment` (Vue).
- Состояния (Default, Empty, Overload): Empty, Overload — значения prop `state`; Overload ставится и сам при percent > 100 (08.12, GOAL-7 Q2): type=value — полная дуга danger и Badge «Перегрузка N %»; type=segments (ит. 2) — итог text/danger и Badge Danger под подписью (без percent — `badge` или одно слово), сегменты и легенда как в Default, высота та же; в Empty легенда «—», не «0» (E-499).
- Код (02.12): `ChartGauge` — `type` segments | value; `state` default | empty (Empty — prop данных, не состояние взаимодействия); Segments: `segments` [{ tone, label, count, value }], `value`, `caption`, `showLegend`, `onSegment`; Value: `percent` 0–100, `tone`, `badge`, `scale` [min, t1, t2, max]. SVG viewBox 306 × 161 / 306 × 217, растягивается по ширине.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — не прогонялся (draft).
- `variables-check.plugin.js` — не прогонялся (draft).
- `audit-parity.plugin.js` — не прогонялся (draft).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: набор draft: плагины и стенд не прогонялись; код (02.12) — SSR React / Vue и превью Light / Dark.

## 15. Migration
- Monitoring «Устройства», «pool status» (полукольцо статусов) → Type=Segments; legacy bar widget type=circle (LTV-риск) → Type=Value.

Осталось доделать (после пакета правок beta 2026-11-13):
- Перевести в beta: стенд, плагины; Value — пороги как свойства (сейчас текстовые слои).
