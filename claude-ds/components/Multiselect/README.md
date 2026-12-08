<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Multiselect

Поле множественного выбора: Select + список Multiselect option в Menu. Выбранное показывается строкой «Выбрано: N» в поле (Count) или чипами под полем (Chips).

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Multiselect»):** Size M · L (по умолчанию M); Label position Above · On border (по умолчанию Above); Display Count · Chips (по умолчанию Count); State Default · Open · Error · Disabled · Hover · Skeleton (по умолчанию Default).

**Когда какой:**
- Label position: Above — подпись над полем; On border — на рамке, как у Input / Select: в форме все поля одного вида (23.11, форма «Площадка — редактирование»).
- Display: Count — мобильные и фильтры (высота поля постоянна, в поле «Выбрано: N»); Chips — формы с редким выбором: чипы под полем, не больше 3 чипов и «+N».
- State: Default — меню закрыто; Hover — указатель над полем; Open — меню открыто, идёт выбор; Error — выбор не прошёл проверку, сообщение вместо подсказки; Disabled — выбор недоступен; Skeleton — данные грузятся.
- Меню остаётся открытым при выборе. Мобильные: список в Sheet с кнопкой «Применить».

**Анатомия:**
- Корень — вертикальный стек, зазор `space/8`: Select (подпись, поле с шевроном, подсказка / ошибка; min-width `size/field/min`) → Menu (только Open) → `selected` (только Chips).
- Menu: строки Multiselect option, отступ `space/8`, зазор `space/4`, `radius/control`, ширина `size/menu/min` … `size/menu/max`; оболочка и обводка — по контракту Menu.
- `selected` — Chip рядами (не помещаются — следующий ряд), зазор `space/8`; Chip: высота `control/height/sm`, `radius/sm`, фон `action/inverse/default` (Disabled — `action/disabled`), max-width `size/chip/max`, крестик удаления.
- Кольцо фокуса, зона нажатия и безопасное поле — у вложенных Select, Multiselect option и Chip.

**Состояния:** Поле ввода: состояние — цветом рамки и сообщения, Hover — слой; Disabled — токены `*/disabled`; Skeleton — загрузка (всё из Select). Строки меню и чипы — по своим контрактам (Multiselect option, Chip)
- Default — Count: «Выбрано: N» `text/primary`; Chips: плейсхолдер `text/tertiary` в поле, чипы выбранного под подсказкой.
- Open — тёмная рамка, без каретки, шеврон вверх; значение `text/primary` (Count), плейсхолдер `text/tertiary` (Chips); под полем Menu, выбранные пункты — с галочкой.
- Error — красная рамка, сообщение об ошибке вместо подсказки; чипы остаются; в Chips плейсхолдер `text/tertiary`.
- Disabled — серая заливка; подпись, значение, подсказка, шеврон (`icon/disabled`) и чипы погашены, у чипов нет крестика.
- Hover и Skeleton — через вложенный Select (State=Hover / Skeleton): Hover — обводка `control/border/hover` и слой; Skeleton — плашка вместо поля.

**Поведение и движение:**
- Меню не закрывается при выборе; закрытие — Esc, нажатие вне меню или «Применить» в Sheet.
- Count: высота поля постоянна при любом числе выбранных. Chips: блок прибавляет ряд, когда чипы не помещаются (раскладка, не текст).
- Рамка — из Select; меню — по правилам Menu.

**Доступность:**
- `role="combobox"`; список — `role="listbox"` с `aria-multiselectable`; пункты — Multiselect option.
- Выбранное озвучивается как «Выбрано: 3»; ↑ / ↓ — по пунктам, Пробел отмечает пункт, Esc закрывает меню.
- Ошибка различается не только цветом — текстом сообщения.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Select, Multiselect option, Chip.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

**API будущего кода (имена по правилам Figma → код):** `Multiselect` / `DsMultiselect` — `size`: m | l; `labelPosition`: above | on-border; `display`: count | chips; `error`: boolean; `disabled`: boolean; `skeleton`: boolean.

**Токены (14):** `action/inverse/default`, `border/width/default`, `control/border/default`, `control/border/disabled`, `control/height/sm`, `control/segment`, `radius/control`, `radius/control-sm`, `size/chip/max`, `size/field/min`, `size/menu/max`, `size/menu/min`, `space/4`, `space/8`.
