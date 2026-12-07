# Account widget

Виджет баланса счёта — перенос 1:1 по составу legacy «Account» (Web App), собран из DS.

**Оси (как в Figma «🟠 Account widget», 03.12):** Type Main · Trading · Mining × Layout Compact (по умолчанию, карточка 355 — App, mobile web) · Web (строка на всю ширину — Web App «Все счета»). Свойства: `showInfo`, `showSubBalances`, `showPending`, `showBadge` (только Compact), `showChanges` (только Trading).

**Main:** подпись + «i», сумма Display/MD + дробная часть Heading/MD `text/tertiary`; панель счетов `surface/level-2` (Кошелёк, Coinhold с замком и Badge Accent, P2P, разделитель, «На выводе»); три быстрых действия — группа 64: основное `action/primary`, остальные `surface/level-3`, иконка 24 + подпись Label/SM.

**Trading:** сумма + изменения за день / за всё время (`changes`, Heading/MD цвета знака, дробная `text/disabled`; `showChanges`) + Button Secondary «Перевести» (56, как раньше; L 48 — в следующем major, NM-07).

**Mining:** только сумма, без действий. Майнинг-пул без кошелька — не этот виджет, а ячейка Stat strip «Майнинг счет» + Link «Вывести».

**Layout web:** сумма слева, справа Button L — `actions` (первое Primary; иконки plus · refresh · send: Пополнить · Обменять · Вывести) и отдельно «Перевести» (`onTransfer`); у Main под суммой — полоса подсчетов `surface/level-2` с отводом (точка + линия `border/default`), подпись ≤ 160 «…», «На выводе» справа. Ширина Web (03.12) — от `size/modal/md` 560 до всей ширины контента: верх space-between с переносом (на узкой ширине кнопки — под суммой, не уже `size/field/max` 480), подсчета тоже переносятся.

**Когда нет:** Одна метрика без действий — Stat card; баланс в полосе дашборда и майнинг-пул без кошелька — ячейка Stat strip «Майнинг счет» + Link «Вывести»; список операций — Transaction; доли одного итога по категориям — Status bar + Legend item (patterns §7.10).

Классы: `emcd-account --{main|trading|mining} [--web]`, `__lead`, `__buttons`, `__button-group`, `__sub`, `__connector`, `__strip`, `__accounts`, `__sep`, `__top`, `__header`, `__label-row`, `__label`, `__info`, `__amount`, `__value`, `__decimals`, `__panel`, `__list`, `__row`, `__row-label`, `__row-value`, `__lock`, `__actions`, `__action-group`, `__action [--primary]`, `__action-label`, `__changes`, `__change`, `__change-value --{success|danger}`, `__change-decimals`, `__footer`, `__transfer`.
