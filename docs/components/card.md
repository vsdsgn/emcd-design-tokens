# Card — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/card.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Card`. Status: beta. Level: atom.
- Figma: Components, страница «Card» (`664:73890`), набор `664:73999`. Платформы: Web, Mobile web, iOS, Android.
- Атом-шаблон: внутри один слот `Content` (SLOT, 16.11). Заголовки, отступы между блоками и состав задают виджеты и организмы, которые кладут в Card содержимое.
- Системные контракты (`docs/contracts-system/`): Accessibility (`accessibility.md`).

## 2. Intent
- Контейнер-подложка: уровень поверхности, радиус, внутренний отступ и обводка. Своего содержимого нет.
- Когда использовать: сгруппировать связанное содержимое на подложке — виджет, блок формы, элемент сетки.
- Когда нет: разделить два абзаца — отступ или Divider; всплывающее содержимое — Modal, Sheet, Dropdown panel.
- Правило выбора варианта:
  - Ambient light (19.11): On — фоновое пятно `light/ambient` справа сверху (в Base прозрачное, видно в Style=Expressive); одна герой-карточка на экран (Coinhold в Калькуляторе); как у Stat card
  - Level — по вложенности, не для украшения: 1 — на странице, 2 — внутри карточки, 3 — внутри вложенного блока; 0 — белая карточка на подложке L1, только с Border = On.
  - Radius: Surface — крупные блоки страницы; Container — карточки в сетке; Inner — вложенные плашки. Числа 24 / 16 / 8 — для EMCD, у брендов свои (`radius/*`).
  - Padding — одна симметричная шкала `surface/padding/*` (23.11, patterns §2.2): S `surface/padding/sm` 12 / 8 · M `surface/padding/md` 16 / 12 · L `surface/padding/lg` 24 / 16 (Web / мобильный); один на группу карточек. Карточка на фоне страницы — L; внутри карточки / листа и плитка — M; плашка — S; карточка-список (только List item / Transaction) — S.
  - Border: On — где подложка сливается с фоном: L0 в светлой теме, соседние уровни, Level 0, Dark; Off — в остальных случаях.
- Не делаем: тень; Level ради украшения, а не по вложенности; разные Padding в одной группе карточек; Level 0 на L0 без обводки.

## 3. Anatomy
- Корень: заливка `surface/level-0…3` (по Level), радиус `radius/surface` | `radius/container` | `radius/inner`, отступ по ступени шкалы (23.11): S — `surface/padding/sm`, M — `surface/padding/md`, L — `surface/padding/lg` (Web 12 / 16 / 24, мобильный 8 / 12 / 16, симметрично); обводка `border/subtle` (`border/width/default`) при Border = On — вне раскладки: размер и положение `Content` не меняются.
- Слот `Content` (SLOT): вертикальный стек, Fill по ширине, высота по содержимому; пустой — заглушка Figma. Содержимое — любые компоненты DS.
- Служебные слои (вариантов из 72): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- Состояний нет. Кликабельная карточка — одна ссылка или кнопка на всю площадь; фокус и зона нажатия — у обёртки.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Level | 1 · 2 · 3 · 0 | 1 |
| Radius | Container · Surface · Inner | Container |
| Padding | S · M · L | S |
| Border | On · Off | On |

Матрица полная: 72 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Content | слот | — | 72 из 72 |
| Ambient light | булево | выкл | 72 из 72 |

## 6. Content / slots
- Текста у карточки нет — пределы строк и усечение задаёт содержимое слота. Языки на стенде (de, ar, hi, th, ja, kk) раскладку не меняют.
- RTL: зеркалится содержимое слота; у самой карточки отступы и радиусы симметричны.
- Текст 200 %: пределы строк — у содержимого слота (те же, «…»); высота карточки — по содержимому; на стенде (слот-заглушка) замечаний нет.

## 7. Events
- Нет у карточки. Кликабельная — `click` у обёртки-ссылки или кнопки на всю площадь; вложенные действия — свои цели.

## 8. Behavior
- Статична.

## 9. Accessibility
- Сам контейнер роли не имеет; заголовок внутри — настоящий заголовок нужного уровня.
- Кликабельная карточка — одна ссылка или кнопка на всю площадь, вложенные действия — отдельные цели.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-0`, `surface/level-1`, `surface/level-2`, `surface/level-3`; отступы `surface/padding/lg`, `surface/padding/md`, `surface/padding/sm`; радиус `radius/container`, `radius/inner`, `radius/surface`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `ambient light`: эффект `light/ambient/blur`; заливка / цвет `light/ambient/color`; радиус `radius/container`, `radius/inner`, `radius/surface`.
- Значений без переменной: 72 (напр. `(root):w=320`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- От режима Platform не зависит: на стенде iOS / Android совпадают с Web.

## 12. Figma projection
- Набор `Card`, вариантов 72 из 72; оси: Level, Radius, Padding, Border.
- Борда: «Card — борда · шаблон v3», разделов 11.
- Описание: 1747 знаков, разделы: Status: Level: Card — Атом-шаблон: Level — Когда использовать: Когда нет: Правила: Legacy: A11y: Ambient light (19.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Card`), Vue `packages/vue/src/DsCard.vue`, CSS `claude-ds/components/Card/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsCard>`; Flutter: `DsCard`.
- Props: `level`: 1 | 2 | 3 | 0; `radius`: container | surface | inner; `padding`: s | m | l; `border`: boolean; `content`: string или слот; `ambientLight`: boolean = false.
- Вложенные действия (08.12, ит. 2, E-572): карточка с действием и своими кнопками внутри — `as="div"` + `onClick` (Vue — `interactive`): в порядке Tab, Enter открывает; клик по вложенной кнопке, ссылке или узлу с `data-row-action` карточку не открывает (`nestedActionGuard`); у карточки-ссылки клик по вложенной кнопке не ведёт по `href`. Тест — `tests/code/q2.mjs`.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 % (текста нет — без изменений); булевых свойств нет; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- DS Web `Card`, `Surface` → Card (Level, Radius, Padding, Border); DS App — нет. Радиусы и отступы сверить с DS Web.
