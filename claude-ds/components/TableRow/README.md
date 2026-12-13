# Table row

Строка таблицы Web из Table cell, разделитель снизу `border-subtle`.

**Оси (как в Figma «🟡 Table row»):** Density Compact 48 · Regular 64 × Selected × State Default · Hover · Pressed. Selected — `accent/subtle`; без своих боковых полей.

**Правила:** в таблице одна плотность; Hover — только если строка открывает детали (`onClick`). На Compact — List item / Transaction.

**Доступность:** `tr`; кликабельная — `tabIndex=0`, Enter открывает детали; фокус — внутреннее кольцо.

Классы: `emcd-tr [emcd-tr--regular] [emcd-tr--selected] [emcd-tr--interactive]`.

**Вложенные действия (08.12, E-493):** строка с `onClick` нажимается целиком; клик и Enter на кнопке, ссылке, поле или узле с `data-row-action` внутри строки строку не открывают — у вложенного действия своя зона.


R-DAT-04 / E-495: плотность 48 / 64 задаёт минимальную высоту. Длинные числовые значения в End увеличивают высоту строки, включая 200 % текста; текстовые Start сохраняют многоточие.
