# Аудит legacy ↔ DS 2.0 по геометрии — 01.12 (L-050)

Принцип (Стефан 01.12): состав и вид — как в legacy; радиусы, высоты, отступы — наши шкалы, ближайшие к оригиналу. Расхождения ниже — кандидаты, только если значение DS 2.0 не ближайшее по шкале или отличается состав / наличие обводки.

Первый автоматический проход по парам таблицы v3: корень дефолтного примера legacy против корня DS 2.0. Шумный (у legacy радиус часто на внутреннем слое, у DS — на корне; разные состояния), поэтому каждая строка ниже — кандидат, подтверждается глазами при переносе.

## Явные расхождения (вероятно ошибки DS 2.0)
- Segment: радиус 10 → 8, высота 48 → 40. Segmented: радиус 16 → 12, высота 56 → 48.
- Suggest (Banner 2.0): радиус 12 → 24, обводка 1 → нет.
- Modal: радиус 16 → 24, обводка 1 → нет.
- Transaction (карточка App): радиус 12 → 16.
- Chip: обводки в legacy нет → у DS 1; высота 44 → 40.
- Tooltip: в legacy обводка 1 → у DS нет.
- Chart card / Chart tooltip / Date range panel / Dropdown panel / Menu: в legacy радиус и обводка на внутренней подложке — проверить значения.
- Date range field / Multiselect / Table cell: legacy радиус 12 и обводка 1 на поле — сверить с _Field base.
- List item: 71 → 60 (App); Notification 112 → 76; Top bar 48 → 56 (mobile web); Tab 60 → 56.

## План переноса 1:1 (по компонентам, порядок)
1. Атомы и поля: Button ✓, Input / Select / Multiselect / Date range field (_Field base: радиус, обводка, высоты 56 / 48), Chip, Segment / Segmented, Tab / Tabs, Badge / Status / Marker (разобраться с «тремя бейджами»), Checkbox / Radio / Toggle.
2. Поверхности: Card, Modal, Sheet, Toast, Suggest, Tooltip, Tooltip tour, Menu / Dropdown panel — радиусы и обводки как в legacy.
3. Списки и данные: List item (высоты App), Transaction (карточка), Table row / cell / header, Stat card, Chart*.
4. Навигация: Top bar (48 mobile web), Page header, Sidebar ✓ (Full), Tab bar ✓.
5. Недостающее из legacy: курсоры, Text comp, Divider с текстом, Stepper vertical, PeriodGrid / TimePicker, Face ID / Permission alert, amount slider, bottom sheet menu / filter, полноэкранный Status screen, Date range panel на два месяца, виджет суммы со stacked-полосой.
Каждый шаг: реплика 1:1 рядом с legacy в той же теме → токены → строка в таблице v3 обновлена → Publish.

## Badge — перенос 1:1 (01.12)
- Legacy: base badge sm 20 / r6 / px8 / 12-18; md 24 / r7 / px10 / 14-21; lg 36 / r10 / px14 / 14-21; обводка белый 7 %. base badge counter 16, пилюля, 10/16 SemiBold. base badge status — точка 8.
- Сделано: S радиус 4 → 6 (radius/control-xs); L радиус 8 → 10 (radius/control-sm); Number — пилюля radius/full, текст 10 (overline), Medium (полужирного в шкале нет).
- Системные отличия: M радиус 7 → 6 (шкала), высота строки 18 / 21 → 16 / 20 (типошкала), SemiBold → Medium.
- L: 32 / отступ 12 — ближайшие значения шкалы к legacy 36 / 14 (Стефан 01.12: числа — наши шкалы, приближённо). Токены не меняем.
- Три legacy-бейджа = один Badge (Text / Number / Size L); eraseble / coin / next → Chip; status → Status.

