# Table summary bar — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/table-summary-bar.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Table summary bar`. Status: draft. Level: widget.
- Figma: Components, страница «Table summary bar» (`2770:12`), компонент `2770:13`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Итог под таблицей устройств / площадок в админках (Мониторинг): слева подпись и число, справа статусы — Legend item с маркером Bar и значением (1:1 Мониторинг «Устройства», 02.12).
- Когда использовать: под таблицей или списком объектов со статусами, на всю её ширину — только админки (Мониторинг: устройства, площадки; решение 03.12).
- Когда нет: итог в основном майнинге — блок сводки §3.6a (шапка карточки или карточка над списком); доли по статусам в полосе — Status bar; итог одной колонки — строка таблицы.
- Правило выбора варианта:
  - один вид: подпись и число слева, статусы справа (space-between); статусов больше, чем влезает, — «+N»
- Не делаем: итог первой строкой таблицы; перенос на вторую строку

## 3. Anatomy
- total (label · value)
- statuses (status · Legend item ×4; more)
- Слои с токенами: `total`, `label`, `value`, `statuses`, `status · Сбой`, `status · Риск`, `status · Норма`, `status · Выкл`, `more`.
- Вложено: `Legend item` ×4.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Всего устройств» | 1 из 1 |
| Total | текст | «120» | 1 из 1 |
| Show statuses | булево | вкл | 1 из 1 |
| Show more | булево | выкл | 1 из 1 |
| More | текст | «+2» | 1 из 1 |

## 6. Content / slots
- Label — одна строка, HUG ≤ 160 (`size/legend-item/max`), «…» (03.12: было ≤ 96 — подпись по умолчанию «Всего устройств» усекалась)
- Total — число, не усекается, длинное — сокращение K / M («1,23M»); статус — Legend item: подпись «…» ≤ 96, значение не усекается (03.12)
- строка не переносится (03.12): зазор статусов `space/12`; группа статусов в одну строку, что не помещается — прячется в «+N» (свойства Show more и More), полный список — по нажатию / в Tooltip
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- «+N» — по нажатию / Tooltip — полный список

## 9. Accessibility
- группа с именем-подписью; статусы — текстом, не только цветом; «+N» — с полным списком в подсказке.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; gap2 `space/8`; интервал `space/20`; мин. ширина `size/card/min`; отступы `space/16`, `space/20`; радиус `radius/md`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `total`: интервал `space/8`.
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `statuses`: интервал `space/12`.
- `status · Сбой`: интервал `space/6`; maxw `size/legend-item/max`.
- `status · Риск`: интервал `space/6`; maxw `size/legend-item/max`.
- `status · Норма`: интервал `space/6`; maxw `size/legend-item/max`.
- `status · Выкл`: интервал `space/6`; maxw `size/legend-item/max`.
- `more`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 2 (напр. `(root):w=1096`, `(root):h=53`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Компонент `Table summary bar`; оси: нет.
- Борда: «Table summary bar — борда · шаблон v3», разделов 10.
- Описание: 828 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TableSummaryBar`), Vue `packages/vue/src/DsTableSummaryBar.vue`, CSS `claude-ds/components/TableSummaryBar/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTableSummaryBar>`; Flutter: `DsTableSummaryBar`.
- Props: `label`: string или слот; `total`: string или слот; `showStatuses`: boolean = true; `showMore`: boolean = false; `more`: string или слот.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: Мониторинг «Устройства» 18232:101518, Compact 22396:80065
