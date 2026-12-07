# Реестр исключений: значения без переменной

Правило DSP №2 и этап 2: **всё в Figma на переменных, кроме этого реестра.** Значение без токена допустимо, только если оно

1. следует из формулы или физики: радиус кольца фокуса = радиус контрола + 2, линия 1 px, зона нажатия, системный отступ ОС, размер данных графика; либо
2. это содержимое-заглушка, а не часть дизайна компонента.

Значение в двух и более местах — не исключение, оно получает токен. Каждая запись: значение, где, причина, дата пересмотра (после неё запись нужно подтвердить или заменить токеном; проверка `npm run exceptions` падает на просроченных).

Проверка «всё на переменных»: `scripts/figma/variables-check.plugin.js` (запуск через `use_figma` на Components, только чтение). Всё, что она находит и чего нет в таблице ниже, — дефект. Формат таблицы проверяет `scripts/exceptions-check.mjs`.

## Реестр

| Значение | Где | Причина | Пересмотр |
|---|---|---|---|
| Радиус кольца фокуса 18 (`radius/focus-ring-lg` EMCD и WL), в примитивах нет `dimension/18` | Brand: `radius/focus-ring-lg`; слой `focus ring` всех компонентов | формула: радиус контрола 14 + 4 (кольцо 4 вокруг контрола); решение Стефана 2026-11-06, `dimension/18` — документированное исключение шкалы | 2027-05-06 |
| Отступ кольца фокуса от контрола 2 px | слой `focus ring` (инсет), код: `outline-offset: var(--focus-offset)` | Figma не умеет привязать offset слоя к переменной; значение в токене `focus/offset` (2), проверяется аудитом | 2027-05-06 |
| Кольцо фокуса внутри строки, без смещения +2 и без радиус-токена | Table header cell, Table row (28 колец) | кольцо снаружи перекрыло бы соседние ячейки и строки; решение 2026-11-12 | 2027-05-12 |
| Радиус кольца фокуса `radius/sm` вместо `radius/focus-ring*` | Checkbox, слой `focus ring` | отдельного токена для радиуса коробочки + 2 нет, значение совпадает с `radius/sm`; решение 2026-11-12 | 2027-05-12 |
| Столбики Chart: ширина, высота, зазор столбиков | Chart plot, Type=Bars | размер определяют данные и ширина графика, не шкала | 2027-05-06 |
| Сдвиг подписи на рамке −8 / −12 (x / y слоя `notch label`) | `_Field base`, Label position=On border | Figma не привязывает x / y к переменной; формула: половина высоты подписи; в коде `translateY(-50%)` | 2027-05-30 |
| Высота каретки 14 / 17 / 22 / 28 и радиус 1 | `_Field base`, Code cell, слой `caret` | формула: высота строки текста поля; радиус = половина ширины 2; ширина — `size/caret/width` | 2027-05-30 |
| Скелетоны: ширина и высота полосок (Badge, Tab, Accordion, Table cell, Table header cell, Legend item, Chart metric, Stat card) | слои `skeleton`, `skeleton line` | заглушка длины текста; высота полосы = высота строки текстового стиля, ширина условная | 2027-05-30 |
| Бейдж сети у Avatar 7 / 9 / 11 / 14 / 18 | Avatar, слои `network`, `network coin` | формула: ~0,45 размера аватара | 2027-05-30 |
| Точка статуса Avatar XL 11 | Avatar Size=XL, слой `status` | формула: размер точки растёт с аватаром; S–L на `size/dot/*` | 2027-05-30 |
| Межбуквенный −1 % (−0,24 / −0,2 px в коде) | Modal, Page header, Stat card, Empty state, Tab, Code cell, `_List row` / List item (Content=Big value) | приходит из текстового стиля (Heading / Display), не из слоя | 2027-05-30 |
| Радиус 1 / 1.5 у индикатора Tab | Tab (индикатор активной вкладки: толщина 2 и 3 у Page) | физика: радиус = половина толщины индикатора; пересмотрено 07.12 (E-294): шкала радиусов без 1 / 1.5, индикатор не меняется — оставить, пока нет решения о токене `radius/indicator` (OPEN-QUESTIONS) | 2026-12-21 |
| Радиусы бейджа сети у Coin 3.5 · 4.5 · 5.5 · 7 · 9 | Coin, слой `network` (по размерам XS–XL) | формула: круг, радиус = размер / 2 | 2027-05-06 |
| `maxWidth` текстового слоя числом (подписи Badge 112, `_Selection control` 436, Key-value row key / value 200, Chart metric label / value / unit 228 и др.) | текстовые слои `label` / `description` внутри наборов | Plugin API не привязывает `maxWidth` текстового слоя («invalid field for text node»); значение равно токену `size/*` корня минус отступы и сверяется аудитом; привязка — когда подпись получит фрейм-обёртку | 2027-05-13 |
| `maxWidth` 248 | Stat card, слой `delta row` | формула: `size/card/min` 280 − 2 × отступ 16 | 2027-05-13 |
| `maxWidth` 288 у слоя `label` | Button (112 вариантов) | формула: `layout/min-viewport` 320 − 2 × `layout/margin` 16; Plugin API не привязывает `maxWidth` текста к переменной (L-064); подпись HUG, чтобы в кнопке на всю ширину иконка и подпись стояли парой по центру (06.12, E-083) | 2027-06-06 |
| Высота 80 корня | Page header Size=Large, Content=Tabs only | D2 (прод Web App 170438:60069): Tabs Size=Page 65 прижаты к низу; отдельного токена высоты шапки нет (E-056, 06.12) | 2027-06-06 |
| Ширина и высота `media reserve` (S 26 · M 25 · L 125; высота = мин. высота карточки − поля) | Promo card, резерв под картинку (виден только при Show media) | формула: прежняя колонка текста с картинкой (S 124 · M 230 · L 340) = ширина колонки − резерв − `space/8`; в коде — `--text-w` при `--media` (06.12, E-096) | 2027-06-06 |
| Прозрачность слоя числом: 0.2 и заливка 0.12 (Progress circle, бывший Spinner, слой `track` в Mode=Indeterminate), 0.5 (Code cell `digit` в Empty / Focus), 0.24 (`halo` в Chart plot и Chart crosshair), 0.72 (Tooltip tour, `step`), 0.35 / 0.45 (Chart plot: `bar` в Hover, `area`) | перечисленные слои | временно: семантических токенов прозрачности в Foundations нет; вопрос о шкале `opacity/*` — в парковке OPEN-QUESTIONS | 2026-12-13 |
| Ширина / высота образца на корне числом (длина линии, длина дорожки, размер заглушки, область графика, высота панели) | Divider, Scrollbar, Skeleton, Chart crosshair, Chart plot, Sidebar, Side panel | образец: реальный размер задаёт родитель или данные, в коде значения нет | 2027-05-13 |
| Ширина выбранной точки 16 | `_Page dot` (Selected), Page indicator | формула: капсула = 2 × размер точки 8 | 2027-05-16 |

