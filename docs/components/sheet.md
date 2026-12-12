# Sheet — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/sheet.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Sheet`. Status: beta. Level: organism.
- Figma: Components, страница «Sheet» (`364:3332`), компонент `58:270`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Sheet», организм, один вариант (осей нет; Type=Menu удалён 2026-11-15). Собран из вложенных _Overlay surface (Kind=Sheet), Icon button (крестик) и Button (кнопки Footer); слоты Header actions, Body, Footer (неиспользуемое свойство Items удалено 2026-11-15: меню действий — Menu item L в Body); служебных слоёв нет.
- Системные контракты (`docs/contracts-system/`): Overlay (`overlay.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Шторка на Compact (App и мобильный веб): панель от края до края — грабер, шапка с заголовком и крестиком, слот Body, кнопки L на всю ширину в слоте Footer. Меню действий — тот же Sheet с Menu item L в слоте Body.
- Когда использовать: на Compact (вместо Modal и веб-дропдаунов, решение 04.12): выбор значения, фильтры, сортировка, меню действий, быстрый просмотр объекта, короткое подтверждение (в том числе удаления: вопрос с объектом, одна строка последствий, [Отмена · Действие], patterns §6.2) и 2FA (Code input) поверх экрана флоу.
- Когда нет: флоу (вывод, пополнение, перевод, подключение, мастер, форма из нескольких полей) — отдельный экран: App — Layout / Compact Kind=Flow, мобильный веб — Kind=Mobile web · Inner; Top bar «назад» и главная кнопка внизу (решение 04.12); на Web — Modal / Menu / Side panel.
- Правило выбора варианта:
  - Show grabber — On, когда шторку можно закрыть свайпом вниз (по умолчанию); Off — на шаге, где свайп запрещён.
  - Show close — On по умолчанию; Off — когда закрытие только кнопкой в Footer или свайпом.
  - Show footer — On, когда есть действие (кнопки L в слоте Footer); Off — просмотр без действия и меню действий.
  - Show header actions — Off по умолчанию; On — дополнительные иконки-действия в шапке (слот Header actions).
  - Меню действий (legacy bottom sheet menu) — слот Body: Menu item L с описанием и разделители, Show footer=Off; отдельного типа и слота нет.
  - Высота по контенту до 90 % высоты экрана, дальше скролл; снизу — Safe area. Предел — доля экрана, а не токен px (решение 2026-11-16).
- Не делаем: флоу и многошаговая форма в шторке; шторка на Web Expanded вместо Modal; шторка поверх шторки.

## 3. Anatomy
- Корень — вертикальный стек, зазор `space/16`, отступы `modal/padding` (Web 24, App 16) и `space/8` сверху, `radius/surface`; ширина 375 числом, max `size/sheet/max` (640).
- Поверхность — слой `overlay surface`, экземпляр _Overlay surface (Kind=Sheet): `material/thick/fill` + `material/thick/blur` (в Base — `surface/raised`), тени `shadow/key` + `shadow/ambient` (Elevation/4); обводки нет.
- `grabber` — `border/default`, `radius/chip`.
- `header` (зазор `space/12`): `title` — `font/family/display`, `type/heading/md`, bold, `text/primary`; слот Header actions (зазор `space/4`); `close` — Icon button `control/height/md`.
- Слот Body (зазор `space/12`): образец — `type/body/md`, `text/secondary`. Меню действий — Menu item L в Body.
- `safe area` — снизу, высота `os/safe-area/bottom` (iOS 34, Android 24, Web 0; добавлен 2026-11-15).
- Слот Footer (зазор `space/8`): Button L (`control/height/lg`) на всю ширину.
- Вложено: `_Overlay surface` ×1, `Icon button` ×1, `Button` ×2.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 1.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивны вложенные Button, Icon button и содержимое слотов.
- Состояний нет: Hover / Pressed / Focus / Disabled — у вложенных Button и Icon button.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Детали выплаты» | 1 из 1 |
| Show grabber | булево | вкл | 1 из 1 |
| Show close | булево | вкл | 1 из 1 |
| Show footer | булево | вкл | 1 из 1 |
| Header actions | слот | — | 1 из 1 |
| Body | слот | — | 1 из 1 |
| Footer | слот | — | 1 из 1 |
| Show header actions | булево | выкл | 1 из 1 |

- Title — текст заголовка; Show grabber, Show close, Show footer — по умолчанию On; Show header actions — Off.
- Header actions, Body, Footer — слоты.

## 6. Content / slots
- Длинный текст (03.12): заголовок — до 2 строк (`maxLines` 2), дальше «…», крестик по центру шапки; заглушка Body — до 6 строк; ширина ≤ `size/sheet/max`.
- Включите `wrapText`, когда перед действием нужно прочитать длинный заголовок целиком (`R-TXT-04`). Шапка, содержимое и Footer читаются последовательно в одной области прокрутки.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. На стенде направление не переключается: ar проверен только на обрезку.
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: заголовок до 2 строк, дальше «…».
- Текст 200 %: те же пределы — заголовок до 2 строк, заглушка Body до 6, дальше «…»; содержимое слота — по правилам вложенных компонентов.

## 7. Events
- Свайп вниз за грабер, тап по затемнению, Назад (Android) или крестик — закрыть.
- `click` по кнопке Footer или пункту меню в Body — действие; шторка закрывается по решению экрана.

## 8. Behavior
- Выезд снизу — 320 мс (App) / 200 мс (Web), out-кривая; закрытие свайпом следует за пальцем. «Уменьшить движение»: fade.
- Высота по контенту до ~90 % экрана, дальше скролл Body; Safe area снизу.

## 9. Accessibility
- `role="dialog"`, `aria-modal="true"`, имя — заголовок; фокус заперт внутри, после закрытия — на триггер.
- При `wrapText` начальный фокус остаётся на шторке, если выбранный контрол находится за пределами видимой части. Шапка принимает жест прокрутки.
- Крестик — Icon button с именем («Закрыть»). Свайп доступен при видимом крестике или доступной для нажатия подложке. У полноэкранной шторки подложка закрыта панелью.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо и зоны нажатия — у вложенных Button и Icon button.

## 10. Tokens
- `корень`: интервал `space/16`; maxw `size/sheet/max`; отступы `modal/padding`, `space/8`, `surface/padding/lg`; радиус `radius/control`.
- `overlay surface`: эффект `material/thick/blur`, `shadow/ambient`, `shadow/key`; заливка / цвет `material/thick/fill`; радиус `radius/control`.
- `grabber`: заливка / цвет `border/default`; радиус `radius/chip`.
- `header`: интервал `space/12`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/md`.
- `Header actions`: интервал `space/4`.
- `close`: интервал `space/6`; высота `control/height/md`; радиус `radius/control`; ширина `control/height/md`.
- `Body`: интервал `space/12`.
- `Сумма, сеть, адрес и статус транзакции. Контент — в слот Body.`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `Footer`: интервал `space/8`.
- `Button`: заливка / цвет `action/primary/default`, `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- Служебные слои (общие правила — `service-layers.md`): `safe area`: высота `os/safe-area/bottom`.
- Min / max корня: maxWidth 640 size/sheet/max.
- Значений без переменной: 1 (напр. `(root):w=375`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Compact: App (iOS, Android) и мобильный веб; на Web Expanded — Modal.
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Компонент `Sheet`; оси: нет.
- Борда: «Sheet — борда · шаблон v3», разделов 11.
- Описание: 1822 знаков, разделы: Status: Level: Правила: A11y: Когда использовать: Когда нет: Поиск: Legacy: Motion: Expressive (привязано): Тень: Поверхность —

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Sheet`), Vue `packages/vue/src/DsSheet.vue`, CSS `claude-ds/components/Sheet/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSheet>`; Flutter: `DsSheet`.
- Props: `wrapText`: boolean = false. Показывает заголовок целиком с переносом. При нехватке высоты прокручивается вся шторка, свайп закрытия доступен за грабер..
- Контроллер слоёв как у Modal (05.12, E-110 / E-112): фокус заперт, начальный — `[data-autofocus]` или первый контрол, возврат на триггер, блокировка прокрутки страницы, Escape и тап по затемнению — только у верхнего слоя; `scrim={false}` — только стек Escape.
- `dismissible` (05.12, E-111, добавлено; по умолчанию `true`): `false` — Escape, тап по затемнению и свайп не закрывают (шторка возвращается). Свайп вниз (E-113) — за грабер или шапку (`touch-action: none`), Body прокручивается сам; порог — 25 % высоты (≤ 120) или быстрый рывок.
- CSS (05.12): высота до 90 % (`dvh`), прокручивается только `.emcd-sheet__body` — шапка и Footer на месте (E-121); выезд — `--motion-duration-overlay` (200 Web / 320 App) и `--motion-easing-enter` вместо 240 мс (E-123).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — ширина корня 375 — числом (max — `size/sheet/max`).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-15 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; Expressive (`material/thick`), слот Header actions и скролл после ~90 % не проверены; RTL на стенде не зеркалится; кода нет — parity props пропущена.

## 15. Migration
- DS App bottom sheet menu (var = more / send / top up / top up coinhold / exchange / coin change) → Sheet, Menu item L с описанием и разделители в слоте Body; разбор по var в описании не дан.

Осталось доделать (после пакета правок beta 2026-11-13):
- Край шторки без обводки: Light L0 и Dark L3 — только тень (в Dark не видна); вопрос в парковке OPEN-QUESTIONS.
