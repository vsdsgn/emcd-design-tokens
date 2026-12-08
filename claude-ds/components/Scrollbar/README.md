<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Scrollbar

Полоса прокрутки для своих скролл-контейнеров: выпадающие списки, панели, таблицы. Источник — legacy DS Web «Scrollbar» и сырой «Scroll» 4 px в продуктах.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Scrollbar»):** Orientation Vertical · Horizontal (по умолчанию Vertical); State Default · Hover · Dragging (по умолчанию Default).

**Когда какой:**
- Orientation: Vertical — у правого (в RTL — левого) края контейнера; Horizontal — у нижнего.
- State — не выбирается в макете, отражает взаимодействие: Default — покой, Hover — указатель над областью, Dragging — перетаскивание ползунка.
- Длина ползунка — доля видимого содержимого, не меньше 48.

**Анатомия:**
- Корень — область `size/scrollbar` (12); в Hover / Dragging — дорожка `action/secondary/default`, `radius/chip`.
- `thumb` — ползунок: Default — `size/track/sm` (4), `scrollbar/thumb`; Hover — `size/track/md` (8), `scrollbar/thumb-hover`; Dragging — `size/track/md`, `scrollbar/thumb-hover`.
- `state layer` — `state/layer` × `state/hover`, `radius/chip`.

**Состояния:** Плашка: слой `state/layer` × `state/hover` на дорожке; свои состояния Default / Hover / Dragging, Disabled и фокуса нет
- Default — тонкий ползунок 4, дорожки нет; виден при прокрутке и наведении, затем гаснет.
- Hover — ползунок 8 `scrollbar/thumb-hover` и дорожка.
- Dragging — ползунок 8 `scrollbar/thumb-hover` и дорожка. Дорожка — подсказка, носитель — ползунок: в Dark на L0 дорожка слабая, это допустимо (стенд и решение 15.11).

**Поведение и движение:**
- Появляется при прокрутке и наведении, затем гаснет.
- Наведение / перетаскивание: ползунок 4 → 8, появляется дорожка.
- В коде: `scrollbar-width: thin`, `scrollbar-color` из токенов, кастом — через `::-webkit-scrollbar`.

**Доступность:**
- Прокрутка доступна колёсиком, клавишами и тачем — скроллбар не единственный способ.
- Своей роли и фокуса нет: это оформление прокрутки контейнера.

**Платформы:**
- Только Web с указателем. Mobile web, iOS, Android — системный оверлей-скроллбар, компонент не используется.

**API будущего кода (имена по правилам Figma → код):** `Scrollbar` / `DsScrollbar` — `orientation`: vertical | horizontal.

**Токены (10):** `action/secondary/default`, `radius/chip`, `radius/xs`, `scrollbar/thumb`, `scrollbar/thumb-hover`, `size/scrollbar`, `size/track/md`, `size/track/sm`, `state/hover`, `state/layer`.
