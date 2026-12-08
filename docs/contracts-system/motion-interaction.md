# Motion & interaction — системный контракт: движение и отклик (2026-12-08)

Собрано `scripts/rules-build.mjs` — править источники, не этот файл: правила — `docs/rules.json`; состав контракта и объявления наборов — `scripts/system-contracts.mjs`.

## 1. Что регулирует
- Регулирует: Длительности и кривые на токенах, отклик на нажатие, появление и уход слоёв, задержки, уменьшение движения и прозрачности, хаптики.
- Не регулирует: Порядок слоёв — Floating layer; автоскрытие сообщений как правило доступности — Floating layer и Accessibility.
- Контракт не сливает наборы: каждый набор остаётся отдельным компонентом со своим контрактом (`docs/contracts/<id>.json`), общее — только правила ниже.

## 2. Кто реализует (59 наборов, поле `system.contracts` в `docs/contracts/<id>.json`)
- beta / stable (53): `Accordion`, `Avatar`, `Badge`, `Breadcrumb item`, `Breadcrumbs`, `Button`, `Calendar`, `Chart card`, `Chart crosshair`, `Chart gauge`, `Chart plot`, `Checkbox`, `Chip`, `Code input`, `Date cell`, `Date range panel`, `Dropdown panel`, `Empty state`, `Floating button`, `Icon button`, `Input amount`, `List item`, `Menu`, `Menu item`, `Modal`, `Multiselect option`, `Nav item`, `Notification`, `Page indicator`, `Pagination item`, `Progress`, `Promo card`, `Promo carousel`, `Radio`, `Radio card`, `Segment`, `Segmented`, `Select`, `Selection group`, `Sheet`, `Skeleton`, `Stat card`, `Status`, `Status summary`, `Suggest`, `Tab`, `Table cell`, `Table header cell`, `Table row`, `Tabs`, `Toggle`, `Tooltip`, `Transaction`.
- draft (3): `Authorization widget`, `Slider`, `Sparkline`.
- deprecated (3): `Amount · deprecated`, `Search · deprecated`, `Select compact · deprecated`.

## 3. Универсальная часть (8 правил)
Верна для любого продукта на DS: в правилах нет чисел, имён наборов и решений EMCD.

**MUST**

- `R-MOT-01` — Длительности, кривые и масштаб нажатия — только токены `motion/*`. _Источник: Движение в DS 2.0 (docs/motion.md). Проверка: `npm run chain`._
- `R-MOT-02` — Уменьшение движения: длительности ≈ 0, масштаб нажатия 1, блик Skeleton заменён мягкой пульсацией. _Источник: Движение в DS 2.0, п.10 (docs/motion.md п.10). Проверка: вручную._
- `R-MOT-03` — Уменьшение прозрачности и слабое устройство: размытие выключается, поверхность непрозрачная. _Источник: Эффекты (docs/effects.md). Проверка: вручную._
- `R-MOT-08` — Хаптики — только токены `haptic/*`; набор по платформе: iOS — полный, Android и мобильный веб — базовый. _Источник: Платформы (docs/components.md «Хаптики»; docs/platforms.md). Проверка: вручную._

**MUST NOT**

- `R-MOT-07` — Больше двух слоёв стекла друг над другом; размытие на статичных карточках. _Источник: Эффекты, правила (docs/effects.md). Проверка: вручную._

**SHOULD**

- `R-MOT-04` — Частое — мгновенно: наведение на строки, клавиши, частые переключения — только цвет и прозрачность за `motion/duration/feedback`. _Источник: Движение в DS 2.0, п.1 (docs/motion.md п.1). Проверка: вручную._
- `R-MOT-05` — Уход короче появления и без отскока. _Источник: Движение в DS 2.0, п.3 (docs/motion.md п.3). Проверка: вручную._
- `R-MOT-06` — Меняющееся число не дёргает раскладку: табличные цифры и фиксированная ширина. _Источник: Движение в DS 2.0, п.8 (docs/motion.md п.8). Проверка: вручную._

## 4. Пресет EMCD (2 правил)
Числа, имена наборов и решения продукта. Другой продукт задаёт свои значения, универсальная часть при этом не меняется.

**MUST**

- `R-MOT-09` — Задержки: Toast скрывается сам через 5 с, с действием — через 8 с; Danger сам не закрывается (явная длительность разрешена). Подсказка появляется с задержкой и скрывается сразу. _Источник: Решение координатора по аудиту 08.12, п.6 (E-487, E-488); движение в DS 2.0, п.7, 2026-12-08 (docs/OPEN-QUESTIONS.md; docs/components/toast.md). Проверка: вручную._
  - **EXCEPTION** `X-MOT-09-1` (до 2027-01-31): Копии не сведены: Toast — 4 с в docs/motion.md (E-488), 4–6 с в docs/patterns.md §6.7 (E-501); код без длительности не скрывает Toast (E-487). Задержка Tooltip — 300 мс (motion.md) против 500 мс (контракт), значение не выбрано (E-502).
- `R-MOT-10` — Слои: модальный слой появляется за `motion/duration/overlay` (Web 200 мс, App 320 мс); шторка — снизу из-за края экрана. _Источник: Движение в DS 2.0, п.4 (docs/motion.md п.4). Проверка: вручную._

## 5. Предложения по смягчению
- Нет.

## 6. Чего не хватает
- Новых правил без подтверждённой реализации нет.
- Проверка вручную: 9 из 10 правил.
- Исключений со сроком: 1.
