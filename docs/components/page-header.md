# Page header — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/page-header.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Page header`. Status: beta. Level: organism.
- Figma: Components, страница «Header» (`366:5290`), набор `67:410`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Header», организм. Вложены Breadcrumbs, Button (слот Actions) и Tabs (слот Tabs); служебных слоёв у корня нет.
- Системные контракты (`docs/contracts-system/`): Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Шапка страницы: заголовок раздела / объекта, подзаголовок-сводка, действия страницы, табы разделов.
- Когда использовать: заголовок страницы на Web с действиями справа; заголовок под Top bar на корневых экранах App / мобильного веба.
- Когда нет: вложенный экран на Compact — Top bar; описание раздела — текст в контенте, не подзаголовок.
- Правило выбора варианта:
  - Size: Large — Web (Large+), Heading/XL, действия справа (до двух: Secondary M + Primary M); Compact — под Top bar на корневых экранах App / мобильного веба, Heading/LG, действия — в Top bar; если действие нужно на экране — ряд под заголовком (Show actions); не помещаются — кнопки следующим рядом (раскладка, подписи кнопок — одна строка).
  - Breadcrumbs: On — только на вложенных страницах Web (2+ уровня); иначе Off.
  - Show tabs: On — табы разделов; в слоте Tabs — Tabs того же размера, что шапка (M / L); табы — последним элементом, контент сразу под ними.
  - Show subtitle: подзаголовок — сводка одной строкой, не описание раздела.
  - Compact: Show actions по умолчанию On (свойство общее для Size); на корневых экранах App действия — в Top bar, в экземпляре Show actions = Off.
  - Content (06.12, E-056, D2): Title — по умолчанию (заголовок, подзаголовок, табы под ним по Show tabs); Tabs only — раздел, где Tabs раздела стоят вместо заголовка (Web App: Дашборд · Воркеры · История…, прод 170438:60069): Tabs + действие справа (Button Link M «Подключить»), линия `border/subtle` под всей шапкой; Large — высота 80 (D2), Tabs Size=Page, низ по линии; Compact — Tabs M + Icon button M. Заголовок, подзаголовок и крошки в Tabs only не выводятся (свойства действуют в Title); Show tabs не действует — вкладки и есть содержимое.
- Не делаем: breadcrumbs на корневых страницах; больше двух действий; Tabs другого размера, чем шапка, или не последним элементом; описание раздела в подзаголовке.

## 3. Anatomy
- Корень — вертикальный стек, отступы `control/padding-x/lg` / `space/4` / `space/8`, зазоры `space/12` / `space/16`; ширина числом (Large 1120, Compact 375).
- `breadcrumbs` — Breadcrumbs, зазор `space/8` (Breadcrumbs = On).
- `title row` (зазор `space/12` / `space/16`): `text` (зазор `space/4`, min-width `size/page-header/text-min`) и слот Actions (Button `control/height/md`, зазор `space/8`).
- `title` — `font/family/display`, bold, `text/primary`: Large `type/heading/xl`, Compact `type/heading/lg`.
- `subtitle` — `type/body/md`, `text/secondary`.
- Слот Tabs — Tabs, линия `border/subtle`, зазоры `space/16` / `space/24`.
- Вложено: `Breadcrumbs` ×2, `Button` ×3, `Tabs` ×4, `Icon button` ×2.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивны вложенные Breadcrumbs, Button, Tabs.
- Оси State нет: Hover / Pressed / Focus / Disabled — у вложенных Breadcrumbs, Button и Tabs.
- Large — действия справа от заголовка; Compact — заголовок мельче, действия на стенде под текстом.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | Large · Compact | Large |
| Content | Title · Tabs only | Title |

Матрица полная: 4 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Воркеры» | 2 из 4 · так задумано: Content=Tabs only (06.12, E-056): заголовка нет — Tabs раздела вместо заголовка (D2, прод 80) |
| Subtitle | текст | «12 активных из 14 · хешрейт 1.42 PH/s» | 2 из 4 · так задумано: Content=Tabs only: подзаголовка нет |
| Show subtitle | булево | вкл | 2 из 4 · так задумано: Content=Tabs only: подзаголовка нет |
| Breadcrumbs | булево | выкл | 2 из 4 · так задумано: Content=Tabs only: крошек нет (верхний уровень раздела) |
| Show actions | булево | вкл | 4 из 4 |
| Show tabs | булево | выкл | 2 из 4 · так задумано: Content=Tabs only (06.12, E-056): вкладки — само содержимое шапки, слот Tabs показан всегда; свойство действует в Content=Title |
| Actions | слот | — | 4 из 4 |
| Tabs | слот | — | 4 из 4 |

