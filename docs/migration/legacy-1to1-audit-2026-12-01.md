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
