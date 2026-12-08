# Sparkline (draft, 23.11)

Мини-график тренда без осей и сетки — в строке таблицы (B2B Coins, хешрейт по монетам), в плитке, в List item. Типы — все виды Chart plot. Декоративный рядом с числом — `aria-hidden`; если несёт смысл — передайте `label` («Хешрейт за 7 дней: рост на 12 %»).

```jsx
<Sparkline type="line" data={[3, 5, 4, 7, 6, 9]} />
<Sparkline type="stacked-bars" series={[{ data: [1, 2, 3] }, { data: [2, 1, 2] }]} width={96} label="Доход за неделю" />
```

**Отрицательные значения и пропуски (08.12, GOAL-7 Q2; ит. 2 — у составных типов):** как у Chart plot — отрицательные дают линию нуля (столбцы и области от нуля), пропуск (`null`) — разрыв и полоса `border/subtle`, не ноль; ноль — значение. В Figma: Negative — Line, Bars, Area, Line + Bars, Multi-line, Dual area (у Stacked bars нет: стопка — части целого), Gaps — все семь типов. Превью собирается из кода: `node scripts/preview-sparkline.mjs`.
