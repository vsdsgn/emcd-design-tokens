# Sidebar — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/sidebar.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Sidebar`. Status: beta. Level: organism.
- Figma: Components, страница «Navigation» (`366:3392`), набор `66:370`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Navigation», организм. Слоты Header (логотип), Nav (Nav item), Footer (настройки, профиль); промо-карточка — вложенный Promo card (свойство Promo). Служебных слоёв у корня нет.
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Сайдбар: основная навигация Web на Expanded и шире. Плавающая панель L1 на `bg/base` с отступом 12 (как в продуктах).
- Когда использовать: основная навигация Web (Web App, Monitoring, WL): Expanded и шире — Collapsed=Off, Medium — рейка Collapsed=On; мобильный веб — Layout=Fullscreen по бургеру из Top bar (Layout / Compact Kind=Mobile web · Menu, patterns §1.2).
- Когда нет: App — Tab bar; подразделы экрана — Tabs; Tab bar на мобильном вебе нет (patterns §1.2).
- Правило выбора варианта:
  - Collapsed: Off (240) — Large+ по умолчанию; On (72) — Medium или по кнопке «свернуть», подписи пунктов — в Tooltip.
  - Все Nav item в сайдбаре — в одном значении Collapsed с корнем; Selected — ровно один пункт.
  - Promo: On — промо-карточка (Promo card) в развёрнутом сайдбаре; при Collapsed=On промо нет.
  - Header — `brand` (логотип продукта / бренда, WL подставляет свой; справа язык — Button Tertiary XS (19.11, по экрану Figma — нейтральная)) и `cta` — Button Primary S на всю ширину («Подключить оборудование»); Footer — настройки и `account` (переключатель профиля). По актуальному сайдбару майнинга из DS Web (17.11); баланс и кнопки CHW — не наши.
  - Порядок (16.11, по продукту Web App): Header → Nav → Promo card → Footer; промо стоит над профилем, Nav занимает оставшуюся высоту.
  - Зазор пунктов Nav — `space/2` (17.11, по макету сайдбара).
- Не делаем: сайдбар на Compact; развёрнутые и свёрнутые пункты в одном сайдбаре; два выбранных пункта; сайдбар на подложке L1–L3 (он сам — L1 на `bg/base`).

## 3. Anatomy
- Корень — вертикальный стек, отступ `space/12`, зазор `space/8`, `radius/container`; ширина `size/sidebar/expanded` / `collapsed` (240 / 72), высота 800 — числом (образец).
- Поверхность: Expressive — `material/regular/fill` + `material/regular/blur`, кромка `edge/hairline`; Base — непрозрачная поверхность без блюра.
- Header (вертикальный, зазор `space/12`, отступ снизу `space/12`): `brand` — ряд высотой 48 (`logo (placeholder)` — `font/family/display`, `type/heading/lg`, `font-weight/bold`, `text/primary`; `language` — Button Tertiary XS), `cta` — Button Primary S.
- `promo` — Promo card Size=S с картинкой (Show media = On): `surface/level-1`, `radius/container`, отступ `space/16`, обводка `border/subtle`.
- Nav (зазор `space/4`): Nav item (`size/row/compact`, `radius/control`); `divider` — линия `border/subtle` между группами.
- Footer (зазор `space/4`): Nav item настроек и `account` — ряд (заливка `surface/level-2`, `radius/control`, отступ и зазор `space/8`): Avatar M, имя (`type/label/md`, `text/primary`, усечение), ссылка «Профиль» (`type/label/sm`, `text/accent`), шеврон вниз; при Collapsed=On — только Avatar.
- Вложено: `logo/Brand logo` ×4, `Button` ×2, `Nav item` ×21, `Promo card` ×3, `_List row` ×2, `_Sidebar avatar trigger` ×1, `Icon button` ×1, иконки ×6, `_Sidebar nav item` ×12.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Контейнер: своих состояний нет; Hover / Pressed / Selected / Focus — у вложенных Nav item и Promo card.
- Collapsed=Off — иконка + подпись, промо-карточка, Badge Content=Number справа.
- Collapsed=On — только иконки 36 × 36, Badge Content=Number поверх иконки, логотип — монограмма; подпись — в Tooltip справа.
- Selected пункта — подложка и полоса слева (Nav item).
- Пункты Layout=Full — служебный набор `_Sidebar nav item` (State Default / Hover / Pressed, Selected, тон бейджа), триггер аккаунта — `_Sidebar avatar trigger` (State Default / Hover / Pressed): их состояния — на странице Navigation, у этих наборов.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Collapsed | Off · On | Off (в Figma сейчас On — исправить в Figma) |
| Layout | Sidebar · Fullscreen · Full | Sidebar |

