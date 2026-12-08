# Tooltip tour — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/tooltip-tour.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Tooltip tour`. Status: beta. Level: molecule.
- Figma: Components, страница «Tooltip tour» (`1662:1177`), набор `1662:1318`. Платформы: Web, Mobile web, iOS, Android.
- Вне базы (решение Стефана 2026-11-06): расширение Tooltip вместе с тултипами графиков; набор собран, не развивать.
- Системные контракты (`docs/contracts-system/`): Floating layer (`floating-layer.md`), Action placement (`action-placement.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Подсказка онбординга с шагами: номер шага, заголовок, пояснение и кнопки «Пропустить» и «Далее», стрелка на элемент. Для обучающих туров по экрану.
- Когда использовать: первый вход, новая функция, тур по нескольким элементам.
- Когда нет: короткая подсказка на hover или фокус — Tooltip; постоянное объяснение — Suggest.
- Правило выбора варианта:
  - Title — до 2 строк, Description — до 3, дальше многоточие (решение 2026-11-15).
  - Placement: Top — подсказка над элементом (стрелка снизу); Bottom — под элементом (стрелка сверху). Выбирается по месту на экране.
  - Tone: Neutral — по умолчанию (`surface/raised`, обводка `border/default`); Accent — шаг, который надо выделить на нагруженном экране (`surface/accent`, текст `text/on-accent`).
  - Один шаг — одна подсказка; ширина до 320 (`size/tooltip/max`).
  - Состав как legacy (01.12): по умолчанию — заголовок с крестиком, текст, картинка, точки шагов и «Далее»; «Шаг N из M» (Show step) и «Пропустить» (Show skip) выключены, свойства сохранены.
  - Show progress — точки шагов (Page indicator) в туре из 2 и более шагов; на последнем шаге «Далее» меняется на «Готово».
- Не делаем: больше одной подсказки тура на экране; шаг без выхода — не на последнем шаге выключены и крестик (Show close), и «Пропустить» (Show skip): по умолчанию выход — крестик, «Пропустить» добавляют в длинном туре (08.12, E-497; код предупреждает в разработке); повторный показ пройденного тура; подсказка без затемнения (`surface/overlay`).

## 3. Anatomy
- Состав legacy base tooltip tour (01.12): корень `surface/raised` (Accent — `surface/accent`), обводка `border/default`, `radius/container`, тени `shadow/key` + `shadow/ambient`, поля `surface/padding/md` 12, зазор `space/8`, ширина 320.
- `step` (скрыт по умолчанию, `type/label/md`, `text/tertiary`) → `header`: `title` (Heading/SM, до 2 строк) + `close` (Icon button S, Show close) → `description` (`type/label/md`, `text/secondary`, до 3 строк) → `media` (120, `radius/inner`, заглушка `surface/level-2`; Accent — `text/on-accent` 12 %; Show media).
- `footer` (`space/8`): `progress` (Page indicator, Show progress) — `skip` (Button Link S, скрыт по умолчанию) — распорка — `next` (Button Secondary S; Accent — тоже Secondary: контраст на бренде). В Accent текст — `text/on-accent`, точки и крестик — `icon/on-accent`.
- Стрелка — `_Tooltip arrow`.
- Вложено: `Icon button` ×4, `Page indicator` ×4, `Button` ×8, `_Tooltip arrow` ×4.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет у самой подсказки: неинтерактивна; «Пропустить» и «Далее» — вложенные Button со своими состояниями.
- Оси State нет. Шаги тура — смена текста (Step, Title, Description), не варианты.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Placement | Top · Bottom | Top |
| Tone | Neutral · Accent | Neutral |

Матрица полная: 4 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Step | текст | «Шаг 1 из 4» | 4 из 4 |
| Title | текст | «Подключи Watcher link» | 4 из 4 |
| Description | текст | «Дай доступ на просмотр статистики без права управления. Ссылку можно отозвать в любой момент.» | 4 из 4 |
| Show step | булево | выкл | 4 из 4 |
| Show skip | булево | выкл | 4 из 4 |
| Show close | булево | вкл | 4 из 4 |
| Show media | булево | вкл | 4 из 4 |
| Show progress | булево | вкл | 4 из 4 |

## 6. Content / slots
- Step — «Шаг N из M», одна строка; Title — что это, коротко; Description — зачем. Кнопка последнего шага — «Готово».
- Длинный текст: ширина держится 320; заголовок — до 2 строк, описание — до 3, дальше многоточие (исправлено 15.11: описание было растянуто по высоте и резалось по рамке).
- Языки (de, ar, hi, th, ja, kk): те же пределы — заголовок 2 строки, описание 3, дальше «…».
- Текст 200 %: те же пределы — заголовок 2 строки, описание 3, дальше «…»; ширина 320.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- «Далее» — следующий шаг; на последнем «Готово» — тур завершён.
- «Пропустить» или Esc — тур закрыт.

## 8. Behavior
- Затемняет экран (`surface/overlay`) и подсвечивает элемент; стрелка указывает на него.
- Тур показывается один раз.

## 9. Accessibility
- `role="dialog"` с `aria-label`; фокус — на заголовке шага и заперт внутри подсказки.
- Клавиатура: Esc — пропустить тур; ← / → — предыдущий / следующий шаг; Tab — по кнопкам.
- Шаг озвучивается («Шаг 1 из 4»).
- Зоны нажатия и кольцо фокуса — у вложенных Button.

## 10. Tokens
- `корень`: эффект `shadow/ambient`, `shadow/key`; заливка / цвет `surface/accent`, `surface/raised`; интервал `space/8`; maxw `size/tooltip/max`; мин. ширина `size/tooltip/min`; отступы `surface/padding/md`; радиус `radius/container`; обводка `border/default`; толщина обводки `border/width/default`.
- `step`: заливка / цвет `text/on-accent`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `header`: интервал `space/8`.
- `title`: заливка / цвет `text/on-accent`, `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/sm`.
- `close`: интервал `space/6`; высота `control/height/sm`; радиус `radius/sm`; ширина `control/height/sm`.
- `description`: заливка / цвет `text/on-accent`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `media`: заливка / цвет `surface/level-2`, `text/on-accent`; радиус `radius/inner`.
- `footer`: интервал `space/8`.
- `progress`: интервал `space/6`.
- `skip`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `next`: заливка / цвет `action/secondary/default`; интервал `space/4`; высота `control/height/sm`; мин. ширина `size/button/min`; отступы `space/6`; радиус `radius/sm`.
- Min / max корня: minWidth 58 size/tooltip/min, maxWidth 320 size/tooltip/max.
- Значений без переменной: 4 (напр. `(root):w=320`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Tooltip tour`, вариантов 4 из 4; оси: Placement, Tone.
- Борда: «Tooltip tour — борда · шаблон v3», разделов 11.
- Описание: 1452 знаков, разделы: Status: Level: Когда использовать: Когда нет: Правила: A11y: Legacy: Токены: Title — Слой (z-index):

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TooltipTour`), Vue `packages/vue/src/DsTooltipTour.vue`, CSS `claude-ds/components/TooltipTour/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTooltipTour>`; Flutter: `DsTooltipTour`.
- Props: `placement`: top | bottom; `tone`: neutral | accent; `step`: string или слот; `title`: string или слот; `description`: string или слот; `showStep`: boolean = false; `showSkip`: boolean = false; `showClose`: boolean = true; `showMedia`: boolean = true; `showProgress`: boolean = true.
- Код (02.12): `TooltipTour` — `title`, `description`, `step` / `total` (точки Page indicator и «Шаг N из M»), `showStep` / `showSkip` (по умолчанию false), `showClose` + `onClose`, `showMedia` + `media` (узел картинки), `showProgress`, `onNext` (на последнем шаге — `doneLabel` «Готово»), `onSkip`; `placement` top | bottom, `tone` neutral | accent; Esc — `onSkip` ?? `onClose`. В Accent «Далее» — `action/secondary/default` + `text/primary`, как в Figma.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; Show skip = Off после правки footer стендом не перепроверен; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- DS Web Tooltip tour (color, neutral) → Tone Accent | Neutral; Placement Top | Bottom; степпер `.🔸 slider counter` → текст Step.
