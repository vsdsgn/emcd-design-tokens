# Stepper vertical — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/stepper-vertical.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Stepper vertical`. Status: draft. Level: molecule.
- Figma: Components, страница «Stepper vertical» (`2731:3`), набор `2731:2117`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Вертикальные шаги — 1:1 из legacy DS Web «Stepper vertical» (01.12), на токенах DS 2.0.
- Когда использовать: многошаговый процесс вертикально (KYC, настройка воркера) на узких экранах и в сайдбаре.
- Когда нет: горизонтальные шаги — Step / Step progress.
- Правило выбора варианта:
  - Step text vertical — только внутри Stepper vertical

## 3. Anatomy
- Слои с токенами: `1`, `2`, `3`, `4`, `5`, `Step Text - Vertical`, `Step Symbol`, `Rect`, `circle`, `Text`.
- Служебные слои (вариантов из 8): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Spacing | Off · On | Off |
| Leading Text | Off · On | Off |
| Trail Type | Line · Dotted | Line |

Матрица полная: 8 вариантов.

## 6. Content / slots
- Подпись шага — одна строка, «…» (FILL), строка не шире `size/text/measure` (03.12)
- номер шага — одна строка, 1–2 цифры

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `1`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `2`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `3`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `4`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `5`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `корень`: интервал `space/8`.
- `Step Text - Vertical`: интервал `space/10`; maxw `size/text/measure`.
- `Step Symbol`: заливка / цвет `surface/level-2`; радиус `radius/full`; обводка `border/subtle`.
- `Rect`: заливка / цвет `surface/level-3`.
- `circle`: заливка / цвет `surface/level-3`.
- `Text`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Значений без переменной: 68 (напр. `(root):w=24`, `(root):h=360`, `Step Symbol:sw=1`, `Step Trail:gap=3`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Stepper vertical`, вариантов 8 из 8; оси: Spacing, Leading Text, Trail Type.
- Борда: «Stepper vertical — борда · шаблон v3», разделов 7.
- Описание: 327 знаков, разделы: Status: Level: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StepperVertical`), Vue `packages/vue/src/DsStepperVertical.vue`, CSS `claude-ds/components/StepperVertical/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStepperVertical>`; Flutter: `DsStepperVertical`.
- Props: `spacing`: boolean; `leadingText`: boolean; `trailType`: line | dotted.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - AXES: `Spacing` — булева ось (Off | On)
  - AXES: `Leading Text` — булева ось (Off | On)
  - RAW: `Step Symbol:sw=1`, `Step Trail:gap=3`

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
