<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Accordion

Вопрос или раздел, который раскрывается по нажатию на заголовок (FAQ, условия, детали расчёта). Контент — слот. Основа — legacy `baseAccordion --1.5`: пункт 64 (L), текст 16, круглый шеврон 24, разделитель.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Accordion»):** Size M · L (по умолчанию M); Open Off · On (по умолчанию Off); State Default · Hover · Skeleton · Disabled · Pressed (по умолчанию Default). Свойства: Label, Divider, Content.

**Когда какой:**
- Size: M — Compact (App и Mobile web, legacy mobile adaptive; по умолчанию); L — Web. В одном списке — один размер.
- Open: Off — свёрнут (шеврон вниз); On — раскрыт (шеврон вверх). Несколько пунктов могут быть открыты одновременно; первый открыт по умолчанию только в FAQ.
- State: Skeleton — пока грузится список; Disabled — пункт недоступен.
- Заголовок `Label` — одна-две строки, шеврон всегда в конце строки. Content — слот: абзац `text` или своё содержимое.
- Divider — разделитель под пунктом, по умолчанию On.

**Анатомия:**
- Корень (ширина 400 числом): `header` (`label` + `chevron`; отступы `space/12` / `space/20`, зазор `space/4`, `radius/inner`) + `Content` (слот, по умолчанию `text`, `text/secondary`; отступы `space/12` / `space/20`, зазор `space/8`) + `divider` (`border/subtle`).
- `chevron` — круг 24 `status/neutral/subtle`, `radius/chip`, внутри иконка шеврона.
- L — `label` `type/label/lg`, `text` `type/body/md`; M — `type/label/md` и `type/body/sm`. Вложены только иконки шеврона.
- Служебные — на `header` (цель — заголовок, не весь раскрытый пункт; `header` без clip): `state layer` (`radius/inner`), `focus ring`, зоны `hit area · web` / `hit area · app`, `safe area · outer`. `skeleton` — полоса `skeleton/base`, `radius/chip`.

**Состояния:** Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled` (только на `header`); Skeleton — загрузка
- Default, Hover, Skeleton, Disabled, Pressed. Hover / Pressed — слой `state/hover` / `state/pressed` на `header`, `label` и шеврон с полем `space/12` от края слоя; Disabled — `label` и `text` — `text/disabled`; Skeleton — полоса `skeleton/base` вместо заголовка (высотой строки текста), контента нет, высота как у Default (отступы `header` те же).
- Каждое состояние × Open Off | On × Size M | L = 20 вариантов. Skeleton при Open Off и On одинаков: грузится список, контент не показывается (решение 15.11).
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо — вокруг `header`.

**Поведение и движение:**
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Раскрытие: высота + прозрачность контента, 320 мс; сворачивание — 200 мс; `motion/duration/enter`, `motion/easing/standard`. Шеврон поворачивается на 180° за то же время.
- «Уменьшить движение»: без анимации высоты.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`. Зона — только на `header`; контент не нажимается.

**Доступность:**
- Заголовок — `<button>` с `aria-expanded` и `aria-controls` → панель контента; Enter / Пробел — раскрыть или свернуть.
- Disabled — `aria-disabled`; Skeleton — `aria-busy` у списка.
- Шеврон декоративен (`aria-hidden`): состояние передаёт `aria-expanded`.

**Платформы:**
- Размер не зависит от режима Platform: Web — L, Compact (App и Mobile web) — M; цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

**API будущего кода (имена по правилам Figma → код):** `Accordion` / `DsAccordion` — `size`: m | l; `open`: boolean; `label`: string или слот; `divider`: boolean = true; `content`: string или слот; `skeleton`: boolean; `disabled`: boolean.

**Токены (36):** `border/focus-ring`, `border/subtle`, `border/width/default`, `border/width/focus-ring`, `control/safe-margin`, `font-weight/medium`, `font-weight/regular`, `font/family/text`, `icon/size/sm`, `radius/2xs`, `radius/chip`, `radius/inner`, `size/card/min`, `skeleton/base`, `space/12`, `space/20`, `space/4`, `space/8`, `state/hover`, `state/layer`, `state/pressed`, `status/danger/solid`, `status/success/solid`, `text/disabled`, `text/primary`, `text/secondary`, `touch/is-coarse`, `touch/is-fine`, `type/body/md/line-height`, `type/body/md/size`, `type/body/sm/line-height`, `type/body/sm/size`, `type/label/lg/line-height`, `type/label/lg/size`, `type/label/md/line-height`, `type/label/md/size`.
