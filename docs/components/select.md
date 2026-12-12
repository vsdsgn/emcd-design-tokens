# Select — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/select.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Select`. Status: beta. Level: molecule.
- Figma: Components, страница «Select» (`353:6`), набор `51:1753`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Floating layer (`floating-layer.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Поле выбора одного значения из списка (сеть вывода, кошелёк, монета, валюта). Поле как у Input (размеры, лейбл, helper, ошибка), справа шеврон; по нажатию открывает Menu (на Compact — Sheet).
- Когда использовать: один выбор из 5–15 вариантов без поиска или варианты с длинными названиями.
- Когда нет: 2–4 варианта — Radio (поле формы) / Segmented (режим в карточке); больше 15 вариантов, категории или поиск — Dropdown panel; ввод с подсказками — Input + Menu (combobox); множественный выбор — Multiselect.
- Правило выбора варианта:
  - Шеврон (19.11): справа в слоте Trailing — `icon/chevron-down` (в Open — `chevron-up`), `icon/secondary` (Disabled — `icon/disabled`); единица «USDT» из базы поля в Select не ставится; подсказка по умолчанию выключена (в Error — текст ошибки)
  - Size: M | L = размер соседних полей формы (тот же Size, что у Input рядом); XL снят 2026-11-17.
  - State: Default — пусто, плейсхолдер «Выберите …»; Hover — наведение указателя; Open — список открыт; Filled — значение выбрано; Error — ошибка выбора; Disabled — выбор недоступен; Loading — варианты грузятся; Skeleton — форма грузится.
  - Лейбл: Above — по умолчанию (формы); On border — в разрыве рамки, только в панелях фильтров и калькуляторах (patterns.md 0, п. 12; экраны «История» 19.11) — как Label position у Input. В одной панели одно положение. Плейсхолдер — «Выберите …» (что выбрать).
  - Ширина Menu = ширине поля; выбранный пункт в Menu — Selected (галочка).
  - Монета / сеть / иконка выбранного значения — в слот Leading (Show leading): Coin или Coin stack.
- Не делаем: Select для 2–4 вариантов; ввод текста в поле Select; множественный выбор в Select; Menu уже или шире поля; лейбл сбоку или внутри поля.

## 3. Anatomy
- Корень — раскрытый экземпляр базы `_Field base` (как Input; 22.11 вложенный Input снят): лейбл (Above) или подпись в разрыве рамки (On border), поле, helper / ошибка; оси Size × Label position × State — 32 варианта; свойства Label, Value, Helper, Show label, Show leading, слот Leading — у слоя `_Field base` (`field-base.md`); min-width — `size/field/min`.
- Справа в поле — шеврон (иконка в слоте Trailing): `icon/chevron-down`, в Open — `icon/chevron-up`; в Loading перед шевроном — спиннер; слева — необязательный слот Leading (Show leading у слоя `_Field base`).
- Служебный слой `focus ring` (`border/focus-ring`, `border/width/focus-ring`, радиусы `radius/focus-ring-sm` / `radius/focus-ring-inner`) — свойство Focus ring.
- Вложено: `_Field base` ×32.
- Служебные слои (вариантов из 32): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Поле: Hover — обводка `control/border/hover` + слой `state/layer` × `state/hover`; Pressed нет; Focus — обводка `control/border/focus` + кольцо; Disabled — токены `*/disabled`; Skeleton — загрузка (всё из `_Field base` вложенного Input).
- Default — плейсхолдер «Выберите …», helper под полем.
- Hover — обводка `control/border/hover` и слой состояния (из `_Field base`): отличается от Default и Disabled.
- Open — рамка фокуса, шеврон вверх (`icon/chevron-up`), без каретки, значение `text/primary`; под полем — Menu / Sheet.
- Filled — выбранное значение основным цветом текста.
- Error — рамка ошибки, сообщение вместо helper.
- Disabled — лейбл, значение, helper и шеврон (`icon/disabled`) погашены.
- Loading — спиннер перед шевроном, плейсхолдер; список ещё не получен.
- Skeleton — плашка поля скелетоном, лейбл виден, helper скрыт.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | M · L | M |
| Label position | Above · On border | Above |
| State | Default · Hover · Open · Filled · Error · Disabled · Loading · Skeleton | Default |

Матрица полная: 32 вариантов.

- Своих свойств у набора нет: лейбл, helper, плейсхолдер, значение, Show leading и Focus ring меняются у слоя `_Field base`.

## 6. Content / slots
- Длинный текст: значение, плейсхолдер и лейбл — одна строка, усечение многоточием; helper / ошибка — до 2 строк, дальше «…» (03.12).
- Включите `wrapText`, когда нужно различать длинные названия. Выбранное значение и текст вариантов остаются видимыми с переносом. Доступное имя сохраняет подпись поля и выбранное значение (`R-TXT-04`).
- Языки (de, ar, hi, th, ja, kk): те же пределы — лейбл и значение одна строка «…» (de усекается), helper до 2 строк.
- Текст 200 %: те же пределы — лейбл и значение одна строка «…», ошибка до 2 строк; высота поля не меняется; в Loading плейсхолдер усекается «…» из-за спиннера.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Шеврон вниз / вверх от направления не зависит.

## 7. Events
- `click` / Enter / Space / ↓ по полю — открыть Menu (на Compact — Sheet), State=Open.
- `change` — выбран пункт, список закрывается, State=Filled.
- Esc — закрыть без изменения.

## 8. Behavior
- Loading — пока грузятся варианты; Skeleton — пока грузится вся форма.
- Hover — только с указателем; движение рамки и Hover — из Input.
- На странице список меняет сторону у нижнего края и ограничивает высоту доступной областью окна. При уменьшении окна пересчитывает положение. Home и End прокручивают список к активному пункту.
- В Modal список Select закреплён относительно окна просмотра и остаётся внутри слоя диалога. Он следует за полем при прокрутке Body, меняет сторону при нехватке места и прокручивает длинный список внутри доступной высоты. Первый Escape закрывает список, следующий закрывает Modal, если это разрешено.

## 9. Accessibility
- `role=combobox`, `aria-expanded`, `aria-controls` → `listbox`; лейбл связан с полем.
- Клавиатура: Enter / Space / ↓ — открыть; ↑ / ↓ — выбор; Enter — подтвердить; Esc — закрыть; ввод букв — прыжок к пункту.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 10. Tokens
- `корень`: мин. ширина `size/field/min`.
- `Field`: интервал `space/6`; мин. ширина `size/field/min`; отступы `space/8`.
- Min / max корня: minWidth 160 size/field/min.
- Значений без переменной: 32 (напр. `(root):w=320`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Select`, вариантов 32 из 32; оси: Size, Label position, State.
- Борда: «Select — борда · шаблон v3», разделов 12.
- Описание: 1518 знаков, разделы: Status: Level: Select: Когда использовать: Когда нет: Правила: Состояния: A11y: Поиск: Legacy:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Select`), Vue `packages/vue/src/DsSelect.vue`, CSS `claude-ds/components/Select/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSelect>`; Flutter: `DsSelect`.
- Props: `wrapText`: boolean = false. Переносит выбранное значение, плейсхолдер и текст вариантов списка..
- Состояния (Default, Hover, Open, Filled, Error, Disabled, Loading, Skeleton): Focus, Hover — из платформы, не props; Open, Filled — из значения или внутреннее, не props; `error`, `disabled`, `loading`, `skeleton` — props.
- React `Select` / Vue `DsSelect`: `labelPosition: 'above' | 'on-border'` (19.11), по умолчанию `above` — формы; `on-border` — панели фильтров и калькуляторы (История Web, «Монета» на мобильном). Класс поля `emcd-field--on-border`, как у Input / Date range field.
- Остальные props: `size` (`m` | `l`), `label`, `hint`, `error`, `state`, `placeholder`, `options`, `value` / `defaultValue` / `onChange`, `open` / `defaultOpen` / `onOpenChange`, `leading`, `menuSize`.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; правки Open и Disabled стендом не перепроверены; RTL стенд не проверяет; код — HTML/CSS.

## 15. Migration
- DS Web `Selector small`, `Dropdown` (Type=Net / Wallet / Coins …) → Select (Size M | L, State); иконка сети / кошелька / монеты — слот Leading вложенного Input (Coin / Coin stack).

Осталось доделать (после пакета правок beta 2026-11-13):
- Борда: нет разделов 05, 07, 08.
- Свойство Label position у набора Select в Figma (сейчас только Above) — при Publish, по образцу Input.
