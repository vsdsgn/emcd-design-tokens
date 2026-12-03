# _List row — контракт (2026-11-12, замена на месте 2026-11-13)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, размеры) — ссылками, не повтором.
Покрывает базу `_List row` и надстройки Menu item, Multiselect option, List item (заменены на месте 13.11), Transaction, Notification (2026-11-15). Пилоты `… · пилот` удалены 14.11.

## 1. Identity
- База: `_List row`. Status: beta. Level: base (служебный, имя с «_», не публикуется).
- Надстройки: `Menu item` `407:1987` (molecule, 16), `Multiselect option` `170:1565` (atom, 4), `List item` `82:891` (molecule, 32 с 2026-11-15). Status: draft. С 2026-11-15 — ещё `Transaction` `172:832` (36) и `Notification` `179:620` (6), beta. Заменены на месте 2026-11-13: в каждом варианте раскрытый экземпляр базы (слой `_List row`), свойства наборов удалены, значения экземпляров перенесены. Пилоты `… · пилот` — на странице `_List row`, удаление ждёт «ок».
- Figma: Components, страница `_List row`, доска «⚑ Пилот _List row». Платформы: Web, Mobile web, iOS, Android.
- Решение: Стефан 2026-11-12, «вариант 2» — общая база + надстройки с вложенным раскрытым экземпляром.

## 2. Intent
- Одна строка для меню, списков выбора и списков данных: глиф выбора → слот слева → тексты → слот справа → галочка.
- База в макеты напрямую не ставится: брать Menu item, Multiselect option, List item, Transaction, Notification. Строки Dropdown panel — те же надстройки.
- Когда какая надстройка — в их описаниях (Menu item — действие или выбор в меню; Multiselect option — строка множественного выбора; List item — строка данных).

## 3. Anatomy
Надстройка (корень) → экземпляр `_List row` (FILL, раскрыт) →
- `selection` — глиф выбора, экземпляр `_Checkbox control` (свойство замены `Selection control`);
- `Leading` — слот: иконка, монета, аватар;
- `content` — `label`, `description`; у Content = Big value — строка значения с единицей (`Subvalue`);
- `Trailing` — слот: Badge, значение, шеврон, кнопка, Toggle;
- `selected` — галочка выбранного;
- `state layer`, `focus ring`, `hit area · overlay` (web и app), `safe area · outer` — экземпляры служебных компонентов (`service-layers.md`).

## 4. States
Модель состояний — `docs/components.md`.
- State = Default · Hover · Pressed · Disabled. Hover / Pressed — слой `state/layer`, opacity `state/hover` / `state/pressed`, во всю строку.
- Disabled: тексты `text/disabled`, иконка Leading и галочка `icon/disabled`; глиф выбора — State = Disabled (ставит надстройка, см. раздел 12).
- Фокус с клавиатуры — свойство Focus ring (кольцо вокруг строки).
- Выбор не состояние: Selected (галочка) и Show selection (глиф) — булевы свойства, сочетаются с любым State.
- Loading и Skeleton у базы нет; скелет списка — на уровне списка (фаза C).

## 5. Properties
База `_List row`:

| Свойство | Тип | Значения / по умолчанию |
|---|---|---|
| Type | variant | Menu · Option · List, по умолчанию Menu |
| Size | variant | S · M · L, по умолчанию M |
| Content | variant | Text first · Description first · Big value · Description only, по умолчанию Text first |
| State | variant | Default · Hover · Pressed · Disabled, по умолчанию Default |
| Leading / Show leading | slot / boolean | true |
| Trailing / Show trailing | slot / boolean | false |
| Label | text | — |
| Description / Show description | text / boolean | false (только Menu и Option) |
| Subvalue | text | единица у Big value |
| Selected | boolean | false |
| Show selection | boolean | false |
| Selection control | instance swap | `_Checkbox control` |
| Divider | boolean | только Type = List |
| Focus ring | boolean | false |
| Show hit area | boolean | false |
| Safe margin | boolean | false |

Матрица: 60 из 144. Menu — Size M, L × Text first; Option — M × Text first; List — S, M, L × все Content (S — с 03.12, по манифесту). Остальных сочетаний нет (правило — в описании набора, строка «Матрица:»).

