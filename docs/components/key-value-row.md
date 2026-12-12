# Key-value row — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/key-value-row.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Key-value row`. Status: beta. Level: molecule.
- Figma: Components, страница «Key-value row» (`364:4625`), набор `199:227`. Платформы: Web, Mobile web, iOS, Android.
- Лежит на странице Payout summary.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Строка «название — значение» в сводке: название в начале строки, значение в конце.
- Когда использовать: пара «название — значение» в сводке: подтверждение вывода, детали операции, параметры тарифа.
- Когда нет: нажимаемая строка — List item; сравнение по колонкам — таблица из Table row.
- Правило выбора варианта:
  - State (19.11): Default | Skeleton — ключ остаётся, значение — плашка той же высоты
  - Emphasis: Default — обычная строка; Total — итог: одна на сводку, последней, с линией сверху; Muted — второстепенные строки.
  - Total, E-626 (09.12): в Figma короткая строка 45 = поля space/12 сверху и снизу + строка 20 + верхняя граница 1. В коде эта геометрия включена под emcd-fit (NM-29); обычный режим сохраняет 40 (12 + 20 + 8, линия inset). Высота автоматическая: длинное значение и увеличение текста растят строку. Default и Muted не меняются.
  - Название — в начале строки, значение — в конце; числа — моноширинные.
  - Название сохраняет ограничение строк; значение переносится без усечения (R-DAT-04, E-495). Если пара не помещается, значение переходит на следующую строку, выравнивание — по концу.
  - Leader: Off — по умолчанию; On — точечная линия между ключом и значением, когда строка широкая и взгляду нужно вести от названия к значению (детали устройства; опора — Firmware «детали устройства»).
  - Между строками — `space/12`.
  - Данные (08.12, GOAL-7): State=No data — «—» `text/tertiary` вместо значения (ноль — «0» с единицей, это значение); State=Stale — значение `text/secondary` и часы перед ним, давность — один раз в шапке блока, не в каждой строке.
- Не делаем: две строки Total в одной сводке; Total не последней; усечение суммы; нажатие по строке.

## 3. Anatomy
- Корень — горизонтальный ряд, зазор `space/16`, вертикальные отступы `space/8` / `space/12`; у Total — линия сверху `border/subtle` (`border/width/default`).
- `key` — `text/secondary`, Body/MD Regular; у Total — Label/MD Medium.
- `value` — Default: `text/primary`, `font/family/text`; Muted: `text/secondary`; Total: Label/MD Medium, `font/family/text` (как Default: числа в столбце выравниваются; 2026-11-16, пилот «Вывод»); max-width 200.
- `leader` (Leader=On) — точечная линия между `key` и `value`: обводка `border/strong`, пунктир; заполняет промежуток.
- Вложено: `Skeleton` ×6, иконки ×6.
- Служебные слои (вариантов из 24): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- State: Default | Skeleton — ключ остаётся, значение заменяется плашкой той же высоты (как в правиле выбора).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Emphasis | Default · Total · Muted | Default |
| Leader | Off · On | Off |
| State | Default · Skeleton · No data · Stale | Default |

Матрица полная: 24 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Key | текст | «Комиссия сети» | 24 из 24 |
| Value | текст | «0.00050000 BTC» | 24 из 24 |

## 6. Content / slots
- Key — название параметра; Value — значение с единицей («0.00050000 BTC»; десятичная точка во всех локалях, решение 17.11).
- Длинный текст: название — до двух строк, в emcd-fit одна строка с многоточием; значение — до 200 px, но не шире контейнера, с переносом без усечения, включая длинную последовательность цифр. При нехватке ширины значение переходит под название с зазором space/4; высота строки растёт. Продукт передаёт необходимую точность; DS не округляет и не сокращает значение. Политика K / M — отдельный незакрытый R-DAT-05. Min ширины size/row/content-min (120) остаётся в next-major NM-17.
- Чтобы раскрыть усечённое строковое название, используйте `textDetails="tooltip"` на Web или `textDetails="inline"` на сенсорном экране. Оба режима работают с ограничением в одну и две строки. Значение остаётся видимым в самой строке (`R-TXT-04`, `R-DAT-04`).
- Языки (de, ar, hi, th, ja, kk): значение переносится без усечения; предел строк названия сохраняется.
- RTL: название и значение меняются местами (порядок зеркалит контейнер); числа и тикеры не зеркалятся.
- Текст 200 %: значение показано целиком, высота строки растёт; при нехватке ширины — под названием. Тултип не заменяет видимое полное значение (R-DAT-04).

## 7. Events
- Нет.

## 8. Behavior
- Статична.

## 9. Accessibility
- В коде — `dl` / `dt` / `dd`: название — `dt`, значение — `dd`.
- При фактическом усечении `textDetails` даёт доступ к полному названию через фокус или кнопку раскрытия. У короткого названия и Skeleton фокус остаётся в прежнем порядке. За доступность названия из слота отвечает потребитель.
- Итог отличается не только цветом: линия сверху и Medium.

## 10. Tokens
- `корень`: интервал `space/16`; мин. ширина `size/row/content-min`; отступы `space/12`, `space/8`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `key`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/md`, `type/label/md`.
- `value`: заливка / цвет `text/primary`, `text/secondary`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/md`, `type/label/md`.
- `leader`: обводка `border/strong`; толщина обводки `border/width/default`.
- `skeleton · value`: заливка / цвет `skeleton/base`; радиус `radius/container`.
- `no data`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/md`, `type/label/md`.
- `value group`: интервал `space/4`.
- Min / max корня: minWidth 120 size/row/content-min.
- Значений без переменной: 24 (напр. `(root):w=360`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Key-value row`, вариантов 24 из 24; оси: Emphasis, Leader, State.
- Борда: «Key-value row — борда · шаблон v3», разделов 11.
- Описание: 1544 знаков, разделы: Status: Level: Строка «название — Default — A11y: Когда использовать: Когда нет: Правила: Длинный текст: Legacy: Min-width 120 — Данные (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`KeyValueRow`), Vue `packages/vue/src/DsKeyValueRow.vue`, CSS `claude-ds/components/KeyValueRow/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsKeyValueRow>`; Flutter: `DsKeyValueRow`.
- Props: `emphasis`: default | total | muted; `leader`: boolean; `label` (Key в Figma: `key` занят во Vue и React); `textDetails`: tooltip | inline для строкового `label`; `value`: строка или слот; `state`: default | skeleton | no-data | stale (`skeleton`: boolean — прежний способ, оставлен); `noDataText`, `staleLabel` — тексты для читалки.
- Состояния (Default, Skeleton, No data, Stale): Skeleton, No data, Stale — значения prop `state` (08.12, GOAL-7 Q2); сочетаются с любым `emphasis` и `leader` — матрица Figma полная, 24 (ит. 2, E-543); высота строки в No data и Stale = Default (часы не задают базовую линию; проверка в Chromium — `npm run test:layout`).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — только реестр: maxWidth текстового слоя числом (value 200).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; правка длинного текста 13.11 стендом не перепроверена; кода нет — parity props пропущена.

## 15. Migration
- Web App `.sum list group` (88 вхождений) → Key-value row: Emphasis Default | Total | Muted, Key, Value.
- Firmware «детали устройства» (ключ — точечная линия — значение) → Leader=On.
