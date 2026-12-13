# Notification — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/notification.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Notification`. Status: beta. Level: molecule.
- Figma: Components, страница «Notification» (`366:2939`), набор `179:620`. Платформы: Web, Mobile web, iOS, Android.
- С 2026-11-15 — надстройка над `_List row` (Type=List, Size=M), как Menu item: в каждом варианте раскрытый экземпляр базы (слой `_List row`); свойства набора удалены.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), Action placement (`action-placement.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Запись в центре уведомлений (колокольчик в шапке): иконка, заголовок, текст и время.
- Когда использовать: событие произошло без участия пользователя — выплата, вход, новость (запись в центре уведомлений).
- Когда нет: реакция на действие пользователя сейчас — Toast; сообщение в контексте страницы — Suggest.
- Правило выбора варианта:
  - Status: Unread — не прочитано (фон + точка, не только цвет); Read — прочитано (без фона и точки). Нажатие помечает прочитанным.
  - State: Default · Hover · Pressed — отклик нажатия на всю запись.
  - Label (заголовок) — одна строка; Description (текст) — до 2 строк; время — по локали, в слоте Trailing.
  - Actions (решение Стефана 03.12): None — вся запись одна цель, нажатие открывает связанный экран; Action — кнопка в записи — одно действие по этому событию, остальная запись — переход; Close — крестик «скрыть»; Both — действие + крестик.
  - Ширина — `size/toast/min` … `size/toast/max`.
  - Иконка в Leading — по типу события: деньги (выплата, вывод, пополнение) — монета операции (Coin); безопасность (вход, смена пароля, 2FA) — иконка замка; системное (новость, обновление) — иконка колокольчика. Один тип — одна иконка во всей ленте (правило 2026-11-16).
- Не делаем: больше одной кнопки действия в записи; ссылки в тексте записи; непрочитанное только цветом, без точки; заголовок длиннее 2 строк.

## 3. Anatomy
- Корень: раскрытый экземпляр `_List row` (Type=List, Size=M), высота 76; max-width `size/toast/max`; у Unread — фон `accent/subtle`.
- Слоты базы: Leading — плашка `surface/next` (15.11) с иконкой `icon/size/md`; Label — заголовок; Description — текст (≤ 2 строк); Trailing — время (`type/body/sm`, `text/secondary`) + точка непрочитанного `surface/accent`.
- Служебные слои (`state layer`, кольцо фокуса, зоны, безопасное поле) и свойства Focus ring, Show hit area, Safe margin — на базе `_List row` (`list-row.md`).
- Вложено: `_List row` ×24.
- Служебные слои (вариантов из 24): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` / `state/pressed` поверх фона записи; Disabled нет.
- Status: Unread — фон `accent/subtle` + точка справа сверху; Read — без фона и точки. Высота одинаковая.
- State: Default; Hover — слой × `state/hover`; Pressed — слой × `state/pressed`. Status, State и Actions независимы (24 варианта).
- Focus ring — свойство базы `_List row`: кольцо 2 px снаружи корня, радиус `radius/focus-ring`. Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Status | Unread · Read | Unread |
| State | Default · Hover · Pressed | Default |
| Actions | Action · Close · None · Both | None |

Матрица полная: 24 вариантов.

- Свойства — на раскрытом экземпляре базы `_List row` (слой `_List row`): Label, Description, слоты Leading и Trailing, Focus ring, Show hit area, Safe margin. Таблица — `list-row.md`, раздел 5.

## 6. Content / slots
- Длинный текст: заголовок — одна строка, текст — до 2 строк, дальше многоточие (правила `_List row`, в наборе заданы явно — 03.12). Время — одна строка, не усекается, короткое значение по локали.
- Языки (de, ar, hi, th, ja, kk): те же пределы — заголовок одна строка, текст до 2 строк, дальше «…».
- RTL: порядок слотов зеркалится (иконка ↔ точка), текст — по правому краю; суммы и адреса не зеркалятся.
- Текст 200 %: те же пределы — заголовок одна строка, текст до 2, дальше «…»; полный текст — экран уведомления; иконка и точка размер не меняют.

## 7. Events
- `open` открывает запись. Для непрочитанной записи `read` запрашивает смену статуса, если открытие не отменено. `action` и `dismiss` работают независимо.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Actions=Both: действие и крестик — верхним рядом справа, время и точка — под ними; на текст при ширине 400 остаётся 193 (было 120, 08.12, E-542).
- Pressed: слой → `state/pressed`.
- Unread → Read — по нажатию или по «Отметить все прочитанными» в шапке центра.
- Зоны нажатия web / app (проверка — Show hit area) и безопасное поле (Safe margin) — служебные слои базы `_List row`.

## 9. Accessibility
- Список — `role="feed"` или `list`; непрочитанное озвучивается словом («непрочитано»), точка и фон его дублируют.
- Запись — цель «открыть» (кнопка или ссылка); кнопка действия (Actions = Action / Both) и крестик (Close / Both) — отдельные цели рядом, не вложены в ссылку записи (решение 03.12). Tab — по порядку: запись → действие → крестик; Enter (+ Пробел у кнопки) — нажать.
- «Отметить все прочитанными» — кнопка в шапке центра уведомлений.

## 10. Tokens
- `корень`: заливка / цвет `accent/subtle`; maxw `size/toast/max`; мин. ширина `size/toast/min`; радиус `radius/control`.
- `_List row`: интервал `space/12`; отступы `control/padding-x/lg`, `space/12`.
- Min / max корня: minWidth 280 size/toast/min, maxWidth 400 size/toast/max.
- Значений без переменной: 24 (напр. `(root):w=400`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Notification`, вариантов 24 из 24; оси: Status, State, Actions.
- Борда: «Notification — борда · шаблон v3», разделов 12.
- Описание: 1632 знаков, разделы: Status: Level: Status: State: A11y: Когда использовать: Когда нет: Правила: Actions (30.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Notification`), Vue `packages/vue/src/DsNotification.vue`, CSS `packages/styles/src/Notification.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsNotification>`; Flutter: `DsNotification`.
- Props: `label`, `description`, `time`, `dateTime`: string. Время форматирует вызывающий код.; `status`: unread | read; `actions`: none | action | close | both.; `href`: ссылка основного перехода; `as`: article | div | li; `leading`: ReactNode или слот Vue.; `onOpen`, `onRead`, `onAction`, `onDismiss`: события; `actionLabel`, `dismissLabel`, `unreadLabel`: подписи..
- Состояния (Default, Hover, Pressed): Focus, Hover, Pressed — из платформы, не props.
- Основное действие — нативная ссылка с `href` или кнопка с обработчиком открытия или чтения. Действие и скрытие — соседние кнопки. Статус и удаление записи управляются вызывающим кодом.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: Figma: полный стенд брендов и платформ после замены базы не проверен. React/Vue: SSR проверяет четыре Actions и два Status; тест `tests/xbrowser/notification-e574.mjs` проверяет независимость действий, фокус и RTL. Проверка в DSP и Flutter остаётся открытой..

## 15. Migration
- DS App `Card / Notification` → Notification (лента центра уведомлений); DS Web — нет. Иконку, время и точку непрочитанного сверить с DS App; в инвентаризации — кандидат в List item (решение 16.10).
- MAJOR: ось State (Unread | Read) → Status (Unread | Read) — в макетах переназначить экземпляры; State теперь — Default | Hover | Pressed.
- MAJOR 2026-11-15: надстройка над `_List row`; свойства набора Title, Text, Time, Focus ring, Show hit area, Safe margin удалены → Label, Description, слот Trailing и служебные свойства базы (оверрайды в макетах сбросятся).