## Группа 1 — атомы и поля, сделано 01.12 (числа — ближайшие по шкале, токены не менялись)
- `_Field base` / Input / Select / Multiselect / Textarea: M 40 → 48 (`control/height/lg`), отступ 12 → 16; L 48 → 56 (`control/height/xl`). Legacy Web: large 56 · r12 · 16 / 16 pt, small 45 · r10 · 16 / 14 pt; App 56 · r12. Радиусы 10 / 12 уже были ближайшие. Кегль единицы у M 16 → 14 (ошибка).
- Новый размер S у `_Field base` и Input: 40 · r10 · отступ 10 · 14 — поиск в Menu / Dropdown panel и компактные фильтры (legacy Search 36 · r10 · 10). Menu и Dropdown panel переключены на S; Date range field и Password field — на L (legacy 56).
- Chip: обводка в legacy есть (белый 7 % на вложенном слое — пункт аудита выше ошибочный). S: r 8 → 10, отступ 10 → 8, gap 6 → 4, иконка 16 → 20; M: 14 → 16 pt, иконки и крестик 16 → 20. Высоты 36 / 44 посередине шкалы — оставлены 32 / 40.
- Segment / Segmented: M 32 → 40 (группа 48), L 40 → 48 (группа 56), L — радиус пункта 10, группы 16 (`radius/lg`), 16 pt, кольцо фокуса 12. S 24 / 32 — только DS 2.0 (графики), не трогали. Группа — высота по содержимому.
- Tab: S 12 → 14 pt (legacy .tab графика 14). M 48 / L 56 / Page 64 — ближайшие к legacy 44 / 60 / 64.
- Checkbox / Radio — совпадают с legacy (20 · r6, точка 8). Toggle: подпись M 14 → 16 (как legacy и Checkbox / Radio). Обводку дорожки, как в legacy, НЕ вернули — решение Стефана 27.11 «Б» (без обводки).
- Правило: перед правкой «к legacy» сверять с решениями Стефана в OPEN-QUESTIONS / HANDOFF — его решение важнее legacy.
- Ждёт Publish Components: _Field base, Input, Select, Multiselect, Textarea, Date range field, Password field, Menu, Dropdown panel, Chip, Segment, Segmented, Tab, Toggle.

## Группа 2 — поверхности, сделано 01.12
- Legacy: Tooltip r16 + обводка, Dropdown r12 + обводка, Toast r12 + обводка, Modal (Web) r16 + обводка, bottom sheet (App) r12 сверху без обводки, Banner 2.0 r12 + обводка, App banner (тонированный) r10 без обводки.
- Обводки у Tooltip, Toast Card, Menu, Dropdown panel, Modal уже были (на экземпляре `overlay surface`) — совпадает.
- Modal: 24 → 16 (`radius/container`) — база Kind=Modal и корни 96 вариантов. Sheet: верх 24 → 12 (`radius/control`). Suggest Card 24 → 12 (`radius/control`), Strip 8 → 10 (`radius/control-sm`). Тонированные тона Suggest без обводки, как App banner.
- Tooltip Neutral — обводка `border/default` (в legacy 7 % = `border/subtle`) оставлена: решение 15.11 «на L3 держится на обводке». Tooltip Accent без обводки — правка разработчика 30.11.
- Card — радиус уже свойством (Container 16 по умолчанию), не трогали. List item — по ответу Стефана смотреть в продукте, не трогали.
- Ждёт Publish Components: _Overlay surface (служебный, публикуется вместе с наборами), Modal, Sheet, Suggest.

## Группа 3 — данные, сделано 01.12 (после Publish групп 1–2)
- Legacy table: шапка 40 · 14 Medium (text/tertiary), строка 75 / ячейка 80 · 14, контейнер r16 + обводка.
- Table header cell: 44 → 40 (`size/row/min`); текст уже был 14. Баг: скрытая рамка `info` 100×100 — при Show info ячейка остаётся 40 (проверено экземпляром).
- Table row Regular: 64 → 80 (`size/table/row-lg`, ближайшее к legacy 75–80); Compact 48 не трогали.
- Stat card / Chart card: заголовок → Label/LG 16, значение → Display/MD (28 Compact · 40 Web = legacy l 28 / xl 40). Chart card отступы → `surface/padding/lg` (16 Compact · 24 Web; legacy 24–28). Скелетон Stat card подогнан (120 / 140).
- Chart tooltip: материал как legacy (стекло) — `material/thick` + размытие (с Popover), текст 12 → 14.
- Transaction (строка 64 · r12) — legacy App «txn-card» это другая композиция (карточка), пункт аудита «12 → 16» — шум, не трогали. List item — ждёт продукта (Стефан).
- Ждёт Publish Components: Table header cell, Table row, Stat card, Chart card, Chart tooltip.

## Группа 4 — навигация, 01.12
- Page header Compact: действия справа от заголовка в одну строку (legacy mobile navigation header); в слоте по умолчанию одна Icon button Primary M вместо двух кнопок (не помещались, вторая обрезалась). Описание дополнено.
- Top bar Mobile web: legacy 48, у нас 56 через `size/top-bar/height` (заведён 30.11 по сверке разработчика). Чтобы стало 48 — менять значение существующего токена → ждёт решения Стефана.
- Sidebar Full и Tab bar — сделаны раньше (реплики 30.11).
