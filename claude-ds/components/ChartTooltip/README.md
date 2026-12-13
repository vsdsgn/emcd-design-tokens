# Chart tooltip

Тултип точки графика (раскладка legacy widget Graph tooltip, 01.12): строки «маркер-полоска — серия — значение», под каждой — единица и сумма в фиате, внизу под разделителем — дата и время. Не подсказка к элементу интерфейса (это Tooltip).

**Оси (как в Figma «🟡 Chart tooltip»):** Rows 1–4 (в коде — длина `rows`), Show date (`showDate`), Show fiat (`showFiat`; `unit`, `fiat` строки), Show more (`showMore`, «+N» — `moreLabel`). Материал `material/thick` + размытие, обводка `border/default`, `radius/sm`, тени; ширина 168–320. Дата и время — body-sm `text-tertiary`; серия — label-sm Medium `text-secondary` с Legend swatch; значение — label-sm Medium `text-primary` по концу строки.

**Правила:** серий больше четырёх — 4 главные и «+N»; значение вне нормы — `tone: 'danger' | 'warning'`. Шрифт — текста: моно только у подписей осей графика (17.11). Дата и серия — одна строка до 200 с многоточием.

**Поведение:** показывает и ставит график: справа от перекрестия, у края — слева или прижат к границе области, курсор не перекрывает. Esc — скрыть.

**Доступность:** `role=status`, `aria-live=polite`; в Chart plot тултип `aria-hidden`, озвучивает сам график (одна живая область). Серия всегда текстом, не только цветом.

Классы: `emcd-chart-tooltip`, `__group`, `__fiat`, `__unit`, `__fiat-value`, `__divider`, `__header`, `__date`, `__time`, `__row`, `__label`, `__series`, `__value [--danger|--warning]`, `__more`.

**Data=No data (08.12, GOAL-7 Q2):** строка `rows[].noData` — значение «—» и ниже «Нет данных» (`noDataText`); маркер серии и дата остаются, ноль показывается числом «0». У любой из 1–4 строк; высота тултипа = Data=Value (ит. 2). Классы: `emcd-chart-tooltip__value--no-data`, `emcd-chart-tooltip__nodata`.
