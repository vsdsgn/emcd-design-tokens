# Date range field — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/date-range-field.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Date range field`. Status: beta. Level: molecule.
- Figma: Components, страница «Date range field» (`1611:4`), набор `1611:115`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Floating layer (`floating-layer.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Поле выбора диапазона дат: подпись на рамке, значение «ДД.ММ.ГГ → ДД.ММ.ГГ», справа иконка календаря. По нажатию открывает панель с календарём (Calendar, Mode=Range) и пресетами периодов.
- Когда использовать: выгрузки, фильтры по периоду, отчёты.
- Когда нет: одна дата — Input с календарём; быстрый выбор («7 дней», «30 дней»): у графика — Chip (patterns §0 п. 4), период всей страницы — Segmented (§2.1).
- Правило выбора варианта:
  - State: Default — пусто, плейсхолдер формата; Focus — поле активно, панель открыта или идёт ввод; Filled — период выбран; Error — период не прошёл проверку (после выбора); Disabled — выбор недоступен; Hover — указатель над полем; Skeleton — форма грузится; Read-only — период задан и не меняется (виден, копируется, панель не открывается); Loading — период проверяется или подгружается (спиннер справа, панель не открывается) (07.12, E-147 / E-171).
  - Ограничение периода показывается в подсказке до выбора, ошибка — после; одновременно — одно сообщение.
  - Формат даты — по локали (дд.мм.гг в ru); стрелка между датами направленная; ввод с клавиатуры допустим.
  - База — Input Size=L (56, как legacy DS Web `DateRange.Field` 56; сверено 07.12, E-138), Label position=On border; длинная подпись — Label position=Above. Ширина не меньше `size/field/min` (160).
  - Label position (06.12, E-104; как у Input): On border — по умолчанию (как Input); Above — в форме, где остальные поля Above (§0 п.12, выгрузка §7.15): подпись полей одной формы — одного вида. Вариант — вложенный Input с той же осью.
- Не делаем: ограничение периода только в тексте ошибки; дефис или другой ненаправленный разделитель между датами.

## 3. Anatomy
- Корень — экземпляр Input (Size=L 56, Label position=On border), min-width `size/field/min`: подпись на рамке (`notch text` в `_Field base`, одна строка ≤ 240), значение, подсказка / ошибка под полем.
- Справа — иконка `icon/calendar` в слоте Trailing.
- Своих служебных слоёв нет: кольцо фокуса, зона нажатия и безопасное поле — из Input.
- Вложено: `Input` ×18.
- Служебные слои (вариантов из 18): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Поле ввода: состояние — цветом рамки и сообщения; Hover — обводка `control/border/hover` + слой; Disabled — токены `*/disabled`; Skeleton — загрузка (всё из Input).
- Default — плейсхолдер «ДД.ММ.ГГ → ДД.ММ.ГГ», под полем подсказка.
- Focus — тёмная рамка и каретка в начале значения.
- Filled — выбранный период основным цветом текста.
- Error — красная рамка, сообщение об ошибке вместо подсказки.
- Disabled — серая заливка; подпись, значение, подсказка (`text/disabled`) и иконка календаря (`icon/disabled`) погашены.
- Hover — обводка `control/border/hover` и слой состояния; Skeleton — плашка вместо поля, подсказка остаётся — высота = Default (E-164) (оба — через вложенный Input).
- Read-only — значение основным цветом, рамка как у Default, панель не открывается; Loading — спиннер в слоте Trailing перед иконкой календаря, панель не открывается (07.12, E-171; через вложенный Input).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Label position | On border · Above | On border |
| State | Default · Focus · Filled · Error · Disabled · Hover · Skeleton · Read-only · Loading | Default |

Матрица полная: 18 вариантов.

- Своих свойств у набора нет: подпись, значение и подсказка — свойства слоя `Field` во вложенном Input.
- Код (07.12, E-138, только добавлено): `size` — размер вложенного Input (React — через props, Vue — prop `size`); Figma — L 56; без `size` пока m 48, в следующем major по умолчанию `l` (NM-21).

## 6. Content / slots
- Значение — две даты в формате локали и направленная стрелка между ними; подпись — что за период («Период»); подсказка — ограничение («Выгрузить можно за 3 месяца, но в рамках года»).
- Если период фильтрует записи с временем, подпишите часовой пояс рядом с полем и повторите подпись в открытом календаре. В EMCD используется зона аккаунта. Когда сообщение об ошибке занимает место подсказки, подпись зоны должна оставаться видимой рядом с полем (`R-DAT-14`, `R-DAT-15`, §6.16a).
- Длинный текст: значение и плейсхолдер — одна строка, многоточие; подпись на рамке — одна строка ≤ 240 с многоточием, длинная подпись — Label position=Above (тоже одна строка); даты — одна строка, не усекаются; подсказка и ошибка — до 2 строк, дальше «…» (03.12).
- RTL: стрелка между датами зеркалится, иконка календаря — в начале поля; цифры не зеркалятся.
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: подпись и значение одна строка «…», подсказка до 2 строк.
- Текст 200 %: значение усекается многоточием, подсказка и ошибка — до 2 строк; подпись On border при увеличенном шрифте переходит в Above, поле растёт по высоте (`min-height`) — подпись не перекрывает значение (правило `_Field base`, 03.12).

## 7. Events
- `click` по полю или иконке — открывает панель (Calendar, Mode=Range, пресеты периодов).
- `change` — выбран период (обе даты) в панели или введён с клавиатуры.
- Esc — закрывает панель, фокус возвращается на поле. У Disabled событий нет.

## 8. Behavior
- Проверка периода — после выбора: State=Error и текст ошибки вместо подсказки.
- Встроенная панель Date range field располагается у начала поля. У бокового края она выравнивается по концу поля или сдвигается в видимую область. При нехватке места снизу открывается вверх, если там больше места. В низком окне прокручивается сама панель. Для Compact продукт может открывать Date range panel в Sheet.

## 9. Accessibility
- `role=group` с подписью; две даты — два связанных поля (начало и конец).
- Панель — `role=dialog`; Esc закрывает, фокус возвращается на поле.
- Подсказка и ошибка — `aria-describedby`; ошибка различается не только цветом — текстом.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зона нажатия — у вложенного Input.

## 10. Tokens
- `корень`: мин. ширина `size/field/min`.
- `field`: мин. ширина `size/field/min`.
- Min / max корня: minWidth 160 size/field/min.
- Значений без переменной: 18 (напр. `(root):w=320`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Date range field`, вариантов 18 из 18; оси: Label position, State.
- Борда: «Date range field — борда · шаблон v3», разделов 12.
- Описание: 1257 знаков, разделы: Status: Level: Когда использовать: Когда нет: Правила: A11y: Legacy: Токены: Read-only —

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`DateRangeField`), Vue `packages/vue/src/DsDateRangeField.vue`, CSS `claude-ds/components/DateRangeField/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsDateRangeField>`; Flutter: `DsDateRangeField`.
- Props: `labelPosition`: on-border | above; `state`: default | error | disabled | readonly | loading | skeleton (одним prop, как у Input; readonly / loading — 07.12, E-147); `size`: s | m | l (без size — m, в следующем major l, NM-21); `hint`, `error`: текст; `panel`: boolean или props Date range panel.
- Состояния (Default, Focus, Filled, Error, Disabled, Hover, Skeleton, Read-only, Loading): Focus, Hover — из платформы, не props; Filled — из значения или внутреннее, не props; Error, Disabled, Read-only, Loading, Skeleton — значения prop `state`; в Disabled, Read-only, Loading и Skeleton панель не открывается (07.12, E-147).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %; булевых свойств у набора нет; RTL стенд не проверяет; формат даты по локали не проверялся; правки 13.11 (Disabled, подпись на рамке ≤ 240) стендом не перепроверены; parity props с кодом продукта — по манифесту кода, когда он будет (код в репо: React `DateRangeField`, Vue `DsDateRangeField`, E-171).

## 15. Migration
- DS Web `DateRange.Field` → Date range field (State Default | Focus | Filled | Error | Disabled; Hover и Skeleton — новые); база — Input Size=L (56 = legacy 56; до 07.12 в контракте ошибочно M, E-138), Label position=On border, справа иконка `icon/calendar` в слоте Trailing (до 2026-11-15 — `Input addon / Icon`).
