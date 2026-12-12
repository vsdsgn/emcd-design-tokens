# Stat card — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/stat-card.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Stat card`. Status: beta. Level: molecule.
- Figma: Components, страница «Stat card» (`367:1131`), набор `60:57`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Один показатель с подписью: хешрейт, баланс, начислено за 24 ч, активные воркеры. Основа дашборда.
- Когда использовать: одно ключевое число с подписью и динамикой (хешрейт, доход).
- Когда нет: несколько чисел для сравнения — таблица из Table row (Web) или строки List item (Compact).
- Правило выбора варианта:
  - Загрузка (19.11): тон до данных неизвестен — Tone=Neutral, State=Skeleton
  - Align (19.11): Start — по умолчанию (дашборд-сводки, ряд метрик); Center — плитки-счётчики статусов воркеров (Web и мобильный дашборд, как в продукте): подпись, число и дельта по центру; у Center боковые поля `space/4` — три плитки в ряд на 375, подпись одна строка «…».
  - Link (18.11): Icon button XS со стрелкой в правом нижнем углу — плитка ведёт в список (статусы воркеров); Danger — Secondary Danger, остальные — Tertiary
  - State: Default — данные есть; Skeleton — данные грузятся дольше 1 с.
  - Label — что и за какой период; Value — крупное число (M — Display/MD, S — Heading/LG; 07.12, E-172 — было «Heading/XL»); Unit — отдельным текстом рядом с числом.
  - Delta: On — есть сравнение с прошлым периодом: Badge S (Success — рост, Danger — падение, Neutral — без изменений) + Delta caption («к вчера»); Off — сравнения нет.
  - Info: по умолчанию Off (ⓘ — исключение, правило 04.12, docs/BUILD-RULES.md); On — только когда метрику без определения не понять (расчёт, комиссия, схема начислений): тултип с определением. В коде info пока true — NM-16 (docs/migration/next-major.md).
  - Show footer: On — в слот Footer ставится спарклайн / мини-график или ссылка; по умолчанию Off.
  - Ambient light: On — только у одной герой-карточки на экран (Expressive); в Base пятно прозрачное.
  - В ряду карточки одной высоты.
  - Tone (17.11): Neutral — по умолчанию; Danger / Warning / Success — плитки статусной сводки (Отключённые / Нестабильные / Активные): подложка `status/*/subtle`, значение `text/*`. Не для украшения.
  - Size (04.12): M — по умолчанию (подпись `type/label/lg` 16, значение Display/MD 28, min `size/field/min` 160); S — плитки в ряд из 3 на Compact (подпись Label/SM 12, значение Heading/LG 20, единица Body/SM, min `size/field/multi-min` 96). На Web — M.
  - Данные (08.12, GOAL-7): ноль — «0» с единицей; State=No data — «—» `text/tertiary`, подпись «Нет данных», дельты нет; State=Stale — значение `text/secondary`, строка с часами и давностью (Updated), дельты нет; State=Error — «Ошибка загрузки» и Button Link «Повторить» на месте значения. Все три — только Tone=Neutral: тон несёт смысл значения, а значения нет или оно не подтверждено.
- Не делаем: несколько чисел в одной карточке; анимация счётчика; больше одной карточки с Ambient light на экран.

## 3. Anatomy
- Корень: Tone=Neutral — `surface/next` (на уровень выше подложки, 15.11), обводка `border/subtle` (`border/width/default`); Danger / Warning / Success — `status/*/subtle` без обводки, значение `text/*`; `radius/container`, отступ `card/padding`, зазор `space/8` (min-width `size/field/min` 160 — 04.12; плитки статусов дашборда 160 в колонке Web).
- `label row` (зазор `space/4`): `label` (M `type/label/lg`, S `type/label/sm`; `text/secondary`) + иконка Info.
- `value row` (зазор `space/6`): `value` (M `type/display/md`, S `type/heading/lg`; `font-weight/bold`, `font/family/display`, `text/primary`; по содержимому, max-width 240 — вмещает сумму с 8 знаками и тикером) + `unit` (M `type/body/md`, S `type/body/sm`; `text/secondary`; max-width 64) — единица сразу за числом.
- `delta row` (зазор `space/6`, max-width 248): Badge S + `delta caption` (`type/body/sm`, `text/tertiary`; max-width 160).
- Слот `Footer`; `ambient light` — `light/ambient/color` + `light/ambient/blur`.
- Skeleton — три вложенных Skeleton (`skeleton/base`, `radius/inner`) в строках высотой строки текста.
- Вложено: иконки ×36, `Badge` ×28, `Icon button` ×28, `Skeleton` ×12, `Button` ×4.
- Служебные слои (вариантов из 32): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; Skeleton — загрузка.
- Default — подпись, число, единица, дельта.
- Skeleton — три полосы на месте подписи, числа и дельты; высота как у Default того же Size и Align (M 120 / Center 140, S 104 / Center 124; E-150), без прыжка при загрузке.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| State | Default · Skeleton · No data · Stale · Error | Default |
| Tone | Neutral · Danger · Warning · Success | Neutral |
| Align | Start · Center | Start |
| Size | S · M | M |

