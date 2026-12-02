# Profile block

Сводка профиля — перенос 1:1 по составу Geometria «Profile block».

**Состав:** Avatar XL + «Логин» (Label/MD `text/tertiary` + «i») и логин Heading/XL; «Верификация личности» — Status M (тон по статусу); «Безопасность» (`showSecurity`) — Badge M; «Последний вход» — Label/MD; ссылка наблюдателя (`showAddress`) — Input L Read-only + Icon button «копировать» в Trailing. Карточка `surface/level-1` + `border/subtle`, `radius/sm`, поля 16 · 16 · 20, зазор 24. Разделы с шевроном — переход (кнопка).

**Когда нет:** аватар с именем в шапке или меню — Avatar + текст / Menu item; строка контрагента — List item.

Классы: `emcd-profile`, `__user`, `__login`, `__name`, `__section`, `__label-row`, `__label`, `__info`, `__chevron`, `__value`.
