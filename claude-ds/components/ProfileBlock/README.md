# Profile block

Сводка профиля — перенос 1:1 по составу Geometria «Profile block»; с 03.12 — `layout` Row | Stack 1:1 по Web App «Профиль» (основной майнинг).

**Layout (03.12, только с `layout`):** `row` — Web: шапка (аватар, логин, UUID с копированием справа), 4 ячейки в ряд, шеврон у подписи; `stack` — App / mobile web: UUID под логином, ячейки строками через линию, шеврон справа. После логина — ✎ (`onEditLogin`, `editLoginLabel`; Icon button Link S, без обработчика не показывается). Ячейки: «Верификация личности» — Badge S Neutral с точкой статуса «● Не верифицирован» (цвет точки — `verification.tone`, 03.12), «Безопасность» — Badge S (по умолчанию «Низкая»), «Валюта отображения» (`currency: { symbol, label }`), «Последний вход». Без `layout` — прежний вид (ниже).

**Состав:** Avatar XL + «Логин» (Label/MD `text/tertiary` + «i») и логин Heading/XL; «Верификация личности» — Status M (тон по статусу); «Безопасность» (`showSecurity`) — Badge M; «Последний вход» — Label/MD; ссылка наблюдателя (`showAddress`) — Input L Read-only + Icon button «копировать» в Trailing. Карточка `surface/level-1` + `border/subtle`, `radius/sm`, поля 16 · 16 · 20, зазор 24. Разделы с шевроном — переход (кнопка).

**Когда нет:** Аватар с именем в шапке или меню — Avatar + текст / Menu item; строка контрагента — List item; Sheet аккаунта в App (переключение аккаунтов) — экран продукта.

Классы: `emcd-profile`, `--row`, `--stack`, `__head`, `__uuid`, `__uuid-text`, `__facts`, `__cell`, `__row`, `__body`, `__currency`, `__chevron--inline`, `__chevron--end`, `__user`, `__login`, `__name`, `__section`, `__label-row`, `__label`, `__info`, `__chevron`, `__value`.
