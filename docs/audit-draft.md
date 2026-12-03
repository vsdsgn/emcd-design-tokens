# Аудит draft-наборов (2026-12-03)

Собрано `scripts/draft-audit.mjs` из `docs/ds-manifest.json` — править там, не здесь. Наборы в Figma не менялись.
Это проверка по манифесту, а не «Готово»: плагины `audit` и `variables-check`, стенд и контракт по каждому набору — при переводе в beta.

## Сводка

- Наборов не в beta: 39 (draft 29, другой статус 10: Amount · deprecated (deprecated), _Sidebar avatar trigger (нет), _Sidebar nav item (нет), _Page dot (service), Search · deprecated (deprecated), Select compact · deprecated (deprecated), _Step segment (service), _Tooltip arrow (service), _Top bar trigger (нет), Status screen (template)).
- Без замечаний по манифесту: 6 (File upload, _Page dot, Side panel, _Step segment, _Tooltip arrow, Status screen).
- Наборов с замечанием: DESC — 31, BOARD — 25, RAW — 18, SERVICE — 7, AXES — 6, MATRIX — 2.

Коды: DESC — разделы описания; MATRIX — неполная матрица осей; AXES — булева ось (кроме осей выбора Status / Selected и списка BOOL_OK) или Left / Right; PROPS — свойство не привязано ни в одном варианте; MINMAX — min / max числом; RAW — значения без переменной (без размеров образца на корне и зоны нажатия; строки реестра docs/exceptions.md — в списке RAW_OK); SERVICE — у набора с Hover / Pressed / Focus нет служебных слоёв; BOARD — нет борды v3 или её разделов (разделы, которых у набора нет по смыслу, перечисляет блок «Не собрано в этой версии» на самой борде).

## Атомы (5)

| Набор | Страница | Вариантов | Замечания |
|---|---|---|---|
| _Page dot | Page dot | 2 | — |
| _Step segment | Step segment | 3 | — |
| _Tooltip arrow | Tooltip | 2 | — |
| Amount · deprecated | Amount | 48 | DESC: нет: Правила:, A11y:<br>MATRIX: 48 из 144 |
| Cursor | Cursor | 3 | DESC: нет: Правила:, A11y:<br>RAW: `Shape:f=#ffffff`, `Shape:s=#000000`, `Shape:sw=0.75`, `Shape:f=#000000` и ещё 2<br>BOARD: нет борды v3 |

## Молекулы (11)

| Набор | Страница | Вариантов | Замечания |
|---|---|---|---|
| Chart axis | Chart axis | 3 | DESC: нет: A11y:<br>AXES: `Position` — Left / Right вместо Start / End<br>BOARD: нет борды v3 |
| Period grid item · Desktop | Period grid item | 6 | DESC: нет: Правила:, A11y:<br>RAW: `(root):p=13`, `(root):p=7`, `(root):sw=1`<br>SERVICE: нет кольца фокуса, зоны нажатия, безопасного поля<br>BOARD: нет борды v3 |
| Period grid item · Mobile | Period grid item | 6 | DESC: нет: Правила:, A11y:<br>RAW: `(root):p=3`, `(root):p=2`, `(root):r=10`, `(root):sw=1`<br>SERVICE: нет кольца фокуса, зоны нажатия, безопасного поля<br>BOARD: нет борды v3 |
| Search · deprecated | Search | 10 | DESC: нет: Status: первой строкой, Когда использовать:, Правила:, A11y:<br>SERVICE: нет кольца фокуса, зоны нажатия, безопасного поля |
| Select compact · deprecated | Select compact | 15 | DESC: нет: Status: первой строкой, Когда использовать:, Правила:, A11y: |
| Slider | Slider | 56 | DESC: нет: Правила:<br>MATRIX: 56 из 128<br>AXES: `Labels` — булева ось (On \| Off)<br>RAW: `track:h=18`, `thumb:sw=3`, `thumb:w=18`, `thumb:h=18` и ещё 4<br>SERVICE: нет безопасного поля |
| Sparkline | Sparkline | 7 | DESC: нет: Правила:<br>RAW: `halo:o=0.24`, `area:o=0.45` |
| Status bar | Status bar | 1 | BOARD: нет борды v3 |
| Step text vertical | Stepper vertical | 24 | DESC: нет: Когда использовать:, Правила:, A11y:<br>AXES: `Leading Text` — булева ось (True \| False)<br>RAW: `Step Symbol:r=32`, `Step Symbol:sw=1`, `Vector:s=#ffffff`, `Vector:sw=1.13` и ещё 1<br>BOARD: нет борды v3 |
| Stepper vertical | Stepper vertical | 8 | DESC: нет: Правила:, A11y:<br>AXES: `Spacing` — булева ось (False \| True)<br>AXES: `Leading Text` — булева ось (False \| True)<br>RAW: `Step Symbol:r=32`, `Step Symbol:sw=1`, `Step Trail:gap=3`<br>BOARD: нет борды v3 |
| Text block | Text block | 4 | DESC: нет: Правила:, A11y:<br>RAW: `(root):gap=2`<br>BOARD: нет борды v3 |

