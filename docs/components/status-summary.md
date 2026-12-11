# Status summary — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/status-summary.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Status summary`. Status: beta. Level: organism.
- Figma: Components, страница «Status summary» (`2309:3033`), набор `2309:3299`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Status summary», конструкция (`docs/patterns.md`, раздел 0.2). Исходные варианты Figma Column и Row содержат по три Stat card и Button Link «Все воркеры». Beta 20.11 по репо.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Группа плиток Stat card с подписью, значением, тоном по смыслу и действием перехода. В EMCD Mining преднастроены три статуса воркеров. Для другой предметной области React и Vue принимают собственные плитки.
- Когда использовать: обзор численности по статусам с переходами к отфильтрованным спискам. На дашборде Mining Web используется Column справа от графика (patterns §3.4, §7.3).
- Когда нет: Compact (App и мобильный веб) — строки List item со Status и числом (patterns §7.3, §0 п. 7); Layout=Row — не применять, пока не решено (OPEN-QUESTIONS п. 6, E-203); обзор парка с долями статусов — Fleet summary (Status bar внутри); одна метрика — Stat card.
- Правило выбора варианта:
  - Layout: Column — Web, колонка справа от графика, плитки по содержимому (HUG, одной высоты), ниже ссылка «Все воркеры»; в ряду с графиком Status summary — HUG, Chart card — FILL по высоте (08.12, E-410: FILL по соседу сжимал плитки ниже содержимого); Row — три равные плитки в ряд + «Все воркеры». На Compact сводка воркеров — строки Status + число и Button «Все воркеры» (patterns §0 п.7, §7.3, решение 03.12; Row — до решения Стефана, E-203).
  - Пресет EMCD Mining: Danger (Отключённые) → Warning (Нестабильные) → Neutral (Активные). При передаче `items` код сохраняет порядок продукта.
  - Плитка — Stat card Align=Center, Tone по статусу, Link=On (стрелка — «Воркеры» с фильтром статуса); Delta и Info выключены.
  - Show all link — Row и Column (07.12, E-198: в Mining US и WL B2C ссылка есть у колонки); по умолчанию On.
  - Загрузка — плитки Stat card State=Skeleton, Tone=Neutral (тон до данных неизвестен), та же высота; «Все воркеры» остаётся.
  - Row (08.12, E-446): плитки переносятся (wrap, min `size/field/min` 160): 343 — две в ряд и третья на всю ширину, от 520 — три в ряд; обрезки рамкой нет.
- Не делаем: статус только цветом без подписи, Tone для украшения. Для пресета Mining в App применять строки List item.

