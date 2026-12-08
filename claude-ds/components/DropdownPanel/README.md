<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Dropdown panel

Панель выпадающего списка выбора: вкладки-категории, «Сбросить всё», поиск и список пунктов Multiselect option; при пустом результате поиска — «Ничего не нашли» с подсказкой.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Dropdown panel»):** Content List · Empty (по умолчанию List). Свойства: Show tabs, Show reset, Show search.

**Когда какой:**
- Content: List — есть результаты, список Multiselect option; Empty — поиск ничего не нашёл: заголовок «Ничего не нашли» и подсказка.
- Show tabs — список делится на категории; Off — категорий нет.
- Show reset — только когда есть выбранные пункты; нет выбранных — Off.
- Show search — поиск всегда над списком; Off — только для списка без поиска (редко: тогда чаще Select с Menu).
- Список ограничен по высоте `size/dropdown-panel/max-height` (320) и прокручивается; шапка и поиск остаются на месте.
- На мобильном панель открывается в Sheet.

**Анатомия:**
- Корень — вертикальный стек, отступ `space/12`, зазор `space/12`, `radius/control`, ширина 480 числом (было 460: вкладки по умолчанию не помещались рядом со «Сбросить всё»).
- Поверхность — слой `overlay surface`, экземпляр _Overlay surface (Kind=Popover): `material/thick/fill` + `material/thick/blur`, обводка `border/subtle` × `border/width/default`, тени `shadow/key` + `shadow/ambient`, `radius/control`.
- `header` (зазор `space/8`): `tabs` — Tabs (зазор `space/20`, линия `border/subtle`) → `reset` — Button «Сбросить всё» (`space/4`, зазор `space/2`, `radius/xs`, min-width `size/button/min`).
- `search` — Input (min-width `size/field/min`) → `list` — Multiselect option (max-height `size/dropdown-panel/max-height`).
- `empty` (Content=Empty; отступ `space/24`, зазор `space/4`): `empty title` — `type/label/lg`, `text/primary`; `empty hint` — `type/label/md`, `text/secondary`.

**Состояния:** нет: неинтерактивный элемент; интерактивны вложенные Tabs, Button, Input, Multiselect option
- Оси State нет: Hover / Pressed / Focus / Disabled — у вложенных Tabs, Button, Input, Multiselect option.
- Content=List — список с галочками у выбранных; Content=Empty — вместо списка заголовок и подсказка по центру, шапка и поиск на месте.

**Поведение и движение:**
- Список прокручивается внутри max-height 320; шапка и поиск не прокручиваются.
- Панель не закрывается при выборе пункта. На мобильном — в Sheet.
- Движение появления — по правилам Menu / _Overlay surface.

**Доступность:**
- `role="dialog"` или `role="listbox"` с `aria-multiselectable`; поиск — `role="searchbox"` с `aria-controls` на список.
- Результат поиска озвучивается («Найдено 5»); Esc закрывает, фокус возвращается на поле.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Tabs, Button, Input, Multiselect option.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

**API будущего кода (имена по правилам Figma → код):** `DropdownPanel` / `DsDropdownPanel` — `content`: list | empty; `showTabs`: boolean = true; `showReset`: boolean = true; `showSearch`: boolean = true.

**Токены (26):** `border/subtle`, `border/width/default`, `font-weight/medium`, `font/family/text`, `material/thick/blur`, `material/thick/fill`, `radius/control`, `radius/xs`, `shadow/ambient`, `shadow/key`, `size/button/min`, `size/dropdown-panel/max-height`, `size/dropdown-panel/width`, `size/field/min`, `space/12`, `space/20`, `space/24`, `space/4`, `space/8`, `surface/padding/sm`, `text/primary`, `text/secondary`, `type/label/lg/line-height`, `type/label/lg/size`, `type/label/md/line-height`, `type/label/md/size`.
