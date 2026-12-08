# Floating button — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/floating-button.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Floating button`. Status: beta. Level: molecule.
- Figma: Components, страница «Floating button» (`366:6658`), набор `179:1295`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Floating layer (`floating-layer.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Плавающая кнопка главного действия экрана на Compact (App, мобильный веб): «Добавить воркер», «Пополнить».
- Когда использовать: одно частое действие на экране-списке.
- Когда нет: на Web — Button в шапке страницы; больше одного действия; форма — кнопка внизу формы.
- Правило выбора варианта:
  - Size (19.11): M 40 — вспомогательное поверх списка или дашборда («Выгрузить», «Калькулятор»), как в App (по умолчанию); L 56 — главное действие экрана-списка; только Layout=Extended. Type: Primary — главное; Secondary (`action/secondary/default`, текст `text/primary`) — нейтральное («Выгрузить»). Одна плавающая кнопка на экран
  - Layout: Icon — `control/height/xl` (56), только с однозначной иконкой и доступной подписью; Extended — иконка + подпись до 20 знаков, при прокрутке вниз сворачивается в Icon.
  - Одна на экран. Позиция: справа снизу (в RTL — слева), над Tab bar и безопасной зоной, отступ `space-md`.
  - Не перекрывает последний элемент списка: у контента отступ снизу.
  - Loading: True — действие выполняется (как у Icon button); только при State=Default (матрица 10 из 16).
  - Label и Icon (17.11) — свойства: подпись Extended и иконка из Icons («Выгрузить», «Калькулятор»).
- Не делаем: на Web; две плавающие кнопки на экране; Icon с неоднозначной иконкой; подпись длиннее 20 знаков.

## 3. Anatomy
- Корень: скругление как у Button по высоте — `radius/control` (22.11, Стефан: не капсула, было `radius/chip`), заливка `action/primary/default`, тень Elevation/3 (`shadow/ambient` + `shadow/key`); Icon — квадрат `control/height/xl`, Extended — отступы `space/20`, зазор `space/8`.
- `icon/plus` (`icon/size/md`) + `label` (`type/label/md`, `text/on-accent`) — подпись только у Extended.
- Loading=True: Progress circle Mode=Indeterminate вместо иконки (дорожка `text/on-accent`, дуга `icon/on-accent`); у Extended подпись остаётся.
- Служебные: `state layer`, `focus ring`, `hit area · web` / `hit area · app`, `safe area · outer`.
- Вложено: иконки ×25, `Progress circle` ×5.
- Служебные слои (вариантов из 25): кольцо фокуса 25 · зона Web 25 · зона касания 25 · безопасное поле 25.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer-inverse` × `state/hover` / `state/pressed`; Disabled — `action/disabled` и `text/disabled`.
- Default — акцентная заливка с тенью.
- Hover — слой `state/hover` поверх заливки (только с указателем).
- Pressed — слой `state/pressed`, заметнее Hover.
- Disabled — серая подложка `action/disabled`, иконка и подпись `text/disabled`, тени нет.
- Loading=True — спиннер вместо иконки, кнопка не нажимается; только при State=Default.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Свойство Focus ring; кольцо повторяет скругление.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Layout | Icon · Extended | Extended |
| Loading | False · True | False |
| State | Default · Hover · Pressed · Disabled | Default |
| Size | M · L | M |
| Type | Primary · Secondary | Primary |

Матрица: 25 из 64.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show hit area | булево | выкл | 25 из 25 · служебное |
| Safe margin | булево | выкл | 25 из 25 · служебное |
| Focus ring | булево | выкл | 25 из 25 · служебное |
| Label | текст | «Добавить воркер» | 20 из 25 |
| Icon | замена экземпляра | `icon/plus` | 25 из 25 |

- Show hit area, Safe margin, Focus ring — служебные, по умолчанию Off.

## 6. Content / slots
- Подпись Extended — действие глаголом, до 20 знаков («Добавить воркер», «Пополнить»), одна строка; длиннее — многоточие по max-width 200 (2026-11-16).
- Icon — подпись только в доступном имени.
- RTL: кнопка — слева снизу, иконка и подпись меняются местами; «плюс» не зеркалится.
- Текст 200 % и языки: те же пределы — подпись Extended одна строка, max-width 200, дальше «…»; высота 56 и иконка не меняются; полный текст — `aria-label` / Tooltip (Web).

## 7. Events
- `click`; при Loading и Disabled не испускается.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Прокрутка списка вниз — Extended сворачивается в Icon.
- Loading — спиннер крутится непрерывно; повторное нажатие блокируется.
- Хаптик `haptic/press` на касании.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `<button>` с `aria-label` (у Icon — обязательно; у Extended имя — подпись); Enter и Пробел.
- Не перекрывает последний элемент списка: отступ снизу у контента.
- Disabled — `aria-disabled`; Loading — `aria-busy`.

## 10. Tokens
- `корень`: эффект `shadow/ambient`, `shadow/key`; заливка / цвет `action/disabled`, `action/primary/default`, `action/secondary/default`; интервал `space/6`, `space/8`; высота `control/height/lg`, `control/height/md`; отступы `space/16`, `space/20`; радиус `radius/control`; ширина `control/height/lg`.
- `icon/plus`: высота `icon/size/md`; ширина `icon/size/md`.
- `spinner`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `label`: заливка / цвет `text/disabled`, `text/on-accent`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Служебные слои (общие правила — `service-layers.md`): `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `focus ring`: радиус `radius/focus-ring`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `state layer`: заливка / цвет `state/layer-inverse`; прозрачность `state/hover`, `state/pressed`; радиус `radius/control`.
- Значений без переменной: 50 (напр. `hit area · web:w=48`, `hit area · web:h=48`, `hit area · web:w=183`, `hit area · web:w=187`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Только Compact: App (iOS, Android) и мобильный веб; на Web не используется — там Button в шапке страницы.
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Floating button`, вариантов 25 из 64; оси: Layout, Loading, State, Size, Type.
- Борда: «Floating button — борда · шаблон v3», разделов 12.
- Описание: 1672 знаков, разделы: Status: Level: Когда использовать: Когда нет: Icon — Позиция: A11y: Тень: Правила: Матрица: Legacy: Свойства (17.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`FloatingButton`), Vue `packages/vue/src/DsFloatingButton.vue`, CSS `claude-ds/components/FloatingButton/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsFloatingButton>`; Flutter: `DsFloatingButton`.
- Props: `layout`: icon | extended; `loading`: boolean; `size`: m | l; `type`: primary | secondary; `label`: string или слот; `disabled`: boolean.
- Состояния (Default, Hover, Pressed, Disabled): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.
- `layout`: icon | extended (по умолчанию — extended, как в Figma; 03.12, было icon); `size` (l | m) и `type` (primary | secondary) действуют только при `layout="extended"` — Icon всегда L 56 Primary.
- `label` обязателен: подпись Extended или `aria-label` Icon; `icon` — имя иконки DS (по умолчанию `plus`) или узел; позиция справа снизу — у продукта.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; длинный текст и языки — только Icon, подпись Extended не проверена; RTL стенд не проверяет; код — HTML/CSS.

## 15. Migration
- DS App `button float` (main | inside) → Floating button; DS Web — нет. Соответствие main / inside → Layout Icon | Extended не снято: размер 56, Extended и тень сверить с DS App.
- State Hover | Pressed | Disabled и Loading — новые.