## 3. Anatomy
- Корень — вертикальный стек, зазор `space/12` / `space/8`; ширина образца числом (Column 160, Row 343).
- `tiles` — плитки, зазор `space/8`: Column — колонкой, Row — рядом поровну.
- `tile · Отключённые` — Stat card Tone=Danger (`status/danger/subtle`); `tile · Нестабильные` — Warning (`status/warning/subtle`); `tile · Активные` — Neutral (`surface/next`, обводка `border/subtle`, `border/width/default`). У всех `radius/container`, отступы `card/padding` / `space/32` / `space/4` (у Center боковые поля `space/4`).
- `all link` — Button Link S «Все воркеры» со стрелкой: `radius/control-xs`, min-width `size/button/min`, зазор `space/4` (Row).
- Вложено: `Stat card` ×6, `Button` ×2.
- Служебные слои (вариантов из 2): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивны вложенные Stat card (стрелка Link) и Button.
- Оси State нет: Hover / Pressed / Focus — у стрелки Stat card (Icon button XS) и Button Link.
- Skeleton — через вложенные Stat card State=Skeleton (в коде `skeleton`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Layout | Column · Row | Column |

Матрица полная: 2 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show all link | булево | вкл | 2 из 2 |

- Show all link по умолчанию On. Свойство управляет видимостью ссылки в Column и Row (Figma read-back 11.12).
- В обоих вариантах Figma доступны свойства трёх вложенных Stat card. Для другого количества плиток в макете собирать группу из Stat card и, при необходимости, Button Link.

## 6. Content / slots
- Figma и вызов без `items` используют значения пресета Mining. В React и Vue с `items` явно передать подписи, значения и тона. Для общей ссылки задать `allLinkLabel` и обработчик либо скрыть её через `showAllLink=false`.
- Длинный текст, языки и текст 200 % — по правилам Stat card (Label одна строка «…», Value одна строка ≤ 240). В Row плитки переносятся по ширине контейнера.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Порядок плиток зеркалится, числа — нет.

## 7. Events
- `item` (React `onItem(item, e)`) получает данные выбранной плитки. Пресет Mining открывает список воркеров с фильтром статуса через обработчик приложения.
- `all` (React `onAllLink`) передаёт действие общей ссылки приложению в Column и Row.

## 8. Behavior
- Статична; смена чисел — без анимации счётчика (по Stat card).
- Column — высота по содержимому (плитки HUG): соседняя карточка графика тянется до Status summary, а не наоборот; плитки не сжимаются ниже содержимого ни в одном режиме Viewport (E-410).

## 9. Accessibility
- Статус не только цветом: подпись всегда.
- Стрелка плитки — Icon button с именем «подпись, число» («Отключённые, 9»).
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо — у вложенных Icon button и Button.

## 10. Tokens
- `корень`: интервал `space/12`, `space/8`.
- `tiles`: gap2 `space/8`; интервал `space/8`.
- `tile · Отключённые`: заливка / цвет `status/danger/subtle`; интервал `space/8`; мин. ширина `size/field/min`; отступы `space/32`, `space/4`, `surface/padding/md`; радиус `radius/container`; обводка `status/danger/subtle`; толщина обводки `border/width/default`.
- `tile · Нестабильные`: заливка / цвет `status/warning/subtle`; интервал `space/8`; мин. ширина `size/field/min`; отступы `space/32`, `space/4`, `surface/padding/md`; радиус `radius/container`; обводка `status/warning/subtle`; толщина обводки `border/width/default`.
- `tile · Активные`: заливка / цвет `surface/next`; интервал `space/8`; мин. ширина `size/field/min`; отступы `space/32`, `space/4`, `surface/padding/md`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `all link`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- Значений без переменной: 2 (напр. `(root):w=160`, `(root):w=343`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Column — Web (Large+); Row — мобильный веб (Compact). App — не используется: List item × 3 с Badge Content=Number.
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Status summary`, вариантов 2 из 2; оси: Layout.
- Борда: «Status summary — борда · шаблон v3», разделов 11.
- Описание: 1541 знаков, разделы: Status: Level: Layout: Правила: Когда использовать: Когда нет: Поиск: A11y: Beta (20. Row (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StatusSummary`), Vue `packages/vue/src/DsStatusSummary.vue`, CSS `claude-ds/components/StatusSummary/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStatusSummary>`; Flutter: `DsStatusSummary`.
- Props: `layout`: column | row; `showAllLink`: boolean = true.
- `offline` / `unstable` / `active` — числа или `items: [{ tone, label, value }]`; `skeleton` — загрузка; `showAllLink` (по умолчанию `true`, Row и Column — E-198) + `allLinkLabel` (по умолчанию «Все воркеры») + `onAllLink`.
- Column — плитки по содержимому (HUG), рядом тянется Chart card: под классом `emcd-fit` до следующего major (NM-23, 08.12); без него плитки делят высоту колонки.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — не прогонялся: перевод в beta 20.11 по репо (код, README, `docs/patterns.md`); плагины — вместе с правкой описания набора в Figma.
- `variables-check.plugin.js` — не прогонялся: перевод в beta 20.11 по репо (код, README, `docs/patterns.md`); плагины — вместе с правкой описания набора в Figma.
- `audit-parity.plugin.js` — не прогонялся: перевод в beta 20.11 по репо (код, README, `docs/patterns.md`); плагины — вместе с правкой описания набора в Figma.
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд (Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, 200 %, RTL); код есть (React / Vue / CSS), манифеста кода нет — parity props пропущена.

## 15. Migration
- Web App «Дашборд» — плитки статусов справа от графика → Layout=Column; мобильный веб — ряд плиток → Layout=Row.

Осталось доделать (после пакета правок beta 2026-11-13):
- Figma: Status в описании набора → beta; добавить разделы «Когда использовать:» и «A11y:» (draft-audit DESC).
- Плагины audit / variables-check / audit-parity и стенд.
