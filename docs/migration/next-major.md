# Следующий major — очередь ломающих изменений кода

Правило (L-081, 03.12): компонент сначала переносится 1:1 из legacy, потом токены DS 2.0, потом докрутка. В коде пакетов (`packages/react`, `packages/vue`, `packages/styles`, бандл Claude DS) умолчания, имена и значения props, классы **не меняются молча**: в текущей версии — прежнее поведение (алиас / прежнее умолчание + предупреждение в консоли), изменение — сюда, выпуск — major с заметкой по миграции.

Машиночитаемый список — `docs/migration/next-major.json` (править вместе):
- `contract` — пары [набор, ось]: `npm run defaults` пишет «ждёт major» вместо ошибки, когда код расходится с контрактом / Figma по такой оси;
- `api` — `Компонент.prop` (React), `DsКомпонент.prop` (Vue), `.класс` (CSS): `npm run api-diff` разрешает эти отличия от снимка `docs/migration/api-snapshot.json`; любое другое ломающее отличие — ошибка.

Предупреждения: в разработке (`process.env.NODE_ENV !== 'production'`; во Vue также `import.meta.env.DEV`) — одно на компонент и свойство, текст `[EMCD DS next-major] Компонент.prop: …`. В production и в бандле Claude DS — тишина.

## Очередь

| ID | Что | Сейчас (текущий major) | В следующем major | Кого касается | Миграция |
|---|---|---|---|---|---|
| NM-01 | Spinner — имена размеров = Figma Progress circle | `size` `s` 16 (по умолчанию) · `m` 20 · `l` 24; `xs` — синоним `s`; классы `emcd-spinner--m` / `--l` | `xs` 16 · `s` 20 · `m` 24 (по умолчанию); классы `--s` / `--m` | все `Spinner` / `DsSpinner`, разметка с `emcd-spinner--*` | По порядку: `size="s"` → `"xs"`, `"m"` → `"s"`, `"l"` → `"m"`; без `size` — `size="xs"`, чтобы остался 16. Codemod: `sed -E 's/(Spinner[^>]*size=")s"/\1xs"/; s/(Spinner[^>]*size=")m"/\1s"/; s/(Spinner[^>]*size=")l"/\1m"/'` — именно в этом порядке. CSS: `emcd-spinner--m` → `--s`, затем `--l` → `--m` |
| NM-02 | LegendSwatch — умолчание = Figma Marker | `marker="bar"`, `series=1`, без `size` — поле 12 (с `tone` — 8) | `marker="dot"`, без `series` и `tone` — `tone="success"`, `size="m"` (8) | `LegendSwatch` / `DsLegendSwatch` без явных props | Передавать `marker`, `series` и `size` явно; легенда и тултип графика — `marker="bar" series={n} size="l"` (так уже делают Legend item, Chart tooltip, Fleet summary) |
| NM-03 | Icon button — `type` по умолчанию | `tertiary` | `primary` (как Figma) | `IconButton` / `DsIconButton` без `type` | Передавать `type` явно; найти: `grep -rn "IconButton" \| grep -v "type="` |
| NM-04 | Floating button — раскладка и размер по умолчанию | `layout="icon"`, `size="l"` | `layout="extended"`, `size="m"` | `FloatingButton` / `DsFloatingButton` без `layout` / `size` | Круг 56 — `layout="icon"` явно; Extended 56 — `size="l"` явно |
| NM-05 | Размер по умолчанию M (как Figma) | Chip `s`, Status `s`, Progress `s`, Segmented `s`, Promo card `s`, Avatar `xs`, Avatar group `xs`, List item `l`, Empty state `l` | везде `m` | эти компоненты без `size` | Передавать `size` явно (текущее значение из колонки «Сейчас»), если нужен прежний вид |
| NM-06 | Slider — подписи шагов | `labels` по умолчанию `false` | `true` (Figma Labels = On) | `Slider` / `DsSlider` со `steps` без `labels` | `labels={false}` явно, если подписи не нужны |
| NM-07 | Button — размер XL | `size="xl"` рисуется 56 (в разработке — предупреждение); виджеты Authorization / Account — 56 (`emcd-btn--l emcd-btn--xl`) | `xl` удалён из типов, кода и CSS (`emcd-btn--xl`); виджеты — L 48 | `Button` / `DsButton` с `size="xl"`, разметка с `emcd-btn--xl` | `size="xl"` → `size="l"`; codemod: `sed -E 's/size="xl"/size="l"/'` в местах с Button; класс `emcd-btn--xl` → `emcd-btn--l` |
| NM-08 | «Всё умещается» — текст без переноса | текст переносится, как до 03.12; правила одной строки «…» и line-clamp — только под классом `emcd-fit` на `<html>` или контейнере | правила безусловные, `emcd-fit` не нужен | вёрстка с длинными подписями | Заранее: поставить `class="emcd-fit"` на корень и проверить экраны (длинные подписи → `title` / Tooltip). См. список ниже |
| NM-09 | Authorization widget — прежний вид card = Figma 03.12 | `container="card"` с Tabs (Sign in / Registration) и сброс по `type` / `defaultType`: зазор 56, «Забыли пароль?» после кнопок, заголовок сброса Heading/XL, без `data-step` | зазор 32, «Забыли пароль?» над кнопкой (строка ссылок формы), заголовок шага Display/MD до 2 строк, `data-step` всегда, `reset-password` → `reset-request` в `onSubmit` / `onTypeChange` | `AuthorizationWidget` / `DsAuthorizationWidget` с прежним API | Перейти на `step` / `defaultStep` / `onStepChange` (`reset-request`), проверить экран входа глазами; `type` и `onTypeChange` в major станут синонимами `step` |
| NM-10 | Currency item — вид по умолчанию | без `layout` — прежний вид Geometria (монета 40, название, число Heading/XL; классы `emcd-currency-item__title`) | `layout` по умолчанию `row` (Figma 03.12: строка монеты, тикер + название, справа курс и изменение); прежний вид удаляется | `CurrencyItem` / `DsCurrencyItem` без `layout` | Задать `layout="row"` (список) или `"inline"` (полоса), `ticker`, `trailing` и `change` / `caption`; карточка курса с крупным числом — Stat card |
| NM-11 | Account widget — `showChanges` по умолчанию = Figma 03.12 | `showChanges` по умолчанию `true` (изменения за день / за всё время у Trading видны, если переданы `changes`) | `false` (Figma Show changes = Off) | `AccountWidget` / `DsAccountWidget` с `type="trading"`, `changes` без `showChanges` | Передавать `showChanges` явно (`true` — где изменения нужны) |