## Организмы (13)

| Набор | Страница | Вариантов | Замечания |
|---|---|---|---|
| _Sidebar avatar trigger | Navigation | 3 | DESC: нет: Status: первой строкой, Правила:, A11y:<br>SERVICE: нет зоны нажатия, безопасного поля |
| _Sidebar nav item | Navigation | 12 | DESC: нет: Status: первой строкой, Правила:, A11y:<br>RAW: `bar:r=1`, `paranja:sw=0.5`<br>SERVICE: нет зоны нажатия, безопасного поля |
| _Top bar trigger | Top bar | 3 | DESC: нет: Status: первой строкой, Правила:, A11y:<br>SERVICE: нет зоны нажатия, безопасного поля |
| Bulk action bar | Bulk action bar | 1 | BOARD: нет борды v3 |
| Chart gauge | Chart gauge | 4 | DESC: нет: A11y:<br>RAW: `(root):gap=16`, `segment · Сбой:sw=16`, `segment · Риск:sw=16`, `segment · Норма:sw=16` и ещё 8<br>BOARD: нет борды v3 |
| File upload | File upload | 6 | — |
| Period grid · Desktop | Period grid | 4 | DESC: нет: Правила:, A11y:<br>AXES: `Property 1` — Left / Right вместо Start / End<br>RAW: `PeriodGridItem.Desktop:p=13`, `PeriodGridItem.Desktop:p=7`, `(root):gap=8`<br>BOARD: нет борды v3 |
| Period grid · Mobile | Period grid | 4 | DESC: нет: Правила:, A11y:<br>AXES: `Property 1` — Left / Right вместо Start / End<br>RAW: `(root):p=3`, `PeriodGridItem.Mobile:p=3`, `PeriodGridItem.Mobile:p=2`, `PeriodGridItem.Mobile:r=10` и ещё 1<br>BOARD: нет борды v3 |
| Side panel | Side panel | 2 | — |
| Status screen | Шаблоны экранов (не Base) | 3 | — |
| Status screen · Fullscreen | Status screen · Fullscreen | 3 | DESC: нет: Правила:, A11y:<br>RAW: `(root):f=#4db051`, `Frame 2085653597:p=40`, `Frame 2085653597:gap=40`, `Frame 2085653596:gap=12` и ещё 24<br>BOARD: нет борды v3 |
| Status screen · Fullscreen · Details | Status screen · Fullscreen | 4 | DESC: нет: Правила:, A11y:<br>RAW: `Border:s=#ffffff`, `Border:r=2.67`, `Border:sw=1`, `Border:o=0.35` и ещё 24<br>BOARD: нет борды v3 |
| Time picker wheel | Period grid | 1 | DESC: нет: Правила:, A11y:<br>RAW: `(root):r=12`, `(root):sw=1`, `PeriodGridItem.Desktop:p=13`, `PeriodGridItem.Desktop:p=7` и ещё 1<br>BOARD: нет борды v3 |

## Виджеты (8)

| Набор | Страница | Вариантов | Замечания |
|---|---|---|---|
| Account widget | Account widget | 3 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |
| Authorization widget | Authorization widget | 3 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |
| Currency item | Currency item | 1 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |
| Fleet summary | Fleet summary | 2 | DESC: нет: Правила:, A11y:<br>RAW: `track:h=16`<br>BOARD: нет борды v3 |
| Profile block | Profile block | 1 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |
| Stacked bar widget | Bar widget | 1 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |
| Stat strip | Stat strip | 1 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |
| Table summary bar | Table summary bar | 1 | DESC: нет: Правила:, A11y:<br>BOARD: нет борды v3 |

## Платформа (только макеты) (2)

| Набор | Страница | Вариантов | Замечания |
|---|---|---|---|
| iOS Face ID prompt | Платформа | 2 | DESC: нет: Правила:, A11y:<br>RAW: `Bezel:f=#000000`, `Bezel:r=42`, `Face ID Symbol:f=#a1f293`, `Face ID Symbol:font=raw` и ещё 2<br>BOARD: нет борды v3 |
| iOS Permission alert | Платформа | 7 | DESC: нет: Правила:, A11y:<br>RAW: `(root):p=14`, `(root):gap=24`, `Mask:f=#ffffff`, `Shape:f=#000000` и ещё 25<br>BOARD: нет борды v3 |
