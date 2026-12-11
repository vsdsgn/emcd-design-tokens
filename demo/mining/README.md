# Демо K4 — майнинг из кода (React, Dark)

25 экранов майнинга (Web, мобильный веб, App), собранных **только из компонентов репо** (`window.EMCD` из `claude-ds/bundle/bundle.js`), рядом с макетами Figma.

| Экран | Файл | Размер | Каркас |
|---|---|---|---|
| Дашборд · Web | `web-dashboard.html` | 1440 × 900 | Sidebar + Tabs Page + контент по лестнице 40 / 32 / 24 / 16 |
| Воркеры · Web | `web-workers.html` | 1440 × 900 | то же |
| История · Web | `web-history.html` | 1440 × 900 | то же |
| Дашборд · мобильный веб | `mw-dashboard.html` | 375 × вся высота | Top bar + Tabs M + контент (поля 16, зазор 12) |
| Воркеры · мобильный веб | `mw-workers.html` | 375 × 812 | + Action bar |
| История · мобильный веб | `mw-history.html` | 375 × 812 | + Action bar |
| Калькулятор · Web (3.10a) | `web-calculator.html` | 1440 × 914 | Sidebar + Tabs Page; Page header Large + две колонки (форма · 400 «Ожидаемый доход» + Suggest Strip) |
| Калькулятор · мобильный веб (3.10a) | `mw-calculator.html` | 375 × вся высота | Top bar + Tabs M; одна колонка + Action bar «Начать майнить» |
| Watcher-link · Web (3.9a) | `web-watcher.html` | 1440 × 900 | Suggest Strip Accent; меню (Page header Large, 2 Select, Button Primary M); список Card M |
| Настройки → Уведомления · Web (3.9a) | `web-settings.html` | 1440 × 900 | меню (Select аккаунта, Segmented L); Card L — матрица Checkbox |
| История → Выплаты · Web (3.6a) | `web-payouts.html` | 1440 × 900 | как «История»: Segmented — Выплаты; фильтры «Монеты», «Тип выплат»; сводка «Всего выплачено» по направлениям; таблица Дата · Сумма · Направление · Детали («В Explorer») |
| История → Выплаты · мобильный веб (3.6a) | `mw-payouts.html` | 375 × 812 | как мобильная «История»; строка — List item M: направление + дата, справа Amount без фиата + «В Explorer» (у Coinhold нет) |
| Watcher-link · мобильный веб (3.9a) | `mw-watcher.html` | 375 × 812 | Suggest Strip Accent; Page header Compact + Icon button Secondary «Фильтр»; Card M столбиком; Floating button Extended L по центру снизу |
| Настройки → Уведомления · мобильный веб (3.9a) | `mw-settings-notify.html` | 375 × 812 | Segmented на всю ширину; Card L: Section header M, Select аккаунта с подсказкой, List item M с шевроном |
| Настройки → Вывод · мобильный веб (3.9a) | `mw-settings-withdraw.html` | 375 × вся высота | Segmented; Select «Монета майнинга» (Coin); Card L «Куда выводить средства?»: Toggle, Select, Input Read-only, Checkbox, Divider, Toggle, Promo card M Accent |
| App · Дашборд (вывод) | `app-dashboard.html` | 375 × 812, iOS | Top bar App · Card L1 Surface (лист) · Tab bar с Action (знак EMCD); монета отображения — Select compact; Card L2 S: List item + Amount M по концу; «Вывести» — Button Secondary на всю ширину; Floating button M Primary «Калькулятор» |
| App · Воркеры | `app-workers.html` | 375 × 812, iOS | Tabs M · Chip S со Status dot · Search + Segmented (иконки) · Table compact · Floating button M Secondary «Выгрузить» |
| App · История (выплаты, 3.6a) | `app-payouts.html` | 375 × 812, iOS | как «История» App: Segmented — Выплаты; строка — List item M: направление + дата, справа Amount без фиата + «В Explorer» (у Coinhold нет) |
| App · История (начисления) | `app-history.html` | 375 × 812, iOS | Tabs M · Segmented L · Card L2 M (Amount L, Coin stack +6, Suggest Strip Warning) · Transaction без плашки типа · «Фильтры» / «Выгрузить» — Button Tertiary M над Tab bar |

