# Account widget

Виджет баланса счёта — перенос 1:1 по составу legacy «Account» (Web App), собран из DS.

**Ось (как в Figma «🟠 Account widget»):** Type Main · Trading · Mining.

**Main:** подпись + «i», сумма Display/MD + дробная часть Heading/MD `text/tertiary`; панель счетов `surface/level-2` (Кошелёк, Coinhold с замком и Badge Accent, P2P, разделитель, «На выводе»); три быстрых действия — группа 64: основное `action/primary`, остальные `surface/level-3`, иконка 24 + подпись Label/SM.

**Trading:** сумма + изменения за день / за всё время (`changes`, Heading/MD цвета знака, дробная `text/disabled`; `showChanges`) + Button Secondary «Перевести» (56, как раньше; L 48 — в следующем major, NM-07).

**Mining:** только сумма.

**Когда нет:** одна метрика без действий — Stat card; список операций — Transaction; разбивка в полосе — Stacked bar widget.

Классы: `emcd-account --{main|trading|mining}`, `__top`, `__header`, `__label-row`, `__label`, `__info`, `__amount`, `__value`, `__decimals`, `__panel`, `__list`, `__row`, `__row-label`, `__row-value`, `__lock`, `__actions`, `__action-group`, `__action [--primary]`, `__action-label`, `__changes`, `__change`, `__change-value --{success|danger}`, `__change-decimals`, `__footer`, `__transfer`.