Размеры (Default):

| Type · Size | Высота | Отступы (верт. / гор.) |
|---|---|---|
| Menu M · L | 44 · 56 | 10 / 12 · 16 / 12 |
| Option M | 40 (min-height 40) | 8 / 12 |
| List M | 60 (Big value 68) | 12 / 16 |
| List L | 76 (Big value 84, Description only 68) | 16 / 16 |

Надстройки:

| Набор | Оси | Вариантов |
|---|---|---|
| `Menu item` | Size (M, L) × Tone (Default, Danger) × State (4) | 16 |
| `Multiselect option` | State (4) | 4 |
| `List item` | Size (M, L) × Content (4) × State (4); оси Style нет с 2026-11-15 | 32 |
| `Transaction` (с 2026-11-15) | Type (4) × Status (3) × State (3); Type=List, Size=M, высота 64 | 36 |
| `Notification` (с 2026-11-15) | Status (Unread, Read) × State (3); Type=List, Size=M, высота 76 | 6 |

- Оси надстройки менять на корне. Свойства базы (Label, Description, слоты, Selected, Show selection, Divider, Focus ring, зоны) — через раскрытый экземпляр базы.
- Tone = Danger (Menu item): подпись `text/danger`, иконка Leading `icon/danger` — переопределения в надстройке.
- Карточный список — List item внутри Card (Style = Card удалён 2026-11-15, MAJOR: экземпляры Style=Card → Card + List item).
- Transaction: Leading — плашка с иконкой типа, Label — действие + монета, Description — дата, Trailing — Amount + Status. Notification: Leading — плашка с иконкой, Label — заголовок, Description — текст (≤ 2 строк), Trailing — время + точка непрочитанного. Свои свойства наборов (Focus ring, Show hit area, Safe margin; у Notification ещё Title, Text, Time) удалены — MAJOR.
- Изменения при замене 13.11 (MAJOR): List item `Title` → `Label`; Multiselect option `Leading` + `Leading · swap` → Show leading + слот Leading, `State = Selected` → булево Selected (вариант удалён, его экземпляры переведены на Default + Selected); Menu item `Checkbox` → Show selection.

## 6. Content / slots
- Label обязателен — одна строка, «…»; описание — до 2 строк, «…» (03.12; одинаково в Menu item, Multiselect option, List item, Menu). Суммы — в Trailing, Numeric в коде; длинный адрес — сокращение в середине.
- Leading: иконка 20 / 24, монета 32–36, аватар, эмодзи. Trailing: Badge, Counter, значение, шеврон, кнопка, Toggle; текст в слот добавляется.
- Полный текст подписи и описания — `title` / Tooltip (Web) или экран деталей. Big value — число, не усекается: до 240 (предел Trailing), длиннее — сокращение K / M до передачи (парковка `OPEN-QUESTIONS`).
- Языки (de, ar, hi, th, ja, kk): те же пределы — подпись 1 строка, описание 2, дальше «…»; слоты не смещаются.

## 7. Events
У базы событий нет. Надстройки: `click` / `select` (Menu item), `change` выбранного (Multiselect option), `click` (List item, если строка открывает детали).

## 8. Behavior
- Нажимается вся строка; вложенные контролы в Trailing — отдельные цели.
- Show selection — множественный выбор (глиф слева), Selected — одиночный (галочка справа). Вместе не включать.
- RTL: порядок selection → Leading → content → Trailing → selected зеркалится в коде (`docs/rtl.md`).
- Текст 200 %: те же пределы — подпись 1 строка, описание 2, дальше «…»; полный текст — Tooltip / детали; стендом не снималось.

## 9. Accessibility
- Кольцо фокуса: рамка +2 px вокруг строки, OUTSIDE, `border/width/focus-ring`, `radius/focus-ring*`, `border/focus-ring`.
- Зона нажатия ≥ `touch/min` (Web 24, касание 44). Защитное поле — `control/safe-margin`.
- Роли: `menuitem` в меню, `option` + `aria-selected` в списке выбора, у List item — одна цель с полным именем. Disabled — `aria-disabled`.
- Контраст — `docs/a11y-contrast-standard.md`.

