# Table cell — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/table-cell.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Table cell`. Status: beta. Level: molecule.
- Figma: Components, страница «Table cell» (`367:42849`), набор `92:592`. Платформы: Web, Mobile web, iOS, Android.
- Ячейка строки таблицы; вне Table row не используется.
- С 2026-11-15 — одна ячейка со слотом Content вместо 14 наборов `Table cell / *` (решение 16.10, п. 3 «Перепроверки 14.11»). Бывший `Table cell / Text` (ид. сохранён).
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Ячейка таблицы: выравнивание, отступы, состояние и слот Content. Содержимое — текст (основная + вторая строка) или атом DS.
- Когда использовать: любая ячейка в Table row.
- Когда нет: вне Table row; такие же данные в списке на Compact — List item; заголовок колонки — Table header cell.
- Правило выбора варианта:
  - Одна колонка — одно выравнивание и один тип содержимого.
  - Align: Start — текст, даты, монеты, имена; End — числа и суммы (Amount). Стороны логические: в RTL меняются местами.
  - Content (слот): по умолчанию — две строки текста (основная `text/primary` + вторая `text/secondary`, вторая необязательна). Иначе — атом DS: Coin с тикером, Avatar с именем, Amount (сумма со знаком), Badge, Status, Toggle S, Progress, Icon button Tertiary S (до трёх), Button. Своих вёрсток в слоте нет.
  - Действия строки (Icon button, «⋯» → Menu) — только последней колонкой, Align=End.
  - State: Default — данные есть; Skeleton — данные строки загружаются (одна полоса); Disabled — строка недоступна (атомы в слоте — тоже Disabled).
  - Высота — минимум по плотности строки (Table row): 48 или 64; длинное числовое значение увеличивает высоту. Ширина — по колонке (R-DAT-04).
  - Текст в строках — `type/label/md` (14, 19.11, по экрану Figma «История» Web; было `type/label/lg` 16): кегль как у Amount M и подписи Table header cell.
  - Данные (08.12, GOAL-7): State=No data — «—» `text/tertiary` (ноль — «0»); State=Stale — значение `text/secondary`, вторая строка — часы и давность. Пустая ячейка без «—» — запрещена: не отличить от загрузки и от нуля.
- Не делаем: усечение числового значения; разное выравнивание или разные типы содержимого в одной колонке; действия не в последней колонке; произвольная вёрстка в слоте вместо атома DS.

## 3. Anatomy
- Корень — высота `size/row/lg` (64, с 16.11; было `size/table/row-lg` 80), отступы `space/12`, зазор `space/8`, min-width `size/table-cell/min` (80).
- Слот `Content`: по умолчанию `primary` — `text/primary`, `type/label/md` (14, 19.11; было `type/label/lg`), `font-weight/medium`; `secondary` — `text/secondary`, тот же кегль; обе строки — Fill; в Start одна строка с усечением, в End перенос без усечения.
- `skeleton` — полоса `skeleton/base`, `radius/chip` (State=Skeleton).
- Вложено: иконки ×2.
- Служебные слои (вариантов из 10): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; Skeleton — загрузка.
- Default — содержимое слота по его правилам.
- Skeleton — одна полоса вместо содержимого, со стороны Align.
- Disabled — текст `text/disabled`; атомы в слоте — State=Disabled.
- Hover — у строки (Table row), не у ячейки; интерактивные атомы в слоте (Toggle, Icon button) — свои состояния.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Align | Start · End | Start |
| State | Default · Skeleton · Disabled · No data · Stale | Default |

Матрица полная: 10 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Content | слот | — | 10 из 10 |

