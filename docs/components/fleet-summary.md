# Fleet summary — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Fleet summary`. Status: draft. Level: widget.
- Figma: Components, страница «Fleet summary» (`2774:968`), набор `2774:1053`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `metrics`, `metric`, `label`, `value`, `status bar`, `unit`, `capacity bar`, `caption`, `track`, `used`, `legend`, `item · Используемая`, `marker`, `icon/info-tooltip`, `item · Остаток`.
- Вложено: `Status bar` ×1, `Marker` ×2, иконки ×2.
- Служебные слои (вариантов из 2): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Statuses · Capacity | Statuses |

Матрица полная: 2 вариантов.

## 6. Content / slots
- Label и Caption — одна строка, «…» (03.12)
- Value — число, одна строка, не усекается: больше 5 цифр — K («32.6K»); на min-ширине три метрики не вмещают «32 561» — сокращать
- подписи легенды — до 160 (`size/legend-item/max`), «…»; min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/40`; мин. ширина `size/card/min`; отступы `space/20`; радиус `radius/md`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `metrics`: интервал `space/16`.
- `metric`: интервал `space/8`.
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/xl`; интервал `space/4`.
- `status bar`: интервал `space/12`.
- `unit`: заливка / цвет `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/xl`.
- `capacity bar`: интервал `space/12`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `track`: заливка / цвет `control/track`; радиус `radius/xs`.
- `used`: заливка / цвет `data/5`; радиус `radius/xs`.
- `legend`: интервал `space/24`.
- `item · Используемая`: интервал `space/6`; maxw `size/legend-item/max`.
- `marker`: высота `size/dot/md`, `size/legend-swatch`; ширина `size/dot/md`, `size/legend-swatch`.
- `icon/info-tooltip`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `item · Остаток`: интервал `space/6`; maxw `size/legend-item/max`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 3 (напр. `(root):w=540`, `track:h=16`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Fleet summary`, вариантов 2 из 2; оси: Type.
- Борда: «Fleet summary — борда · шаблон v3», разделов 6.
- Описание: 905 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`FleetSummary`), Vue `packages/vue/src/DsFleetSummary.vue`, CSS `claude-ds/components/FleetSummary/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsFleetSummary>`; Flutter: `DsFleetSummary`.
- Props: `type`: statuses | capacity.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - RAW: `track:h=16`

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
