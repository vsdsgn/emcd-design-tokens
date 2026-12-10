# Stat strip — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/stat-strip.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Stat strip`. Status: draft. Level: widget.
- Figma: Components, страница «Stat strip» (`2771:9036`), набор `3032:545`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Полоса сводки: 2–4 связанных числа одного контекста в одной карточке; Layout Row (в ряд, итог последним за Divider Vertical) / Stack (столбиком, итог последним за Divider Horizontal) / Hero (крупное значение сверху + 2 ячейки через Divider Vertical); необязательная шапка — Title и один элемент в слоте Header trailing (03.12). State (08.12, Row): No data — «—» и «Нет данных» под каждым показателем; Stale — значения text/secondary и одна отметка давности. E-625 (09.12): Row — отдельная строка давности над показателями у логического начала; ширины числовых ячеек = Default, высота растёт на строку и space/8; в коде это opt-in emcd-fit (NM-30). Stack/Hero без изменений.
- Когда использовать: сводка дохода / начислений / к выплате над графиком или таблицей; хешрейт и реджекты в App; мощность и устройства в Мониторинге.
- Когда нет: отдельные плитки-метрики — Stat card в ряд; одно число с действием — Stat card / Account widget; статусы со счётчиками — Table summary bar / Status bar; больше 5 чисел — вторая строка или таблица.
- Правило выбора варианта:
  - Layout — по вьюпорту: Row — Web (Expanded и шире); Stack — Compact, мобильный веб; Hero — Compact, App, когда одно число главное (текущий хешрейт)
  - Show header Off по умолчанию; On — Title + ровно один элемент в Header trailing: селектор (Button Tertiary + chevron-down, бывший Select compact), Button или Segmented
  - Show divider — итог отделён линией; Show stat 3 / 4 — 2–4 ячейки (в Hero ячейки — stat 3 и stat 4; в Stack по умолчанию 3 ячейки — stat 2, stat 3, stat 4, stat 1 скрыт вариантом)
  - Show info (03.12, Off по умолчанию) — ⓘ в строке подписи stat 3 (Stack 127811:87013 — «Прогноз на сегодня» ⓘ: включать; в Row и Hero источников ⓘ нет)
  - Show captions — Row и Stack; в Hero подписей под значениями нет (App), слой скрыт вариантом
- Не делаем: два и больше элементов в шапке; действия в ячейках; Layout не по вьюпорту; итог не последним

## 3. Anatomy
- header (title · Header trailing — слот)
- hero (label · value; только Hero)
- hero divider (Divider Horizontal; только Hero)
- stats (stat 1 · stat 2 · stat 3 · divider · stat 4; stat: label · value — value · caption; у stat 3 — label row: label · info ⓘ)
- Слои с токенами: `header`, `title`, `Button`, `hero`, `label`, `value`, `stats`, `stat 1`, `caption`, `stat 2`, `stat 3`, `label row`, `info`, `stat 4`, `stats row`, `stale`, `updated`.
- Вложено: `Button` ×9, `Divider` ×18, иконки ×12.
- Служебные слои (вариантов из 9): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · No data · Stale. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Layout | Row · Stack · Hero | Row |
| State | Default · No data · Stale | Default |

Матрица полная: 9 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show captions | булево | вкл | 6 из 9 · так задумано: Hero (03.12, 1:1 App 112802:82270): подписей под значениями нет — caption скрыт вариантом; свойство действует в Row и Stack |
| Show divider | булево | вкл | 9 из 9 |
| Show stat 4 | булево | вкл | 9 из 9 |
| Show stat 3 | булево | вкл | 9 из 9 |
| Header trailing | слот | — | 9 из 9 |
| Show header | булево | выкл | 9 из 9 |
| Title | текст | «Доход» | 9 из 9 |
| Show info | булево | выкл | 9 из 9 |

## 6. Content / slots
- Label, Value, Caption — одна строка, «…» (03.12); label row с ⓘ — FILL, подпись FILL «…», ⓘ у края ячейки (Figma: HUG-строка не сжимается в узкой ячейке; в коде ⓘ сразу после подписи)
- Value — сумма: продукт сокращает до передачи (до 4 знаков после запятой, затем K / M); «…» у значения — последняя защита, не норма
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- статичен; выбор в шапке (монета, период) меняет значения ячеек

## 9. Accessibility
- section role=group с именем (aria-label или Title); каждая ячейка — подпись + значение, читаются парой; Divider декоративный; элемент шапки — свой a11y (Button / Segmented).

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `surface/gap`; мин. ширина `size/card/min`; отступы `surface/padding/lg`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `header`: интервал `space/16`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/md`.
- `Button`: заливка / цвет `action/tertiary/default`; интервал `space/4`; высота `control/height/sm`; мин. ширина `size/button/min`; отступы `space/6`; радиус `radius/sm`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `hero`: интервал `space/4`.
- `label`: заливка / цвет `text/secondary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`, `type/label/sm`.
- `value`: заливка / цвет `text/primary`, `text/secondary`, `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`, `type/heading/lg`, `type/label/md`; интервал `space/2`, `space/4`.
- `stats`: интервал `space/20`.
- `stat 1`: интервал `space/12`, `space/4`, `space/8`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- `stat 2`: интервал `space/12`, `space/4`, `space/8`.
- `stat 3`: интервал `space/12`, `space/4`, `space/8`.
- `label row`: интервал `space/4`, `space/8`.
- `info`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `stat 4`: интервал `space/12`, `space/4`, `space/8`.
- `stats row`: интервал `space/8`.
- `stale`: интервал `space/4`.
- `updated`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 9 (напр. `(root):w=1096`, `(root):w=343`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Stat strip`, вариантов 9 из 9; оси: Layout, State.
- Борда: «Stat strip — борда · шаблон v3», разделов 10.
- Описание: 3455 знаков, разделы: Status: Level: Источник: Stack по умолчанию (03. Show info (03. Hero — Layout (решение 03. Отличия от источников — Когда использовать: Когда нет: State (08. Stale, 09.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StatStrip`), Vue `packages/vue/src/DsStatStrip.vue`, CSS `claude-ds/components/StatStrip/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStatStrip>`; Flutter: `DsStatStrip`.
- Props: `stats`: [{ label, value, caption, info }] — до 4 (больше — предупреждение разработки, E-494); `layout`: row | stack | hero; `showCaptions`: boolean = true; `showDivider`: boolean = true; `showHeader`: boolean = false; `title`, `headerTrailing`; `state`: default | no-data | stale; `updated`: давность для stale; Row под emcd-fit — отдельной строкой над показателями без сужения числовых ячеек (E-625 / NM-30), обычный Row — отдельной колонкой; Stack/Hero — прежнее размещение; `noDataText`; `label`.
- Состояния (Default, No data, Stale): No data, Stale — значения prop `state`. E-625 / NM-30: под emcd-fit Row сохраняет ширину числовых ячеек Default; давность отдельной строкой в потоке над показателями, длинный текст переносится; высота увеличивается на строку давности и зазор space/8. Равная высота E-544 относится к коротким примерам, не к любому тексту. Обычный режим, Stack и Hero сохраняют прежнее размещение. Без updated отметки нет.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: Row — WL B2C «Статистика» (02.12); Stack — основной майнинг mobile web 127811:87013; Hero — основной майнинг App 112802:82270
