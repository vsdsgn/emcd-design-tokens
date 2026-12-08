# Stat strip

2–4 связанных показателя в одной карточке — перенос 1:1 по составу WL B2C «Статистика» («Время начислений · Уже добыто · Начислим за сегодня | Сумма к выплате»). 🟠 draft: в макеты не брать.

**Состав:** показатели на равной ширине: подпись Label/LG `text-secondary`, значение Heading/LG, подпись под ним Label/MD `text-tertiary` (≈ фиат, пояснение); Divider Vertical перед итоговым (последним) показателем. Карточка `surface-level-1` + `border-subtle`, `radius-md`, поля 28, зазор 20; внутри показателя 8 и 2.

**Когда:** Сводка дохода / начислений / к выплате над графиком или таблицей; хешрейт и реджекты в App; мощность и устройства в Мониторинге.

**Layout (03.12, решение «ок, пробуем»):** `row` — Web (по умолчанию, вид выше); `stack` — Compact, мобильный веб основного майнинга: ячейки столбиком, итог последним за горизонтальной линией (подпись Label/MD, зазоры 12 · 4, поля 20, `radius-container`); `hero` — Compact, App: `stats[0]` — крупное значение по центру (Label/SM `text-tertiary` + Display/MD), линия, ниже 2 ячейки через Divider Vertical (Label/SM + Label/MD Bold). Layout — по вьюпорту.

**Шапка:** `showHeader` (по умолчанию выкл) + `title` (Heading/MD) + `headerTrailing` — ровно один элемент: селектор (Button Tertiary + chevron-down), Button или Segmented.

**Код:** React `StatStrip` (`stats: [{ label, value, caption }]`, `showCaptions`, `showDivider`, `layout`, `showHeader`, `title`, `headerTrailing`, `label` — имя группы), Vue `DsStatStrip` (слот `#header-trailing`). Без `layout` и шапки — прежняя разметка. Узко (< 600) — Row в колонку.

Классы: `emcd-stat-strip`, `--row` / `--stack` / `--hero`, `--header`, `__header`, `__title`, `__trailing`, `__hero`, `__hero-label`, `__hero-value`, `__hero-divider`, `__stats`, `__stat`, `__label`, `__body`, `__value`, `__caption`, `__divider`.

**03.12 (1:1 источников):** Stack по умолчанию — 3 ячейки одной валюты («Добыто за 20.09», «Прогноз на сегодня» ⓘ, итог «Сумма к выплате» за Divider); ⓘ — `stats[i].info` (текст тултипа, иконка сразу после подписи; Figma Show info, Off по умолчанию); Hero — без подписей под значениями (как App): `caption` в `layout="hero"` не выводится.

**Состояния данных (08.12, GOAL-7 Q2):** `state="no-data"` — значения «—», подпись «Нет данных»; `state="stale"` — значения `text/secondary` и одна отметка давности (часы + `updated`, «5 мин назад») в строке подписи у дальнего края; высота карточки = Default во всех `layout` (ит. 2, E-544): `row` — отметка колонкой за показателями (`emcd-stat-strip__stats-row`; показатели уже на её ширину + `space/20`), `stack` — в строке первой подписи (`emcd-stat-strip__label-line`), `hero` — в строке подписи главного значения (`emcd-stat-strip__hero-line`; подпись по центру, тесно — сжимается подпись, отметка не усекается). Без `updated` отметки нет. Больше четырёх показателей не показывается — в разработке предупреждение. Классы: `emcd-stat-strip--no-data`, `emcd-stat-strip--stale`, `emcd-stat-strip__updated`.
