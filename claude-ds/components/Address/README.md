<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Address

Адрес кошелька или хэш с копированием и QR: подпись, строка с адресом и двумя кнопками, статус «Адрес скопирован».

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Address»):** Format Short · Full (по умолчанию Short); State Default · Copied (по умолчанию Default). Свойства: Show QR.

**Когда какой:**
- Format: Short — в строках и таблицах (первые 6 и последние 6 символов, между ними «•••» с тонкими шпациями: «bc1q8c ••• x7k2pa»); Full — адрес TRC20 и везде, где адрес сверяют или вводят вручную: целиком, моноширинным, до 3 строк по символам (адрес — данные, не подпись).
- State: Default — обычный вид; Copied — 2 с после нажатия «Копировать».
- Копирование — всегда; QR — только для адресов пополнения (открывает Address QR); в остальных местах Show QR = Off (свойство с 2026-11-16).

**Анатомия:**
- Корень — вертикальный стек (`space/6`), ширина 360 числом: `label` (`text/secondary`, `type/body/sm`; в Copied — `status`) → `row`.
- `row` — плашка `surface/next` (на уровень выше подложки, 15.11), `radius/control`, отступы `space/12` / `space/6` / `space/4`, зазор `space/4`: `address` (`text/primary`, `font/family/mono`, `type/body/md`) и кнопки `copy` и `show QR` (`control/height/sm`, `radius/control-sm`).
- Copied: вместо `copy` — `copied` (галочка), `status` «Адрес скопирован» (`text/success`, `type/body/sm`) встаёт на место `label` — высота как у Default (15.11).

**Состояния:** состояния нажатия — у кнопок внутри (по модели Icon button); у набора — только Default / Copied
- Default — иконка копирования и QR.
- Copied — галочка на месте копирования и статус «Адрес скопирован» на месте подписи на 2 с, затем возврат в Default. Высота не меняется (15.11).
- Hover / Pressed / Focus / Disabled кнопок в наборе не нарисованы.

**Поведение и движение:**
- Copied держится 2 с и возвращается в Default; в App — хаптик success.

**Доступность:**
- Кнопки с именами «Копировать адрес» и «Показать QR-код»; статус копирования — `role=status`.
- Полный адрес доступен читалке и в Short (`aria-label`).
- Клавиатура: Tab — по кнопкам, Enter / Пробел — действие.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Хаптик success при копировании — только App.

**API будущего кода (имена по правилам Figma → код):** `Address` / `DsAddress` — `format`: short | full; `showQR`: boolean = true.

**Токены (18):** `control/height/sm`, `font-weight/regular`, `font/family/mono`, `font/family/text`, `radius/control`, `radius/sm`, `size/card/min`, `space/12`, `space/4`, `space/6`, `surface/next`, `text/primary`, `text/secondary`, `text/success`, `type/body/md/line-height`, `type/body/md/size`, `type/body/sm/line-height`, `type/body/sm/size`.
