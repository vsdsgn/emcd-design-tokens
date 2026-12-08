# Segment — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/segment.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Segment`. Status: beta. Level: atom.
- Figma: Components, страница «Segment» (`1012:9`), набор `46:336`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Элемент Segmented. Отдельно не используется.
- Когда использовать: только внутри Segmented (режим или период из 2–4).
- Когда нет: фильтры — Chip; разделы экрана — Tab.
- Правило выбора варианта:
  - Tone: Neutral — по умолчанию; Accent — режим с промо или главным действием (редко): выбранный — тинт `accent/subtle`, подпись `accent/on-subtle`. Тонов Success / Danger нет (сняты 2026-11-15): направление сделки — подписью, не цветом.
  - Size — из Segmented: S, M, L (XL снят 2026-11-17).
  - Show label=false — сегмент только с иконкой.

## 3. Anatomy
- Корень: `icon` · `label`; подложка выбранного.
- Служебные: `state layer`, `focus ring`, зоны, `safe area · outer`.
- Вложено: иконки ×21.
- Служебные слои (вариантов из 21): кольцо фокуса 21 · зона Web 21 · зона касания 21 · безопасное поле 21.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`.
- Default, Hover, Pressed, Disabled × Selected Off | On; Disabled — подложка `action/disabled`, подпись `text/disabled`.
- Матрица 21 из 48: тон Accent — только там, где он виден (выбранный сегмент); полный перечень — в строке «Матрица:» описания набора.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M · L | M |
| Selected | Off · On | Off |
| Tone | Neutral · Accent | Neutral |
| State | Default · Hover · Disabled · Pressed | Default |

Матрица: 21 из 48.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Купить» | 21 из 21 |
| Show label | булево | вкл | 21 из 21 |
| Icon | булево | выкл | 21 из 21 |
| Icon · swap | замена экземпляра | `icon/plus` | 21 из 21 |
| Focus ring | булево | выкл | 21 из 21 · служебное |
| Show hit area | булево | выкл | 21 из 21 · служебное |
| Safe margin | булево | выкл | 21 из 21 · служебное |

## 6. Content / slots
- Длинный текст: одна строка, усечение многоточием по max-width 200 (подпись); полный текст — в `title` / тултипе. Сегменты в Segmented — равной ширины: подпись FILL по центру, усекается по ширине сегмента (03.12).
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- Собственных нет: `change` испускает Segmented.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Смена выбранного — подложка переезжает (правила — у Segmented); хаптик `haptic/selection`.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `role="radio"` внутри `role="radiogroup"` (Segmented); Стрелки меняют выбор.
- Сегмент только с иконкой — `aria-label`.

## 10. Tokens
- `корень`: заливка / цвет `accent/subtle`, `action/disabled`, `control/segment`; интервал `space/6`; высота `control/height/lg`, `control/height/md`, `control/height/xs`; отступы `control/padding-x/lg`, `control/padding-x/sm`, `space/12`; радиус `radius/control-sm`, `radius/sm`, `radius/xs`.
- `icon`: высота `icon/size/md`, `icon/size/sm`; ширина `icon/size/md`, `icon/size/sm`.
- `label`: заливка / цвет `accent/on-subtle`, `text/disabled`, `text/primary`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`, `type/label/sm`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/focus-ring-inner`, `radius/focus-ring-sm`, `radius/focus-ring-xs`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`; радиус `radius/sm`, `radius/xs`.
- Значений без переменной: 42 (напр. `hit area · web:w=60`, `hit area · web:h=24`, `hit area · web:w=71`, `hit area · web:h=40`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Segment`, вариантов 21 из 48; оси: Size, Selected, Tone, State.
- Борда: «Segment — борда · шаблон v3», разделов 12.
- Описание: 1203 знаков, разделы: Status: Level: Сегмент — Tone: Только внутри Segmented. Поиск: Legacy: Размеры (01. Когда использовать: Когда нет: Правила: Длинный текст:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Segment`), Vue `packages/vue/src/DsSegment.vue`, CSS `claude-ds/components/Segment/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSegment>`; Flutter: `DsSegment`.
- Props: `size`: s | m | l; `selected`: boolean; `tone`: neutral | accent; `label`: string или слот; `showLabel`: boolean = true; `icon`: boolean = false; `disabled`: boolean.
- Состояния (Default, Hover, Disabled, Pressed): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — `maxWidth 200 @label` числом.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- DS Web `base segmented picker item / text | icon only`: status | color neutral | brand → Tone Neutral | Accent (danger | success — MAJOR: тонов нет с 2026-11-15, → Neutral); size sm | lg → Size M | L; active → Selected; icon only → Show label=false.
