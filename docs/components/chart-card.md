# Chart card — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/chart-card.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Chart card`. Status: beta. Level: organism.
- Figma: Components, страница «Chart card» (`367:45869`), компонент `99:802`. Платформы: Web, Mobile web, iOS, Android.
- Organism, один вариант без осей; слоты Top, Content, Bottom. Вложены Chip (3, период), Chart plot и Legend item (3).
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Виджет графика: показатель + график + легенда. Сверху подпись, значение и итог, справа период — ряд Chip S, в центре Chart plot с подписями оси, снизу легенда и итог за период.
- Когда использовать: график с заголовком, периодом и метрикой.
- Когда нет: одно число без графика — Stat card; таблица данных — таблица из Table row (patterns §3.5); несколько графиков в одной карточке.
- Правило выбора варианта:
  - Одна карточка — один график; форма графика — свойство Type вложенного Chart plot (оси Type у карточки нет, решение 2026-11-15).
  - Порядок (19.11, по продукту Web App и App): метрики и период сверху (Top), легенда — над графиком в конце Top (единицы в подписях: «Хешрейт, TH/s»), график по центру (Content); Bottom — итог за период, если нужен.
  - Show bottom: On — по умолчанию, легенда и итог за период; Off — серия одна и итог не нужен.
  - Период в Top по умолчанию — ряд Chip S «1 день · 7 дней · 30 дней» справа от показателя (patterns §0 п.4; 07.12, E-314, было Tabs S разделов); Tabs S — только когда переключается сам показатель (разделы данных); подписи оси — текстовым стилем в слоте Content.
  - Ширина — по колонке, минимум 280.
  - Skeleton и Empty — состояния вложенного Chart plot, у карточки своих нет.
- Не делаем: два графика в одной карточке; легенда сверху или сбоку от графика; своё состояние загрузки у карточки вместо Chart plot Skeleton.

## 3. Anatomy
- Корень — `surface/next` (на уровень выше подложки, 15.11), обводка `border/subtle` × `border/width/default`, `radius/container`, отступ `surface/padding/lg` (Web 24 / мобильный 16; 23.11, было 28), зазор `surface/gap`; ширина 580 числом, min-width `size/card/min` (280).
- Слот Top (зазор `space/16`): `stat` (`space/4`) — `label` (`type/label/md`, `text/primary`), `value` (`font/family/display`, `type/heading/xl` — 24 Compact · 32 Large; 24.11, было `type/display/md` — 48 на Large при 24–30 в production; bold, `text/primary`), `caption` (`type/body/md`, `text/secondary`) — в ряду `stat + period` (зазор `space/24`) слева, справа `period` — Chip S × 3 (зазор `space/8`; 07.12, E-314).
- Слот Content (зазор `space/8`): Chart plot + подписи оси (max-width `size/chart-axis-label/max`, `type/body/sm`, `text/tertiary`).
- Слот Bottom (зазор `space/16`): `legend` — Legend item × 3 (зазор `space/6`, max-width `size/legend-item/max`) + `sum` (`type/body/md`, `text/secondary`; одна строка по содержимому, без усечения).
- Служебных слоёв нет.
- Вложено: `Chip` ×3, `Chart plot` ×1, `Legend item` ×3.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивны вложенные Tabs и Chart plot.
- Своих состояний нет: Hover / Skeleton / Empty / Disabled — у вложенного Chart plot, выбор вкладки — у Tabs.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show bottom | булево | вкл | 1 из 1 |
| Top | слот | — | 1 из 1 |
| Content | слот | — | 1 из 1 |
| Bottom | слот | — | 1 из 1 |

- Show bottom — по умолчанию On, скрывает слот Bottom.
- Top, Content, Bottom — слоты; тексты правятся в экземпляре внутри слотов.

