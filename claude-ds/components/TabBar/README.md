# Tab bar

Нижняя навигация App: четыре раздела Home · Mining · Earn · Assets и центральная кнопка со знаком EMCD. Перенос 1:1 legacy DS App «--2.0-- tabbar» (Figma, набор `Tab bar` на странице «Tab bar item», 30.11).

**Ось (как в Figma «Tab bar»):** Selected Home · Mining · Earn · Assets (`selected`, `onChange`; Vue `v-model`).

**Состав:** 375 × 90 — ряд 56 (5 слотов по 75) + Home indicator 34. Пункт — иконка 24 (`icon/nav`) и подпись overline 10/12; выбранный — иконка Active и подпись `text/primary`, остальные — подпись `text/tertiary`. Центр — кнопка 54 × 40 (`radius/control-sm`, `surface/level-1`, обводка 0.5 — градиент `border/accent` → `surface/level-1` → `border/accent`), знак EMCD — `onAction` (быстрые действия). Фон `surface/level-0`, сверху линия 1 px `surface/level-2`.

**Правила:** только корневые экраны App; вложенные — Top bar Inner без Tab bar; Web — Sidebar. Подписи — как legacy (`labels` — локализация), ссылки — `hrefs`. Safe area — `env(safe-area-inset-bottom)`; `homeIndicator` — полоса iOS только для макетов.

**В коде пока:** иконка Active — форма Default цвета `icon/accent` (градиент Expressive — после тюнинга в Figma); иконки — `icons/nav` (экспорт `icon/nav` Default).

**Старый Tab bar** (3–5 своих пунктов + Action, WL) — `TabBarDeprecated`, @deprecated.

**Доступность:** `nav` «Основная навигация»; выбранный раздел — `aria-current="page"`; центральная кнопка — `aria-label` «Быстрые действия»; зона нажатия — весь слот.

Классы: `emcd-tab-bar [--no-safe-area] [--indicator]`, `__items`, `__item [--selected]`, `__icon`, `__label`, `__slot`, `__action`, `__home-indicator`.


Q6 (08.12.2026): правила пагинации, прокрутки, формы, направления значений и композиции — `packages/README.md`, разделы Q6.
