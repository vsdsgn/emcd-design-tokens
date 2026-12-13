# Page indicator — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/page-indicator.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Page indicator`. Status: beta. Level: molecule.
- Figma: Components, страница «Page indicator» (`367:894`), набор `149:1764`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Индикатор страниц карусели: ряд точек, текущая — вытянутая.
- Когда использовать: карусель из 2–5 слайдов — промо, онбординг, сторис-баннеры.
- Когда нет: больше 5 слайдов — счётчик «3 / 12»; шаги процесса — Step / Step progress.
- Правило выбора варианта:
  - Count: 2–5 — по числу слайдов.
  - Selected: номер текущего слайда, не больше Count (матрица 14 из 20). Выбрана ровно одна точка.
  - Место: по центру под каруселью, отступ `space/12`; на изображении — поверх затемнения.
- Не делаем: больше 5 точек; на пёстром фоне без затемнения; две выбранные точки.

## 3. Anatomy
- Корень — ряд вложенных `_Page dot`, зазор `space/6`.
- `_Page dot`: `size/dot/sm` (6), `radius/chip`; обычная — `icon/tertiary`, выбранная — вытянутая (16), `control/checked`.
- Вложено: `_Page dot` ×54.
- Служебные слои (вариантов из 14): кольцо фокуса 14 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- Состояний нет; позиция — ось Selected.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Count | 2 · 3 · 4 · 5 | 2 |
| Selected | 1 · 2 · 3 · 4 · 5 | 1 |

Матрица: 14 из 20.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Focus ring | булево | выкл | 14 из 14 · служебное |

## 6. Content / slots
- Текста нет: длинный текст, языки и 200 % не влияют.
- RTL: порядок точек зеркалится.

## 7. Events
- Собственных нет. Точки кликабельны (`click` — переход на слайд), только если есть видимые стрелки или свайп.

## 8. Behavior
- Смена выбранной точки — 200 мс; при «Уменьшить движение» — без анимации.

## 9. Accessibility
- Озвучивается позиция: «Слайд 3 из 5».
- При поддержке стрелок или свайпа точки работают как кнопки. У каждой отдельная зона `touch/min`. Декоративные точки сохраняют компактный размер.

## 10. Tokens
- `корень`: интервал `space/6`.
- `_Page dot`: заливка / цвет `icon/primary`, `icon/tertiary`; высота `size/dot/sm`; радиус `radius/chip`; ширина `size/dot/sm`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/sm`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring`.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Page indicator`, вариантов 14 из 20; оси: Count, Selected.
- Борда: «Page indicator — борда · шаблон v3», разделов 12.
- Описание: 886 знаков, разделы: Status: Level: Когда использовать: Когда нет: Активная — A11y: Правила: Матрица: Фокус:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`PageIndicator`), Vue `packages/vue/src/DsPageIndicator.vue`, CSS `claude-ds/components/PageIndicator/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsPageIndicator>`; Flutter: `DsPageIndicator`.
- Props: `count`: 2 | 3 | 4 | 5; `selected`: 1 | 2 | 3 | 4 | 5.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; текста и булевых свойств у набора нет; цвет выбранной точки (`icon/accent`) после правки 13.11 стендом не перепроверен; кода нет — parity props пропущена.

## 15. Migration
- DS Web `base carousel indicator` → Page indicator: Count 2–5, Selected 1–5.
