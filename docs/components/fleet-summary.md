# Fleet summary — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/fleet-summary.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Fleet summary`. Status: draft. Level: widget.
- Figma: Components, страница «Fleet summary» (`2774:968`), набор `2774:1053`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Сводка парка устройств или воркеров: три числа в ряд и под ними полоса — Type Statuses (Status bar по статусам), Capacity (занятость мощности), Hashrate (заголовок «Хешрейт», средний / текущий хешрейт, реджекты и Status bar «Воркеры» из трёх статусов — WL B2B, 03.12). State (08.12): Overload (Capacity) — шкала равна факту, хвост сверх лимита status/danger/solid, Badge «Перегрузка N %», «Превышение +N»; No data — «—» вместо чисел и пустая дорожка; Stale — числа text/secondary, часы и давность.
- Когда использовать: сводка парка на дашборде: Мониторинг «Главная» (Statuses, Capacity), WL B2B «Analytics → Mining» (Hashrate).
- Когда нет: числа без полосы — Stat strip; итог под таблицей — Table summary bar; 2–3 статуса плитками с переходом к списку (основной майнинг) — Status summary.
- Правило выбора варианта:
  - Type — по содержанию: Statuses — устройства по статусам, Capacity — мощность, Hashrate — хешрейт и воркеры (3 статуса: Активные / Нестабильные / Отключенные, без «Выкл»)
  - Layout — по ширине: Row — по умолчанию, Web (три метрики в ряд, ≥ 540: ячейка (W − 2 × 20 − 2 × 1 обводка − 2 × 16) / 3 = (W − 74) / 3 = 155.3 при 540 (07.12, E-155) вмещает «24.14 TH/s» Heading/LG — 114 на Medium–Large, 132 на XLarge; 07.12, E-140); Stack — Compact 343 и всё, что уже 540 (метрики столбиком, подпись над числом, подписи целиком; 06.12, E-029)
- Не делаем: Gauge; второй способ показать хешрейт с воркерами (в основном майнинге — Stat card Tone / строки App)

## 3. Anatomy
- title (только Hashrate)
- metrics (metric ×3: label · value — value · unit)
- status bar (Status bar) или capacity bar (caption · track — used · legend)
- Слои с токенами: `metrics`, `metric`, `label`, `value`, `status bar`, `unit`, `capacity bar`, `caption`, `track`, `used`, `legend`, `item · Используемая`, `marker`, `icon/info-tooltip`, `item · Остаток`, `title`, `no data`, `caption row`, `stale`, `updated`, `overload`, `over`, `item · Превышение`.
- Вложено: `Status bar` ×12, `Marker` ×12, иконки ×14, `Badge` ×2.
- Служебные слои (вариантов из 20): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · No data · Stale · Overload. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Statuses · Capacity · Hashrate | Statuses |
| Layout | Row · Stack | Row |
| State | Default · No data · Stale · Overload | Default |

Матрица: 20 из 24.

## 6. Content / slots
- Title, Label и Caption — одна строка, «…» (03.12)
- Value и Unit — число Heading/LG (07.12, E-140: как legacy Мониторинг 24 на Web; было Heading/XL — 32 на Large не умещалось в ячейку 156), одна строка, HUG с minWidth, не усекаются: больше 5 цифр — K («32.6K»); на min-ширине три метрики не вмещают «32 561» — сокращать
- пункт легенды — до 160 (`size/legend-item/max`), подпись — «…» при достижении предела; Capacity Stack (Default, Stale, Overload): подпись HUG до 120 (160 − маркер 12 − значок «i» 16 − два зазора 6), целые пункты переносятся на следующую строку, межстрочный зазор `space/4`; значок «i» сохраняется (09.12, E-603)
- Capacity Overload (Row и Stack): подпись Badge «Перегрузка 110 %» — HUG до 112 при прежнем пределе Badge 160; текст не сокращается (09.12, E-603)
- Минимальная ширина карточки — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- порядок статусов в легенде — по Status bar (Сбой → Норма), не по продукту

## 9. Accessibility
- карточка — group с именем; числа читаются с единицей; статусы и легенда — текстом, не только цветом; «i» — подсказка с aria-label.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `surface/gap`; мин. ширина `size/card/min`; отступы `surface/padding/lg`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `metrics`: интервал `space/16`.
- `metric`: интервал `space/8`.
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- `value`: заливка / цвет `text/danger`, `text/primary`, `text/secondary`, `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`; интервал `space/4`.
- `status bar`: интервал `space/12`; мин. ширина `size/card/min`.
- `unit`: заливка / цвет `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`.
- `capacity bar`: интервал `space/12`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `track`: заливка / цвет `control/track`; интервал `space/2`; радиус `radius/xs`.
- `used`: заливка / цвет `data/5`; прозрачность `chart/opacity/inactive`; радиус `radius/xs`.
- `legend`: интервал `space/24`; gap2 `space/4`.
- `item · Используемая`: интервал `space/6`; maxw `size/legend-item/max`.
- `marker`: высота `size/legend-swatch`; ширина `size/legend-swatch`.
- `icon/info-tooltip`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `item · Остаток`: интервал `space/6`; maxw `size/legend-item/max`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `no data`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `caption row`: интервал `space/8`.
- `stale`: интервал `space/4`.
- `updated`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `overload`: заливка / цвет `status/danger/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `over`: заливка / цвет `status/danger/solid`; радиус `radius/xs`.
- `item · Превышение`: интервал `space/6`; maxw `size/legend-item/max`.
- Min / max корня: minWidth 280 size/card/min, minHeight 342 числом.
- Значений без переменной: 28 (напр. `(root):w=540`, `track:h=16`, `(root):w=343`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Fleet summary`, вариантов 20 из 24; оси: Type, Layout, State.
- Борда: «Fleet summary — борда · шаблон v3», разделов 11.
- Описание: 2378 знаков, разделы: Status: Level: Источник: Правила: Когда использовать: Когда нет: State (08. Состояния, 08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`FleetSummary`), Vue `packages/vue/src/DsFleetSummary.vue`, CSS `claude-ds/components/FleetSummary/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsFleetSummary>`; Flutter: `DsFleetSummary`.
- Props: `type`: statuses | capacity | hashrate; `layout`: row | stack; `title`, `metrics`: [{ label, value, unit }], `caption`, `segments`; `capacity`: { caption, used, total, unit, usedLabel, restLabel, overLabel, excessLabel, excessValue, usedInfo, restInfo, excessInfo }; `state`: default | no-data | stale (перегрузка — только по данным: `capacity.used` > `capacity.total`; Figma State=Overload — тот же случай); `updated`: давность для stale; `noDataText`; `label`.
- Состояния (Default, No data, Stale, Overload): No data, Stale — значения prop `state` у всех `type` и `layout` (ит. 2, E-543): высота = Default — «Нет данных» стоит на месте легенды, единица у «—» не выводится; Overload (capacity) — только по данным, при used > total: в легенде «Превышение» без числа (число — метрика продукта, `title` и имя дорожки); предел 0 или неизвестен — «Нет данных» (08.12, E-485).

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: A11y:
  - MATRIX: 20 из 24
  - MINMAX: minh=342
  - RAW: `track:h=16`

## 15. Migration
- Legacy: Мониторинг «Главная» 18311:254861 (Statuses, Capacity); WL B2B «Analytics» 7479:120012 (Hashrate)
