# Icon button — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/icon-button.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Icon button`. Status: beta. Level: atom.
- Figma: Components, страница «Icon button» (`301:2237`), набор `301:4958`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Action placement (`action-placement.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Кнопка-иконка: закрыть, «…», копировать, фильтр, обновить. Та же основа, что у Button.
- Когда использовать: частое узнаваемое действие без подписи; тулбары, строки таблиц, шапки.
- Когда нет: действие, которое не читается по иконке, — Button с подписью.
- Правило выбора варианта:
  - Матрица (30.11, состав как у Button): 140 вариантов — Primary (Default), Secondary (Default, Accent, Danger), Tertiary (Default), Link (Default, Danger); Loading = True только при State = Default. Прежние Ghost, Tertiary outline, Text, Inverted сняты.
  - Type: Link — самый частый (бывший Ghost): иконка без подложки, подложка — только слоем состояния; Default — нейтральная `icon/primary` (закрыть, «…», копировать, тулбары), Danger — `icon/danger`; Primary — главное действие иконкой («+»), одна на группу; Secondary — серая подложка `action/secondary/*`, иконка Default `icon/primary` · Accent `icon/accent` · Danger `icon/danger`; Tertiary — обводка `control/border/default`, иконка `icon/primary`.
  - Tone=Danger — только Secondary и Link; Accent — только Secondary.
  - Size: квадрат XS 24 · S 32 · M 40 · L 48 (XL снят 2026-11-17); иконка XS / S 16 · M 20 (касание 24) · L 24 (касание 28). Рядом с Button — того же размера.
  - Size=XS 24 (17.11) — свернуть сайдбар, действия в строке таблицы и плотных панелях; только Web с указателем, зона нажатия — служебный слой.
- Не делаем: иконку без Label; две Primary рядом; Link на пёстрой подложке (там Tertiary); размер иконки вне шкалы.

## 3. Anatomy
- Квадрат: `icon` (замена экземпляра) или `Progress circle` Mode=Indeterminate (Loading); цвет спиннера — по тону (дорожка и дуга; у Danger — `text/danger` / `icon/danger`), Disabled — дуга `icon/disabled`.
- `tooltip` с `_Tooltip arrow` — в Hover, только Web: `surface/raised`, обводка `border/default`, текст `text/primary` (у Danger тоже).
- Служебные: `state layer`, `focus ring`, зоны, `safe area · outer`.
- Вложено: `Progress circle` ×140, иконки ×140, `Tooltip` ×28.
- Служебные слои (вариантов из 140): кольцо фокуса 140 · зона Web 140 · зона касания 140 · безопасное поле 140.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`; Pressed — масштаб 0.96; у Link подложка — только слой состояния.
- Default, Hover, Pressed, Disabled — ось State. Loading — свойство False / True (спиннер вместо иконки, кнопка не нажимается); только при State = Default.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо 2 px, зазор 2, повторяет скругление.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Primary · Secondary · Tertiary · Link | Primary |
| Tone | Default · Danger · Accent | Default |
| Size | XS · S · M · L | M |
| Loading | False · True | False |
| State | Default · Hover · Pressed · Disabled | Default |

Матрица: 140 из 384.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Скопировать» | 140 из 140 |
| Icon | замена экземпляра | `icon/plus` | 140 из 140 |
| Focus ring | булево | выкл | 140 из 140 · служебное |
| Show hit area | булево | выкл | 140 из 140 · служебное |
| Safe margin | булево | выкл | 140 из 140 · служебное |

## 6. Content / slots
- Label обязателен: действие, а не «Иконка» («Скопировать адрес», «Закрыть»). Показывается в тултипе (Web) и читается скринридером.
- Тултип — по правилам Tooltip (min-width 58, до 3 строк по 320, дальше «…»); Label — короткое действие, 1–3 слова.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- `click`; при Loading и Disabled не испускается.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Pressed — как у Button: слой 10 % + масштаб 0.96, 120 мс; хаптик `haptic/press` на касании.
- Тултип: в Hover с указателем; сверху, у края экрана — переворот или сдвиг; в тулбаре между соседними кнопками — без задержки. В приложении тултипа нет.
- Зона: S 32 на касании расширяется до 44. Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `<button>` с `aria-label` = Label; Loading — `aria-busy`; Disabled — `aria-disabled`.
- Тултип не заменяет имя: связан через `aria-describedby` только если текст отличается от Label.

## 10. Tokens
- `корень`: заливка / цвет `action/disabled`, `action/primary/default`, `action/secondary/default`, `action/tertiary/default`; интервал `space/6`; высота `control/height/lg`, `control/height/md`, `control/height/sm`, `control/height/xs`; радиус `radius/control`, `radius/control-xs`, `radius/sm`; обводка `control/border/default`; толщина обводки `border/width/default`; ширина `control/height/lg`, `control/height/md`, `control/height/sm`, `control/height/xs`.
- `spinner`: высота `icon/size/lg`, `icon/size/md`, `icon/size/sm`; ширина `icon/size/lg`, `icon/size/md`, `icon/size/sm`.
- `icon`: высота `icon/size/lg`, `icon/size/md`, `icon/size/sm`; ширина `icon/size/lg`, `icon/size/md`, `icon/size/sm`.
- `tooltip`: maxw `size/tooltip/max`; мин. ширина `size/tooltip/min`; отступы `space/10`, `space/16`; радиус `radius/container`.
- Служебные слои (общие правила — `service-layers.md`): `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`; радиус `radius/control`, `radius/control-xs`, `radius/sm` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid`; толщина обводки `border/width/default` · `hit area · app`: видимость `touch/is-coarse` · `focus ring`: радиус `radius/focus-ring`, `radius/focus-ring-inner`, `radius/sm`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `safe area · content`: заливка / цвет `status/success/solid` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin`.
- Значений без переменной: 280 (напр. `hit area · web:w=24`, `hit area · web:h=24`, `hit area · web:w=32`, `hit area · web:h=32`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.
- Иконка крупнее на касании (режим Platform): M 20 → 24, L 24 → 28.

## 12. Figma projection
- Набор `Icon button`, вариантов 140 из 384; оси: Type, Tone, Size, Loading, State.
- Борда: «Icon button — борда · шаблон v3», разделов 12.
- Описание: 2818 знаков, разделы: Status: Level: Кнопка-иконка: Когда использовать: Когда нет: Матрица (30. • Link — • Primary — • Secondary — • Tertiary — • Tone = Danger — Квадрат:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`IconButton`), Vue `packages/vue/src/DsIconButton.vue`, CSS `claude-ds/components/IconButton/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsIconButton>`; Flutter: `DsIconButton`.
- Props: `type`: primary | secondary | tertiary | link; `tone`: default | danger | accent; `size`: xs | s | m | l; `loading`: boolean; `label`: string или слот; `disabled`: boolean.
- Состояния (Default, Hover, Pressed, Disabled): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.
- `label` → `aria-label` и текст тултипа; `icon` — слот.
- `type`: primary | secondary | tertiary | link (по умолчанию — primary, как в Figma; 03.12, было tertiary); `tone` вне матрицы код не применяет.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — `minWidth 58 @tooltip` числом.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- DS Web `baseButton` (Has text=false) и `.button circle` → Icon button; типы — как у Button (матрица 30.11); бывший Ghost — Link (самый частый).
- Строка Icon button в `docs/migration/components.csv` обновлена под типы Figma 2026-11-12.
