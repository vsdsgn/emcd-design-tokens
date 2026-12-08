# Tab — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/tab.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Tab`. Status: beta. Level: atom.
- Figma: Components, страница «Tab» (`1012:8`), набор `45:155`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Переключение разделов одного экрана (История: Начисления / Выплаты / Воркеры). Выбранный — подчёркивание.
- Когда использовать: только внутри Tabs — один из 2–6 разделов одного уровня, контент меняется под табами.
- Когда нет: выбор значения или режима — Segmented; фильтр списка — Chip (кроме статусов в списке воркеров на Web, patterns §7.3); переход на другой экран — навигация.
- Правило выбора варианта:
  - Size: S 32 — мини-табы внутри виджета или карточки; M 48 — App и мобильный веб; L 56 — Web, разделы внутри страницы; Page 64 (до 2026-11-17 — XL; текст 20, `type/heading/md`, Medium — 16.11 по продукту Web App) — табы-заголовок страницы, не размер контрола. В одном баре один размер.
  - Counter — `Badge` Content=Number, Tone Neutral; Accent / Danger — только если требует действия.
  - Icon — редко, только если у всех табов.
  - Status dot (18.11): точка статуса `Marker` (Shape=Dot, Size=S) перед подписью — табы-фильтры по статусу («Активные» Success, «Нестабильные» Warning, «Отключённые» Danger); тон — у открытого экземпляра `status dot`

## 3. Anatomy
- Корень: `icon` · `label` · `Badge` (Content=Number, свойство Counter); `indicator` — подчёркивание выбранного (3 px у L / Page, 2 px у S / M).
- Служебные: `state layer`, `focus ring`, зоны, `safe area · outer`.
- Вложено: иконки ×36, `Marker` ×32, `Badge` ×36.
- Служебные слои (вариантов из 36): кольцо фокуса 36 · зона Web 36 · зона касания 36 · безопасное поле 36.

## 4. States
- Группа модели состояний (`docs/components.md`): Навигация: индикатор `border/accent`; Hover / Pressed — слой состояния и цвет текста.
- Default, Hover, Pressed, Disabled × Selected Off | On; Skeleton — загрузка (без Selected: 36 из 40).
- Индикатор: Selected=On — `border/accent`; Pressed (Off) — `border/strong`; Disabled·On — `control/border/disabled`.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M · L · Page | M |
| Selected | Off · On | Off |
| State | Default · Hover · Pressed · Disabled · Skeleton | Default |

Матрица: 36 из 40.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Воркеры» | 36 из 36 |
| Counter | булево | выкл | 36 из 36 |
| Icon | булево | выкл | 36 из 36 |
| Icon · swap | замена экземпляра | `icon/plus` | 36 из 36 |
| Focus ring | булево | выкл | 36 из 36 · служебное |
| Show hit area | булево | выкл | 36 из 36 · служебное |
| Safe margin | булево | выкл | 36 из 36 · служебное |
| Status dot | булево | выкл | 32 из 36 |

## 6. Content / slots
- Длинный текст: одна строка, усечение многоточием по max-width 240 (подпись); полный текст — в `title` / тултипе. Подпись FILL по центру — усекается и в табах равной ширины (03.12).
- Overflow: бар скроллится по горизонтали, без «Ещё».
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Порядок табов и направление скролла зеркалятся.

## 7. Events
- Собственных нет: `change` / `update:modelValue` испускает Tabs.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Смена выбранного: индикатор переезжает (в Tabs); хаптик `haptic/selection` на касании.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `role="tab"` в `role="tablist"`, `aria-selected`, `aria-controls` → панель.
- ← / → — переход, Home / End — края, Tab — выход в панель.

## 10. Tokens
- `корень`: интервал `space/6`, `space/8`; высота `control/height/2xl`, `control/height/lg`, `control/height/sm`, `control/height/xl`.
- `icon`: высота `icon/size/md`, `icon/size/sm`, `icon/size/xs`; ширина `icon/size/md`, `icon/size/sm`, `icon/size/xs`.
- `status dot`: высота `size/dot/sm`; ширина `size/dot/sm`.
- `label`: заливка / цвет `text/disabled`, `text/primary`, `text/secondary`; типографика `font-weight/medium`, `font/family/display`, `font/family/text`, `type/heading/md`, `type/label/lg`, `type/label/md`.
- `counter`: заливка / цвет `status/neutral/subtle`; maxw `size/counter/max`; minh `size/counter-height/md`, `size/counter-height/sm`; мин. ширина `size/counter-height/md`, `size/counter-height/sm`; отступы `space/4`, `space/6`; радиус `radius/full`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `indicator`: заливка / цвет `border/accent`, `border/default`, `border/strong`, `control/border/disabled`; высота `size/tab-indicator/lg`, `size/tab-indicator/sm`; радиус `radius/full`, `radius/none`.
- `skeleton`: заливка / цвет `skeleton/base`; радиус `radius/chip`, `radius/control-xs`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/focus-ring-inner`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin`.
- Значений без переменной: 96 (напр. `hit area · web:w=60`, `hit area · web:h=48`, `indicator:w=60`, `hit area · web:w=69`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.
- Размер по умолчанию — M (набор, React / Vue). Рекомендуемый по сценарию: App и Mobile web — M; Web (разделы внутри страницы) — L, задаётся явно.

## 12. Figma projection
- Набор `Tab`, вариантов 36 из 40; оси: Size, Selected, State.
- Борда: «Tab — борда · шаблон v3», разделов 12.
- Описание: 1732 знаков, разделы: Status: Level: Таб: Когда использовать: Когда нет: Правила: Матрица: Overflow: A11y: Поиск: Legacy: Размеры (01.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Tab`), Vue `packages/vue/src/DsTab.vue`, CSS `claude-ds/components/Tab/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTab>`; Flutter: `DsTab`.
- Props: `size`: s | m | l | page; `selected`: boolean; `label`: string или слот; `counter`: boolean = false; `icon`: boolean = false; `statusDot`: boolean = false; `disabled`: boolean; `skeleton`: boolean.
- Состояния (Default, Hover, Pressed, Disabled, Skeleton): Focus, Hover, Pressed — из платформы, не props; `disabled`, `skeleton` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — `maxWidth 240 @label` числом.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- DS Web `base tab item`, `tab item`: size mobile | desktop → Size M | L (44 → 48, 60 → 56); selected → Selected; state skeleton | default | hover | pressed | disabled → State; focus → Focus ring; counter badge → Counter (Badge Content=Number).
- `widget Navigation header / .tab` → Size Page / M; `.tabs` в bar widget (30) → Size S (32).
