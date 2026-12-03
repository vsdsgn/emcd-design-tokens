# Stacked bar widget — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Stacked bar widget`. Status: draft. Level: widget.
- Figma: Components, страница «Bar widget» (`2736:799`), компонент `2736:1037`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `top`, `metric`, `title`, `value`, `caption`, `track`, `segment 1`, `segment 2`, `segment 3`, `segment 4`, `segment 5`, `segment 6`, `legend`, `legend · Income`, `legend · Payouts`, `legend · Mining account`, `legend · Label 4`, `legend · Label 5`, `legend · Label 6`.
- Вложено: `Legend item` ×6.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Transactions» | 1 из 1 |
| Value | текст | «3.08792529 BTC» | 1 из 1 |
| Caption | текст | «Total» | 1 из 1 |
| Show caption | булево | вкл | 1 из 1 |
| Show legend | булево | вкл | 1 из 1 |
| Show segment 4 | булево | выкл | 1 из 1 |
| Show segment 5 | булево | выкл | 1 из 1 |
| Show segment 6 | булево | выкл | 1 из 1 |

## 6. Content / slots
- Title и Caption — одна строка, «…» (03.12)
- Value — сумма, одна строка, не усекается: длиннее ширины — код сокращает (до 4 знаков после запятой, затем K / M)
- подписи легенды — Legend item, до 160 (`size/legend-item/max`), «…»

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/12`; мин. ширина `size/card/min`; отступы `surface/padding/lg`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `top`: интервал `space/8`.
- `metric`: интервал `space/12`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `track`: интервал `space/4`.
- `segment 1`: заливка / цвет `data/4`; радиус `radius/xs`.
- `segment 2`: заливка / цвет `data/5`; радиус `radius/xs`.
- `segment 3`: заливка / цвет `data/8`; радиус `radius/xs`.
- `segment 4`: заливка / цвет `data/6`; радиус `radius/xs`.
- `segment 5`: заливка / цвет `data/7`; радиус `radius/xs`.
- `segment 6`: заливка / цвет `data/3`; радиус `radius/xs`.
- `legend`: gap2 `space/4`; интервал `space/16`; отступы `space/8`.
- `legend · Income`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Payouts`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Mining account`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Label 4`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Label 5`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Label 6`: интервал `space/6`; maxw `size/legend-item/max`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 1 (напр. `(root):w=580`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Компонент `Stacked bar widget`; оси: нет.
- Борда: «Stacked bar widget — борда · шаблон v3», разделов 5.
- Описание: 823 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет: Ширина сегмента —

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StackedBarWidget`), Vue `packages/vue/src/DsStackedBarWidget.vue`, CSS `claude-ds/components/StackedBarWidget/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStackedBarWidget>`; Flutter: `DsStackedBarWidget`.
- Props: `title`: string или слот; `value`: string или слот; `caption`: string или слот; `showCaption`: boolean = true; `showLegend`: boolean = true; `showSegment4`: boolean = false; `showSegment5`: boolean = false; `showSegment6`: boolean = false.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
