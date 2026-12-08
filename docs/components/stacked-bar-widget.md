# Stacked bar widget · deprecated — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/stacked-bar-widget.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Stacked bar widget · deprecated`. Status: deprecated. Level: widget.
- Figma: Components, страница «Bar widget» (`2736:799`), компонент `2736:1037`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Bar widget», виджет, один компонент `Stacked bar widget · deprecated` (без осей).
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Устаревший виджет: заголовок, сумма, подпись и полоса долей одного итога с легендой (до 6 сегментов).
- Когда использовать: не использовать в новых макетах. Доли одного итога — рецепт из частей: `Card` + `Section header` (селектор периода / монеты — Button Tertiary с chevron-down) + сумма текстом (Heading) + `Status bar` с пропорциональными сегментами + `Legend item`.
- Когда нет: новые экраны — рецепт §7.10; одна величина — Chart card; доли статусов строкой — Status bar; динамика во времени — Chart card.
- Правило выбора варианта:
  - Замена (03.12): `Card` → `Section header` (Title + один селектор) → сумма Heading + подпись `text/tertiary` → `Status bar` (ширина сегмента — доля итога) → `Legend item` в ряд с переносом.
  - Существующие экземпляры — оставить до пересборки экрана; при пересборке — рецепт §7.10.
- Не делаем: новые экземпляры; новые свойства и варианты; доли разных итогов в одной полосе.

## 3. Anatomy
- Корень — `surface/level-1`, обводка `border/subtle`, `radius/container`, отступ `surface/padding/lg`, зазор `space/12`; min ширины `size/card/min` 280.
- `top` → `metric` (`title` Label/LG, `value` Display/MD bold, `caption` Body/MD `text/tertiary`); `track` — сегменты `data/*` с `radius/xs`, зазор `space/4`; `legend` — Legend item ×6 (`size/legend-item/max`).
- Вложено: `Legend item` ×6.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- Своих состояний нет.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Transactions» | 1 из 1 |
| Value | текст | «3.08792529 BTC» | 1 из 1 |
| Caption | текст | «Total» | 1 из 1 |
| Show caption | булево | вкл | 1 из 1 |
| Show legend | булево | вкл | 1 из 1 |
| Show segment 4 | булево | выкл | 1 из 1 |
| Show segment 5 | булево | выкл | 1 из 1 |
| Show segment 6 | булево | выкл | 1 из 1 |

## 6. Content / slots
- Title и Caption — одна строка, «…» (03.12); Value — сумма, одна строка, не усекается: длиннее ширины — продукт сокращает до передачи (до 4 знаков после запятой, затем K / M; в коде DS сокращения нет, E-159); подписи легенды — Legend item, до 160 (`size/legend-item/max`), «…».
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- Нет.

## 8. Behavior
- Статичен.

## 9. Accessibility
- `section` с именем по заголовку; доли — текстом в легенде (процент или сумма), не только цветом.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/12`; мин. ширина `size/card/min`; отступы `surface/padding/lg`; радиус `radius/container`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `top`: интервал `space/8`.
- `metric`: интервал `space/12`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `track`: интервал `space/4`.
- `segment 1`: заливка / цвет `data/4`; радиус `radius/xs`.
- `segment 2`: заливка / цвет `data/5`; радиус `radius/xs`.
- `segment 3`: заливка / цвет `data/8`; радиус `radius/xs`.
- `segment 4`: заливка / цвет `data/6`; радиус `radius/xs`.
- `segment 5`: заливка / цвет `data/7`; радиус `radius/xs`.
- `segment 6`: заливка / цвет `data/3`; радиус `radius/xs`.
- `legend`: gap2 `space/4`; интервал `space/16`; отступы `space/8`.
- `legend · Income`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Payouts`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Mining account`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Label 4`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Label 5`: интервал `space/6`; maxw `size/legend-item/max`.
- `legend · Label 6`: интервал `space/6`; maxw `size/legend-item/max`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 1 (напр. `(root):w=580`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Компонент `Stacked bar widget · deprecated`; оси: нет.
- Борда: «Stacked bar widget · deprecated — борда · шаблон v3», разделов 11.
- Описание: 1381 знаков, разделы: DEPRECATED 03. Status: Level: Источник: Когда использовать: Когда нет: Ширина сегмента —

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StackedBarWidget`), Vue `packages/vue/src/DsStackedBarWidget.vue`, CSS `claude-ds/components/StackedBarWidget/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStackedBarWidget>`; Flutter: `DsStackedBarWidget`.
- Props: `title`: string или слот; `value`: string или слот; `caption`: string или слот; `showCaption`: boolean = true; `showLegend`: boolean = true; `showSegment4`: boolean = false; `showSegment5`: boolean = false; `showSegment6`: boolean = false.
- React `StackedBarWidget` / Vue `DsStackedBarWidget` — `@deprecated` (03.12), в разработке одно предупреждение `[EMCD DS next-major] StackedBarWidget: …` (console.warn); API не менялся; удаление — следующий major (NM-14, `docs/migration/next-major.md`).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — не прогонялся: набор deprecated (03.12).
- `variables-check.plugin.js` — не прогонялся.
- `audit-parity.plugin.js` — не прогонялся.
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- legacy DS Web «bar widget» type=horizont → Stacked bar widget (01.12) → deprecated 03.12: рецепт из частей (§7.10).
