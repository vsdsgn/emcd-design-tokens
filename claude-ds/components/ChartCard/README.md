# Chart card

Виджет графика: шапка (заголовок, значение, мини-табы) или показатели + период, график, легенда.

**Состав (как в Figma «🟡 Chart card»):** Top — Chart metric × 1–3 и период — ряд Chip (выбранный — белый), в конце Top — легенда над графиком (Legend item; две серии на двух осях — по краям); Content — Chart plot; Bottom — итог за период (Show bottom). Подложка `surface/next`, обводка `border-subtle`, `radius/container`, поля 28, зазор 16, min-width 280.

**Шапка (01.12, как legacy .stat card / bar widget):** `title` — Label/LG, `value` — Display/MD (28 Compact · 40 Web), `caption` — Body/MD `text/secondary`, под ними `tabs` — Tabs S (`tab`, `onTabChange`). `metrics` + `periods` — когда показателей несколько.

**Правила:** одна карточка — один график; период — всегда Chip (Web S справа, Compact M на всю ширину равными долями), не Segmented; Skeleton / Empty и hover (Chart crosshair + Chart tooltip) — у Chart plot: карточка пропускает указатель и фокус, тултип не обрезается. Легенда — над графиком в конце Top (контракт 19.11, по продукту Web App и App), единицы в подписях («Хешрейт, TH/s»); Bottom — только итог за период. Длинный текст: итог — до 200 «…», как раньше. «Всё умещается» (03.12): подписи — одна строка «…»; значение и итог — числа, одна строка без усечения (K / M и знаки после запятой — до передачи), место даёт min ширины карточки 280. Сейчас — по согласию: класс `emcd-fit` на `<html>` или контейнере; без него текст переносится, как раньше. По умолчанию — в следующем major (`docs/migration/next-major.md`, NM-08).

**Доступность:** `section` `role=group` с именем; период — группа Chip с `aria-pressed`.

Классы: `emcd-chart-card`, `__head` (Top целиком), `__stat`, `__title`, `__value`, `__caption`, `__tabs`, `__top`, `__metrics`, `__periods [--m]`, `__content`, `__bottom`, `__sum`; легенда — `emcd-legend emcd-chart-card__legend`.