| Пунктир 1 / 3 у Leader | Key-value row, слой `leader` | Plugin API не привязывает dashPattern к переменной; толщина — `border/width/default` | 2027-06-01 |

## История

- 2026-11-16 — после Publish: нахлёст Avatar group / Coin stack на `size/overlap/*` — строки сняты; добавлена ширина выбранной точки 16 (`_Page dot`).

- 2026-11-06 — первый прогон `variables-check.plugin.js`: зазоры и отступы без `space/*`, обводки 1 / 1.5 / 2 числом, радиус 12 у `state layer` Tab bar item.
- 2026-11-13 — всё найденное 06.11 привязано (`scripts/figma/bind-raw.plugin.js`, 231 привязка: `space/N`, `border/width/default`, `icon/stroke/regular`, `border/width/strong`, `chart/stroke`, `radius/control`); остаток, который следует из формулы, записан в реестр выше. `space/96` не заводим: значение — формула Promo card.
- 2026-11-13 (вечер) — Card `content` привязан (`border/default`, `radius/xs`, `border/width/default`), строка снята; добавлены временные строки второй пачки `size/*` (20 токенов), прозрачности и постоянная строка образцов длины / высоты.
- 2026-11-13 (ночь) — после Publish Foundations (28 `size/*`) привязано `bind-sizes-extra` (38 min / max) и `bind-dims` (363 размера); временные строки `size/*` сняты.
- 2026-11-13 (ночь) — Promo card: картинка в потоке (`body` = column + media), `paddingRight` 96 у `text` убран — строка снята.
- 2026-11-15 — Overlay удалён (затемнение — токен `surface/overlay`), у Chart card нет оси Type и слоя `track` (форма — вложенный Chart plot): убраны из строки образцов.
- 2026-11-30 — сверка разработчика 27.11, раздел 3: `scripts/figma/bind-numbers.plugin.js` привязал 720 значений к существующим токенам (иконки, точки, линии 1 px, медиа); заведены 13 токенов (`icon/size/2xs|xs`, `size/toggle-knob/*`, `size/caret/width`, `size/code-cell/*-width`, `chart/halo|band|grid/dash|opacity/*`) — привязка после Publish Foundations тем же скриптом; остаток — строки выше.
- 2026-11-30 (вечер) — сверка разработчика 30.11: каретка — радиус 1 в ту же строку; Tab — радиус 1.5 у Page; межбуквенный у `_List row` Big value; Spinner → Progress circle. Новые токены второй пачки (`size/tooltip/arrow-*`, `size/dropdown-panel/width`, `size/date-range/presets`, `size/top-bar/height`, `state/disabled`) — привязка `bind-numbers.plugin.js` после Publish Foundations.
- 2026-12-01 — вопросы разработчика: maxWidth Key-value row 200 и Chart metric 228 — в строку maxWidth; пунктир Leader 1 / 3 — новая строка (толщина привязана).
