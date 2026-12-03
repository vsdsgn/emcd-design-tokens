# Stacked bar widget

Виджет: итоговая сумма и её разбивка по 2–6 категориям — перенос 1:1 legacy DS Web «bar widget» type=horizont.

**🔴 Deprecated (03.12):** не брать в новые макеты. Доли одного итога — из частей (`docs/patterns.md` §7.10): `Card` + `SectionHeader` (селектор — Button Tertiary + chevron-down) + сумма текстом (Heading) + `StatusBar` с пропорциональными сегментами + `LegendItem`. Код работает как раньше, в разработке — предупреждение `[EMCD DS next-major] StackedBarWidget`; удаление — следующий major (NM-14).

**Состав:** заголовок Label/LG, сумма Display/MD, подпись «Total» Body/MD `text/tertiary`; полоса 16 из сегментов-серий (`data/4 · data/5 · data/8 …`, до 6; ширина — доля `share`, зазор 4, `radius/xs`); легенда — Legend item с маркером Bar тех же серий. Карточка `surface/level-1` + `border/subtle`, `radius/container`, поля 16.

**Когда использовать:** доход по источникам, транзакции по типам — когда важна доля, а не динамика. **Когда нет:** динамика — Chart card; доли статусов парка — Status bar; одно число — Stat card.

**Доступность:** `role=group` с именем; полоса — `role=img` с долями словами.

Классы: `emcd-sbw`, `__top`, `__metric`, `__title`, `__value`, `__caption`, `__track`, `__segment`, `__legend`.
