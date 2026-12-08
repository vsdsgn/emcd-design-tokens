# Authorization widget — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/authorization-widget.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Authorization widget`. Status: draft. Level: widget.
- Figma: Components, страница «Authorization widget» (`2764:2`), набор `2764:2339`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Вход, регистрация, активация, сброс пароля и код 2FA / SMS во всех продуктах EMCD (кроме прошивки). Оси Container (Card 480 · Panel 585 · Screen 375 · Bare 400) × Step (Welcome · Sign in · Registration · Activation · Reset request · New password · Code) × Switch (Tabs · Link · None) × State (Default · Error); только пары из продуктов (03.12).
- Когда использовать: вход и регистрация в Web App (Panel), App (Screen), WL / Geometria / Мониторинг (Card), 2FA и SMS поверх экрана — Bare в Modal / Sheet.
- Когда нет: карусель split, шапка, итоговые экраны («Отправили письмо», «Пароль изменен») — Status screen; промокод, Passkey, капча, онбординг, KYC, мастер 2FA, PIN / Face ID — экраны продукта.
- Правило выбора варианта:
  - Container — по продукту и платформе (Web App — Panel; WL, Geometria Web, Мониторинг — Card; App и mobile — Screen; окно поверх — Bare); Switch — как в продукте: Tabs (WL, Geometria Web), Link (Web App, App, Мониторинг), None (WL B2B, шаги без перехода); ошибка поля — State=Error поля + текст под ним, общая ошибка входа — текст над кнопкой, Toast — только сеть и сервер
- Не делаем: Госуслуги, Passkey, PIN — отдельными вариантами (это значение слота или экран продукта) ;; Toast для ошибки поля

## 3. Anatomy
- nav (back · close)
- header (tabs · title · description · switch)
- form (org id · identifier · nickname · password · password confirm · code · links: forgot / promo code / paste)
- error
- spacer (Screen)
- actions (submit · resend)
- providers row (слот Providers)
- forgot after row (Card · Sign in · Tabs — «Забыли пароль?» после кнопок)
- footer (legal · support)
- Слои с токенами: `back`, `close`, `header`, `tabs`, `title`, `description`, `switch`, `switch text`, `switch link`, `form`, `org id`, `identifier`, `nickname`, `password`, `password confirm`, `code`, `links`, `forgot`, `promo code`, `paste`, `error`, `actions`, `submit`, `resend`, `Providers`, `or`, `provider`, `footer`, `legal`, `support`.
- Вложено: `Icon button` ×72, `Segmented` ×36, `Button` ×326, `Input` ×108, `Password field` ×72, `Code input` ×36, `Divider` ×28.
- Служебные слои (вариантов из 36): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · Error. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Container | Card · Panel · Screen · Bare | Card |
| Step | Sign in · Registration · Activation · Reset request · New password · Code · Welcome | Sign in |
| Switch | Tabs · None · Link | Tabs |
| State | Default · Error | Default |

Матрица: 36 из 168.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show providers | булево | вкл | 36 из 36 |
| Show resend | булево | выкл | 36 из 36 |
| Show forgot | булево | вкл | 36 из 36 |
| Show promo code | булево | вкл | 36 из 36 |
| Show legal note | булево | вкл | 36 из 36 |
| Show support link | булево | вкл | 36 из 36 |
| Show org ID | булево | вкл | 36 из 36 |
| Show paste | булево | вкл | 36 из 36 |
| Providers | слот | — | 36 из 36 |

## 6. Content / slots
- Title — до 2 строк, «…»; Description — до 3 строк (`maxLines` 3), дальше «…»
- общая ошибка — до 2 строк
- сноска legal — до 4 строк, support — до 2 строк
- «Еще нет аккаунта?» — одна строка, maxWidth `size/field/min` 160
- поля, кнопки, Segmented, Code input — по своим контрактам
- min ширины — `size/card/min` 280 (Card)

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Panel и Screen — переход по Link меняет Step; Tabs — Segmented переключает Sign in ↔ Registration; «Забыли пароль?» → Reset request; «назад» → Sign in; Code — paste и повторный запрос по таймеру

