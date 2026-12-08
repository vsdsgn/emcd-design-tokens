# Pagination — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/pagination.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Pagination`. Status: beta. Level: molecule.
- Figma: Components, страница «Pagination» (`367:629`), набор `148:10702`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Пагинация таблиц и списков: номера страниц или диапазон со стрелками.
- Когда использовать: отчёты на Web, где важно знать позицию и переходить к странице (patterns §6.4).
- Когда нет: таблицы и списки (воркеры, выплаты, устройства, пользователи) — «Показать ещё»: Button Secondary M по центру под таблицей (patterns §6.4); Compact — «Показать ещё» / бесконечная прокрутка; меньше двух страниц — не показываем.
- Правило выбора варианта:
  - Type: Pages — Web: первая, последняя, текущая ± 1 и «…»; Compact — «21–40 из 340» и стрелки (Compact viewport, узкие колонки).
  - Size: S | M — как у контролов таблицы; в одной пагинации один размер.
  - Место: справа под таблицей (в RTL — слева).
  - Стрелки на первой / последней странице — Disabled.
  - Только при явной навигации по страницам: в проде номеров страниц нет нигде (`docs/migration/prod-refs-2026-11-14.md`).
- Не делаем: пагинация при одной странице; все номера подряд без «…»; два выбранных номера.

## 3. Anatomy
- Корень — ряд, зазор `space/4`, высота по содержимому: `previous` → номера (вложенные Pagination item) и `ellipsis` «…» (`type/label/md`, `text/secondary`) → `next`.
- Compact: `previous` → `range` (`type/label/md`, `font-weight/medium`, `text/secondary`, отступ `space/8`, ширина по содержимому) → `next`; высота `control/height/sm` | `control/height/md`.
- `previous` / `next` — стрелки как Icon button Link: `control/height/sm` | `control/height/md`, радиус `radius/sm` | `radius/control`.
- Pagination item — ширина по содержимому, min = высоте (`control/height/*`), отступы `space/8`.
- Вложено: `Icon button` ×8, `Pagination item` ×12.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): наследует вложенные: номера — Pagination item (плашка), стрелки — Icon button Link.
- Своей оси State нет. Текущая страница — Pagination item Selected=On (`accent/subtle`); стрелка на первой / последней странице — Disabled.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Pages · Compact | Pages |
| Size | S · M | M |

Матрица полная: 4 вариантов.

- Свойств у набора нет: номера, текущая страница и текст диапазона задаются во вложенных экземплярах и слое `range`.

## 6. Content / slots
- Номера — числа; ширина пункта — по числу («1024» — 47). Диапазон — «21–40 из 340», формат и слово «из» — по локали.
- Длинный текст и языки: своего текста, кроме `range`, нет; номера и диапазон — одна строка, не усекаются (03.12); ширина ряда — по числам, больше 4 цифр — сокращение ряда через «…».
- RTL: порядок зеркалится, стрелки отражаются, цифры — нет.
- Текст 200 %: те же правила — номера и диапазон одна строка, не усекаются; высота плашки не меняется.

## 7. Events
- `change` (номер страницы) — по нажатию на номер или стрелку.

## 8. Behavior
- Hover / Pressed — у Pagination item и стрелок.
- Хаптик: `haptic/selection` при смене страницы (App).

## 9. Accessibility
- `nav` с `aria-label` «Пагинация»; текущая — `aria-current="page"`; стрелки — «Предыдущая страница» / «Следующая страница».
- Клавиатура: Tab по элементам, Enter / Space.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 10. Tokens
- `корень`: интервал `space/4`.
- `previous`: интервал `space/6`; высота `control/height/md`, `control/height/sm`; радиус `radius/control`, `radius/sm`; ширина `control/height/md`, `control/height/sm`.
- `Pagination item`: заливка / цвет `accent/subtle`; высота `control/height/md`, `control/height/sm`; мин. ширина `control/height/md`, `control/height/sm`; отступы `space/8`; радиус `radius/control`, `radius/sm`.
- `ellipsis`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`; высота `control/height/md`, `control/height/sm`; ширина `size/media/md`, `size/media/sm`.
- `next`: интервал `space/6`; высота `control/height/md`, `control/height/sm`; радиус `radius/control`, `radius/sm`; ширина `control/height/md`, `control/height/sm`.
- `range`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`; отступы `space/8`.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Pagination`, вариантов 4 из 4; оси: Type, Size.
- Борда: «Pagination — борда · шаблон v3», разделов 11.
- Описание: 1036 знаков, разделы: Status: Level: Когда использовать: Когда нет: Pages — Prev/next — A11y: Хаптик: Правила:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsPagination>`; Flutter: `DsPagination`.
- Props: `type`: pages | compact; `size`: s | m.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; длинный текст и языки — подменой подписей вложенных Pagination item; правки высоты Compact и ширины Pagination item 13.11 стендом не перепроверены; код — HTML/CSS.

## 15. Migration
- Legacy нет: в legacy и продуктах не найдена, нарисована в стиле 2.0 → Type Pages | Compact, Size S | M; Pagination item — Selected Off | On × State Default | Hover | Pressed | Disabled. Опоры в проде нет: таблицы листаются «Показать ещё» (`docs/migration/prod-refs-2026-11-14.md`).

Осталось доделать (после пакета правок beta 2026-11-13):
- Стрелки Disabled на первой / последней странице в вариантах не показаны.
- Нет свойств для текущей страницы и числа страниц — на решение.
