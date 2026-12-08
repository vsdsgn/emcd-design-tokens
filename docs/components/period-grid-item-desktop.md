# Period grid item · Desktop — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/period-grid-item-desktop.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Period grid item · Desktop`. Status: draft. Level: molecule.
- Figma: Components, страница «Period grid item» (`2793:60`), набор `2731:2830`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Ячейка сетки периода — 1:1 из legacy DS Web (01.12).
- Когда использовать: только внутри Period grid · Desktop — одна ячейка (месяц, квартал, год).
- Когда нет: отдельно в макете; на Compact — Period grid item · Mobile.
- Правило выбора варианта:
  - Desktop — Web; Mobile — Compact (App и мобильный веб)

## 3. Anatomy
- Слои с токенами: `Date`.
- Служебные слои (вариантов из 6): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · Hover · Selected · Today · Disabled · Empty. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| State | Default · Hover · Selected · Today · Disabled · Empty | Default |

Матрица полная: 6 вариантов.

## 6. Content / slots
- Date — число 1–31, одна строка (`maxLines` 1, 03.12); «31» вмещается в ячейку

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `control/track`, `text/primary`; радиус `radius/sm`; обводка `border/accent`.
- `Date`: заливка / цвет `surface/level-0`, `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Значений без переменной: 37 (напр. `(root):p=13`, `(root):p=7`, `(root):w=36`, `(root):h=36`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Period grid item · Desktop`, вариантов 6 из 6; оси: State.
- Борда: «Period grid item · Desktop — борда · шаблон v3», разделов 9.
- Описание: 336 знаков, разделы: Status: Level: Когда использовать: Когда нет:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsPeriodGridItemDesktop>`; Flutter: `DsPeriodGridItemDesktop`.
- Props: `selected`: boolean; `today`: boolean; `disabled`: boolean; `empty`: boolean.
- Состояния (Default, Hover, Selected, Today, Disabled, Empty): Hover — из платформы, не props; `selected`, `today`, `disabled`, `empty` — props.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - RAW: `(root):p=13`, `(root):p=7`, `(root):sw=1`
  - SERVICE: нет кольца фокуса, зоны нажатия, безопасного поля

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
