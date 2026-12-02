# Stat strip

2–4 связанных показателя в одной карточке — перенос 1:1 по составу WL B2C «Статистика» («Время начислений · Уже добыто · Начислим за сегодня | Сумма к выплате»). 🟠 draft: в макеты не брать.

**Состав:** показатели на равной ширине: подпись Label/LG `text-secondary`, значение Heading/LG, подпись под ним Label/MD `text-tertiary` (≈ фиат, пояснение); Divider Vertical перед итоговым (последним) показателем. Карточка `surface-level-1` + `border-subtle`, `radius-md`, поля 28, зазор 20; внутри показателя 8 и 2.

**Когда:** сводка 2–4 чисел над графиком или таблицей (доход, начисления, к выплате; мощность и устройства). **Когда нет:** отдельные плитки — Stat card в ряд; одно число с действием — Stat card / Account widget; статусы со счётчиками — Table summary bar / Status bar.

**Код:** React `StatStrip` (`stats: [{ label, value, caption }]`, `showCaptions`, `showDivider`, `label` — имя группы), Vue `DsStatStrip`. Узко (< 600) — показатели в колонку.

Классы: `emcd-stat-strip`, `__stat`, `__label`, `__body`, `__value`, `__caption`, `__divider`.
