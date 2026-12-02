# Stacked bar widget

Виджет: итоговая сумма и её разбивка по 2–6 категориям — перенос 1:1 legacy DS Web «bar widget» type=horizont.

**Состав:** заголовок Label/LG, сумма Display/MD, подпись «Total» Body/MD `text/tertiary`; полоса 16 из сегментов-серий (`data/4 · data/5 · data/8 …`, до 6; ширина — доля `share`, зазор 4, `radius/xs`); легенда — Legend item с маркером Bar тех же серий. Карточка `surface/level-1` + `border/subtle`, `radius/container`, поля 16.

**Когда использовать:** доход по источникам, транзакции по типам — когда важна доля, а не динамика. **Когда нет:** динамика — Chart card; доли статусов парка — Status bar; одно число — Stat card.

**Доступность:** `role=group` с именем; полоса — `role=img` с долями словами.

Классы: `emcd-sbw`, `__top`, `__metric`, `__title`, `__value`, `__caption`, `__track`, `__segment`, `__legend`.
