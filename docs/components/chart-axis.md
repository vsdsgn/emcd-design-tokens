# Chart axis — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/chart-axis.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Chart axis`. Status: draft. Level: molecule.
- Figma: Components, страница «Chart axis» (`2616:3105`), набор `2616:3122`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Chart axis» (раздел ОРГАНИЗМЫ), draft с 28.11 (по Monitoring: хешрейт TH/s слева, реджекты % справа).
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Подписи осей графика рядом с Chart plot: Y слева и справа, X снизу.
- Когда использовать: график с числовой шкалой, где важны значения (хешрейт, температура).
- Когда нет: Sparkline и мини-графики — без осей; одна серия без шкалы — только Chart tooltip.
- Правило выбора варианта:
  - Position: Left — ось Y основной серии, текст по правому краю; Right — вторая ось Y (серия с другими единицами), текст по левому краю; Bottom — ось X (время / даты), подписи по краям и равномерно.
  - Подписи Y — по линиям сетки Chart plot (4 линии), центр текста на линии; высота Left / Right = высоте Chart plot (140 по умолчанию; растягивается — подписи масштабируются по линиям, 07.12, E-213); Bottom — той же ширины, что Chart plot (колонка «Chart plot + Bottom», без полей числом).
  - Вторая ось — только при двух сериях с разными единицами; подписи не красим в цвет серии — серию связывает легенда.
- Не делаем: цвет серии на подписях; единицы только в заголовке (единица — у каждой подписи).

## 3. Anatomy
- Left / Right: ширина 48, высота 140, подписи `label` Body/SM `text/tertiary`, табличные цифры. Bottom: ряд по краям (space-between).
- Крайние подписи Left / Right центрированы на первой и последней линии сетки и выступают за габарит на половину строки (8 px вверх и вниз) — контейнер (Chart card, образец) оставляет это место и не обрезает ось. Ширина оси — по самой длинной подписи: 48 — минимум, шире — растянуть экземпляр («−10 TH/s» — 64) (08.12, E-541).
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: подписи неинтерактивны.
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Position | Left · Right · Bottom | Left |

Матрица полная: 3 вариантов.

## 6. Content / slots
- Единицы — у каждой подписи (TH/s, %), формат — `docs/typography-l10n.md`. Подпись — одна строка, не усекается (03.12): длиннее `size/chart-axis-label/max` продукт сокращает до передачи (K / M, без дробей).
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Left и Right меняются местами вместе с графиком.

## 7. Events
- Нет.

## 8. Behavior
- Нет.

## 9. Accessibility
- Декоративны (`aria-hidden`): значения озвучивает Chart plot / таблица данных.

## 10. Tokens
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- Значений без переменной: 6 (напр. `(root):w=48`, `(root):h=140`, `(root):w=473`, `(root):h=16`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Chart axis`, вариантов 3 из 3; оси: Position.
- Борда: «Chart axis — борда · шаблон v3», разделов 10.
- Описание: 1288 знаков, разделы: Status: Level: Подписи осей графика (28. Текст: Когда использовать: Когда нет: Правила: Left / Right (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ChartAxis`), Vue `packages/vue/src/DsChartAxis.vue`, CSS `claude-ds/components/ChartAxis/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsChartAxis>`; Flutter: `DsChartAxis`.
- Props: `position`: left | right | bottom.
- Код (02.12): `ChartAxis` — `position` left | right | bottom, `labels` (Y — сверху вниз), `height` (Y, по умолчанию 140); подписи Y — `position: absolute` по долям высоты, центр на линии сетки.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — не прогонялся (draft).
- `variables-check.plugin.js` — не прогонялся (draft).
- `audit-parity.plugin.js` — не прогонялся (draft).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: набор draft: плагины и стенд не прогонялись; код (02.12) — SSR React / Vue и превью Light / Dark.

## 15. Migration
- Подписи осей в продуктах (Monitoring «Главная») → Chart axis Left / Right / Bottom.

Осталось доделать (после пакета правок beta 2026-11-13):
- Перевести в beta.