Состав: `screens.js` (экраны на `React.createElement`, данные и тексты — с макетов), `demo.css` (только раскладка: flex / grid, токены `space-*`, тексты на токенах типографики), `vendor/` — React 18.3.1 UMD (копия из `tests/code/node_modules`, демо работает без сети), `reference/` — рендеры Figma 19.11 (калькулятор, Watcher-link, Настройки — экраны «… · DS 2.0»; Watcher-link и Настройки сняты в 1200 × 750 — в сравнении растягиваются до ширины страницы).
Атрибуты: `<html data-theme="dark" data-brand="emcd" data-platform="web | mobile-web" data-style="expressive">`; токены — `build/css/index.css`, стили компонентов — `packages/styles/components.css`.

## Как запустить

```bash
npm run demo:mining            # все 15 экранов
npm run demo:mining -- mw-workers web-history   # выборочно
```

Скрипт `shots.mjs` раздаёт репо своим http-сервером, открывает страницы в Playwright Chromium (установленный, `deviceScaleFactor` 1), пишет `out/<экран>.png` и `out/compare-<экран>.png` (макет | код | разница `difference`); для дашборда Web — ещё `out/web-dashboard-hover.png` (указатель на ~60 % ширины графика, без сравнения: в макетах hover нет); в «Истории» Web проверяет, что клик по «Периоду» открывает панель, а Esc закрывает. `out/` в `.gitignore`. Ошибка или предупреждение в консоли страницы — провал.
Посмотреть в браузере: любой статический сервер из корня репо → `/demo/mining/web-dashboard.html`.

## Загрузка (patterns 3.11a, 19.11)

`web-dashboard.html?state=loading` и `mw-dashboard.html?state=loading` — те же экраны в загрузке: Sidebar / Top bar, табы разделов, меню экрана (монета, периоды графика), «Подключить», промо и Action bar живые; данные — State=Skeleton компонентов: Amount L (значение + фиат), Coin, Chart metric, Legend item, Chart plot Line + Bars, Status summary (Stat card Tone=Neutral); факты без своего Skeleton — кирпич `Skeleton` Text по ширине ожидаемого текста (подписи остаются).
`shots.mjs` снимает `out/web-dashboard-loading.png`, `out/mw-dashboard-loading.png` (пульс остановлен) и сверяет высоты блоков с загруженной страницей — сводка, факты, карточка графика, показатели, легенда, область графика, плитки статусов, ряд графика / сводка статусов; расхождение больше 1 px — провал. Результат 19.11: 12 + 12 блоков, совпадают (на Web плитки тянутся по высоте графика — реальная проверка плиток — на мобильном: 104 / 104).

## Воркеры · ошибка загрузки и офлайн (T1, patterns §6.1)

Пример для Codex использует экран «Воркеры» и компоненты из сборки DS 2.0.

| Сценарий | Web | Компактный веб | Что проверить |
|---|---|---|---|
| Ошибка запроса сводки | [Web](web-workers.html?state=error) | [Compact](mw-workers.html?state=error) | Один Suggest Danger над сводкой, «—» у недоступных показателей, рабочая сортировка таблицы. «Повторить» запускает загрузку и возвращает значения. |
| Офлайн после успешной загрузки | [Web](web-workers.html?state=offline) | [Compact](mw-workers.html?state=offline) | Один Suggest Danger над контентом, время среза 14:02 UTC, последние значения помечены как устаревшие. Кнопки подключения и создания группы отключены. |

Сценарии используют тестовые данные и `createRetry` из сборки DS. Формулировка офлайн-сообщения и размещение времени предложены для этого экрана. Образцы Figma в Components → «📐 Конструкции»: §3.11b (3528:25794) и §3.11c (3528:26992), Web + Compact, Light. Сравнение с Claude Design отложено.

## Заглушки

- **Шрифты.** Roobert PRO и IBM Plex Mono лицензионные, в репо их нет. На стенде скриншотов подставлены Liberation Sans / Liberation Mono (близкие метрики; `@font-face` только в `shots.mjs`; отключить — `DEMO_REAL_FONTS=1`). Ширина текста отличается на 1–5 %.
- **Логотип** — текст «EMCD» / «E» (в Figma — `logo (placeholder)`).
- **Картинки промо** (сайдбар «14%», «Забусти свой майнинг») — нейтральная заглушка Promo card (`emcd-promo__image--placeholder`).
- **ETH, BEL, LKY, PEP** — нет в Symbols кода (`btc, kas, ltc, doge`): Coin рисует нейтральный круг с буквой.
- **Данные графика** — подобраны на глаз под макет.

