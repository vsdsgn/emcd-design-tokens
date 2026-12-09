<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Selection group

Группа выбора: подпись группы, варианты (Checkbox, Radio или Toggle), под ними подсказка или ошибка. 22.11: Checkbox group, Radio group и Toggle group слиты.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Selection group»):** Type Checkbox · Radio · Toggle (по умолчанию Checkbox); Direction Vertical · Horizontal (по умолчанию Vertical); Size S · M (по умолчанию M); State Default · Error · Disabled (по умолчанию Default). Свойства: Show label, Show helper, Label, Helper, Show item 3, Show item 4, Show item 5, Show item 6, Show item 7.

**Когда какой:**
- Type: Checkbox — несколько независимых вариантов; Radio — один из нескольких; Toggle — настройки, применяются сразу (только Vertical, без Error).
- Show label = Off — только при заголовке группы снаружи (секция, карточка), связь `aria-labelledby` (решение 2026-11-15).
- Direction: Vertical — по умолчанию, 2–7 пунктов; Horizontal — только 2–3 коротких варианта. Первые два пункта обязательны; Show item 3 = On по умолчанию. Show item 4–7 = Off по умолчанию и действуют только в Vertical; возврат из Horizontal восстанавливает настройки дополнительных пунктов (09.12, E-605).
- Size: S | M (по умолчанию) — как у Checkbox; в группе один размер и одно положение контрола.
- State: Default; Error — группа не прошла проверку; Disabled — вся группа неактивна, причина — в подсказке.
- Show label — включено: подпись группы обязательна и формулирует вопрос или тему.
- Show helper — подсказка или ошибка под группой; в Error — текст ошибки, в Disabled — причина.
- Figma Horizontal (09.12, E-644): items — Fill во всех 12 Horizontal-вариантах. При сжатии только корня до 280 пункты автоматически переносятся целиком; внутренних overrides экземпляра не требуется. Разбиение строк зависит от текста и шрифта бренда, а не всегда равно 2+1.
- Figma overrides: сочетание пользовательской Label и Status=On у вложенного контрола может сбрасывать подпись при Disabled / Size=S и восстанавливать при Default / M. Это существующее ограничение, одинаковое для исходного и дополнительного пункта; после смены осей перепроверить подписи и выбранность.

**Анатомия:**
- Корень: колонка `label` → `items` → `helper`; max-width `size/field/max` (480).
- `label` — подпись группы (`type/label/md`); `items` — вложенные Checkbox / Radio / Toggle в колонку или рядами (Horizontal: 2–3 пункта уходят на следующий ряд, max-width `size/field/max`); `helper` — подсказка или ошибка (`type/label/sm`). В Vertical пункты 4–7 заранее подготовлены в каждом варианте и скрыты по умолчанию; native Items SLOT не используется (09.12, E-605).
- Зазоры — токены `space/*`: корень `space/8` / `space/12`, `items` — `space/8`…`space/24`. Значения описания (M 8 / 12 / 24, S 6 / 8 / 16) с набором не совпадали — описание исправлено 2026-11-16.
- Служебных слоёв у набора нет: кольцо фокуса, зоны нажатия и безопасное поле — у вложенных Checkbox.

**Состояния:** нет своей: состояния наведения и нажатия — у вложенных Checkbox (Контрол выбора: слой `state/layer` на глифе, выбранное — `control/checked`)
- Default — подпись `text/primary`, подсказка `text/secondary`.
- Error — подсказка `text/danger`, у вариантов Tone = Danger (красная обводка коробочек).
- Disabled — подпись, варианты и подсказка `text/disabled`, вложенные Checkbox в Disabled.
- Hover / Pressed / фокус — у отдельного варианта, не у группы. Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

**Поведение и движение:**
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0. Отклик — у вложенных Checkbox.
- Ошибка показывается под группой вместо подсказки; варианты независимы, выбор одного не меняет другие.

**Доступность:**
- `fieldset` с `legend` (или `role="group"` с `aria-labelledby`); подсказка и ошибка — `aria-describedby`, ошибка — `aria-invalid` на группе.
- Disabled — `aria-disabled` у каждого варианта.
- Клавиатура: Tab — по вариантам, Пробел переключает (как Checkbox).
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`. Слои — во вложенных Checkbox.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

**API будущего кода (имена по правилам Figma → код):** `SelectionGroup` / `DsSelectionGroup` — `type`: checkbox | radio | toggle; `direction`: vertical | horizontal; `size`: s | m; `showLabel`: boolean = true; `showHelper`: boolean = true; `label`: string или слот; `helper`: string или слот; `showItem3`: boolean = true; `showItem4`: boolean = false; `showItem5`: boolean = false; `showItem6`: boolean = false; `showItem7`: boolean = false; `error`: boolean; `disabled`: boolean.

**Токены (17):** `font-weight/medium`, `font/family/text`, `gap2:space/16`, `gap2:space/24`, `size/field/max`, `space/12`, `space/16`, `space/24`, `space/8`, `text/danger`, `text/disabled`, `text/primary`, `text/secondary`, `type/label/md/line-height`, `type/label/md/size`, `type/label/sm/line-height`, `type/label/sm/size`.
