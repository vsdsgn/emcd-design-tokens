# Table cell

Ячейка таблицы: выравнивание, отступы, состояние и содержимое — две строки текста или атом DS.

**Оси (как в Figma «🟡 Table cell»):** Align Start · End × State Default · Skeleton · Disabled; слот Content. Поля 12, min-width 80; по умолчанию `primary` (label-md 14 Medium `text-primary`, 19.11 — как Amount M) + `secondary` (`text-secondary`), в Start одна строка с многоточием, в End перенос без усечения.

**Правила:** одна колонка — одно выравнивание и один тип содержимого; End — числа и суммы (Amount не усекается); действия строки — последней колонкой. Своих вёрсток в слоте нет — только атомы DS.

**Доступность:** `td`; обрезанный текст — в `title`.

Классы: `emcd-td [emcd-td--end] [emcd-td--skeleton] [emcd-td--disabled]`, `emcd-td__content`, `__primary`, `__secondary`, `__bone`.

**Состояния данных (08.12, GOAL-7 Q2):** `state="no-data"` — «—» (пустая ячейка без «—» запрещена: не отличить от загрузки и от нуля); `state="stale"` — значение `text/secondary`, вторая строка — часы и давность (`updated`). Классы: `emcd-td--no-data`, `emcd-td--stale`, `emcd-data-age`.


R-DAT-04 / E-495: в числовых колонках End primary и secondary переносятся без многоточия; примитивный текст в слоте End также переносится. Строка растёт при 200 % текста. Start сохраняет усечение текстовых подписей. Для неразрывного атома в слоте (например, Amount) продукт задаёт достаточную ширину колонки / Table minWidth.
