# Цель 4: Base-набор DS 2.0 в production-состоянии (поставлена 26.11)

**Цель.** Стиль Base доведён до production по уровням: атомы и молекулы → организмы и виджеты → конструкции → лейауты и экраны. У каждого уровня есть правила сборки для людей (борда, страница «Как собрать») и для агентов (manifest, бриф, проверки). Источник требований — аудит миграции 9 продуктов в общем файле (924 экрана, ~12 тыс. замен, `docs/migration/component-map-all.csv`).

**Production-ready компонент** = контракт + борда v3 + код React / Vue + все состояния и оси проверены + на экранах продуктов стоит **без ручных переопределений** (аудит переопределений = 0 или исключение с причиной) + правило «когда / когда нет». Статус `stable` ставит Стефан.

## Находки аудита → правки

### Атомы
| # | Находка (экраны продуктов) | Правка | Решение |
|---|---|---|---|
| A1 | Checkbox / Toggle / Radio без подписи — ~740 из ~750 случаев (таблицы, строки) | Figma: Show label уже открыт у вложенного `_Selection control` (менять набор не нужно); код: `showLabel={false}` → aria-label (26.11); правило в контрактах | ✅ 26.11 |
| A2 | Чекбокс в таблицах Monitoring / WL: рамка только при наведении (`with box=false`) | рамка всегда (решение Стефана 26.11), правило в контракте Checkbox | ✅ 26.11 |
| A3 | Nav item: текст бейджа («0% Fee», «14% APY», «New»), счётчик «2», замок | текст и тон бейджа — у вложенного Badge (есть с 16.11), Counter есть; в скрипте замены переносить текст бейджа; замок — нет в DS, решить по месту (что значит в продукте) | частично |
| A4 | Icon button 36 в шапках Geometria / WL; в DS 32 / 40 | шкала DS остаётся (решение Стефана 26.11) | ✅ 26.11 |
| A5 | (i) у подписи в legacy 12–16, после замены 20 — строки растут | Info tip 16 в строке текста; правило «иконка в строке = размер по кеглю» | — |
| A6 | Переключатель языка RU/EN — Primary-кнопка с серой заливкой поверх (~10) | правило: язык — Select compact; Button не перекрашиваем (контракты Button, Select compact 26.11); экземпляры на экранах — заменить | правило ✅ |
| A7 | Links (~130): компонента Link нет | Button Type=Text (решение Стефана 26.11); заменены на экранах (component-swap-2), правило в контракте Button | ✅ 26.11 |
| A8 | Точка статуса 8 px (~35) | Status без подписи — проверить размер точки S | — |
| A9 | Avatar group (Person): только Count=4 и размеры XS / M / L; в продуктах группы из 2–3 человек размера S (~100: WL, майнинг) | Count 2 / 3 / 4 и Size S, как у Type=Coin | ✅ 26.11, ждёт Publish |

### Молекулы
| # | Находка | Правка | Решение |
|---|---|---|---|
| M1 | Segmented: растянутый экземпляр не делил ширину (корень и сегменты HUG — расходилось с контрактом) | Components: корень фиксированной ширины, сегменты Fill (26.11, ждёт Publish); код — `block` уже был | ✅ 26.11 |
| M2 | Input только M 40 / L 48; в продуктах 56 и 64 (~330 полей) | оставить M / L (решение Стефана 26.11): Web — M, App и формы — L | ✅ 26.11 |
| M3 | Поля с копированием, паролем, угловым селектом (`#corner input`), периодом (`.period`) | варианты через слоты Input — правило и примеры на борде | — |
| M4 | Geometria / WL Light: поле белое с обводкой, после миграции — серое | серое — ошибка перекраски legacy-поля (фон → surface/level-0); DS Input в Light уже белый с обводкой (`control/surface/default` white, `control/border/default` black 12 %) — Foundations не меняем; поля заменены на DS Input | ✅ 26.11 |
| M6 | Password field: Size и Label position только у вложенного Input (не открыт) — в форме с Input L / On border пароль встаёт M / Above | вложенный Input открыт (26.11, ждёт Publish) | ✅ |
| A10 | DS Sidebar: язык в шапке — Button Tertiary XS, а правило — язык = Select compact | заменить вложенный language на Select compact S | — |
| M5 | Контейнеры вкладок (~150: tabs, base tabbar, navbar-lvl-2, подменю) | Tabs: число вкладок, прокрутка, уровень 2 = Size S | — |

