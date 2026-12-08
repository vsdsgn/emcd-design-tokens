<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Radio card

Выбираемая карточка: радио, подпись и необязательные детали, которые раскрываются у выбранной. Нажимается вся карточка.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Radio card»):** Status Off · On (по умолчанию Off); State Default · Hover · Disabled · Pressed (по умолчанию Default). Свойства: Label, Details, Show details.

**Когда какой:**
- Status: Off — не выбрана; On — выбрана: обводка `border/accent`, детали показаны. В группе выбрана одна.
- State: Default | Hover | Disabled | Pressed — по модели плашки; Disabled — нажатие недоступно.
- Show details — включено у выбранной карточки (Status = On); у невыбранных выключается.
- У карточек одной группы одинаковая ширина.

**Анатомия:**
- Корень: подложка `surface/next` (на уровень выше подложки, 15.11), `radius/surface`, отступы `space/16`, обводка `border/subtle` (Off) | `border/accent` (On) толщиной `border/width/default`; колонка `header` → `details` через `space/8`.
- `header` — Radio (круг, у первой строки подписи) + `label` (`type/label/lg`, Medium, `text/primary`) через `space/12`; `details` — пояснение (`type/label/md`, Medium, `text/secondary`), несколько строк.
- Служебные: `state layer` (`state/layer`, `radius/surface`), `focus ring` вокруг карточки (`radius/focus-ring-surface`), `hit area · web` / `hit area · app` на всю карточку, `safe area · outer`.

**Состояния:** Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`
- Default — подложка `surface/next`; Off — обводка `border/subtle`, On — `border/accent` и радио с точкой.
- Hover / Pressed — только слой `state/layer` (`state/hover` / `state/pressed`) поверх карточки; обводка и текст не меняются.
- Disabled — подпись и детали `text/disabled`, радио погашено, нажатие недоступно; у On обводка `control/border/disabled`.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо — вокруг всей карточки.

**Поведение и движение:**
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Выбранная карточка показывает детали; у невыбранных детали скрыты.
- Нажимается вся карточка. Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

**Доступность:**
- `role="radiogroup"` на группе карточек, у карточки `role="radio"` и `aria-checked`.
- Стрелки меняют выбор, Tab входит в группу один раз.
- Детали связаны с карточкой через `aria-describedby`.
- Выбор виден не только цветом обводки: точка в радио.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

**API будущего кода (имена по правилам Figma → код):** `RadioCard` / `DsRadioCard` — `status`: boolean; `label`: string или слот; `details`: string или слот; `showDetails`: boolean = true; `disabled`: boolean.

**Токены (31):** `border/accent`, `border/focus-ring`, `border/subtle`, `border/width/default`, `border/width/focus-ring`, `control/border/disabled`, `control/safe-margin`, `font-weight/medium`, `font/family/text`, `radius/container`, `radius/focus-ring-lg`, `size/card/min`, `size/field/max`, `space/12`, `space/8`, `state/hover`, `state/layer`, `state/pressed`, `status/danger/solid`, `status/success/solid`, `surface/next`, `surface/padding/md`, `text/disabled`, `text/primary`, `text/secondary`, `touch/is-coarse`, `touch/is-fine`, `type/label/lg/line-height`, `type/label/lg/size`, `type/label/md/line-height`, `type/label/md/size`.