Матрица: 4 из 6.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Header | слот | — | 3 из 4 |
| Nav | слот | — | 3 из 4 |
| Footer | слот | — | 3 из 4 |
| Promo | булево | вкл | 2 из 4 |

- Header, Nav, Footer — слоты; Promo — по умолчанию On (привязано к Collapsed=Off).
- Текстовых свойств нет: тексты — во вложенных Nav item и Promo card.

## 6. Content / slots
- Пункты — по правилу Nav item: подпись одна строка, многоточие; бейдж пункта — одна строка ≤ `size/badge/max`, «…» (03.12); имя аккаунта и «Профиль» — одна строка, «…»; баланс — одна строка, не усекается (сокращение — как в Top bar); промо — по правилу Promo card (заголовок до 2 строк, описание до 3).
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. На стенде направление не переключается: ar проверен только на обрезку.
- Языки (de, ar, hi, th, ja, kk): подписи пунктов и действия промо — одна строка, «…» (03.12), полный текст — в Tooltip у Collapsed. Подпись действия промо — 1–2 слова. Иконка выбранного пункта — `icon/accent` в обоих Collapsed (переопределение в экземпляре снято 15.11).
- Текст 200 %: те же пределы — подписи пунктов, имя аккаунта и действие промо одна строка «…» (полный текст — Tooltip); Nav на Fill с клипом (в коде — прокрутка), Header и Footer на месте (исправлено 2026-11-15).
- Promo card: подпись действия — 1–2 слова; длинная подпись в узком сайдбаре (215) режется.

## 7. Events
- `click` по Nav item → переход в раздел.
- `click` по кнопке «свернуть» → Collapsed Off ↔ On.
- `click` по промо → действие Promo card.

## 8. Behavior
- Высота — на всю высоту окна; не помещается — Nav прокручивается внутри, Header и Footer на месте.
- Collapsed=On: подпись пункта — в Tooltip при наведении / фокусе.
- Expressive: `material/regular`; свечение и кромка у активного пункта (`decor/light`).

## 9. Accessibility
- `nav` с `aria-label` «Основная навигация»; текущий пункт — `aria-current="page"`.
- Кнопка «свернуть» — `aria-expanded`.
- Collapsed=On: доступное имя пункта — подпись (не только Tooltip).
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Nav item.

