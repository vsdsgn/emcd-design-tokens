# Authorization widget

Вход, регистрация и сброс пароля в Web — перенос 1:1 по составу Geometria «AuthorizationWidget». 🟠 draft: в макеты не брать.

**Type:** Sign in — Segmented L «Вход / Регистрация», Input L (телефон), Password field L, Button Primary «Войти» (кнопки виджета — 56, как раньше; L 48 — в следующем major, NM-07), Button Text «Забыли пароль?» · Registration — Password field с требованиями + подтверждение пароля, «Создать аккаунт» · Reset password — Icon button «назад», заголовок Heading/XL + описание Body/LG `text/tertiary`, Input L (почта), «Сбросить пароль».

**Свойства:** `showExternalLogin` (Sign in, Registration) — Divider «Или» + Button Tertiary L (вход через внешний сервис; логотип сервиса не в DS); `showResend` (Reset password) — Button Text «Отправить письмо снова». Поля без подписи — плейсхолдер и `aria-label`.

**Код:** React `AuthorizationWidget` (`type` / `defaultType` / `onTypeChange`, `onSubmit(e, type)`, `phoneProps` · `passwordProps` · `confirmProps` · `emailProps`), Vue `DsAuthorizationWidget` (`v-model:type`, `v-model:phone|password|confirm|email`, события `submit`, `external-login`, `forgot`, `back`, `resend`). Переходы внутри: Segmented, «Забыли пароль?» → Reset password, «назад» → Sign in.

**Размеры:** карточка `surface/level-1` + `border/subtle`, `radius/sm`, поля 48, ширина 436; зазор 56 (Reset — 32); форма и поля — 32; действия — 16.

**Когда нет:** Карусель split, шапка, итоговые экраны («Отправили письмо», «Пароль изменен») — Status screen; промокод, Passkey, капча, онбординг, KYC, мастер 2FA, PIN / Face ID — экраны продукта.

Классы: `emcd-auth`, `--reset`, `__form`, `__fields`, `__actions`, `__alt`, `__wide`, `__back`, `__header`, `__title`, `__desc`.

## 03.12 — оси Container × Step × Switch × State (добавлено, прежний API без изменений)

**Container:** `card` (по умолчанию; WL, Geometria Web, Мониторинг) · `panel` (правая панель split 585, без фона — Web App, Mining US) · `screen` (полный экран 375, кнопка внизу — App, mobile; кнопки провайдеров — Secondary, Welcome 1:1 App: Apple, Google, Телеграм, телефон, «или», email — порядок задаёт `providers`) · `bare` (только содержимое, ширина 400 — тело Modal / Sheet для 2FA и SMS).
**Step:** `welcome` · `sign-in` · `registration` · `activation` · `reset-request` (= прежний `reset-password`) · `new-password` · `code`. Есть только пары из продуктов: card × sign-in, registration, activation, reset-request, new-password, code; panel × welcome, sign-in, registration, reset-request, new-password; screen × welcome, sign-in, registration, reset-request, new-password, code; bare × code.
**Switch:** `tabs` (по умолчанию) · `link` («Еще нет аккаунта? Создайте») · `none` — только на sign-in и registration.
**State:** `default` · `error` — `error` (текст) над кнопкой, `role=alert`; ошибки полей — через `*Props` (`state`, `error`). Toast — только сеть и сервер.
**Свойства:** `providers` (слот: `[{ id, label, icon, onClick } | 'divider']`, порядок задаёт продукт), `showProviders` (= `showExternalLogin`), `showForgot`, `showPromoCode`, `showLegalNote` (+ `legalNote`; в card — только если передан), `showSupportLink`, `showOrgId`, `showPaste`, `showResend`; `identifier`: `phone` | `email` | `email-or-phone`; `codeLength` 4 · 6.
**Код:** React — `container`, `step` / `defaultStep` / `onStepChange` (+ прежние `type` / `onTypeChange`), `switch`, `state`, `error`; Vue — те же props, `v-model:step`, `v-model:code|orgId|nickname`, события `provider`, `promo-code`, `paste`, `close`, `switch`.
**Ждёт major (NM-AW):** card с Tabs — зазор 56 → 32 и «Забыли пароль?» над кнопкой, как в Figma; заголовок Heading/XL → Display/MD у прежнего вида сброса.

Новые классы: `--card`, `--panel`, `--screen`, `--bare`, `__nav`, `__close`, `__switch`, `__switch-text`, `__links`, `__code`, `__error`, `__providers`, `__footer`, `__legal`, `__support`; атрибуты `data-step`, `data-state`.
