# Accessibility — системный контракт: доступность (2026-12-08)

Собрано `scripts/rules-build.mjs` — править источники, не этот файл: правила — `docs/rules.json`; состав контракта и объявления наборов — `scripts/system-contracts.mjs`.

## 1. Что регулирует
- Регулирует: WCAG 2.2 AA для Web (APCA — целевой уровень): контраст, клавиатура и фокус, доступное имя, зона нажатия, масштаб текста, объявление статусов, альтернатива жестам.
- Не регулирует: Смысл «не только цветом» — Semantic indicator; уменьшение движения — Motion & interaction.
- Контракт не сливает наборы: каждый набор остаётся отдельным компонентом со своим контрактом (`docs/contracts/<id>.json`), общее — только правила ниже.

## 2. Кто реализует (116 наборов, поле `system.contracts` в `docs/contracts/<id>.json`)
- beta / stable (88): `Accordion`, `Action bar`, `Address`, `Avatar`, `Avatar group`, `Badge`, `Breadcrumb item`, `Breadcrumbs`, `Button`, `Calendar`, `Card`, `Chart axis`, `Chart card`, `Chart crosshair`, `Chart gauge`, `Chart metric`, `Chart plot`, `Chart tooltip`, `Checkbox`, `Chip`, `Code cell`, `Code input`, `Date cell`, `Date range field`, `Date range panel`, `Divider`, `Dropdown panel`, `Empty state`, `Floating button`, `Icon button`, `Input`, `Input amount`, `Key-value row`, `Legend item`, `List item`, `Marker`, `Menu`, `Menu item`, `Modal`, `Multiselect`, `Multiselect option`, `Nav item`, `Notification`, `_Page dot`, `Page header`, `Page indicator`, `Pagination`, `Pagination item`, `Password field`, `Progress`, `Progress circle`, `Promo card`, `Promo carousel`, `Radio`, `Radio card`, `Scrollbar`, `Section header`, `Segment`, `Segmented`, `Select`, `Selection group`, `Sheet`, `Sidebar`, `Skeleton`, `Stat card`, `Status`, `Status summary`, `Step`, `Step progress`, `_Step segment`, `Step symbol`, `Step trail`, `Suggest`, `Tab`, `Tab bar`, `Tab bar item`, `Table cell`, `Table header cell`, `Table row`, `Tabs`, `Textarea`, `Toast`, `Toggle`, `Tooltip`, `_Tooltip arrow`, `Tooltip tour`, `Top bar`, `Transaction`.
- draft (23): `Account widget`, `Authorization widget`, `Bulk action bar`, `Currency item`, `File upload`, `Fleet summary`, `Period grid · Desktop`, `Period grid item · Desktop`, `Period grid item · Mobile`, `Period grid · Mobile`, `Profile block`, `Side panel`, `Slider`, `Sparkline`, `Stat strip`, `Status bar`, `Status screen · Fullscreen`, `Status screen · Fullscreen · Details`, `Step text vertical`, `Stepper vertical`, `Table summary bar`, `Text block`, `Time picker wheel`.
- шаблон (1): `Status screen`.
- deprecated (4): `Amount · deprecated`, `Search · deprecated`, `Select compact · deprecated`, `Stacked bar widget · deprecated`.

## 3. Универсальная часть (8 правил)
Верна для любого продукта на DS: в правилах нет чисел, имён наборов и решений EMCD.

**MUST**

- `R-A11Y-01` — Web соответствует WCAG 2.2 AA; падение пары токенов по контрасту WCAG блокирует публикацию. APCA — целевой уровень: падение — предупреждение с обоснованием. _Источник: Стандарт контраста (docs/a11y-contrast-standard.md). Проверка: `npm run a11y`._
  - **EXCEPTION** `X-A11Y-01-1` (до 2027-01-31): Текст на Secondary · Accent / Danger: Default до 3.70, Hover / Pressed до 2.79 (E-353) — ждёт решения о токенах.
  - **EXCEPTION** `X-A11Y-01-2` (до 2027-01-31): Toggle Off и границы полей 1.32–1.53 (E-355) — ждёт решения.
- `R-A11Y-02` — Всё интерактивное доступно с клавиатуры; фокус виден — служебный слой `_Focus ring`. _Источник: Проверки перед Publish (docs/preflight.md; docs/components/service-layers.md). Проверка: `scripts/figma/audit-parity.plugin.js`._
- `R-A11Y-03` — У каждого контрола есть доступное имя; у кнопки-иконки — из её подсказки. _Источник: Модель доступности (docs/components.md). Проверка: вручную._
  - **EXCEPTION** `X-A11Y-03-1` (до 2027-03-31): Без доступного имени: Status без подписи (E-489), Progress — имя на обёртке (E-491); Tooltip затирает прежнее описание триггера (E-492).
- `R-A11Y-04` — Текст масштабируется до 200 % без потери содержимого и функций. _Источник: Модель размеров (WCAG 1.4.4) (docs/components.md «Размеры и движение»). Проверка: вручную._
- `R-A11Y-06` · новое 08.12, реализация не подтверждена — Элемент в фокусе не закрыт закреплённой панелью. _Источник: GOAL-7 Q5 (WCAG 2.4.11), 2026-12-08 (docs/contracts-system/accessibility.md). Проверка: вручную._
- `R-A11Y-08` — Доступность реализации платформы подтверждается фактической проверкой; наличие теста или отсутствие реализации — не «пройдено». _Источник: GOAL-7 Q8, 2026-12-08 (docs/GOAL-7-quality-ux-production.md). Проверка: вручную._

**SHOULD**

- `R-A11Y-05` · новое 08.12, реализация не подтверждена — Статус (отклик, ошибка поля, «скопировано») объявляется читалке без переноса фокуса: ошибка и предупреждение — сразу, остальное — без прерывания. _Источник: Решение координатора по аудиту 08.12, п.7 (WCAG 4.1.3), 2026-12-08 (docs/OPEN-QUESTIONS.md). Проверка: вручную._
- `R-A11Y-07` · новое 08.12, реализация не подтверждена — У действия перетаскиванием (ползунок, карусель, шторка) есть альтернатива нажатием. _Источник: GOAL-7 Q5 (WCAG 2.5.7), 2026-12-08 (docs/contracts-system/accessibility.md). Проверка: вручную._

## 4. Пресет EMCD (0 правил)
Числа, имена наборов и решения продукта. Другой продукт задаёт свои значения, универсальная часть при этом не меняется.

- Пресета нет: контракт целиком универсален.

## 5. Предложения по смягчению
- Нет.

## 6. Чего не хватает
- Новые правила без подтверждённой реализации (3): `R-A11Y-05`, `R-A11Y-06`, `R-A11Y-07` — закрываются узлом Figma, кодом или тестом, не этим документом.
- Проверка вручную: 6 из 8 правил.
- Исключений со сроком: 3.
