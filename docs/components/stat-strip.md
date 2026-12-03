# Stat strip — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Stat strip`. Status: draft. Level: widget.
- Figma: Components, страница «Stat strip» (`2771:9036`), компонент `2771:9037`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `stat 1`, `label`, `value`, `caption`, `stat 2`, `stat 3`, `stat 4`.
- Вложено: `Divider` ×1.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show captions | булево | вкл | 1 из 1 |
| Show divider | булево | вкл | 1 из 1 |
| Show stat 4 | булево | вкл | 1 из 1 |
| Show stat 3 | булево | вкл | 1 из 1 |

## 6. Content / slots
- Label, Value, Caption — одна строка, «…» (03.12)
- Value — сумма: код сокращает до передачи (до 4 знаков после запятой, затем K / M); «…» у значения — последняя защита, не норма
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/20`; мин. ширина `size/card/min`; отступы `space/28`; радиус `radius/md`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `stat 1`: интервал `space/8`.
- `label`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`; интервал `space/2`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `stat 2`: интервал `space/8`.
- `stat 3`: интервал `space/8`.
- `stat 4`: интервал `space/8`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 2 (напр. `(root):w=1096`, `(root):h=145`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Компонент `Stat strip`; оси: нет.
- Борда: «Stat strip — борда · шаблон v3», разделов 5.
- Описание: 827 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StatStrip`), Vue `packages/vue/src/DsStatStrip.vue`, CSS `claude-ds/components/StatStrip/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStatStrip>`; Flutter: `DsStatStrip`.
- Props: `showCaptions`: boolean = true; `showDivider`: boolean = true; `showStat4`: boolean = true; `showStat3`: boolean = true.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