## Что исправлено по сравнению (раунды 1–3)

| Было в коде | Стало | Где |
|---|---|---|
| Chart card: легенда в Bottom | легенда над графиком в конце Top, Bottom — итог | компонент (контракт 19.11) |
| Amount L — `heading-xl` | `heading-lg` (Web 24, Compact 20) | компонент |
| Amount M: фиат 12 | фиат 14, как значение | компонент |
| Stat card Link: стрелка → | шеврон `chevron-right` | компонент |
| Nav item: иконка 20 (подпись с x 62) | иконка 24 (подпись с x 66) | компонент + контракт |
| Sidebar: язык Button Secondary (фиолетовый), шапка без полей | Tertiary (серый), brand с y 16, первый пункт через 24 | компонент + контракт |
| Select: подпись только над полем | `labelPosition: 'on-border'` для панелей фильтров (История Web, «Монета» на мобильном) | компонент (React, Vue, d.ts, SSR) |
| Chart card: Chip M всегда на всю ширину | на всю ширину только на Compact (< 600); на Web — справа | компонент |
| Table на Compact: поля 12, шапка 14 — колонки усекаются | поля 6, шапка `label-sm` | компонент |
| Action bar: снизу 32 | снизу 24 (замер: высота 80 = 16 + 40 + 24) или 16 + safe area | компонент |
| Иконки сортировки: None — `sort` (↓≡), `sort-line-down` без стрелки | переэкспорт 115 иконок из Icons (19.11): `sort` — «⇅», `sort-line-down` со стрелкой | иконки |
| Promo card S: заголовок до 2 строк + «…» | S — до 3 строк (решение 19.11) | компонент + контракт |
| Table cell: текст 16 (`label/lg`) | 14 (`label/md`), как Amount M (решение 19.11) | компонент + контракт |
| Select `labelPosition` — только в коде | свойство в контракте Select (правило «Лейбл», «Код») | контракт |
| Кнопка «Подключить», «Создать группу» — Text M 14 | Text L 16 | демо |
| Мобильные карточки с обводкой, Chip M в фильтре, ячейки S | без обводки, Chip S, Status / Amount M | демо |
| Hover графика (Chart crosshair + Chart tooltip) — не было в коде | Chart plot `interactive`: указатель / касание / ← → — перекрестие с точкой серии + тултип (дата, время, серии; шрифт текста), у края — слева или прижат; Esc, aria-live; скриншот `out/web-dashboard-hover.png` (~60 % ширины) | компонент + демо (19.11) |
| Строки монет в сводке «История» Web: List item M 60 с полями 16 (на макете 48 без полей) | `ListItem inset={false}` — без боковых полей, высота по содержимому (48); строки группы — в `emcd-list` без зазора | компонент + демо (19.11) |
| Нет бейджа автовыгрузки «A» над «Выгрузить» (мобильная История) | `ActionBar badge` — Badge S Neutral над последней кнопкой (top −10, конец −4); колонки Action bar — сеткой поровну | компонент + демо (19.11) |
| Поле «Период» в «Истории» Web не открывалось | `DateRangeField panel` — поповер Date range panel (пресеты, Calendar Range, «Сбросить» / «Применить»); будущие даты недоступны | компонент + демо (19.11) |

## Калькулятор, Watcher-link, Настройки (19.11)