### NM-08 — что меняется с `emcd-fit`

Подписи — одна строка «…», описания — line-clamp: Checkbox / Radio / Toggle (подпись 1, описание 2, бейдж не переносится; подпись Radio group 1), поле (подпись 1, подсказка 2), Modal (заголовок 2; Header=Coin — 1), Toast (1 / 2), Suggest (2 / 3), Tooltip (3), Empty state (2 / 3, текст ≤ 640), Sheet (2), Text block (1 / 3), Menu item и List item (описание 2 вместо одной строки; Transaction — 1; хвост ≤ 240), Key-value row (название 1 вместо 2), Date range panel (пресет 1 вместо 2), Table summary bar (без переноса, подпись ≤ 96, зазор статусов 12 вместо 20, лишнее обрезается — используйте `maxStatuses`), Chart card (итог без «…» и без предела 200), Section header, Page header, Status bar, Stat strip, Stacked bar widget, Fleet summary, Profile block, Account widget, Authorization widget, Chart gauge, Chart plot (пусто), Slider, Stepper vertical, Calendar (дни недели), Sidebar (ссылка аккаунта), Password field (требования), Tooltip tour (шаг).

Осталось в текущей версии (не ломает: текст раньше выходил за компонент, или новое свойство): подпись Button («…» внутри кнопки), подпись Divider, значение Progress (≤ 200), бейдж пункта Sidebar, инициалы Avatar (до 2, «…» в круге), Modal Header=Illustration, Table summary bar `maxStatuses` / «+N», LegendSwatch `size`.

## Выпуск major

1. Применить пункты очереди в коде (умолчания, имена, классы; `emcd-fit`-правила — без `:where(.emcd-fit)`), убрать предупреждения.
2. `node scripts/api-diff.mjs --snapshot <тег релиза>` — новый эталон; очистить `items` в `next-major.json`, таблицу выше — в `CHANGELOG.md` раздел версии.
3. `npm run code`, `npm run defaults`, `npm run api-diff`, `npm run test:code`, превью Light / Dark, «обнови Claude DS».
