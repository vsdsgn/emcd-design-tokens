<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Step

Один шаг в Stepper: символ (Step symbol) + подпись и необязательное описание.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Step»):** State Default · Current · Success (по умолчанию Default). Свойства: Label, Description, Show description.

**Когда какой:**
- State: Default — шаг впереди; Current — текущий, ровно один в Stepper; Success — пройден.
- Вложенный Step symbol: тип символа — один на весь Stepper.
- Show description — пояснение под подписью; по умолчанию выключено.
- Подпись — 1–3 слова; ширина шага — не больше `size/step/max`.

**Анатомия:**
- Корень — горизонтальный ряд, зазор `space/8`, max-width `size/step/max` (160): `symbol` (Step symbol, вложен) → стек `label` + `description`.
- `symbol` — круг `size/media/sm`, `radius/chip`: Default — `status/neutral/subtle` + обводка `border/default` (`border/width/default`); Current — `control/checked`; Success — `status/success/solid`.
- `label` — Label/MD Medium: `text/secondary` в Default, `text/primary` в Current и Success.
- `description` — Body/SM Regular, `text/tertiary`.

**Состояния:** нет: неинтерактивный элемент
- Default — серый круг с обводкой, подпись `text/secondary`: шаг впереди.
- Current — круг `control/checked`, подпись `text/primary`: текущий шаг.
- Success — круг `status/success/solid` с галочкой, подпись `text/primary`: шаг пройден.

**Поведение и движение:**
- Статичен. State задаёт Stepper.

**Доступность:**
- Элемент списка шагов (`ol` / `li`); текущий — `aria-current=step`.
- Пройденный и будущий озвучиваются словом («пройден», «впереди»), не только цветом.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

**API будущего кода (имена по правилам Figma → код):** `Step` / `DsStep` — `label`: string или слот; `description`: string или слот; `showDescription`: boolean = false; `current`: boolean; `success`: boolean.

**Токены (19):** `border/default`, `border/width/default`, `control/checked`, `font-weight/medium`, `font-weight/regular`, `font/family/text`, `radius/chip`, `size/media/sm`, `size/step/max`, `space/8`, `status/neutral/subtle`, `status/success/solid`, `text/primary`, `text/secondary`, `text/tertiary`, `type/body/sm/line-height`, `type/body/sm/size`, `type/label/md/line-height`, `type/label/md/size`.
