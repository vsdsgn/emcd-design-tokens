<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Code input

Ввод одноразового кода: ряд из 4 или 6 ячеек Code cell и строка сообщения под ним. Подтверждение — автоматически, когда введена последняя цифра.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Code input»):** Length 4 · 6 (по умолчанию 4); State Default · Error · Success · Disabled (по умолчанию Default). Свойства: Message, Show message.

**Когда какой:**
- Length: 4 или 6 — по источнику кода (сколько цифр присылает сервис).
- State: Default — ввод; Error — код неверный; Success — код принят; Disabled — ввод заблокирован (лимит попыток).
- Ячейки одного размера: Code cell M везде; L — только Web при Length=4. Размер ячейки к Platform не привязан — выбирается в экземпляре по этому правилу (решение 2026-11-16).
- Message — одно сообщение за раз: таймер повторной отправки, ошибка или блокировка. Show message = Off — когда сообщение показывает родитель.
- Ширина не больше `size/code-input/max`. Отправка — автоматически после последней цифры; кнопка «Подтвердить» остаётся для доступности и вставки.

**Анатомия:**
- Корень — вертикальный стек (`space/12`), max-width `size/code-input/max`: `cells` + `message`.
- `cells` — ряд Code cell (4 или 6), зазор `space/16` / `space/8`; ячейки `size/code-cell/lg` / `size/code-cell/md`.
- `message` — строка под рядом, по центру (`type/label/sm`, `font-weight/medium`); свойства Message и Show message.
- Служебных слоёв у набора нет: кольцо фокуса, зона нажатия и безопасное поле — у Code cell.

**Состояния:** Поле ввода: состояние — цветом рамки ячеек (`control/border/*`) и сообщения; Hover и Pressed нет; Disabled — токены `*/disabled`
- Default — введённые ячейки Filled, текущая Focus (рамка `control/border/focus`, `border/width/focus`, каретка), остальные Empty; сообщение `text/secondary`.
- Error — все ячейки с рамкой `control/border/error`, сообщение `text/danger`.
- Success — все ячейки с рамкой `status/success/solid`, сообщение `text/success`.
- Disabled — ячейки `control/surface/disabled` / `control/border/disabled`, сообщение `text/disabled`.

**Поведение и движение:**
- Цифра появляется с подъёмом 4 px и проявлением (`motion/duration/feedback`); одна рамка фокуса перетекает между ячейками (spring morph).
- Ошибка — однократная встряска ряда ±6 px за 300 мс + текст ошибки. «Уменьшить движение»: без встряски и перетекания.
- Хаптик: `haptic/error` / `haptic/success`.

**Доступность:**
- `role="group"` с подписью («Код из уведомления»); ячейки — «цифра N из M».
- `inputmode="numeric"`, `autocomplete="one-time-code"` на первой ячейке.
- Сообщение — `aria-describedby`; ошибка — `role="alert"`.
- Клавиатура: цифры; Backspace на пустой ячейке — назад и очистка; ← / → — между ячейками; вставка. Кольцо фокуса и зона нажатия — у Code cell.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

**API будущего кода (имена по правилам Figma → код):** `CodeInput` / `DsCodeInput` — `length`: 4 | 6; `message`: string или слот; `showMessage`: boolean = true; `error`: boolean; `success`: boolean; `disabled`: boolean.

**Токены (26):** `border/width/default`, `border/width/focus`, `control/border/default`, `control/border/disabled`, `control/border/error`, `control/border/focus`, `control/surface/default`, `control/surface/disabled`, `font-weight/medium`, `font/family/text`, `radius/control`, `size/code-cell/lg`, `size/code-cell/lg-width`, `size/code-cell/md`, `size/code-cell/md-width`, `size/code-input/max`, `space/12`, `space/16`, `space/8`, `status/success/solid`, `text/danger`, `text/disabled`, `text/secondary`, `text/success`, `type/label/sm/line-height`, `type/label/sm/size`.