## 10. Tokens
- `корень`: эффект `material/regular/blur`; заливка / цвет `material/regular/fill`; интервал `space/8`; отступы `space/12`; радиус `radius/container`; обводка `edge/hairline`; толщина обводки `border/width/default`; ширина `size/sidebar/collapsed`, `size/sidebar/expanded`.
- `Header`: интервал `space/12`; отступы `space/12`, `space/20`.
- `brand`: отступы `space/12`, `space/4`.
- `logo`: интервал `space/12`.
- `language`: заливка / цвет `action/tertiary/default`, `surface/level-2`; интервал `space/2`; высота `control/height/xs`; отступы `space/10`, `space/4`; радиус `radius/control-xs`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `Nav`: интервал `space/2`.
- `Nav item`: заливка / цвет `action/secondary/default`; интервал `space/12`, `space/8`; высота `control/height/md`; отступы `space/6`, `space/8`; радиус `radius/control`; ширина `size/row/compact`.
- `divider`: отступы `space/6`, `space/8`.
- `line`: заливка / цвет `border/subtle`, `surface/level-3`; высота `border/width/default`.
- `promo`: заливка / цвет `surface/level-1`; интервал `space/8`; отступы `surface/padding/md`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `Footer`: интервал `space/12`, `space/4`; отступы `space/16`, `space/8`.
- `account`: заливка / цвет `surface/level-2`; интервал `space/12`; отступы `space/8`; радиус `radius/control`.
- `close`: интервал `space/6`; высота `control/height/md`; радиус `radius/control`; ширина `control/height/md`.
- `Navbar wrapper`: заливка / цвет `surface/level-1`; отступы `space/12`; радиус `radius/container`; обводка `edge/hairline`; толщина обводки `border/width/default`.
- `platform`: заливка / цвет `surface/level-2`; отступы `space/4`, `space/6`; радиус `radius/control-xs`.
- `RU`: заливка / цвет `text/primary`; типографика `font/family/text`, `type/label/sm`.
- `Balance`: интервал `space/4`; отступы `space/12`, `space/20`, `space/24`.
- `Баланс`: заливка / цвет `text/tertiary`; типографика `font/family/text`, `type/label/sm`.
- `Value`: интервал `space/4`.
- `$`: заливка / цвет `text/primary`; типографика `font/family/display`, `type/heading/md`.
- `123 456`: заливка / цвет `text/primary`; типографика `font/family/display`, `type/display/md`.
- `.78`: заливка / цвет `text/tertiary`; типографика `font/family/display`, `type/heading/md`.
- `Скрыть баланс`: заливка / цвет `text/accent`; типографика `font/family/text`, `type/label/sm`.
- `Hotkeys`: интервал `space/16`; отступы `space/12`, `space/20`, `space/24`.
- `Circle button`: заливка / цвет `surface/level-2`; радиус `radius/full`.
- `Primary navigation`: интервал `space/4`; отступы `space/10`.
- `Divider`: отступы `space/16`.
- `Secondary navigation`: интервал `space/4`; отступы `space/10`.
- `Account`: заливка / цвет `surface/level-2`; интервал `space/4`; отступы `space/8`; радиус `radius/control`.
- `icon`: отступы `space/4`.
- `name group`: отступы `space/6`, `space/8`.
- `Alexandrewang`: заливка / цвет `text/primary`; типографика `font/family/text`, `type/label/lg`.
- `Профиль`: заливка / цвет `text/accent`; типографика `font/family/text`, `type/label/sm`.
- Значений без переменной: 10 (напр. `(root):h=800`, `(root):w=375`, `(root):h=812`, `actions:gap=8`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Только Web: Expanded и шире — Collapsed=Off, Medium — Collapsed=On.
- Compact (App, мобильный веб) — Tab bar.

## 12. Figma projection
- Набор `Sidebar`, вариантов 4 из 6; оси: Collapsed, Layout.
- Борда: «Sidebar — борда · шаблон v3», разделов 11.
- Описание: 2699 знаков, разделы: Status: Level: Сайдбар: Слоты: Правила: A11y: Когда использовать: Когда нет: Expressive: Поиск: Legacy: Expressive (привязано):

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Sidebar`), Vue `packages/vue/src/DsSidebar.vue`, CSS `claude-ds/components/Sidebar/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSidebar>`; Flutter: `DsSidebar`.
- Props: `collapsed`: boolean; `layout`: sidebar | fullscreen | full; `header`: string или слот; `nav`: string или слот; `footer`: string или слот; `promo`: boolean = true.
- Layout=Full (код 02.12): `layout="full"` — `SidebarFull`: панель 250 / 238, шапка (`showPlatform` / `onPlatform` — чип платформы, `logo`, `language` / `onLanguage`), `balance` { label, currency, value, cents, hideLabel, onHide }, `hotkeys` [{ icon, label, onClick }] — круглые кнопки 40, `items` и `secondaryItems` → `SidebarNavItem` (служебный `_Sidebar nav item`: `label`, `icon` — `nav-*`, `selected`, `lock`, `badge`, `badgeTone` neutral | accent, `href` / `onClick`), `promo` (узел), `account` { name, link, onClick }. Layout=Fullscreen в коде пока нет.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — высота 800 корня — числом (образец).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; набор только Web — iOS / Android-ячейки для формы; Expressive не снят; RTL на стенде не зеркалится; кода нет — parity props пропущена.

## 15. Migration
- DS Web `sidebar / default` → Sidebar (Collapsed Off | On, слоты Header / Nav / Footer); `Sidebar banner` → Promo card в Sidebar (свойство Promo).
