<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Input amount

Поле суммы для пополнения, вывода, обмена и депозита: подпись с иконкой info, баланс и «Макс», сумма крупно, описание лимитов, выбор монеты (вложенный `Button` Secondary M: монета слева, chevron-down справа → `Menu`; 08.12, E-468 — было Select compact, deprecated). Ошибка — рамка `control/border/error` и сообщение снизу.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Input amount»):** State Default · Focus · Error · Disabled · Hover · Skeleton · Filled (по умолчанию Default). Свойства: Label, Value, Description, Balance, Info icon, Show balance, Message, Show currency, Info focus ring.

**Когда какой:**
- State: Default — суммы нет, плейсхолдер (`text/tertiary`); Hover — указатель над полем; Focus — идёт ввод; Filled — сумма введена (`text/primary`); Error — сумма не прошла проверку (рамка, красное описание и сообщение снизу); Disabled — ввод недоступен; Skeleton — данные грузятся. Как у семьи полей: Filled — значение State, не ось (7 вариантов).
- «Макс» подставляет доступную сумму с учётом комиссии.
- Сумма — Numeric в коде, разделители тысяч пробелом; ввод десятичных — по точности монеты.

**Анатомия:**
- Корень: подложка `control/surface/default`, рамка `control/border/*`, `radius/control`, отступы `space/20`, зазор `space/16`; min-width `size/field/min` (160).
- `header` (`space/12`): `label` (`label text` + иконка info, Info icon) и `balance` (`balance value` + `max` — вложенный Button Type=Link Size=S «Макс»; Show balance — оба вместе).
- `input row`: `amount` (`value` — `type/heading/lg`, `font/family/display`; под ним `description` — `type/label/sm`) и `currency` — вложенный `Button` Type=Secondary Size=M: Icon left — монета (`Coin`), Label — тикер, Icon right — chevron-down; открывает `Menu` монет (Compact — `Sheet`) (Show currency; по Figma 106:1358, 08.12, E-468).
- `message` — текст ошибки (`text/danger`), виден в State=Error.
- Служебные слои: `state layer`, `focus ring`, `hit area · web` / `hit area · app`, `safe area · outer`.

**Состояния:** Поле: Hover — слой `state/layer` × `state/hover`, обводка остаётся `control/border/default`; Pressed нет; Focus — `control/border/focus` + кольцо; Disabled — токены `*/disabled`
- Default — рамка `control/border/default`, сумма цветом плейсхолдера; Filled — та же рамка, сумма основным цветом.
- Focus — рамка `control/border/focus`.
- Error — рамка `control/border/error` толщиной `border/width/default`, как у семьи полей (было 2 px, исправлено 15.11); описание красным (`text/danger`), снизу сообщение; поле выше на строку.
- Disabled — заливка `control/surface/disabled`, рамка `control/border/disabled`; подпись, баланс, «Макс», сумма и описание — `text/disabled`, иконка info — `icon/disabled`, кнопка монеты `currency` — Button State=Disabled.
- Hover — слой `state/layer` × `state/hover` поверх поля.
- Skeleton — плашка `skeleton/base` вместо поля.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

**Поведение и движение:**
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Проверка суммы — State=Error: рамка, красное описание, сообщение снизу.
- Хаптик: `haptic/error` при ошибке суммы.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

**Доступность:**
- Label связан с полем; описание и ошибка — `aria-describedby`; ошибка различается не только цветом — текстом.
- «Макс» — кнопка с `aria-label` «Подставить максимальную сумму».

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

**API будущего кода (имена по правилам Figma → код):** `InputAmount` / `DsInputAmount` — `label`: string или слот; `value`: string или слот; `description`: string или слот; `balance`: string или слот; `infoIcon`: boolean = false; `showBalance`: boolean = true; `message`: string или слот; `showCurrency`: boolean = true; `infoFocusRing`: boolean = false; `error`: boolean; `disabled`: boolean; `skeleton`: boolean.

**Токены (47):** `action/disabled`, `action/secondary/default`, `border/focus-ring`, `border/width/default`, `border/width/focus-ring`, `control/border/default`, `control/border/disabled`, `control/border/error`, `control/border/focus`, `control/height/md`, `control/safe-margin`, `control/surface/default`, `control/surface/disabled`, `font-weight/bold`, `font-weight/medium`, `font/family/display`, `font/family/text`, `icon/size/sm`, `radius/control`, `radius/focus-ring`, `radius/full`, `radius/xs`, `size/button/min`, `size/field/min`, `skeleton/base`, `space/12`, `space/16`, `space/4`, `space/8`, `state/hover`, `state/layer`, `status/danger/solid`, `status/success/solid`, `surface/padding/md`, `text/danger`, `text/disabled`, `text/primary`, `text/secondary`, `text/tertiary`, `touch/is-coarse`, `touch/is-fine`, `type/heading/lg/line-height`, `type/heading/lg/size`, `type/label/md/line-height`, `type/label/md/size`, `type/label/sm/line-height`, `type/label/sm/size`.
