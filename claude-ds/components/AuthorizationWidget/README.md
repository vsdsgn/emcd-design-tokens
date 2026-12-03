# Authorization widget

Вход, регистрация и сброс пароля в Web — перенос 1:1 по составу Geometria «AuthorizationWidget». 🟠 draft: в макеты не брать.

**Type:** Sign in — Segmented L «Вход / Регистрация», Input L (телефон), Password field L, Button Primary «Войти» (кнопки виджета — 56, как раньше; L 48 — в следующем major, NM-07), Button Text «Забыли пароль?» · Registration — Password field с требованиями + подтверждение пароля, «Создать аккаунт» · Reset password — Icon button «назад», заголовок Heading/XL + описание Body/LG `text/tertiary`, Input L (почта), «Сбросить пароль».

**Свойства:** `showExternalLogin` (Sign in, Registration) — Divider «Или» + Button Tertiary L (вход через внешний сервис; логотип сервиса не в DS); `showResend` (Reset password) — Button Text «Отправить письмо снова». Поля без подписи — плейсхолдер и `aria-label`.

**Код:** React `AuthorizationWidget` (`type` / `defaultType` / `onTypeChange`, `onSubmit(e, type)`, `phoneProps` · `passwordProps` · `confirmProps` · `emailProps`), Vue `DsAuthorizationWidget` (`v-model:type`, `v-model:phone|password|confirm|email`, события `submit`, `external-login`, `forgot`, `back`, `resend`). Переходы внутри: Segmented, «Забыли пароль?» → Reset password, «назад» → Sign in.

**Размеры:** карточка `surface/level-1` + `border/subtle`, `radius/sm`, поля 48, ширина 436; зазор 56 (Reset — 32); форма и поля — 32; действия — 16.

**Когда нет:** App и мобильный веб — экран на всю ширину без карточки (тот же состав, кнопка внизу); подтверждение действия кодом — Code input в Modal / Sheet.

Классы: `emcd-auth`, `--reset`, `__form`, `__fields`, `__actions`, `__alt`, `__wide`, `__back`, `__header`, `__title`, `__desc`.