Собраны из `window.EMCD`: заголовки секций — `SectionHeader` (M «Переводить на Coinhold», S «Сколько переводить?», «Прогноз доходности», M «Типы уведомлений»), карточка Coinhold — `Card` `ambientLight` (Level 2 на Web, Level 1 на мобильном), итог дохода — `Amount` XL `tone="success"`; поля — Input M On border с единицей в Trailing; период и доля — ряд Chip M (выбор одного); прогноз — Progress S (первый accent, второй success) + Amount S; монеты — Coin + Amount (S на Web в 2 колонки, M на мобильном); «Время выплат» — Key-value row; VIP — Suggest Strip Neutral. Watcher-link: Card M на ссылку, срок — Progress S по тону остатка, Badge S «Основной», Toggle без подписи (`inputProps.aria-label`), Icon button Ghost S `link` / `more-horizontal`; выключенная — тексты `text-tertiary`. Настройки: заголовки колонок — Checkbox M с подписью и описанием, ячейки — Checkbox без подписи с `aria-labelledby` (колонка + строка), «Настроить» — Button Text XS.
Заголовок страницы («Калькулятор доходности», «Мои Watcher link») — `PageHeader` Large (`h1`, Heading/XL, сверху `space-8`). У Watcher-link два Select — фильтры экрана, не Actions (контракт: до двух кнопок), поэтому шапка без действий стоит в ряду меню вместе с Select и «Создать Watcher link», как на макете. В `shots.mjs` экраны «вся высота» снимаются с окном во всю страницу — Action bar (sticky) встаёт в конец, как на макете.

| Расхождение (19.11) | Причина | Статус |
|---|---|---|
| «Сколько переводить?»: на макете Web — Segmented «24 ч · 7 д · 30 д · Год» | правило 3.10a и задача — доля Chip M × 4 (25 / 50 / 75 / 100 %), как на мобильном макете; Web-экран не обновлён | проверить в Figma |
| Итог дохода на мобильном макете белый, на Web «+≈» | решение 19.11: Amount XL Tone=Success без знака (Tone только при Sign=None) | сделано 19.11: экраны после Publish — Tone=Success без знака, эталоны пересняты |
| Amount XL шире на 5–10 % (касается поля карточки 400) | display-lg 56 на 1440 + шрифт-заменитель | заглушка шрифта |
| Пятно Ambient light у Coinhold видно (Expressive), на макете почти нет | демо в `data-style="expressive"`; на экране Figma эффект слабее / Base | проверить в Figma |
| Input min-width 160: два поля в ряд на 375 не помещаются | решение 19.11: на Compact поля по одному в строке (два в ряд — после тестов), токен не меняем | исправлено |
| Select «Аккаунт» / «Сортировать по» на макете с «USDT» и helper «Комиссия сети 1 USDT» | заглушки набора Select в Figma не скрыты на экране; код без `hint` ничего лишнего не рисует | поправить экран |
| Segmented «Вывод · Уведомления»: на макете 168, «Уведо…» усечено | в коде по содержимому (сегмент L не уже 96) | поправить экран |
| Строки Watcher-link и матрицы уведомлений выше на 4–8 | Card M поля 16 / шрифт; макет плотнее | мелкое |
| Иконки BEL, LKY, PEP — буква в круге | нет в Symbols кода | заглушка |

## Выплаты, Watcher-link и Настройки мобильные (19.11)

Макеты — экраны DS 2.0 в Figma (не продуктовые): мобильные сняты 370 × 800 (в сравнении растягиваются до 375), «Вывод» — 375 × 1042, Выплаты Web — 1200 × 750. Данные — из «Истории», Watcher-link и Настроек Web.
Компонент по сравнению: Promo card — картинка фоном за текстом (как в Figma), текст не сужается — в карусели дашборда заголовок переносится как на макете («…майнинг с / нашей прошивкой»). Checkbox / Toggle в узкой колонке — строка не шире контейнера, подпись и описание переносятся, в т. ч. длинное слово (было: в колонке 96 Checkbox 181, слово у Toggle вылезало).

| Расхождение (19.11) | Причина | Статус |
|---|---|---|
| ~~Выплаты Web: над таблицей и сводкой на макете на 24 ниже~~ | эталон переснят 19.11 (`reference/web-payouts.png`): на макете те же фильтры «Монеты» / «Тип выплат» без helper — сводка и таблица на одной высоте (±8) | снято |
| «Тип выплат»: в коде «Все направления», на макете «Все выплаты» | текст опции в демо | исправлено (демо) |
| «В Explorer»: на переснятом макете правее заголовка «Детали» на ~40, в коде — на ~12; «Направление» на макете по центру колонки, в коде от начала | раскладка экрана (ширины колонок), не компонент | мелкое, проверить в Figma |
| Watcher-link мобильный: заголовок крупнее и жирнее | на макете — текст (3.9a: «заголовки пока текстом»); в коде Page header Compact (Heading/LG) | сделано 19.11: на экране Section header / Page header Compact после Publish |
| Табы на мобильном Watcher-link прокручены к «Watcher-link» | Tabs держит выбранную вкладку в поле зрения; на макете лента не прокручена | так и задумано |
| Карточки ссылок: данные (аккаунт, доступы, Badge «Основной») | данные из Web-экрана, макет мобильного с другими | данные |
| Select на «Вывод» без шеврона на макете | экземпляр на экране; в коде шеврон всегда | проверить в Figma |
| ~~Promo card «Заработай до 8%»: на макете картинка фоном справа снизу, текст на всю ширину~~ | компонент 19.11: `media` — абсолютный фон справа снизу за текстом, колонку не сужает; текст 230, в узкой карточке — по колонке (279: описание в 2 строки) | исправлено (картинка в демо возвращена) |
| Описание «Автоконвертации» на макете уже (~240) | ширина экземпляра Checkbox на экране; в коде — по контейнеру | мелкое |

