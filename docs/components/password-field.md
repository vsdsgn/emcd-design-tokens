# Password field — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/password-field.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Password field`. Status: beta. Level: molecule.
- Figma: Components, страница «Password field» (`355:6`), набор `178:1850`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Поле пароля с кнопкой показа символов («глаз») и списком требований, которые отмечаются по мере ввода.
- Когда использовать: создание или смена пароля — с требованиями; вход — без требований, только поле и «Забыли пароль?».
- Когда нет: одноразовый код и PIN — Code input.
- Правило выбора варианта:
  - State: Default — поле пустое, все требования с прочерком; Hover — указатель над полем; Focus — идёт ввод, выполненные требования отмечаются сразу; Filled — все требования выполнены; Error — пароль не прошёл проверку, показывается только после отправки или ухода из поля, не на каждый символ; Disabled — ввод недоступен.
  - Требования видны сразу, до ввода; «глаз» — всегда.
  - Show requirements: On — создание и смена пароля; Off — вход (только поле и «Забыли пароль?») (свойство с 2026-11-16).
  - «Глаз» — вложенный Icon button Link S в слоте Trailing; пароль показан — иконка `eye` меняется на `eye-off` в экземпляре (отдельного варианта нет).
  - Ширина — от `size/field/min` до `size/field/max`.
- Не делаем: ошибка на каждый введённый символ; требования, которые появляются только после ошибки; запрет вставки и менеджеров паролей; выполнено / не выполнено только цветом.

## 3. Anatomy
- Корень — вертикальный стек (`space/10`, min-width `size/field/min`): экземпляр Input (подпись, поле, сообщение об ошибке) и список `requirements`.
- «Глаз» (`show password`) — в слоте Trailing вложенного поля, по центру поля при любой высоте подписи.
- `requirements` (зазор `space/6`) — строки `req`: иконка `icon/minus` или `icon/check` (`icon/size/md`) и текст `type/body/sm` — `text/secondary` (не выполнено) или `text/success` (выполнено); одна строка, «…» (03.12).
- Свойство набора — Show requirements (скрывает `requirements`); служебных слоёв нет: тексты меняются во вложенных слоях, кольцо фокуса — у Input.
- Вложено: `Input` ×6, иконки ×24.
- Служебные слои (вариантов из 6): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Поле ввода: состояние — цветом рамки и сообщения; Hover — обводка `control/border/hover` + слой; Disabled — токены `*/disabled` (рамка и сообщение — из Input).
- Default — плейсхолдер «Придумайте пароль», четыре требования с прочерком, `text/secondary`.
- Hover — обводка `control/border/hover` и слой состояния (из Input).
- Focus — рамка фокуса и каретка; выполненные требования — галочка и `text/success`, остальные — прочерк.
- Filled — рамка обычная, все требования выполнены (галочка, `text/success`).
- Error — красная рамка, под полем сообщение «Пароль не соответствует требованиям», ниже список: невыполненные требования остаются с прочерком.
- Disabled — поле погашено (из Input); требования `text/disabled`, иконки `icon/disabled`.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| State | Error · Default · Focus · Filled · Hover · Disabled | Default |

Матрица полная: 6 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show requirements | булево | вкл | 6 из 6 |

- Свойств у набора нет: подпись, плейсхолдер и тексты требований меняются во вложенных слоях.

## 6. Content / slots
- Подпись — «Пароль» / «Новый пароль»; требования — короткие назывные фразы («Минимум 8 символов», «Цифра»); сообщение об ошибке — одно, под полем.
- Длинный текст: подпись и плейсхолдер — одна строка, многоточие; требования — по одной строке, «…» (03.12).
- Языки (de, ar, hi, th, ja, kk): те же пределы строк, дальше «…»; полный текст — Tooltip / детали.
- RTL: «глаз» переходит в начало поля, иконки требований — к началу строки; точки пароля не зеркалятся.
- Текст 200 %: те же пределы — подпись и требования одна строка «…», сообщение до 2 строк; высота поля не меняется.

## 7. Events
- `input` — на каждый символ: пересчёт требований (галочка / прочерк).
- `blur` / отправка формы — проверка: State=Error и сообщение, если выполнены не все требования.
- `click` по «глазу» — показать / скрыть пароль.

## 8. Behavior
- Требования отмечаются по мере ввода; ошибка — только после отправки или ухода из поля.
- Вставка из буфера и менеджеры паролей не блокируются.
- Рамка — из Input.

## 9. Accessibility
- `type=password`, `autocomplete=new-password` (создание и смена) / `current-password` (вход).
- Список требований связан с полем через `aria-describedby`; изменения озвучиваются `aria-live=polite`.
- «Глаз» — кнопка с подписью «Показать пароль» / «Скрыть пароль».
- Выполнено / не выполнено — галочка / прочерк, не только цвет.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо — у вложенного Input.

## 10. Tokens
- `корень`: интервал `space/10`; мин. ширина `size/field/min`.
- `Input`: мин. ширина `size/field/min`.
- `requirements`: интервал `space/6`.
- `req`: интервал `space/6`.
- `icon/minus`: высота `icon/size/md`; ширина `icon/size/md`.
- `Минимум 8 символов`: заливка / цвет `text/disabled`, `text/secondary`, `text/success`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `Цифра`: заливка / цвет `text/disabled`, `text/secondary`, `text/success`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `Заглавная и строчная буквы`: заливка / цвет `text/disabled`, `text/secondary`, `text/success`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `Спецсимвол: ! @ # $ %`: заливка / цвет `text/disabled`, `text/secondary`, `text/success`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `icon/check`: высота `icon/size/md`; ширина `icon/size/md`.
- Min / max корня: minWidth 160 size/field/min.
- Значений без переменной: 6 (напр. `(root):w=320`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Password field`, вариантов 6 из 6; оси: State.
- Борда: «Password field — борда · шаблон v3», разделов 11.
- Описание: 1098 знаков, разделы: Status: Level: Когда использовать: Когда нет: A11y: Поле — Правила:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`PasswordField`), Vue `packages/vue/src/DsPasswordField.vue`, CSS `claude-ds/components/PasswordField/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsPasswordField>`; Flutter: `DsPasswordField`.
- Props: `showRequirements`: boolean = true; `error`: boolean; `disabled`: boolean.
- Состояния (Error, Default, Focus, Filled, Hover, Disabled): Focus, Hover — из платформы, не props; Filled — из значения или внутреннее, не props; `error`, `disabled` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; правки 13.11 («глаз» в слоте, требования в одну строку) стендом не перепроверены; код — HTML/CSS.

## 15. Migration
- DS App `input / password` → Password field (State Default | Hover | Focus | Filled | Error | Disabled; прежние Empty / Typing / Valid → Default / Focus / Filled): база Input, «глаз» → Icon button Link S в слоте Trailing, список требований — под полем; DS Web — нет.
