# Button — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/button.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Button`. Status: beta. Level: atom.
- Figma: Components, страница «Button» (`259:2`), набор `218:16966`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Кнопка действия. Основа — legacy `baseButton` (DS Web + App), доведена до правил 2.0.
- Когда использовать: запуск действия: отправить, сохранить, отменить, удалить.
- Когда нет: переход на другую страницу в тексте — ссылка; действие иконкой без подписи — Icon button; выбор варианта — Chip / Segmented.
- Правило выбора варианта:
  - Badge (22.11): состояние действия после подписи — Badge S «Авто» + `icon/history` (включена автовыгрузка; иконка — расписание, не `refresh`). На Primary — Neutral Solid, на остальных — Accent Subtle. Бейдж не накладывается на край кнопки (в production — белая плашка поверх угла) и не заменяет счётчик.
  - Отступ с иконкой (26.11): с той стороны, где включена иконка (`Icon left` / `Icon right`), внешний отступ растёт на `space/4` (L: 12 → 16, S: 6 → 10) — спейсеры `edge L` / `edge R` 0.01 px, видимость привязана к свойству иконки; без иконки отступы прежние.
  - Зазор иконка — подпись (18.11): `space/4` у S–L (с полями подписи — 10, как в продукте); XS — `space/2`; поля M — `space/12`
  - Матрица (30.11, состав Стефана, как legacy; 03.12 XL снят): 112 вариантов — Primary (только Default), Secondary (Default, Accent, Danger), Tertiary (только Default), Link (Default, Danger) × 4 размера × 4 состояния. Прежние Type Inverted, Tertiary outline, Text сняты.
  - Type: Primary — главное действие экрана или блока, одна на группу, на L0–L2; Secondary — второе по важности: серая подложка `action/secondary/*`, тон только текстом (Default `text/primary` · Accent `text/accent` · Danger `text/danger`); Отмена, Назад, Фильтры — тоже Secondary; только на L0–L1; Tertiary — обводка `control/border/default`, текст `text/primary`: третье по важности и на L2–L3 / пёстрой подложке; Link — действие внутри строки или текста: без подложки и отступов, высота = строка.
  - Tone: Default — цвет типа; Danger — разрушающее действие, только у Secondary и Link (необратимое действие в подтверждении — Secondary · Danger); Accent — только у Secondary.
  - Size: S 32 — таблицы, тулбары, фильтры; M 40 — по умолчанию в Web; L 48 — по умолчанию в App и мобильном вебе, главный CTA внизу экрана App, Modal. XL 56 снят 03.12 (решение Стефана): экземпляры XL → L. Умолчание набора — M.
  - Кнопки в группе — одного размера; рядом с полем — размер поля (Input M ↔ Button M). Primary — на L0–L2.
  - Type=Link — без внутренних отступов (17.11): текст стоит по краю, как ссылка в продукте («Подробнее», «Создать группу»); зона нажатия — служебный слой; Hover / Pressed — меняется сам текст, без подчёркивания.
  - Size=XS 24 (17.11, по продукту: «RU», мелкие действия в шапке сайдбара и плотных панелях) — `control/height/xs`, подпись `type/label/sm`, без min-width; только Web с указателем. Иконки кнопки — цвета подписи во всех вариантах (17.11, исправлено).
  - Type=Link, Tone=Default (17.11, Стефан: брендовый): подпись и иконка — `action/primary/default` (#8f42ff в обеих темах); Hover / Pressed — `text/accent-hover` / `-pressed`. Link · Danger — `text/danger` во всех состояниях.
- Не делаем: две Primary рядом; Tone=Danger для обычных действий; иконку без подписи; подпись в две строки.

## 3. Anatomy
- Корень: подложка, радиус `radius/control` (12; 16.11 по продукту Web App, было `radius/container` 16), отступы, min-width 64.
- `icon left`, `label`, `icon right`; `Progress circle` Mode=Indeterminate (Loading) — вместо содержимого, ширина не меняется; цвет спиннера — по тону кнопки (дорожка и дуга; у Danger — `text/danger` / `icon/danger`), Disabled — дуга `icon/disabled`.
- Служебные: `state layer`, `focus ring`, зоны `hit area · web` / `· app`, `safe area · outer`.
- Ссылка-действие отдельной строкой («Подробнее», «Активировать промокод») — Type=Link; отдельного компонента Link нет (решение Стефана 26.11; legacy Links → Button Link). Заливку и цвет экземпляра не переопределяем: нужен другой вид — другой Type.
- Вложено: `Progress circle` ×112, иконки ×224, `Badge` ×112.
- Служебные слои (вариантов из 112): кольцо фокуса 112 · зона Web 112 · зона касания 112 · безопасное поле 112.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`; Pressed — ещё масштаб 0.96; у Type=Link меняется цвет текста.
- Default, Hover, Pressed, Disabled — ось State. Loading — свойство (спиннер, кнопка не нажимается).
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).
- Disabled — не реагирует; причину объяснить рядом.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Primary · Secondary · Tertiary · Link | Primary |
| Tone | Default · Danger · Accent | Default |
| Size | XS · S · M · L | M |
| State | Default · Hover · Pressed · Disabled | Default |

Матрица: 112 из 192.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Button» | 112 из 112 |
| Icon left | булево | выкл | 112 из 112 |
| Icon right | булево | выкл | 112 из 112 |
| Icon left · swap | замена экземпляра | `icon/plus` | 112 из 112 |
| Icon right · swap | замена экземпляра | `icon/arrow-right` | 112 из 112 |
| Focus ring | булево | выкл | 112 из 112 · служебное |
| Loading | булево | выкл | 112 из 112 |
| Show hit area | булево | выкл | 112 из 112 · служебное |
| Safe margin | булево | выкл | 112 из 112 · служебное |
| Badge | булево | выкл | 112 из 112 |

## 6. Content / slots
- Подпись — одна строка, глагол действия; при нехватке ширины — усечение «…» (слой `label` HUG до `maxWidth` 288 = `layout/min-viewport` − 2 × `layout/margin`, `maxLines` 1; 06.12, E-083), полный текст — в `title` / тултипе. Ширина кнопки — по подписи или по контейнеру, min 64; в кнопке на всю ширину иконка и подпись — парой по центру, как legacy `baseButton` (06.12, E-083 / E-101 / E-105; было 03.12: иконка у края, подпись по центру).
- Иконки слева и справа — через Icon left / Icon right + swap. RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.
- Немецкий и казахский: закладывать +35 % ширины; не фиксировать ширину под русский текст.

## 7. Events
- `click`; при Loading и Disabled не испускается.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Pressed: слой → 10 % и масштаб `motion/scale/press` 0.96 от центра (transform, раскладка не меняется), 120 мс. В макете Pressed — только слой.
- Хаптик: `haptic/press` (light) на касании — iOS, Android, Mobile web; Web — нет.
- Loading — спиннер крутится непрерывно; повторное нажатие блокируется.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- Нативный `<button>`, имя из подписи; Enter и Пробел.
- Loading — `aria-busy`; Disabled — `aria-disabled`, фокус сохраняется.
- Контраст: белый текст на заливке ≥ 4.5:1; цветной текст (Link, Secondary) ≥ 4.5:1 на L0; Primary на L3 в тёмной теме < 3:1 — не ставить.

## 10. Tokens
- `корень`: заливка / цвет `action/disabled`, `action/primary/default`, `action/secondary/default`, `action/tertiary/default`; интервал `space/2`, `space/4`; высота `control/height/lg`, `control/height/md`, `control/height/sm`, `control/height/xs`; мин. ширина `size/button/min`; отступы `space/12`, `space/4`, `space/6`; радиус `radius/control`, `radius/control-xs`, `radius/sm`, `radius/xs`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `spinner`: высота `icon/size/control`, `icon/size/inline`, `icon/size/sm`; ширина `icon/size/control`, `icon/size/inline`, `icon/size/sm`.
- `icon left`: высота `icon/size/control`, `icon/size/inline`, `icon/size/sm`; ширина `icon/size/control`, `icon/size/inline`, `icon/size/sm`.
- `pad L`: ширина `space/2`.
- `label`: заливка / цвет `text/accent`, `text/accent-hover`, `text/accent-pressed`, `text/danger`, `text/disabled`, `text/link`, `text/on-accent`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`, `type/label/sm`.
- `pad R`: ширина `space/2`.
- `badge`: заливка / цвет `accent/subtle`, `action/inverse/default`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `icon right`: высота `icon/size/control`, `icon/size/inline`, `icon/size/sm`; ширина `icon/size/control`, `icon/size/inline`, `icon/size/sm`.
- Служебные слои (общие правила — `service-layers.md`): `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`; радиус `radius/control`, `radius/control-xs`, `radius/sm` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid`; толщина обводки `border/width/default` · `hit area · app`: видимость `touch/is-coarse` · `focus ring`: радиус `radius/focus-ring`, `radius/focus-ring-inner`, `radius/focus-ring-xs`, `radius/sm`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `safe area · content`: заливка / цвет `status/success/solid` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin`.
- Min / max корня: minWidth 64 size/button/min.
- Значений без переменной: 224 (напр. `hit area · web:w=81`, `hit area · web:h=40`, `hit area · web:w=54`, `hit area · web:h=24`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.
- Размер по умолчанию: Web — M, App и Mobile web — L.

## 12. Figma projection
- Набор `Button`, вариантов 112 из 192; оси: Type, Tone, Size, State.
- Борда: «Button — борда · шаблон v3», разделов 12.
- Описание: 5056 знаков, разделы: Status: Level: Badge (22. Кнопка действия. Когда использовать: Когда нет: Матрица (30. • Primary — • Secondary — • Tertiary — • Link — • Default —

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Button`), Vue `packages/vue/src/DsButton.vue`, CSS `claude-ds/components/Button/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsButton>`; Flutter: `DsButton`.
- Props: `type`: primary | secondary | tertiary | link; `tone`: default | danger | accent; `size`: xs | s | m | l; `label`: string или слот; `iconLeft`: boolean = false; `iconRight`: boolean = false; `loading`: boolean = false; `badge`: boolean = false; `disabled`: boolean.
- Состояния (Default, Hover, Pressed, Disabled): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.
- `iconLeft` / `iconRight` в коде — слоты, а не boolean + swap.
- `type`: primary | secondary | tertiary | link; `tone` вне матрицы (Primary · Danger, Tertiary · Accent) код не применяет — класс тона не ставится.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний (min-width — `size/button/min` во всех вариантах).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- DS Web `baseButton` Type: Primary → Primary; Secondary base → Secondary; Secondary accent → Secondary · Accent; Stroke base → Tertiary; Text accent / Link → Link; Error → Secondary · Danger; white, Stroke accent, Success — не переносим (матрица 30.11).
- Size: Small 36 → S 32; M 40 — новый; Large 56 → L 48 (XL 56 снят 03.12, решение Стефана).
- Has left icon / Has right icon / Has text → Icon left / Icon right / Label; без текста → Icon button.
- Active No | Yes → State; Focus ring и Loading — новые.
- Строка Button в `docs/migration/components.csv` обновлена под эти типы 2026-11-12.