## Расхождения, которые остались

| Расхождение | Причина | Статус |
|---|---|---|
| Amount L крупнее на макетах (Web 32, Compact 24; итог «$12 457.89») | на экранах ещё `heading/xl`; в Components правка `heading/lg` ждёт Publish | сделано 19.11 (Publish, эталоны пересняты) |
| Promo card Center: заголовок «Мони / тор / инг» в столбик | баг набора в Figma; правка «заголовок на всю ширину» ждёт Publish | на экранах 19.11 исправлено (override Wrap); в наборе — следующий Publish |
| Promo card Accent Center: на макете действие Secondary, в коде Primary | контракт: Accent → Primary; экран не совпадает | вопрос в OPEN-QUESTIONS |
| Chart metric в «Воркерах» Web крупнее (24 против ~20) | на экране, вероятно, другой стиль значения | проверить в Figma |
| Кнопка сворачивания сайдбара: в коде `chevron-left`, на макете шеврон вниз в круге | иконка экземпляра на экране | проверить в Figma |
| Иконки «Фильтры» (горизонтальные ползунки) и «Telegram» (самолётик) | иконки переэкспортированы из Icons 19.11; рисунок `tuning` / `send` в Icons — сверить с экземплярами на экране | проверить в Figma |
| Подписи оси X графика: отступ от области 12, на макете ~24 | Chart plot | мелкое, проверить |
| Меню экрана Web («Bitcoin +1» / «Список · Группы») на макете ниже на 8–10 | Select M 40 против Segmented с полями; раскладка макета | мелкое |
| Ширина текстов 1–5 % | шрифт-заменитель | заглушка |

## App (iOS, 19.11)

Макеты — «… · App · DS 2.0» в файле App Migration test. Статус-бар iOS и индикатор «домой» — устройство, в коде только высота (54). Компоненты по сравнению: Transaction — `showLeading` (без плашки типа, контракт 17.11), сумма — Amount M (в Figma 14 / 14, было S с фиатом 12); Button — снят `max-width: 280` (в контракте ограничения нет, «Вывести» на всю карточку упиралась в 280); иконка `devices` (Майнинг в Tab bar). На экранах: Amount в строках — Align=End, иконка выгрузки `file-xls` → `file-excel` (правило patterns), лист Воркеров — Card Padding M, как у остальных.

| Расхождение (19.11) | Причина | Статус |
|---|---|---|
| ~~Табы на ~12 ниже, чем на макете~~ | сверено 20.11: лист с Tabs сверху — поле `space/4`, зазор `space/16` (без табов — 16 и 8) | исправлено (демо) |
| ~~Воркеры: 3 таба на макете растянуты, в коде по содержимому~~ | решение 20.11: на Compact табы растягиваются поровну, если помещаются (`fill`), на Web — по содержимому; «История» App — тоже растянута; зазор Tabs M в коде был 20 (в Figma 16, у S наоборот) — исправлено | исправлено |
| Segmented «Список / Группы» в коде шире (сегмент не уже 72) | на макете 96 по содержимому | мелкое |
| ~~Transaction в Figma: фиат под суммой выровнен по началу~~ | набор: вложенный Amount Align=End (Publish 20.11) | исправлено |

## App · Выплаты (20.11)

Собран заново в Figma по продуктовому экрану (App «Начисления и выплаты» → «Выплаты (Mobile flow)»), строки — по правилу 3.6a, как на мобильном вебе. Полоса Suggest: сообщение — заголовок (цвет тона, как в продукте), а не описание — экраны App приведены (на Web так и было).