- Title, Subtitle — текст; Show subtitle, Show actions — по умолчанию On; Breadcrumbs, Show tabs — Off.
- Actions, Tabs — слоты; текст стенда в содержимое слотов не попадает.

## 6. Content / slots
- При `emcd-fit` заголовок и подзаголовок занимают по одной строке и усекаются многоточием. Когда нужно полное название или сводка, укажите `wrapText`: текст переносится в своей колонке, включая длинные слова (`R-TXT-04`).
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. На стенде направление не переключается: ar проверен только на обрезку.
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: заголовок и подзаголовок одна строка, «…» (Large 1120 шире ячейки 360 — видна часть).
- Текст 200 %: у однострочного режима те же пределы. При `wrapText` текст остаётся видимым с переносом, вкладки следуют после строки заголовка и действий.

## 7. Events
- Своих нет: `click` — у кнопок (Actions), крошек и табов.

## 8. Behavior
- Статична; смена таба — по правилам Tabs.
- Compact: табы шире корня — горизонтальный скролл (по Tabs).

## 9. Accessibility
- Заголовок — `h1` по умолчанию, `level` задаёт `h1`–`h3`. `wrapText` сохраняет семантику заголовка и порядок фокуса. В режиме Tabs only заголовок доступен скринридеру и скрыт визуально.
- Breadcrumbs — `nav` с `aria-label` «Хлебные крошки», текущий — `aria-current`.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Breadcrumbs, Button, Tabs.

## 10. Tokens
- `корень`: интервал `space/12`, `space/16`, `space/24`; отступы `control/padding-x/lg`, `space/4`, `space/8`; обводка `border/subtle`.
- `breadcrumbs`: интервал `space/8`.
- `title row`: интервал `space/16`.
- `text`: интервал `space/4`; мин. ширина `size/page-header/text-min`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`, `type/heading/xl`.
- `subtitle`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `Actions`: gap2 `space/8`; интервал `space/8`; отступы `space/24`, `space/6`.
- `Button`: заливка / цвет `action/primary/default`, `action/secondary/default`; интервал `space/4`; высота `control/height/md`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`, `radius/xs`.
- `Tabs`: интервал `space/16`, `space/24`, `space/32`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `Icon button`: заливка / цвет `action/primary/default`; интервал `space/6`; высота `control/height/md`; радиус `radius/control`; ширина `control/height/md`.
- Значений без переменной: 5 (напр. `(root):w=1120`, `(root):w=375`, `(root):h=80`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Large — Web (Large+); Compact — App и мобильный веб, под Top bar на корневых экранах.
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Page header`, вариантов 4 из 4; оси: Size, Content.
- Борда: «Page header — борда · шаблон v3», разделов 11.
- Описание: 1376 знаков, разделы: Status: Level: Шапка страницы: Size: Правила: A11y: Когда использовать: Когда нет: Поиск: Legacy: Compact (01.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`PageHeader`), Vue `packages/vue/src/DsPageHeader.vue`, CSS `claude-ds/components/PageHeader/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsPageHeader>`; Flutter: `DsPageHeader`.
- Props: `wrapText`: boolean = false. В Content=Title показывает заголовок и подзаголовок полностью с переносом, включая `emcd-fit`..
- `breadcrumbs`, `actions`, `tabs` — слоты; булевы Figma (Breadcrumbs, Show actions, Show tabs) в коде — наличие слота, `showActions` / `showTabs` / `showSubtitle` по умолчанию — есть ли содержимое; крошки оборачиваются в `nav` (`breadcrumbsLabel`, по умолчанию «Хлебные крошки»).
- `level` — уровень заголовка 1–3 (по умолчанию `h1`). Фильтры и сортировка экрана (Select, Segmented) — не Actions: остаются в меню экрана рядом с шапкой.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — ширина корня числом (1120 / 375).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; Large шире ячеек стенда — действия видны только на листах 200 % и свойств, текст и языки — по видимой части; RTL на стенде не зеркалится; код есть (19.11, демо майнинга — Калькулятор и Watcher-link Web), манифеста кода нет — parity props пропущена.

## 15. Migration
- DS Web widget Navigation header → Page header (Size Large / Compact; Breadcrumbs, Show subtitle, Show actions, Show tabs; слоты Actions, Tabs).
