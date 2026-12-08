# Period grid · Mobile — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/period-grid-mobile.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Period grid · Mobile`. Status: draft. Level: organism.
- Figma: Components, страница «Period grid» (`2731:2657`), набор `2731:2801`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Сетка периода (месяцы / кварталы / годы) для Compact — 1:1 из legacy DS Web (01.12).
- Когда использовать: сетка месяцев / кварталов / лет в Date range panel на Compact (App и мобильный веб, в Sheet).
- Когда нет: Web — Period grid · Desktop; выбор дня — Calendar; время — Time picker wheel.
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `Date`, `Left button`, `Center button`, `Right button`.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Range | Default · Left · Center · Right | Default |

Матрица полная: 4 вариантов.

## 6. Content / slots
- Date — число 1–31, одна строка (`maxLines` 1, 03.12); «31» вмещается в ячейку

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `Date`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `Left button`: заливка / цвет `surface/level-1`; радиус `radius/md`.
- `Center button`: заливка / цвет `surface/level-1`.
- `Right button`: заливка / цвет `surface/level-1`; радиус `radius/md`.
- Значений без переменной: 47 (напр. `(root):p=3`, `(root):w=48`, `(root):h=48`, `PeriodGridItem.Mobile:p=3`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Period grid · Mobile`, вариантов 4 из 4; оси: Range.
- Борда: «Period grid · Desktop — борда · шаблон v3», разделов 8.
- Описание: 504 знаков, разделы: Status: Level: Когда использовать: Когда нет: Range (03.

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsPeriodGridMobile>`; Flutter: `DsPeriodGridMobile`.
- Props: `range`: default | left | center | right.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - AXES: `Range` — Left / Right вместо Start / End
  - RAW: `(root):p=3`, `PeriodGridItem.Mobile:p=3`, `PeriodGridItem.Mobile:p=2`, `PeriodGridItem.Mobile:r=10` и ещё 1

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
