# Legend swatch

> 22.11: в Figma набор «Marker» (Legend swatch и `_Dot` слиты): Legend swatch = Shape Dot · Line × Color=Series 1–8 × Size=L; точки статуса — Shape=Dot × Color=Success…Neutral × Size S 6 / M 8. Код — `LegendSwatch` (серии) и точка внутри Status / Chip / Tab.

Маркер серии графика или статуса: точка, вертикальная полоска (Bar, легенда и тултип, как legacy) или отрезок линии.

**По умолчанию в коде:** Bar · серия 1 · поле 12 (как legacy). **Следующий major (NM-02):** умолчание = Figma Marker — Dot · Success · M (точка 8 `status/success/solid`); без `marker` / `series` / `size` в разработке — предупреждение. Для легенды и тултипа графика задавать явно: `marker="bar" series={n} size="l"` (так делают Legend item и Chart tooltip). `docs/migration/next-major.md`.

**Оси (как в Figma «🟡 Legend swatch»):** Marker Dot · Line × Series 1–8. 12 × 12 (`size/legend-swatch`); Series 1 — `border/accent` (основная серия — бренд, 17.11), 2–8 — `data/2…8`; линии серий 5–8 — пунктир (5 — 4/2, 6 — 2/2, 7 — 6/2/2/2, 8 — 1/2).

**Размер:** `size` s 6 · m 8 · l 12 (`size/legend-swatch`, поле легенды; точка внутри — 8). Без `size` — как раньше: поле 12, с `tone` — 8.

**Правила:** Bar (`marker="bar"`, 2 × 12) — легенда и тултип графика; Dot — точки на столбцах и областях; Line — линии; `tone` (success · warning · danger · info · neutral) — статусный цвет (легенда Chart gauge, Status bar), без series — серия 1; цвет — тот же, что у серии на Chart plot. Не больше 8 серий.

**Доступность:** декоративен (`aria-hidden`), название серии — текстом рядом (Legend item).

Классы: `emcd-legend-swatch emcd-legend-swatch--size-{s|m|l} emcd-legend-swatch--s{1–8} [emcd-legend-swatch--line|--bar] [emcd-legend-swatch--{success|warning|danger|info|neutral}]`, `emcd-legend-swatch__dot`.