## 10. Tokens
- Отступы: `space/8`, `space/10`, `space/12`, `space/16`, `control/padding-x/lg`; интервалы `space/2`, `space/4`, `space/12`.
- Текст: `text/primary`, `text/secondary`, `text/tertiary`, `text/disabled`, `text/danger` (Danger); типографика `type/label/*`, `type/body/md`, `type/heading/lg|xl` (Big value).
- Иконки: `icon/primary`, `icon/accent` (галочка), `icon/danger`, `icon/disabled`.
- Разделитель `border/subtle`; радиусы `radius/sm`, `radius/inner`; Card — `surface/raised`, `radius/control`.
- Слой состояния, кольцо, зоны — в служебных компонентах.
- Без переменной: `minHeight 40` (Option), `minWidth 120` у `content` (List); интервал подпись–описание у Option 2 px, у Menu и List 0 (вопрос 5 доски).

## 11. Platforms
Режимы Platform меняют шрифт и зону нажатия (`touch/is-fine` / `touch/is-coarse`); отличий в структуре нет.

## 12. Figma projection
- Страница `_List row`: база, три пилота, доска. Действующие наборы — на страницах Menu item, Multiselect, List item.
- Экземпляр базы в надстройке раскрыт (`isExposedInstance`). Порядок осей базы: Type, Size, Content, State.
- У свойства замены `Selection control` одно значение по умолчанию на весь набор: менять главный компонент глифа в отдельном варианте базы нельзя — сменится во всех. Disabled-глиф задаёт надстройка вариантным свойством вложенного глифа (21 Disabled-вариант трёх пилотов).

## 13. Code projection
Нет (DSP, Vue, Flutter недоступны — `docs/dsp-check-2026-11-12.md`). Ожидается: общий внутренний компонент строки + публичные Menu item, List item.

## 14. Acceptance (2026-11-12)
- `audit.plugin.js` — 0.
- `variables-check.plugin.js` — 2: `minHeight 40` (Option ×4), `minWidth 120 @content` (вопрос 5).
- `audit-parity.plugin.js` — 2 совещательных: MINMAX `minHeight=40`; PROPS «Show description не привязано у 32 вариантов» (у List описанием управляет ось Content, вопрос 7). BASE, SERVICE, ICON, DESC, MATRIX, RING — 0. Пилот Menu item добавлен в проверку ICON (Danger).
- Размеры всех 84 вариантов надстроек совпали с действующими наборами (разница 0).
- Стенд: Light / Dark × EMCD / Geometria / WL Default × Web / iOS / Android / Mobile web × L0–L3; все булевы свойства, слот Trailing, Disabled с глифом, длинный текст, 6 языков — пройден и удалён.
- Не проверено: текст 200 %; паритет с кодом (кода нет).

## 14a. Замена на месте (2026-11-13)
- Menu item: 16 вариантов; Multiselect option: 4 варианта (было 5, `State=Selected` удалён); List item: 64 варианта, 98 экземпляров, 41 с перенесёнными значениями, 9 слотов восстановлено, 18 привязок текста к переменным языков возвращено. Размеры экземпляров до / после — разница 0, ошибок 0.
- `audit` по страницам Menu item, Multiselect, List item, `_List row` — 0. `variables-check` — те же 2 числа базы. `audit-parity` — те же 2 совещательных у базы; у надстроек 0.
- Описания наборов и борды v3 (разделы 02, 03, 11) приведены к новым именам свойств. Снимки: List item, Dropdown panel — верно.
- Не сделано: стенд бренды × платформы и текст 200 % у действующих наборов (снят у пилотов); снимки хостов Multiselect, Sheet, Date range panel.

## 15. Migration
Legacy: Dropdown item (DS Web), List с Left / Content / Right (DS Web), строки выбора App. Источник формы — действующие Menu item, Multiselect option, List item 2.0: размеры и отступы перенесены без изменений; служебные слои заменены экземплярами; выбор — глиф `_Checkbox control`; цвета иконок приведены к правилу (Danger, Disabled); галочка — `icon/accent`.
