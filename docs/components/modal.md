# Modal — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/modal.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Modal`. Status: beta. Level: organism.
- Figma: Components, страница «Modal» (`364:3195`), набор `81:829`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Modal», организм. Собран из вложенных _Overlay surface (Kind=Modal), Icon button (крестик), Button (кнопки Footer) и монеты в Header=Coin; слоты Body и Footer slot; служебных слоёв у корня нет.
- Системные контракты (`docs/contracts-system/`): Overlay (`overlay.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Модальное окно (диалог): короткое действие или подтверждение, прерывающее поток. Шапка, слот Body, кнопки в слоте Footer slot; под окном — затемнение `surface/overlay`.
- Когда использовать: Web: подтверждение — Size=SM (удалить, 2FA при выводе); форма, выгрузка, правка настройки — MD 560 (patterns §6.3); выбор из нескольких вариантов; короткое сообщение с решением — Header=Illustration.
- Когда нет: детали объекта с разделами — отдельная страница, быстрый просмотр — Side panel; сообщение без решения — Toast / Suggest; итог операции из окна — то же окно с Header=Illustration, размер не меняется (patterns §3.8, §6.3a); Compact — Sheet (подтверждение, 2FA, выбор) или экран флоу (App — Kind=Flow, мобильный веб — Kind=Mobile web · Inner).
- Правило выбора варианта:
  - Header: Title — заголовок-действие (по умолчанию); Coin — действие с монетой (монета 32 + название + строка «тикер · сеть», legacy coin / coin select); Illustration — короткое сообщение с решением: онбординг, предложение, результат шага (иллюстрация из библиотеки Illustrations в слоте Illustration, заголовок и описание по центру, Footer=Stacked; legacy «Небольшое обучение», patterns §6.3); Empty — только крестик, когда заголовок есть в Body. Подтверждение (Size SM) — Title, без иллюстрации.
  - Тексты шапки: Title — у Title, Coin, Illustration (у Empty нет); Header description — On / Off строки под заголовком у Coin («тикер · сеть») и Illustration (Description — текст описания, до 3 строк); у Title и Empty описания нет — пояснение в Body.
  - Size: SM — `size/modal/sm` 400, подтверждение (patterns 6.2: вопрос с объектом, одна строка последствий, Footer=Horizontal), заголовок Heading/LG (23.11); MD — `size/modal/md` 560, короткая форма (по умолчанию); LG (02.12) — `size/modal/lg` 720, содержимое в две колонки (калькулятор, настройки с меню разделов — WL B2C, Geometria; patterns 7.4, 7.6). В коде — `width="sm" | "md" | "lg"`.
  - Footer: Single — одно действие; Stacked — два, главное сверху; Horizontal — два в ряд, отмена слева, главное справа; None — без кнопок (закрытие крестиком, Esc, фоном).
  - Divider — линия под шапкой, когда Body прокручивается или начинается со списка (legacy divider); иначе Off.
  - Show close — On по умолчанию; Off — только на необратимом шаге, где закрытие запрещено.
  - Header description — Coin: Off, когда сеть не важна; Illustration: Off, когда хватает заголовка.
  - Ширина — ось Size (SM 400 · MD 560 · LG 720) по содержимому; одна задача и одно главное действие на окно.
  - Вложенность (02.12): не больше 2 слоёв — окно (Modal / Side panel / Sheet) и поверх него одно подтверждение (Modal SM: «Удалить?», 2FA, Code input). Третий слой не открываем: следующий шаг — сменой содержимого того же окна (шаги, «Назад») или переходом на страницу; из подтверждения новых окон не открываем; Toast не слой.
  - Высота и прокрутка (03.12, по песочнице «Настройки вывода»): формы и выгрузка — Size MD (560); макс. высота окна = высота экрана − 2 × `layout/margin`; Body прокручивается (в Figma слот Body — clip + overflow Vertical во всех 48 вариантах), Header и Footer закреплены. Новых токенов нет; 480 / 600 не используем. Правка настройки с порогом (липкая панель порога основного майнинга) — Modal / Sheet с закреплённым Footer «Сохранить изменения», не третий способ сохранения (patterns §3.9).
  - На Compact модалка открывается как Sheet.
  - Детали объекта: Web — отдельная страница (Side panel — после выхода из парковки); Compact — экран Inner с «назад», быстрый просмотр — Sheet (patterns 6.3); широкий Modal для деталей не используем (решение 2026-11-16).
- Не делаем: третий слой (окно поверх подтверждения) и новые окна из подтверждения; два главных действия; длинная форма или детали объекта в модалке; закрытие фоном и Esc на необратимом шаге; Header=Empty с Show close = Off.

## 3. Anatomy
- Корень — вертикальный стек, `radius/container`, ширина — ось Size: `size/modal/md` 560 · `size/modal/sm` 400 · `size/modal/lg` 720. Отступы — ступень L шкалы поверхностей `surface/padding/lg` (Web 24 / мобильный 16, patterns §2.2): `header` — сверху и по бокам `surface/padding/lg`, снизу `space/16`; Body — по бокам `surface/padding/lg`, сверху и снизу `space/8`; Footer slot — сверху `space/24`, по бокам и снизу `surface/padding/lg`; с Divider — линия + `space/16` + `space/8` (сверено с Figma 05.12, E-119; до 23.11 — `space/32` и `radius/surface`).
- Поверхность — слой `overlay surface`, экземпляр _Overlay surface (Kind=Modal): `surface/level-1`, обводка `border/subtle` × `border/width/default`, тени `shadow/key` + `shadow/ambient` (Elevation/4).
- `header` (зазор `space/8`): Header=Illustration — `hero` (по бокам `surface/padding/lg`): слот Illustration, `title` и `description` по центру; `title` — Header=Title `font/family/display`, `type/heading/xl` (24 Compact · 32 Large; до 24.11 — `type/display/md`, на Large 48 при 28 в production), bold, `text/primary`; Header=Coin — монета 32 + `title group` (зазор `space/12`) с `type/heading/lg` и `header description` (`type/body/md`, `text/secondary`); `close` — Icon button `control/height/md`.
- `divider` — рамка с линией `border/subtle` и отступом снизу `space/16` (Divider, 2026-11-15).
- Слот Body (зазор `space/12`): образец — `type/body/lg`, `text/secondary`.
- Слот Footer slot (зазор `space/8` / `space/16`): Button L (`control/height/lg` 48) на всю ширину (до 2026-11-17 — XL 56); подпись под кнопками — текстом в слоте.
- Вложено: `_Overlay surface` ×48, `Icon button` ×48, `Button` ×60, `smbl-bitcoin-btc` ×12.
- Служебные слои (вариантов из 48): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивны вложенные Button и Icon button.
- Оси State нет: Hover / Pressed / Focus / Disabled — у вложенных Button и Icon button.
- Header=Title — крупный заголовок; Coin — монета, заголовок `type/heading/lg` и описание; Empty — только крестик справа.
- Footer=Single / Stacked / Horizontal — 1–2 кнопки L; None — без Footer slot.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | SM · MD · LG | MD |
| Header | Title · Coin · Empty · Illustration | Title |
| Footer | Single · Stacked · Horizontal · None | Single |

Матрица полная: 48 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Уменьшить риск» | 36 из 48 |
| Divider | булево | выкл | 48 из 48 |
| Show close | булево | вкл | 48 из 48 |
| Header description | булево | вкл | 24 из 48 |
| Body | слот | — | 48 из 48 |
| Footer slot | слот | — | 36 из 48 |
| Description | текст | «Короткое пояснение: что это и что сделать дальше — одна-две строки.» | 12 из 48 |
| Illustration | слот | — | 12 из 48 |

- Title — текст заголовка (у Header=Title, Coin и Illustration); Divider — по умолчанию Off; Show close — On; Header description — On (Header=Coin и Illustration); Description — текст описания у Illustration.
- Body и Footer slot — слоты: контент модалки и кнопки (у Footer=None слота нет).

## 6. Content / slots
- Длинный текст (03.12): заголовок — до 2 строк (`maxLines` 2), дальше «…»; Header=Coin — заголовок и строка «тикер · сеть» по одной строке; Description (Header=Illustration) — до 3 строк; заглушка Body — до 6 строк (содержимое слота — по правилам вложенных компонентов). Текст длиннее — Side panel или страница.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. На стенде направление не переключается: ar проверен только на обрезку.
- Языки (de, ar, hi, th, ja, kk): те же пределы строк (заголовок 2, Header=Coin — по одной строке, описание 3), дальше «…» (03.12).
- Текст 200 %: пределы строк те же (заголовок 2, описание 3, заглушка Body 6), дальше «…»; кнопки L 48 вмещают подпись.

## 7. Events
- `click` по главной кнопке — действие; по отмене / крестику — закрыть без действия.
- Esc и клик по затемнению — закрыть (кроме необратимых шагов).

## 8. Behavior
- Появление — fade + scale 0.96 → 1, 200 мс (App 320), standard; закрытие — 150 мс; затемнение — fade. «Уменьшить движение»: только fade.
- Фокус заперт в окне; после закрытия возвращается на триггер.
- Compact — Sheet.

## 9. Accessibility
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` на заголовок.
- Фокус заперт внутри; Esc закрывает (кроме необратимых шагов); фокус возвращается на триггер.
- Крестик — Icon button с именем («Закрыть»).
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Button и Icon button.

## 10. Tokens
- `корень`: радиус `radius/container`; ширина `size/modal/lg`, `size/modal/md`, `size/modal/sm`.
- `overlay surface`: эффект `shadow/ambient`, `shadow/key`; заливка / цвет `surface/level-1`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `header`: интервал `space/8`; отступы `space/16`, `surface/padding/lg`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`, `type/heading/xl`.
- `close`: интервал `space/6`; высота `control/height/md`; радиус `radius/control`; ширина `control/height/md`.
- `divider`: отступы `space/16`.
- `line`: заливка / цвет `border/subtle`; высота `border/width/default`.
- `Body`: интервал `space/12`; отступы `space/8`, `surface/padding/lg`.
- `Контент модалки — в слот Body: текст, поля, список.`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/lg`.
- `Footer slot`: интервал `space/16`, `space/8`; отступы `space/24`, `surface/padding/lg`.
- `Button`: заливка / цвет `action/primary/default`, `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `title group`: интервал `space/12`.
- `coin`: высота `size/media/md`; ширина `size/media/md`.
- `header description`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `hero`: отступы `surface/padding/lg`.
- `media (заменить)`: заливка / цвет `surface/disabled`; радиус `radius/container`.
- `description`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- Значений без переменной: 24 (напр. `hero:gap=20`, `text:gap=8`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Web (Expanded / Medium); на Compact (App и мобильный веб) — Sheet.
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Modal`, вариантов 48 из 48; оси: Size, Header, Footer.
- Борда: «Modal — борда · шаблон v3», разделов 11.
- Описание: 3990 знаков, разделы: Status: Level: Когда использовать: Когда нет: Header: Footer: Body и Footer — A11y: Поиск: Legacy: Motion: Тень:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Modal`), Vue `packages/vue/src/DsModal.vue`, CSS `claude-ds/components/Modal/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsModal>`; Flutter: `DsModal`.
- Props: `width`: sm | md | lg; `header`: title | coin | empty | illustration; `footer`: single | stacked | horizontal | none; `title`: string или слот; `divider`: boolean = false; `showClose`: boolean = true; `children` (React) / слот по умолчанию (Vue); `actions` (React) / слот `footer` (Vue); `description`: string или слот (описание под заголовком показывается, когда передано); `illustration`: узел (React) / слот `illustration` (Vue).
- Прокрутка (03.12, только добавлено, API прежний): `.emcd-modal` — `max-height: calc(100dvh - 2 × var(--layout-margin))`, колонка flex; `.emcd-modal__body` — `overflow-y: auto`, `min-height: 0`; шапка и Footer не прокручиваются.
- Пределы строк в CSS (03.12): `.emcd-modal__title` — 2 строки «…»; Header=Coin — заголовок и `description` («тикер · сеть») по одной строке «…». Header=Illustration (03.12): `header="illustration"` + слот `illustration` (React prop, Vue `#illustration`) — крестик в строке шапки, ниже иллюстрация, заголовок и описание по центру; описание — до 3 строк «…» (`-webkit-line-clamp: 3`). Size — prop `width` sm · md (по умолчанию) · lg.
- Контроллер слоёв (05.12, E-110 / E-112; общий с Sheet, в React и Vue — `packages/vue/src/overlay.js`, копия в `react/src/index.js`): фокус заперт в окне (Tab / Shift+Tab по кругу), начальный — `[data-autofocus]` или первый контрол (не крестик), после закрытия — на триггер; прокрутка страницы заблокирована; Escape и клик по затемнению — только у верхнего слоя. `scrim={false}` (встроено в макет) — только стек Escape.
- `dismissible` (05.12, E-111, добавлено; по умолчанию `true` — как было): `false` — необратимый шаг, Escape и клик по затемнению не закрывают; крестик — отдельно (`showClose`).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; ширина 560 больше текстовой ячейки 360 — правый край не проверен; содержимое слотов не проверялось; RTL на стенде не зеркалится; код — HTML/CSS.

## 15. Migration
- DS Web base modal header (title, title select → Header=Title; coin, coin select → Header=Coin; empty → Header=Empty) и base modal footer (single button → Footer=Single; two buttons → Stacked / Horizontal; empty → None); divider → Divider.
