# Table

Таблица Web — паттерн, не набор Figma (patterns.md 3.5): шапка Table header cell + строки Table row. `columns` + `rows` или свои строки в `children`.

**Колонки:** `{ key, label, align, sortable, width, render(row) }`; ширины — `col width`, таблица на ширину карточки, не помещается — прокрутка обёртки. **Сортировка:** `sort` / `onSort` (`{ key, dir }`) — состояние заголовков; данные сортирует продукт.

**Правила:** действия строки — последней колонкой (Icon button Tertiary S); загрузка — `skeletonRows`; пустой результат — Empty state у продукта.

**Доступность:** `table` с `aria-label` или `caption`; заголовки — `th scope=col` + `aria-sort`.

Классы: `emcd-table-wrap`, `emcd-table`, `emcd-table__head`, `emcd-table__caption`. Набора в Figma нет (паттерн из beta-наборов Table header cell + Table row): статус в Claude DS — beta (08.12, E-469).


Q6 (08.12.2026): правила пагинации, прокрутки, формы, направления значений и композиции — `packages/README.md`, разделы Q6.
