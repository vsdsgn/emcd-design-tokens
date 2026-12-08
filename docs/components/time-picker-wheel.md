# Time picker wheel — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/time-picker-wheel.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Time picker wheel`. Status: draft. Level: organism.
- Figma: Components, страница «Period grid» (`2731:2657`), компонент `2731:2975`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Колесо выбора времени — 1:1 из legacy DS Web (01.12).
- Когда использовать: выбор времени (часы, минуты) в Date range panel.
- Когда нет: месяц, квартал, год — Period grid; день — Calendar.
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `Frame 1`, `PeriodGridItem.Desktop`, `Date`, `Line`, `Frame 2`, `Rectangle 12225009`.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Осей нет: один компонент.

## 6. Content / slots
- Часы и минуты — две цифры, одна строка (`maxLines` 1, 03.12); «23» и «59» вмещаются в ячейку

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-2`; обводка `border/subtle`.
- `Frame 1`: интервал `space/2`; отступы `space/4`.
- `PeriodGridItem.Desktop`: заливка / цвет `text/primary`; радиус `radius/sm`.
- `Date`: заливка / цвет `surface/level-0`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Line`: обводка `border/subtle`.
- `Frame 2`: интервал `space/2`; отступы `space/4`.
- `Rectangle 12225009`: заливка / цвет `surface/level-2`.
- Значений без переменной: 52 (напр. `(root):r=12`, `(root):sw=1`, `(root):h=172`, `PeriodGridItem.Desktop:p=13`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Компонент `Time picker wheel`; оси: нет.
- Борда: «Period grid · Desktop — борда · шаблон v3», разделов 8.
- Описание: 280 знаков, разделы: Status: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TimePickerWheel`), Vue `packages/vue/src/DsTimePickerWheel.vue`, CSS `claude-ds/components/TimePickerWheel/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTimePickerWheel>`; Flutter: `DsTimePickerWheel`.
- Props: нет.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - RAW: `(root):r=12`, `(root):sw=1`, `PeriodGridItem.Desktop:p=13`, `PeriodGridItem.Desktop:p=7` и ещё 1

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
