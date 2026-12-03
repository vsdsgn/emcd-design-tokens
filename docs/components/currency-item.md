# Currency item — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Currency item`. Status: draft. Level: widget.
- Figma: Components, страница «Currency item» (`2745:61258`), компонент `2745:61259`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `title`, `coin`, `name`, `value`.
- Вложено: `Avatar` ×1.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Name | текст | «Bitcoin» | 1 из 1 |
| Value | текст | «20 961.10» | 1 из 1 |

## 6. Content / slots
- Name — одна строка, до 192 (корень — `size/chart-metric/max` 240), «…» (03.12)
- Value — одна строка, не усекается: до 2 знаков после запятой, больше 6 цифр — K / M

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: интервал `space/8`; maxw `size/chart-metric/max`.
- `title`: интервал `space/8`.
- `coin`: высота `size/media/lg`; ширина `size/media/lg`.
- `name`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/xl`.
- Min / max корня: maxWidth 240 size/chart-metric/max.

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Компонент `Currency item`; оси: нет.
- Борда: «Currency item — борда · шаблон v3», разделов 5.
- Описание: 561 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`CurrencyItem`), Vue `packages/vue/src/DsCurrencyItem.vue`, CSS `claude-ds/components/CurrencyItem/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsCurrencyItem>`; Flutter: `DsCurrencyItem`.
- Props: `name`: string или слот; `value`: string или слот.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