| Расхождение | Причина | Статус |
|---|---|---|
| Иконка «В Explorer» на макете 20, в коде 16 | размер иконки на платформе App (токен) больше; в коде размеры иконок от платформы не зависят | вопрос к коду платформ |
| Coin stack в сводке: на макете M 24, в коде крупнее | размер M в коде — 32? сверить с контрактом Coin stack | проверить |

## App · вложенные экраны, настройки, Watcher-link, выгрузка (20.11)

`app-calculator` (Top bar `level="inner"`, поля L, Coinhold — ставка в подписи, доход 6 монет вкл. JKC), `app-settings-withdraw`, `app-settings-notify`, `app-watcher` (Floating button M над Tab bar), `app-export` (Sheet `fullHeight`). Макеты — «… · App · DS 2.0», каждый сверен с production App глазами (`docs/GOAL-system-ready.md`). Новое в коде: **Sheet** (React / Vue / CSS), **Top bar `level: 'inner'`** (`title`, `onBack`, `action`).

| Расхождение | Причина | Статус |
|---|---|---|
| JKC — буква в круге | символа нет в `icons/symbols/coin` кода (в Figma Symbols есть) | экспортировать символ |
| Ambient light у Coinhold виден в коде (Expressive), на макете нет | макеты App в Base | так и задумано |
| Шапка калькулятора на макете — временная (Icon button + текст) | Top bar Level=Inner ждёт Publish | после Publish заменить |


## Пилот цели 3 (22.11): Мониторинг, WL B2B, WL B2C

| Экран | Страница | Тема | Сравнение с Figma | Остаток |
|---|---|---|---|---|
| Мониторинг · Главная | `mon-main.html` | Dark · Expressive · Web | совпадает: каркас 1.6, сводка (Chart metric + Status bar / Progress), графики (ChartCard `trailing` — Select compact «TH/s»), Section header L, таблицы 8 колонок, аномалии `text/danger` | заливка Area в коде ровная (в Figma — градиент Chart plot) |
| WL B2B · Users | `b2b-users.html` | Light · Base · Web | совпадает: Sidebar B2B, тулбар, таблица по ширинам Figma; в коде уже есть Select all в шапке и Bulk action bar (в Figma — после Publish) | почта в колонке User — многоточие (ячейке не хватает 6 px) |
| WL B2C · Statistics | `b2c-statistics.html` | Light · WL Default · iOS | совпадает: карточки на L0 (1.5), Suggest Accent, сводка выплаты, Chart card (период снизу), Status summary, Tab bar WL | главный показатель «71.3 TH/s» — Chart metric (heading/md), в Figma — крупная цифра шапки Chart card |
| Мониторинг · Площадки | `mon-sites.html` | Dark · Expressive · Web | совпадает: сводка устройств (Status bar), мощность (Progress), плитки Stat card 2×2 через `card/gap`, таблица площадок с «⋯»; «Добавить площадку» в Page header | плитки Stat card в коде на ~8 px выше |
| Мониторинг · Детали устройства | `mon-device.html` | Dark · Expressive · Web | совпадает: Page header с **Breadcrumbs** (компонент добавлен в код 23.11), статус Badge + «⋯», Tabs M разделов, Tabs S видов метрик, Card L «Ключевые метрики» (Chip-период) с двумя L2-плитками Key-value | — |
| WL B2B · User profile · Mining | `b2b-profile.html` | Light · Base · Web | совпадает: Breadcrumbs, Tabs M разделов, ряд Stat card (Workers + Status bar, прогноз с Delta и Key-value), Chart card Line + Bars (вторая серия `data/4`), таблица хешрейта по монетам, Income (Tabs S + Select compact, Amount Positive, Load more) | в коде у графика подписи осей Y (в Figma Chart plot их нет); монеты DASH в `Coin` кода нет — заглушка «D» |

**23.11, найдено сверкой:** простой текст в ячейке таблицы наследовал 16 px от страницы — `.emcd-td` теперь Label/MD (как `__primary` и контракт); в Figma у таблиц B2B и майнинга Web тексты ячеек были без стиля (14 Regular) → Label/MD (118 текстов). Шапка → первый блок в демо — `layout/gutter`, как в Figma.