## 6. Content / slots
- Для длинного текста Start используется Fill и одна строка с многоточием. Полное значение доступно через `textDetails` на ячейке или в описании колонки `Table`. Для собственного слота предусмотрите доступ к полному тексту в его содержимом. У чисел и сумм End `primary` и `secondary` переносятся без усечения, строка растёт (R-DAT-04). Примитивный текст в слоте End тоже переносится. Для неразрывного Amount продукт обеспечивает ширину колонки или задаёт `Table minWidth` с прокруткой.
- Языки (de, ar, hi, th, ja, kk): текстовые колонки сохраняют многоточие; числовые End — перенос без усечения, логическое выравнивание и порядок цифр сохраняются.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Ячейка зеркалится вместе с таблицей.
- Текст 200 %: числовые End переносятся в пределах колонки, высота строки растёт; текстовые Start сохраняют многоточие. Полное число должно быть видно без тултипа.

## 7. Events
- Своих нет. Нажатие и Hover — у Table row; события интерактивных атомов в слоте — их собственные.

## 8. Behavior
- Статична. Skeleton — блик 1.2 с (набор Skeleton); «Уменьшить движение» — пульсация прозрачности.

## 9. Accessibility
- `td`; для строковых значений Start укажите `textDetails="tooltip"` на Web или `textDetails="inline"` на сенсорном экране. При усечении клавиатура открывает Tooltip, а касание раскрывает полный текст в ячейке. Короткий текст остаётся без остановки Tab.
- Атом в слоте — со своей доступностью (Icon button — `aria-label`, Toggle — `role="switch"`); Tab — по интерактивным ячейкам строки.

## 10. Tokens
- `корень`: интервал `space/8`; высота `size/row/lg`; мин. ширина `size/table-cell/min`; отступы `space/12`.
- `primary`: заливка / цвет `text/disabled`, `text/primary`, `text/secondary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `secondary`: заливка / цвет `text/disabled`, `text/secondary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `skeleton`: заливка / цвет `skeleton/base`; радиус `radius/chip`.
- `stale`: интервал `space/4`.
- Min / max корня: minWidth 80 size/table-cell/min.
- Значений без переменной: 10 (напр. `(root):w=184`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Table cell`, вариантов 10 из 10; оси: Align, State.
- Борда: «Table cell — борда · шаблон v3», разделов 12.
- Описание: 1405 знаков, разделы: Status: Level: Ячейка таблицы — Align: Когда использовать: Когда нет: Правила: Длинный текст: A11y: Legacy: Данные (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TableCell`), Vue `packages/vue/src/DsTableCell.vue`, CSS `claude-ds/components/TableCell/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTableCell>`; Flutter: `DsTableCell`.
- Props: `align`: start | end; `primary`, `secondary`: текст; содержимое-слот — `children` (React) / слот по умолчанию (Vue); `state`: default | skeleton | disabled | no-data | stale (`skeleton`, `disabled`: boolean — прежний способ, оставлен); `updated`: давность для stale (вторая строка); `noDataText` — текст для читалки.
- Состояния (Default, Skeleton, Disabled, No data, Stale): Skeleton, Disabled, No data, Stale — значения prop `state` (08.12, GOAL-7 Q2).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13, до слияния в одну ячейку).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: после слияния 2026-11-15 плагины и стенд не перепрогонялись; полный крест 72 ячеек (на стенде 2026-11-13 просмотрены 24), содержимое слота каждым атомом, RTL; кода нет — parity props пропущена.

## 15. Migration
- MAJOR: 14 наборов `Table cell / *` → `Table cell` со слотом Content (2026-11-15); свойства Primary, Secondary, Show secondary удалены — текст и вторая строка в слоте.
- DS Web `table / label text`, `table / line label text`, `table / date time` → текст в слоте (дата и время — основная + вторая строка).
- DS Web `table / coin md | sm label text` → Coin с тикером; `table / avatar label text` → Avatar с именем; `table / image label text` → текст + медиа по согласованию (атома картинки в ячейке нет).
- DS Web `table / transaction` → Amount (знак и тон по правилам Amount), Align=End.
- DS Web `table / progress line` → Progress; `table / badge` → Badge; `table / toggle` → Toggle S; `table cell / status` → Status; `table / icon` → иконка в слоте.
- DS Web `table / small buttons`, `table / more button`, `table / star` → Icon button Tertiary S (до трёх, «⋯» открывает Menu), последней колонкой.
