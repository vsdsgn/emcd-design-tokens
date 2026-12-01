# Tab bar — контракт (2026-12-01)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json` и `scripts/contract-data.mjs` — править там, не здесь.

## 1. Identity
- Набор: `Tab bar`. Status: draft. Level: atom.
- Figma: Components, страница «Tab bar item» (`2093:1272`), набор `2681:1078`. Платформы: iOS, Android, Mobile web.
- Страница «Tab bar», организм (один вариант, без осей). В слоте Items — 4–5 Tab bar item; служебный слой `safe area` с `home indicator`.

## 2. Intent
- Нижняя навигация на Compact: 4–5 основных разделов. App (iOS / Android) и мобильный веб — одна схема.
- Когда использовать: основная навигация на Compact, 3–5 разделов, порядок как в сайдбаре.
- Когда нет: Web Expanded+ — Sidebar; подразделы экрана — Tabs; больше 5 разделов — часть в «Профиль» / «Ещё».
- Правило выбора варианта:
  - Items: 4–5 Tab bar item, порядок как в Sidebar; остальное — в «Профиль» / «Ещё». Selected — ровно один пункт.
  - Safe area: On — по умолчанию, нижнее поле `os/safe-area/bottom` (iPhone с жестами — 34, в вебе — `env(safe-area-inset-bottom)`); Off — только если safe area уже отдал родитель.
  - Контент скроллится под таббаром; Toast — над таббаром.
- Не делаем: больше 5 пунктов; таббар на Web Expanded+; Disabled-пункты (недоступный раздел скрывается); таббар без safe area на устройстве с жестами.

## 3. Anatomy
- Корень — ширина экрана (на стенде 375 числом); линия сверху — кромка `edge/hairline` × `border/width/default`.
- Поверхность: Expressive — `material/thin/fill` + `material/thin/blur`; Base — непрозрачная поверхность без блюра.
- Items (отступ `space/8`): Tab bar item `size/tab-bar-item/width` × `control/height/xl`, зазор иконки и подписи `space/2`.
- `safe area` — в потоке под пунктами (было вынесено за низ абсолютом — исправлено 2026-11-15), высота `os/safe-area/bottom`; `home indicator` — `icon/primary`, `radius/chip`.
- Вложено: иконки ×16, `logo/Brand logo` ×4, `Home indicator` ×4.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Контейнер: своих состояний нет; Pressed / Selected / Focus — у вложенных Tab bar item.
- Оси State нет. Selected / Pressed — у Tab bar item: выбранный — `icon/accent` + `text/accent`, остальные — `text/secondary`; Badge dot — у пункта.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Selected | Home · Mining · Earn · Assets | — |

Матрица полная: 4 вариантов.

- Items — слот (Tab bar item); Safe area — по умолчанию On.
- Текстовых свойств нет: подписи — во вложенных Tab bar item.

## 6. Content / slots
- Подписи — по правилу Tab bar item: одно слово, одна строка, многоточие по ширине пункта 72.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Порядок пунктов зеркалится. На стенде направление не переключается: ar проверен только на обрезку.
- Языки без обрезки по высоте на стенде: de, ar, hi, th, ja, kk; подписи соседних пунктов стоят вплотную.
- Текст 200 %: подписи помещаются по высоте впритык, высота таббара не растёт, усечение по ширине.

## 7. Events
- `click` по Tab bar item → смена раздела; повторное нажатие на текущий — прокрутка к началу (App).

## 8. Behavior
- Закреплён у низа экрана; контент скроллится под ним.
- Смена раздела — без анимации таббара; Pressed и хаптик — у Tab bar item.
- Expressive: `material/thin` (стекло над контентом).

## 9. Accessibility
- `nav` с `aria-label` «Основная навигация»; текущий пункт — `aria-current="page"`.
- При reduced transparency — сплошная подложка `surface/raised` вместо стекла.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у Tab bar item.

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
- Только Compact: iOS, Android, Mobile web — одна схема.
- Нижний отступ — `os/safe-area/bottom` (iOS 34, Android 24, веб — `env(safe-area-inset-bottom)`).
- Web Expanded+ — Sidebar.

## 12. Figma projection
- Набор `Tab bar`, вариантов 4 из 4; оси: Selected.
- Борда: «Tab bar item — борда · шаблон v3», разделов 12.
- Описание: 981 знаков, разделы: Status: Level: Selected — Когда использовать: Иконки: Legacy:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TabBar`), Vue `packages/vue/src/DsTabBar.vue`, CSS `claude-ds/components/TabBar/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTabBar>`; Flutter: `DsTabBar`.
- Props: `selected`: home | mining | earn | assets.
- `items`: массив Tab bar item (3–5, лишние отсекаются) + `value` / `defaultValue` / `onChange` (Vue `v-model`); пункт `type: 'action'` не выбирается — `onAction` (Vue событие `action`).
- Safe area — нижнее поле `max(os/safe-area/bottom, env(safe-area-inset-bottom))`; `label` — `aria-label` nav (по умолчанию «Основная навигация»).

## 14. Acceptance (2026-12-01)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — ширина корня 375 — числом.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; Expressive (стекло) не снят — только Base; RTL на стенде не зеркалится; кода нет — parity props пропущена.

## 15. Migration
- DS App: нижняя навигация → Tab bar (слот Items с Tab bar item, Safe area).
- Мобильный веб пула: меню-бургер → Tab bar, как в App и WL (решение 2026-11-16, `docs/patterns.md`).

Осталось доделать (после пакета правок beta 2026-11-13):
- Base-поверхность сверить с «`surface/raised`» в A11y (reduced transparency).
