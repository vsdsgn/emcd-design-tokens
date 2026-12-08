# Pagination item — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/pagination-item.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Pagination item`. Status: beta. Level: atom.
- Figma: Components, страница «Pagination item» (`1012:13`), набор `148:1633`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Номер страницы в Pagination. Отдельно не используется.
- Когда использовать: только внутри Pagination — номер страницы или «…».
- Когда нет: отдельно в макете; переключение разделов — Tab или Segment.
- Правило выбора варианта:
  - Size: S 32 — плотные таблицы; M 40 — по умолчанию. В одной пагинации один размер.
  - Selected=On — текущая страница, ровно одна на пагинацию; у выбранной есть Hover / Pressed, Disabled нет (14 из 16).
  - «…» — пропуск страниц, не нажимается.
- Не делаем: два выбранных номера; разные размеры в одной пагинации; нажимаемое «…».

## 3. Anatomy
- Корень: высота `control/height/sm` | `control/height/md`, ширина по содержимому, min-width = высота (`control/height/*`), отступы `space/8`, радиус `radius/control-sm` | `radius/control`.
- `page` — число (`font/family/text`, `type/label/md`, `font-weight/medium`, цифры табличные).
- Служебные: `state layer`, `focus ring`, `hit area · web` / `hit area · app`, `safe area · outer` (свойства Focus ring, Show hit area, Safe margin).
- Служебные слои (вариантов из 14): кольцо фокуса 14 · зона Web 14 · зона касания 14 · безопасное поле 14.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`.
- Default — без подложки, `text/primary`; Hover / Pressed — слой `state/layer` × `state/hover` / `state/pressed`; Disabled — `text/disabled`, без подложки и без Hover.
- Selected=On — `accent/subtle` + `text/accent`; Hover / Pressed выбранной — тот же слой состояния поверх.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M | M |
| Selected | Off · On | Off |
| State | Default · Hover · Pressed · Disabled | Default |

Матрица: 14 из 16.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Focus ring | булево | выкл | 14 из 14 · служебное |
| Page | текст | «1» | 14 из 14 |
| Show hit area | булево | выкл | 14 из 14 · служебное |
| Safe margin | булево | выкл | 14 из 14 · служебное |

## 6. Content / slots
- Page — число или «…», одна строка (`maxLines` 1, 03.12); не усекается: ширина — по числу («1024» → 47), минимум — высота контрола. Больше 4 цифр не передавать — Pagination сокращает ряд через «…».
- Цифры не переводятся и не зеркалятся; порядок номеров в RTL зеркалит Pagination. Языки: в Page передаётся только число — правила те же.
- Текст 200 %: те же правила — число одна строка, не усекается; высота плашки 32 / 40 не меняется (проверено на стенде).

## 7. Events
- `click` — переход на страницу; смену страницы испускает Pagination. «…» и Disabled событий не дают.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- Кнопка, имя «Страница N»; у выбранной `aria-current="page"`.
- Tab — фокус, Enter / Пробел — переход.

## 10. Tokens
- `корень`: заливка / цвет `accent/subtle`; высота `control/height/md`, `control/height/sm`; мин. ширина `control/height/md`, `control/height/sm`; отступы `space/8`; радиус `radius/control`, `radius/sm`.
- `page`: заливка / цвет `text/accent`, `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/focus-ring`, `radius/focus-ring-inner`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`; радиус `radius/control`, `radius/sm`.
- Min / max корня: minWidth 40 control/height/md, minWidth 32 control/height/sm.
- Значений без переменной: 28 (напр. `hit area · web:w=40`, `hit area · web:h=40`, `hit area · web:w=32`, `hit area · web:h=32`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Pagination item`, вариантов 14 из 16; оси: Size, Selected, State.
- Борда: «Pagination item — борда · шаблон v3», разделов 12.
- Описание: 825 знаков, разделы: Status: Level: A11y: Когда использовать: Когда нет: Правила: Матрица: Legacy:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsPaginationItem>`; Flutter: `DsPaginationItem`.
- Props: `size`: s | m; `selected`: boolean; `page`: string или слот; `disabled`: boolean.
- Состояния (Default, Hover, Pressed, Disabled): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- В описании Figma строки Legacy нет.

Осталось доделать (после пакета правок beta 2026-11-13):
- «…»: в наборе нет варианта или свойства для ненажимаемого пропуска.
