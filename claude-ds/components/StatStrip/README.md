# Stat strip

2–4 связанных показателя в одной карточке — перенос 1:1 по составу WL B2C «Статистика» («Время начислений · Уже добыто · Начислим за сегодня | Сумма к выплате»). 🟠 draft: в макеты не брать.

**Состав:** показатели на равной ширине: подпись Label/LG `text-secondary`, значение Heading/LG, подпись под ним Label/MD `text-tertiary` (≈ фиат, пояснение); Divider Vertical перед итоговым (последним) показателем. Карточка `surface-level-1` + `border-subtle`, `radius-md`, поля 28, зазор 20; внутри показателя 8 и 2.

**Когда:** сводка 2–4 чисел над графиком или таблицей (доход, начисления, к выплате; мощность и устройства). **Когда нет:** отдельные плитки — Stat card в ряд; одно число с действием — Stat card / Account widget; статусы со счётчиками — Table summary bar / Status bar.

**Layout (03.12, решение «ок, пробуем»):** `row` — Web (по умолчанию, вид выше); `stack` — Compact, мобильный веб основного майнинга: ячейки столбиком, итог последним за горизонтальной линией (подпись Label/MD, зазоры 12 · 4, поля 20, `radius-container`); `hero` — Compact, App: `stats[0]` — крупное значение по центру (Label/SM `text-tertiary` + Display/MD), линия, ниже 2 ячейки через Divider Vertical (Label/SM + Label/MD Bold). Layout — по вьюпорту.

**Шапка:** `showHeader` (по умолчанию выкл) + `title` (Heading/MD) + `headerTrailing` — ровно один элемент: селектор (Button Tertiary + chevron-down), Button или Segmented.

**Код:** React `StatStrip` (`stats: [{ label, value, caption }]`, `showCaptions`, `showDivider`, `layout`, `showHeader`, `title`, `headerTrailing`, `label` — имя группы), Vue `DsStatStrip` (слот `#header-trailing`). Без `layout` и шапки — прежняя разметка. Узко (< 600) — Row в колонку.

Классы: `emcd-stat-strip`, `--row` / `--stack` / `--hero`, `--header`, `__header`, `__title`, `__trailing`, `__hero`, `__hero-label`, `__hero-value`, `__hero-divider`, `__stats`, `__stat`, `__label`, `__body`, `__value`, `__caption`, `__divider`.

**03.12 (1:1 источников):** Stack по умолчанию — 3 ячейки одной валюты («Добыто за 20.09», «Прогноз на сегодня» ⓘ, итог «Сумма к выплате» за Divider); ⓘ — `stats[i].info` (текст тултипа, иконка сразу после подписи; Figma Show info, Off по умолчанию); Hero — без подписей под значениями (как App): `caption` в `layout="hero"` не выводится.
