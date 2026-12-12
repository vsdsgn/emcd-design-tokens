# Breadcrumbs — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/breadcrumbs.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Breadcrumbs`. Status: beta. Level: molecule.
- Figma: Components, страница «Breadcrumbs» (`366:5621`), набор `168:10672`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Путь к текущей странице в глубокой иерархии (Web): «Главная / Воркеры / rig-01».
- Когда использовать: 3 и более уровня вложенности; стоит над заголовком страницы.
- Когда нет: плоская навигация; App и Compact — там «назад» в Top bar.
- Правило выбора варианта:
  - Items: 2 / 3 / 4 — по числу уровней пути; Collapsed — первый пункт, «…» и два последних.
  - Длинный путь: больше 4 уровней или не помещается в ширину — Collapsed; «…» — кнопка, открывает Menu со скрытыми уровнями.
  - Последний пункт — текущая страница (Breadcrumb item State=Current), не ссылка; остальные — ссылки.
  - Разделитель — один на всю систему («/»).
  - Разделитель `separator` — «/» текстом, в экземплярах не переписывать; в коде — псевдоэлемент CSS (`li + li::before`), скрыт от читалки.
- Не делаем: крошки в App и Compact; ссылка на текущей странице; свой разделитель; больше 4 видимых пунктов; перенос на вторую строку.

## 3. Anatomy
- Корень — горизонтальный ряд (`space/8`): экземпляры `Breadcrumb item` (`space/2`, `radius/control-xs`) и `separator` между ними.
- `separator` — «/», `icon/tertiary`, `type/body/md`.
- Последний `Breadcrumb item` — State=Current: `text/primary`, плотнее остальных.
- Collapsed: первый пункт · «…» · два последних, между ними `separator`.
- Вложено: `Breadcrumb item` ×13.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): у набора нет; состояния — у вложенного `Breadcrumb item`.
- Оси State нет. Пункт-ссылка — состояния `Breadcrumb item`; текущая страница неинтерактивна.
- «…» — кнопка: фокусируется с клавиатуры, открывает Menu.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Items | 2 · 3 · 4 · Collapsed | 2 |

Матрица полная: 4 вариантов.

## 6. Content / slots
- Длинный пункт: подпись — одна строка ≤ 200 с многоточием (Breadcrumb item), полное название — в тултипе. Ряд целиком не сжимается: не помещается — Collapsed.
- Языки (de, ar, hi, th, ja, kk): те же пределы — пункт одна строка ≤ 200, «…».
- RTL: порядок пунктов зеркалится (текущая страница — слева); названия не зеркалятся. На стенде направление не переключается.
- Текст 200 %: те же пределы — пункт одна строка ≤ 200, «…» (полное название — тултип); не помещается ряд — Collapsed; наложений нет.

## 7. Events
- `click` по пункту-ссылке — переход на уровень; по «…» — открыть Menu со скрытыми уровнями, выбор пункта — переход. У текущей страницы событий нет.

## 8. Behavior
- Статичен; переход — навигация, без анимации самого компонента.
- Collapsed: Menu открывается от кнопки «…». У края окна меняет сторону или сдвигается. Если места по высоте мало, прокручивается список. Меню следует за кнопкой при прокрутке страницы.

## 9. Accessibility
- `nav` с `aria-label` «Хлебные крошки», внутри список `ol`; текущая страница — `aria-current=page`.
- Разделители скрыты от читалки.
- Клавиатура: Tab — по ссылкам, Enter — переход; текущая страница в порядок фокуса не входит.
- «…» — кнопка с доступным именем и `aria-expanded`. Enter, Пробел или ↓ открывают Menu и ставят фокус на первый доступный пункт. ↑/↓, Home и End перемещают фокус по списку. Enter открывает уровень. Escape закрывает меню и возвращает фокус на «…».

## 10. Tokens
- `корень`: интервал `space/8`.
- `Breadcrumb item`: отступы `space/2`; радиус `radius/control-xs`.
- `separator`: заливка / цвет `icon/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.

## 11. Platforms
- Только Web (Desktop), над заголовком страницы; в App и Compact вместо крошек — «назад» в Top bar.
- Hover — только с указателем.

## 12. Figma projection
- Набор `Breadcrumbs`, вариантов 4 из 4; оси: Items.
- Борда: «Breadcrumbs — борда · шаблон v3», разделов 12.
- Описание: 982 знаков, разделы: Status: Level: Когда использовать: Когда нет: Последний пункт — Длинный путь: A11y: Правила:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Breadcrumbs`), Vue `packages/vue/src/DsBreadcrumbs.vue`, CSS `claude-ds/components/Breadcrumbs/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsBreadcrumbs>`; Flutter: `DsBreadcrumbs`.
- Props: `items`: 2 | 3 | 4 | collapsed.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; Items=Collapsed добавлен после стенда и им не проверен; код — HTML/CSS.

## 15. Migration
- Legacy нет (DS Web / App — «—», legacy-map: «нет в legacy»); нужен скрин прода.
- Items=Collapsed — новое значение (первый пункт, «…», два последних); прежние экземпляры не меняются.
