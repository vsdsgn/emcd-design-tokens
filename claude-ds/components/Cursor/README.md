# Cursor

Курсоры Web — 1:1 из legacy DS Web «Cursor» (Figma «🟠 Cursor»: Type Pointer · Arrow · Grabbed). Компонент для макетов; в коде — только системные CSS-курсоры (цвета ОС, от темы не зависят).

**Классы:** `emcd-cursor-pointer` — кликабельная область (`cursor: pointer`); `emcd-cursor-arrow` — обычная (`default`); `emcd-cursor-grab` — можно перетащить (`grab`, при нажатии — `grabbing`); `emcd-cursor-grabbed` — тянем (`grabbing`).

**Когда нет:** App и Mobile web — касание, курсора нет. Компоненты DS ставят курсор сами (кнопки, строки, ячейки) — классы нужны для своих областей продукта.

React / Vue-компонента нет.