### Организмы и виджеты
| # | Находка | Правка |
|---|---|---|
| O1 | Сайдбар майнинга Web: баланс и быстрые действия (CHW, не DS), промо, профиль | Sidebar: слот «шапка продукта», футер-аккаунт; CHW-блок — снаружи DS |
| O2 | Top bar App / Navbar mobile (~110), Tab bar (~100) | правила замены как в майнинге App, beta → production |
| O3 | Модалки собраны из частей (header / content / footer, ~70) | Modal (Web) / Sheet (App): одна сборка, правило выбора |
| O4 | Accordion (~190), GroupItem Geometria (аккордеон со списком) | Accordion со слотом списка |
| O5 | Строки App (List Card ~140, Coinhold list item, Row, Cell) + части ~1000 | List item: варианты Card / Plain, Amount trailing |
| O6 | Таблицы майнинга Web (~620 ячеек: label, small buttons, sort, empty) | Table cell / row / header — проверить полноту, Table · deprecated убрать |
| O7 | Виджеты Geometria (StatisticCard, Currency Item, Profile block, AuthorizationWidget) | Stat card / Balance widget / конструкции через Brand Geometria |

## Порядок и критерии

| # | Этап | Готово, когда | Статус |
|---|---|---|---|
| P1 | **Атомы и молекулы** | A1–A8, M1–M5 закрыты; аудит переопределений атомов / молекул на 924 экранах = 0 (или исключение); борды и код обновлены | [ ] |
| P2 | **Организмы и виджеты** | O1–O7 закрыты; все организмы с экранов — без переопределений; legacy-организмов в общем файле 0 | [ ] |
| P3 | **Конструкции** | `docs/patterns.md` покрывает все продукты (майнинг, админки: Monitoring / WL B2B / Firmware, white-label: WL B2C / Geometria) | [~] 02.12: §7 — карта покрытия + WL B2C / Geometria (7.2–7.10); дальше — Figma-страница «Конструкции» с образцами |
| P4 | **Лейауты и экраны** | каркас для каждой платформы и семьи продуктов; экраны общего файла на каркасах; layout-audit 0 | [ ] |
| P5 | **Правила** | людям: борда «Когда / когда нет» у каждого компонента + страница «Как собрать экран» в Figma; агентам: manifest + `agent-brief-ds2.md` (дерево решений «задача → компонент»), проверки `npm run all` + инвентаризация legacy = 0 | [ ] |
| P6 | **Переезд production** | продукты на проде работают на DS 2.0 (токены, компоненты, пакеты; мягко: 1:1 → токены → докрутка, ломающее — через next-major); legacy в проде 0 | [ ] |

## P2 — виджеты: очередь «по возрастающей» (01.12, Стефан: «можно делать конструкции / виджеты / организмы по возрастающей»)
Метод — как у компонентов (L-052): legacy / продукт 1:1 по составу → токены и DS-части внутри → числа из шкал. Раздел «━━ ВИДЖЕТЫ ━━» в Components после организмов.
1. ✓ 01.12 **Stacked bar widget** — legacy DS Web bar widget horizont («🟠 Bar widget»).
2. ✓ 01.12 **Account widget** — legacy Account, Main / Trading / Mining («🟠 Account widget»).
3. Продуктовые виджеты O7 (Geometria Web): ✓ Currency item, ✓ Profile block (01.12); StatisticCard = Promo card L; SettingsVerification — Promo card / Suggest с иллюстрацией (проверить); ✓ Authorization widget (02.12). TaskCard на экранах не найден.
4. Кандидаты из инвентаря цели 3 (§6): Fleet summary = Status bar (есть), Bulk action bar (есть), ✓ Table summary bar (02.12, как в Мониторинге — карточка под таблицей), ✓ Stat strip (02.12; Payout summary — он же); ✓ Fleet summary (02.12, Statuses / Capacity; Status bar доведён до вида Мониторинга); Search · With results и Settings matrix — источников нет в общем файле миграции, ждут экранов.
5. Затем конструкции (patterns.md) и экраны.

## Журнал
- 01.12 — старт P2 виджетов: раздел «ВИДЖЕТЫ» в Components, Stacked bar widget и Account widget (draft, ждут Publish).
- 26.11 — поля → DS Input / Select / Search / Password field на всех продуктах (~650); M4 закрыт без правки Foundations; Password field — вложенный Input открыт; Avatar group — Count 2 / 3, Size S.
- 26.11 — решения Стефана: A2 рамка всегда, A4 шкала Icon button, A7 Links → Button Text, M2 поля M / L, M4 белое с обводкой — варианты. Сделано: Segmented (Fill), `showLabel` у Checkbox / Radio / Toggle в коде, правила в контрактах, Links / Status / счётчики / Divider / Avatar заменены на экранах. Найдено: A9 Avatar group.
- 26.11 — цель поставлена; находки из миграции 9 продуктов.