Матрица: 32 из 80.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Хешрейт · 24 ч» | 28 из 32 |
| Value | текст | «124.5» | 28 из 32 |
| Unit | текст | «TH/s» | 28 из 32 |
| Info | булево | выкл | 28 из 32 |
| Delta | булево | вкл | 16 из 32 |
| Delta caption | текст | «к вчера» | 28 из 32 |
| Show footer | булево | выкл | 28 из 32 |
| Footer | слот | — | 28 из 32 |
| Ambient light | булево | выкл | 32 из 32 |
| Link | булево | выкл | 28 из 32 |
| Updated | текст | «5 мин назад» | 4 из 32 |

- Label, Value, Unit, Info, Delta, Delta caption, Show footer, Footer привязаны только к Default; Ambient light — к обоим вариантам.

## 6. Content / slots
- Длинный текст: Label — одна строка, многоточие (03.12); min ширины — `size/field/min` (160; 04.12, было `size/card/min` 280: плитки статусов в колонке Web 160); Value — одна строка ≤ 240, Unit — ≤ 64, обе с многоточием, единица стоит рядом с числом; Delta caption — одна строка ≤ 160 с многоточием.
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: Label одна строка «…», Value ≤ 240.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Числа, знак дельты и единицы не зеркалятся.
- Текст 200 %: те же пределы — Label одна строка «…», Value ≤ 240 и Unit ≤ 64 одна строка, Delta caption ≤ 160, «…»; полный текст — Tooltip (иконка Info); иконка Info размер не меняет.

## 7. Events
- Нет у карточки. Info — открывает тултип с определением метрики; ссылка в Footer — свой `click`.

## 8. Behavior
- Смена числа — без анимации счётчика (точность важнее).
- Skeleton → Default — fade 200 мс; Skeleton показывается, если данные грузятся дольше 1 с.
- Высота не меняется при смене состояния: No data, Stale и Error держат высоту Default того же Size и Align (M 120 / 140, S 104 / 124) — соседний контент не прыгает (08.12, E-544).

## 9. Accessibility
- Карточка — группа с именем Label.
- Дельта читается словами: «рост на 2,4 % к вчера».

## 10. Tokens
- `корень`: заливка / цвет `status/danger/subtle`, `status/success/subtle`, `status/warning/subtle`, `surface/next`; интервал `space/8`; мин. ширина `size/field/min`, `size/field/multi-min`; отступы `space/32`, `space/4`, `surface/padding/md`; радиус `radius/container`; обводка `border/subtle`, `status/danger/subtle`, `status/success/subtle`, `status/warning/subtle`; толщина обводки `border/width/default`.
- `ambient light`: эффект `light/ambient/blur`; заливка / цвет `light/ambient/color`.
- `label row`: интервал `space/4`.
- `label`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/sm`.
- `info`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `value row`: интервал `space/6`.
- `value`: заливка / цвет `text/danger`, `text/primary`, `text/secondary`, `text/success`, `text/warning`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`, `type/heading/lg`.
- `unit`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`, `type/body/sm`.
- `delta row`: интервал `space/6`.
- `Badge`: заливка / цвет `status/success/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `delta caption`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `link`: заливка / цвет `action/secondary/default`; интервал `space/6`; высота `control/height/xs`; радиус `radius/control-xs`; ширина `control/height/xs`.
- `Skeleton`: заливка / цвет `skeleton/base`; радиус `radius/inner`.
- `no data`: заливка / цвет `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`, `type/heading/lg`.
- `data note`: интервал `space/4`.
- `note`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `error text`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `retry`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- Min / max корня: minWidth 160 size/field/min, minWidth 96 size/field/multi-min.
- Значений без переменной: 32 (напр. `(root):w=280`, `(root):w=160`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Stat card`, вариантов 32 из 80; оси: State, Tone, Align, Size.
- Борда: «Stat card — борда · шаблон v3», разделов 12.
- Описание: 2825 знаков, разделы: Status: Level: Stat card: Правила: Длинный текст: A11y: Когда использовать: Когда нет: Expressive: Поиск: Legacy: Motion:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StatCard`), Vue `packages/vue/src/DsStatCard.vue`, CSS `claude-ds/components/StatCard/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStatCard>`; Flutter: `DsStatCard`.
- Props: `tone`: neutral | danger | warning | success; `align`: start | center; `size`: s | m; `label`, `value`, `unit`: строка или слот; `info`: boolean = true (Figma Info = Off; false — в следующем major, NM-16) + `infoText`; `delta`: boolean = true; `deltaValue`, `deltaTone`, `deltaCaption`; `showFooter`: boolean = false; `footer`: слот; `link`: boolean = false; `linkLabel`; `ambientLight`: boolean = false; `state`: default | skeleton | no-data | stale | error (`skeleton`: boolean — прежний способ, оставлен); `updated`: давность для stale («5 мин назад»); `noDataText` = «Нет данных», `errorText` = «Ошибка загрузки», `retryLabel` = «Повторить»; повтор — `onRetry` (React) / событие `retry` (Vue, `showRetry`).
- Состояния (Default, Skeleton, No data, Stale, Error): Skeleton, No data, Stale и Error используют `neutral`. При `state="default"` применяется тон подтверждённого значения. `skeleton={true}` выбирает Skeleton независимо от значения `state`. Ноль отображается как обычное значение «0»..

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — только реестр: maxWidth текстового слоя числом (value 240, unit 64, delta caption 160) и maxWidth 248 у delta row.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; Ambient light в Base не виден — проверять в Expressive; кода нет — parity props пропущена.

## 15. Migration
- DS Web `stat card` (widget Graph) → Stat card (Label, Value, Unit, Delta, Footer); DS App — нет. Опора — карточки дашборда Mining (Web App / App). Нужен скрин прода.
