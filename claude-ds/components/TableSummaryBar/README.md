# Table summary bar

Итог под таблицей объектов со статусами — перенос 1:1 по составу Мониторинга «Главная» («Всего устройств 120 · Сбой 2 · Риск 3 · Норма — · Выкл 12»). 🟠 draft: в макеты не брать.

**Состав:** слева подпись Label/MD `text-tertiary` + число Label/MD `text-primary`; справа Legend item с маркером Bar статусного цвета и значением (нет значения — «—»). Карточка `surface-level-1` + `border-subtle`, `radius-md`, поля 16 · 20.

**Когда:** под таблицей или списком объектов со статусами на всю её ширину (Мониторинг: устройства, площадки). **Когда нет:** доли статусов полосой — Status bar; сумма с разбивкой — Stacked bar widget; итог одной колонки — строка таблицы.

**Длинный текст:** статусы переносятся на следующую строку, как раньше; `maxStatuses` (03.12) прячет лишние в «+N» (Figma Show more / More). «Всё умещается»: строка без переноса, подпись ≤ 96 «…», зазор статусов 12. Сейчас — по согласию: класс `emcd-fit` на `<html>` или контейнере; без него текст переносится, как раньше. По умолчанию — в следующем major (`docs/migration/next-major.md`, NM-08).

**Код:** React `TableSummaryBar` (`label`, `total`, `statuses: [{ tone, label, value }]`, `showStatuses`, `maxStatuses`, `showMore`, `more`, `moreLabel`), Vue `DsTableSummaryBar`.

Классы: `emcd-tsb`, `__total`, `__label`, `__value`, `__statuses`, `__more`.
