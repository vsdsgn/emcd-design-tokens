# Period grid · Time picker wheel

Сетка месяцев / кварталов / лет и колесо времени — 1:1 из legacy DS Web «Period grid», «Period grid item», «Time picker wheel» (цвета — токены DS 2.0). Для выбора периода в Date range panel.

**Оси (как в Figma «🟠 Period grid»):** Period grid · Desktop / Mobile (ячейка Default · Left · Center · Right — края диапазона); Period grid item · Desktop / Mobile — State Default · Hover · Selected · Today · Disable · Empty.

**Ячейка:** Desktop — 36 в 40, Label/MD, `radius/sm`; Mobile — 42 в 48, Label/LG, радиус 10. Hover — `control/track`; Selected — `text/primary` с текстом `surface/level-0`; Today — обводка `border/accent`; Disable — `text/disabled`. Диапазон (`mode="range"`) — подложка `surface/level-1`, края 12.

**Time picker wheel:** 88 × 172, `surface/level-2` + `border/subtle`, радиус 12; две колонки (часы, минуты), пункт 36 × 28, выбранный — как Selected; края колонок гаснут, прокрутка с привязкой.

**Когда нет:** выбор дня — Calendar.

Классы: `emcd-period-grid [--mobile]`, `__row`, `__cell [--left|--center|--right|--single]`; пункт — `emcd-period-item [--selected] [--today]`; колесо — `emcd-time-wheel`, `__col`, `__item`, `__sep`.