## 9. Accessibility
- заголовок шага — заголовок формы (в коде h2); ошибка поля связана с полем (aria-describedby), общая ошибка — role=alert; Tabs — tablist; кнопки провайдеров — подпись текстом, логотип декоративный.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-0`, `surface/level-1`; интервал `space/32`; мин. ширина `size/card/min`; отступы `space/16`, `space/32`, `space/48`, `space/64`; радиус `radius/sm`; обводка `border/subtle`; толщина обводки `border/width/default`; ширина `size/modal/sm`.
- `back`: заливка / цвет `action/tertiary/default`; интервал `space/6`; высота `control/height/md`; радиус `radius/control`; обводка `control/border/default`; толщина обводки `border/width/default`; ширина `control/height/md`.
- `close`: заливка / цвет `action/tertiary/default`; интервал `space/6`; высота `control/height/md`; радиус `radius/control`; обводка `control/border/default`; толщина обводки `border/width/default`; ширина `control/height/md`.
- `header`: интервал `space/8`.
- `tabs`: заливка / цвет `control/segment-track`; интервал `space/2`; отступы `space/4`; радиус `radius/lg`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `description`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/lg`.
- `switch`: интервал `space/4`.
- `switch text`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `switch link`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `form`: интервал `space/24`.
- `org id`: мин. ширина `size/field/min`.
- `identifier`: мин. ширина `size/field/min`.
- `nickname`: мин. ширина `size/field/min`.
- `password`: интервал `space/10`; мин. ширина `size/field/min`.
- `password confirm`: интервал `space/10`; мин. ширина `size/field/min`.
- `code`: интервал `space/12`; maxw `size/code-input/max`.
- `links`: интервал `space/16`.
- `forgot`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `promo code`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `paste`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `error`: заливка / цвет `text/danger`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `actions`: интервал `space/12`.
- `submit`: заливка / цвет `action/primary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `resend`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `Providers`: интервал `space/12`.
- `or`: интервал `space/12`.
- `provider`: заливка / цвет `action/secondary/default`, `action/tertiary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `footer`: интервал `space/8`.
- `legal`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`; textRangeFills `action/primary/default`, `text/tertiary`.
- `support`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- Min / max корня: minWidth 280 size/card/min, minHeight 812 числом.
- Значений без переменной: 34 (напр. `(root):w=480`, `(root):w=585`, `(root):w=375`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Authorization widget`, вариантов 36 из 168; оси: Container, Step, Switch, State.
- Борда: «Authorization widget — борда · шаблон v3», разделов 11.
- Описание: 3509 знаков, разделы: Status: Level: Источник (03. Container: Step: State: Свойства: Когда использовать: Когда нет: Состав (03. Правила: A11y:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`AuthorizationWidget`), Vue `packages/vue/src/DsAuthorizationWidget.vue`, CSS `claude-ds/components/AuthorizationWidget/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAuthorizationWidget>`; Flutter: `DsAuthorizationWidget`.
- Props: `container`: card | panel | screen | bare; `step`: sign-in | registration | activation | reset-request | new-password | code | welcome; `switch`: tabs | none | link; `showProviders`: boolean = true; `showResend`: boolean = false; `showForgot`: boolean = true; `showPromoCode`: boolean = true; `showLegalNote`: boolean = true; `showSupportLink`: boolean = true; `showOrgID`: boolean = true; `showPaste`: boolean = true; `providers`: string или слот; `error`: boolean.
- Состояния (Default, Error): `error` — props.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - MATRIX: 36 из 168
  - MINMAX: minh=812

## 15. Migration
- Legacy: Geometria «AuthorizationWidget» (Type=Sign in · Registration · Reset password → Container=Card, Step=Sign in · Registration · Reset request); Web App, App, WL B2C / B2B, Мониторинг, Mining US — экраны входа
