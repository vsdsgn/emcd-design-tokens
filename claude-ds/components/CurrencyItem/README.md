# Currency item

Строка одной монеты — основной майнинг (03.12): Web App «Дашборд» (блок курсов), «Начисления и выплаты» (список курсов, группы монет PPS+ / PPLNS), App «Все счета» и лента тикеров.

**Оси:** `layout` — `row` (строка списка: монета 32, тикер Label/LG + название Body/SM, справа значение и под ним изменение / ≈ фиат; min `size/card/min` 280) | `inline` (в одну строку: монета 24, зазор 8; тикер ≤ 96, название ≤ 120, «…»). `trailing` — `rate` (`value` + `change`: Badge Subtle S, тон по знаку: «+» success, «−» danger, иначе neutral; `changeTone` — явно) | `balance` (`value` + `caption` ≈ фиат).

**Свойства:** `coin`, `ticker` (по умолчанию `coin` заглавными), `name` + `showName` (по умолчанию вкл), `value`, `change` / `caption`.

**Без `layout`** — прежний вид Geometria (монета 40, название, число Heading/XL) до следующего major (NM-10, `docs/migration/next-major.md`).

**Когда нет:** таблица активов — Table row; история — Transaction; метрика без монеты — Stat card / Chart metric; выбор монеты — Select.

Классы: `emcd-currency-item`, `--row`, `--inline`, `__lead`, `__text`, `__ticker`, `__name`, `__trailing`, `__value`, `__change`, `__caption` (прежние: `__title`).
