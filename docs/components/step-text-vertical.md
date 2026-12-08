# Step text vertical — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/step-text-vertical.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Step text vertical`. Status: draft. Level: molecule.
- Figma: Components, страница «Stepper vertical» (`2731:3`), набор `2731:2656`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Номер и подпись шага — 1:1 из legacy DS Web «Step text vertical» (01.12).
- Когда использовать: только внутри Stepper vertical — номер и подпись одного шага.
- Когда нет: отдельно на экране — Text block; горизонтальные шаги — Step / Step progress.
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `1`, `Step Symbol`, `Solid`, `Vector`, `Circle`, `Text`.
- Служебные слои (вариантов из 24): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · Active · Success. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Leading Text | On · Off | On |
| Type | Numbered · Icon · Bullet · Checked | Numbered |
| State | Default · Active · Success | Default |

Матрица полная: 24 вариантов.

## 6. Content / slots
- Подпись — одна строка, «…» (FILL), корень не шире `size/text/measure` (03.12)
- номер — одна строка, 1–2 цифры

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `1`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `корень`: интервал `space/10`; maxw `size/text/measure`.
- `Step Symbol`: заливка / цвет `action/primary/default`, `status/success/solid`, `surface/level-0`, `surface/level-2`, `surface/level-3`; радиус `radius/full`; обводка `border/accent`, `border/subtle`, `status/success/solid`.
- `Solid`: заливка / цвет `icon/primary`, `icon/tertiary`.
- `Vector`: обводка `icon/on-accent`, `icon/primary`.
- `Circle`: заливка / цвет `text/primary`, `text/tertiary`.
- `Text`: заливка / цвет `text/accent`, `text/success`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Min / max корня: maxWidth 640 size/text/measure.
- Значений без переменной: 46 (напр. `Step Symbol:sw=1`, `Vector:sw=1.13`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Step text vertical`, вариантов 24 из 24; оси: Leading Text, Type, State.
- Борда: «Stepper vertical — борда · шаблон v3», разделов 7.
- Описание: 335 знаков, разделы: Status: Level: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StepTextVertical`), Vue `packages/vue/src/DsStepTextVertical.vue`, CSS `claude-ds/components/StepTextVertical/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStepTextVertical>`; Flutter: `DsStepTextVertical`.
- Props: `leadingText`: boolean; `type`: numbered | icon | bullet | checked; `active`: boolean; `success`: boolean.
- Состояния (Default, Active, Success): `active`, `success` — props.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - AXES: `Leading Text` — булева ось (On | Off)
  - RAW: `Step Symbol:sw=1`, `Vector:sw=1.13`

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
