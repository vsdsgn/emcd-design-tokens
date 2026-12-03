# Authorization widget — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Authorization widget`. Status: draft. Level: widget.
- Figma: Components, страница «Authorization widget» (`2764:2`), набор `2764:2339`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `form`, `tabs`, `fields`, `phone`, `password`, `actions`, `submit`, `alternative`, `divider`, `external login`, `forgot`, `password confirm`, `back`, `header`, `title`, `description`, `email`, `resend`.
- Вложено: `Segmented` ×2, `Input` ×3, `Password field` ×3, `Button` ×7, `Divider` ×2, `Icon button` ×1.
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Sign in · Registration · Reset password | Sign in |

Матрица полная: 3 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show external login | булево | вкл | 2 из 3 |
| Show resend | булево | выкл | 1 из 3 |

## 6. Content / slots
- Title — одна строка, «…»; Description — до 3 строк (`maxLines` 3), дальше «…» (03.12)
- поля, кнопки, Segmented — по своим контрактам
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/32`, `space/56`; мин. ширина `size/card/min`; отступы `space/48`; радиус `radius/sm`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `form`: интервал `space/32`.
- `tabs`: заливка / цвет `control/segment-track`; интервал `space/2`; отступы `space/4`; радиус `radius/lg`.
- `fields`: интервал `space/32`.
- `phone`: мин. ширина `size/field/min`.
- `password`: интервал `space/10`; мин. ширина `size/field/min`.
- `actions`: интервал `space/16`.
- `submit`: заливка / цвет `action/primary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `alternative`: интервал `space/16`.
- `divider`: интервал `space/12`.
- `external login`: заливка / цвет `action/tertiary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `forgot`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/control-xs`.
- `password confirm`: интервал `space/10`; мин. ширина `size/field/min`.
- `back`: заливка / цвет `action/tertiary/default`; интервал `space/6`; высота `control/height/md`; радиус `radius/control`; обводка `control/border/default`; толщина обводки `border/width/default`; ширина `control/height/md`.
- `header`: интервал `space/16`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/xl`.
- `description`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/lg`.
- `email`: мин. ширина `size/field/min`.
- `resend`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/control-xs`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 3 (напр. `(root):w=436`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Authorization widget`, вариантов 3 из 3; оси: Type.
- Борда: «Authorization widget — борда · шаблон v3», разделов 7.
- Описание: 1109 знаков, разделы: Status: Level: Источник: Type: Когда использовать: Когда нет: Отличия от legacy:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`AuthorizationWidget`), Vue `packages/vue/src/DsAuthorizationWidget.vue`, CSS `claude-ds/components/AuthorizationWidget/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAuthorizationWidget>`; Flutter: `DsAuthorizationWidget`.
- Props: `type`: sign-in | registration | reset-password; `showExternalLogin`: boolean = true; `showResend`: boolean = false.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