## 6. Content / slots
- Подпись — что и за какой период; значение — число с единицей; итог — сумма за период.
- Длинный текст (03.12): подпись `label` и `caption` — одна строка, «…» (FILL по ширине карточки); значение `value` — одна строка, не усекается и без «…» (HUG; в коде `white-space: nowrap`, не уже своего текста), место гарантирует min ширины карточки `size/card/min` 280; итог `sum` — одна строка, не усекается и без «…»: числа в значении и итоге продукт сокращает до передачи (знаки после запятой — по монете, длиннее 8 знаков — K / M); подписи оси — одна строка ≤ `size/chart-axis-label/max`. Числа «…» не получают никогда (BUILD-RULES «Всё умещается»).
- Для длинных `title` и `caption` включите `wrapText`, чтобы показать полный текст штатной шапки с переносом. Значение и итог используют собственные правила форматирования. Содержимое пользовательского слота Top управляет переносом самостоятельно (`R-TXT-04`).
- Tabs в Top (03.12): пункты вложенных Tabs — FILL, делят ширину карточки поровну; подпись пункта — одна строка, «…» по ширине пункта; табы не выходят за карточку при любой ширине от `size/card/min`. Больше 4 вкладок — Segmented compact или Select.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. На стенде направление не переключается.
- Языки (de, ar, hi, th, ja, kk): подписи — одна строка, «…»; значение и итог не усекаются (числа и тикеры не переводятся).
- Текст 200 %: те же пределы строк — подписи Top одна строка «…», значение целиком; Tabs умещаются в карточку: пункты делят ширину (FILL), подписи «…»; подписи оси усекаются «00:…»; Bottom — элементы легенды рядами (подпись элемента одна строка «…»), итог целиком (сокращение K / M до передачи).

## 7. Events
- Нет у карточки. Tabs — `change` вкладки (смена данных графика); события графика — у Chart plot.

## 8. Behavior
- Смена вкладки — меняется график и значение, без анимации счётчика.
- Загрузка и пустые данные — состояния Chart plot (Skeleton / Empty), каркас карточки остаётся.

## 9. Accessibility
- Карточка — группа с именем по подписи.
- Текстовая альтернатива графика — краткая сводка (тренд, мин / макс) + доступ к таблице данных.
- Цвет не единственный носитель: подписи на графике, разные штрихи линий; легенда — текстом.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Tabs и Chart plot.

## 10. Tokens
- `корень`: заливка / цвет `surface/next`; интервал `surface/gap`; мин. ширина `size/card/min`; отступы `surface/padding/lg`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `Top`: интервал `space/16`.
- `stat + period`: интервал `space/24`.
- `stat`: интервал `space/4`.
- `label`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/sm`, `type/label/lg`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `caption`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `period`: интервал `space/8`.
- `Chip`: заливка / цвет `action/inverse/default`; интервал `space/4`; высота `control/height/sm`; maxw `size/chip/max`; отступы `space/8`; радиус `radius/control-sm`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `Content`: интервал `space/8`.
- `Chart plot`: интервал `space/4`.
- `axis label`: maxw `size/chart-axis-label/max`.
- `Bottom`: интервал `space/16`.
- `legend`: интервал `space/16`.
- `Legend item`: интервал `space/6`; maxw `size/legend-item/max`.
- `sum`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 1 (напр. `(root):w=580`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Интерактивны вложенные Tabs и Chart plot — по их правилам (Hover только с указателем).

## 12. Figma projection
- Компонент `Chart card`; оси: нет.
- Борда: «Chart card — борда · шаблон v3», разделов 11.
- Описание: 1907 знаков, разделы: Status: Level: Виджет графика: Состояния графика — Когда использовать: Когда нет: A11y: Поиск: Legacy: Правила: Типографика (01.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ChartCard`), Vue `packages/vue/src/DsChartCard.vue`, CSS `claude-ds/components/ChartCard/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsChartCard>`; Flutter: `DsChartCard`.
- Props: `wrapText`: boolean = false. Показывает `title` и `caption` штатной шапки с переносом, включая `emcd-fit`..
- Шапка 01.12: `title` (Label/LG), `value` (Display/MD), `caption` (Body/MD, text/secondary), `tabs` — Tabs S (`tab` / `defaultTab` / `onTabChange`, Vue `v-model:tab`); `metrics` + `periods` — для нескольких показателей (пример «Хешрейт + реджекты»).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — ширина корня 580 числом.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; тексты в слотах — содержимое по умолчанию; Top на длинном тексте не проверен (карточка шире ячейки); RTL на стенде не зеркалится; кода нет — parity props пропущена.

## 15. Migration
- DS Web bar widget (type=horizont / vertical / circle) и widget Graph (.chart, .graphics, .legends, .dividers) → Chart card (слоты Top / Content / Bottom, Show bottom); форма графика → Type вложенного Chart plot.
