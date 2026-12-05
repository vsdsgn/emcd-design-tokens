# Tab bar — контракт (2026-12-04)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json` и `scripts/contract-data.mjs` — править там, не здесь.

## 1. Identity
- Набор: `Tab bar`. Status: beta. Level: organism.
- Figma: Components, страница «Tab bar» (`366:4724`), набор `2681:1078`. Платформы: iOS, Android.
- Страница «Tab bar item», набор `Tab bar` (2681:1078, 30.11) — перенос 1:1 legacy DS App «--2.0-- tabbar»: ось Selected = Home · Mining · Earn · Assets. Старый набор «Tab bar · deprecated» (66:371) — в 🗄 Archive.

## 2. Intent
- Нижняя навигация App: четыре раздела Home, Mining, Earn, Assets и центральная кнопка со знаком EMCD.
- Когда использовать: корневые экраны App (EMCD).
- Когда нет: вложенные экраны — Top bar Inner без Tab bar; Web — Sidebar; WL со своими разделами — пока старый Tab bar (TabBarDeprecated).
- Правило выбора варианта:
  - Selected — выбранный раздел: иконка Active (Expressive), подпись `text/primary`; остальные — иконка Default, подпись `text/tertiary`. Ровно один выбран.
  - Центральная кнопка — знак EMCD (54 × 40, `radius/control-sm`, `surface/level-1`, обводка 0.5 — градиент `border/accent` → `surface/level-1` → `border/accent`), открывает быстрые действия; не выбирается.
  - Иконки — `icon/nav` (Default / Active); пока legacy ic-emcd-icon → после Publish Icons — набор Icons.
- Не делаем: больше четырёх разделов; второй выбранный раздел; Tab bar на вложенных экранах и на Web.

## 3. Anatomy
- Корень 375 × 90: `items` (ряд 56, 5 слотов по 75) + `Home indicator` 34. Фон `surface/level-0`, сверху линия 1 px `surface/level-2` (тень y −1, как legacy).
- Пункт: `content` (иконка 24 + подпись overline 10/12 Medium, зазор `space/4`, отступ сверху 8). Центр — `center button` со знаком `logo/Brand logo` (Mark) 24 `icon/primary`.
- Вложено: иконки ×16, `logo/Brand logo` ×4, `Home indicator` ×4.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Пункт: Pressed — слой `state/layer` 10 %; Hover нет (касание); Disabled не используется.
- Ось Selected — выбранный раздел (данные навигации). Тюнинг (состояния нажатия, фокус, светлая тема Active) — следующим шагом в Figma; в коде Pressed — слой 10 %, фокус — кольцо `border/focus-ring`.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Selected | Home · Mining · Earn · Assets | Home |

Матрица полная: 4 вариантов.

## 6. Content / slots
- Подписи разделов — как legacy (Home, Mining, Earn, Assets); локализация — `labels`.
- Длинная подпись — одна строка, «…» в ширине пункта `size/tab-bar-item/width` (подпись FILL, по центру; 03.12).

## 7. Events
- Нажатие на раздел — переход (`onChange` / ссылка `hrefs`); центральная кнопка — шит быстрых действий (`onAction`).

## 8. Behavior
- Закреплён у низа экрана, контент скроллится под ним; Toast — над таббаром.
- Safe area — нижнее поле `env(safe-area-inset-bottom)` (Home indicator — у ОС).

## 9. Accessibility
- `nav` с именем «Основная навигация»; выбранный раздел — `aria-current="page"`; центральная кнопка — `aria-label` «Быстрые действия».
- Зона нажатия пункта — весь слот 75 × 56 (≥ 44).

## 10. Tokens
- `корень`: эффект `surface/level-2`; заливка / цвет `surface/level-0`.
- `content`: интервал `space/4`.
- `Home`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font/family/text`, `type/overline`.
- `Mining`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font/family/text`, `type/overline`.
- `center button`: заливка / цвет `surface/level-1`; радиус `radius/control-sm`; обводка `border/accent`, `surface/level-1`.
- `Earn`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font/family/text`, `type/overline`.
- `Assets`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font/family/text`, `type/overline`.
- Значений без переменной: 12 (напр. `(root):w=375`, `(root):h=90`, `center button:sw=0.5`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Tab bar`, вариантов 4 из 4; оси: Selected.
- Борда: «Tab bar — борда · шаблон v3», разделов 11.
- Описание: 980 знаков, разделы: Status: Level: Selected — Когда использовать: Иконки: Legacy:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TabBar`), Vue `packages/vue/src/DsTabBar.vue`, CSS `claude-ds/components/TabBar/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTabBar>`; Flutter: `DsTabBar`.
- Props: `selected`: home | mining | earn | assets.
- Код (02.12): `TabBar` — новый набор: `selected` / `defaultSelected` / `onChange` (home | mining | earn | assets; Vue `v-model`), `onAction` — центральная кнопка (`actionLabel` — доступное имя), `labels` и `hrefs` по разделам, `safeArea` (env(safe-area-inset-bottom)), `homeIndicator` — полоса iOS только для макетов. Иконки — `nav-dashboard`, `nav-mining`, `nav-earn`, `nav-wallet` (icons/nav из Figma `icon/nav` Default); Active — пока та же форма цвета `icon/accent`.
- Старый набор (66:371, «Tab bar · deprecated») в коде — `TabBarDeprecated` / `DsTabBarDeprecated` (`items` 3–5 Tab bar item + Action): помечен @deprecated, оставлен для WL-экранов со своими пунктами; новые экраны — `TabBar`.
- `showAction` (05.12, E-114, решение D4): центральная кнопка EMCD — только pool App. Сейчас по умолчанию `true` (как было), в разработке без prop — предупреждение; в следующем major — `false` (NM-19, `docs/migration/next-major.md`).

## 14. Acceptance (2026-12-04)
- `audit.plugin.js` — не прогонялся (набор 30.11).
- `variables-check.plugin.js` — не прогонялся.
- `audit-parity.plugin.js` — не прогонялся.
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд и плагины для нового набора не прогонялись; код (02.12) — SSR React / Vue и превью Light / Dark.

## 15. Migration
- MAJOR 30.11: старый Tab bar (66:371, слот Items с Tab bar item + Action) → новый набор `Tab bar` (Selected × 4) 1:1 legacy App; экземпляры в макетах App переназначить.
- Код: `TabBar` с `items` → `TabBarDeprecated` (02.12); новые экраны — `TabBar selected="…"`.

Осталось доделать (после пакета правок beta 2026-11-13):
- Active-иконки Expressive (градиент) в коде; состояния и фокус — после тюнинга в Figma.
