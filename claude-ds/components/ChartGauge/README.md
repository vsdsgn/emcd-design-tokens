# Chart gauge

Полукольцо: распределение одного множества по 2–5 статусам с итогом в центре (Segments) или одно значение на шкале с порогами (Value, как legacy bar widget circle).

**Оси (как в Figma «🟠 Chart gauge»):** Type Segments · Value × State Default · Empty; Value, Caption, Show legend.

**Segments:** сегменты `status/…/solid`, линия 16, скруглённые концы, зазор 10°; длина — доля от суммы, но не меньше 8 % дуги; порядок — от плохого к хорошему (Сбой → Риск → Норма → Выкл). Центр — итог Heading/XL и подпись Body/MD `text/secondary`. Легенда — Legend item с маркером Bar и значением, 2 колонки (`showLegend`); клик по пункту — `onSegment` (фильтр списка ниже).

**Value:** трек `control/track`, дуга статуса (`percent` 0–100, `tone`), значение Display/MD цвета статуса, Badge S (`badge`), пороги Body/SM `text/tertiary` (`scale` — [min, t1, t2, max]).

**Empty:** серая дуга, «—», «Нет данных», значения легенды 0.

**Сборка:** внутри Chart card (Top — заголовок блока, Content — Chart gauge). Ширина 306 по умолчанию, дуга растягивается.

**Когда нет:** Динамика во времени — Chart plot; одна доля — Progress; больше 5 категорий — строки List item или Chart plot Type=Stacked bars; доли статусов строкой — Status bar.

**Доступность:** Segments — `role=group` с именем (Caption), значения — в легенде словами; Value — `role=img` с именем «подпись, значение, статус».

Классы: `emcd-gauge [--value] [--{success|warning|danger|neutral}] [--empty]`, `__arc`, `__svg`, `__track [--round]`, `__segment --{tone}`, `__value-arc`, `__center`, `__total`, `__caption`, `__number`, `__tick --{min|max|t1|t2}`, `__legend`.

**Перегрузка и пустое состояние (08.12, GOAL-7 Q2; E-499):** Type=Value при `percent > 100` или `state="overload"` — полная дуга `status/danger/solid` и Badge «Перегрузка 112 %». В `state="empty"` значения легенды — «—», не «0»: нет данных — не ноль; известный ноль (`count: 0`) показывается «0».

**Перегрузка у Type=Segments (08.12, ит. 2; Figma 3400:5703):** `state="overload"` или `percent > 100` — итог `text/danger` и под подписью Badge Danger «Перегрузка 112 %» (`badge` — свой текст; без `percent` — одно слово «Перегрузка», число не выдумывается); сегменты и легенда — как в Default, высота набора та же (центр растёт вверх). Класс: `emcd-gauge--overload` (без `--value`).
