# Address — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/address.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Address`. Status: beta. Level: molecule.
- Figma: Components, страница «Address» (`364:4435`), набор `171:126`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), State management (`state-management.md`), Financial operations (`financial-operations.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Адрес кошелька или хэш с копированием и QR: подпись, строка с адресом и двумя кнопками, статус «Адрес скопирован».
- Когда использовать: адрес кошелька или хеш транзакции с копированием: реквизиты пополнения, детали операции, строка кошелька.
- Когда нет: ввод адреса — Input с проверкой сети; ссылка (реферальная, Watcher link) — Input Read-only с копированием; ID, IP и другой короткий текст — Icon button copy рядом (patterns §6.7).
- Правило выбора варианта:
  - Format: Short — в строках и таблицах (первые 6 и последние 6 символов, между ними «•••» с тонкими шпациями: «bc1q8c ••• x7k2pa»); Full — адрес TRC20 и везде, где адрес сверяют или вводят вручную: целиком, моноширинным, перенос по символам, без предела строк (адрес — данные, не подпись; 08.12, E-496: на шаге проверки адрес не усекается).
  - State: Default — обычный вид; Copied — 2 с после нажатия «Копировать».
  - Копирование — всегда; QR — только для адресов пополнения (открывает Address QR); в остальных местах Show QR = Off (свойство с 2026-11-16).
  - State (08.12, GOAL-7): Warning — адрес другой сети, чем выбрана (`status/warning/border`, Message называет обе сети) — до отправки; Error — контрольная сумма не сошлась (`status/danger/border`), действие дальше заблокировано. Short — усечение серединой: 6 символов + «•••» + 6, начало и конец видны всегда; полный адрес — по копированию и в Format=Full.
- Не делаем: перевод адреса или смена регистра; Short там, где адрес сверяют или вводят вручную; адрес без копирования.

## 3. Anatomy
- Корень — вертикальный стек (`space/6`), ширина 360 числом: `label` (`text/secondary`, `type/body/sm`; в Copied — `status`) → `row`.
- `row` — плашка `surface/next` (на уровень выше подложки, 15.11), `radius/control`, отступы `space/12` / `space/6` / `space/4`, зазор `space/4`: `address` (`text/primary`, `font/family/mono`, `type/body/md`) и кнопки `copy` и `show QR` (`control/height/sm`, `radius/control-sm`).
- Copied: вместо `copy` — `copied` (галочка), `status` «Адрес скопирован» (`text/success`, `type/body/sm`) встаёт на место `label` — высота как у Default (15.11).
- Вложено: `Icon button` ×16, иконки ×4.
- Служебные слои (вариантов из 8): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): состояния нажатия — у кнопок внутри (по модели Icon button); у набора — только Default / Copied.
- Default — иконка копирования и QR.
- Copied — галочка на месте копирования и статус «Адрес скопирован» на месте подписи на 2 с, затем возврат в Default. Высота не меняется (15.11).
- Hover / Pressed / Focus / Disabled кнопок в наборе не нарисованы.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Format | Short · Full | Short |
| State | Default · Copied · Warning · Error | Default |

Матрица полная: 8 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show QR | булево | вкл | 8 из 8 |
| Message | текст | «Адрес из другой сети: TRC20, выбрана ERC20» | 4 из 8 |

## 6. Content / slots
- Адрес не переводится и не меняет регистр. Short — всегда 6 + «•••» + 6; полный адрес — по копированию и в тултипе. Full — адрес целиком, перенос по символам, без предела строк (08.12, E-496): на min-ширине `size/card/min` 280 адрес 106 знаков занимает 4–5 строк (по шрифту) и виден весь — `tests/xbrowser/address-full.mjs`; статус «Адрес скопирован» — одна строка, «…» (03.12).
- Подпись — монета и сеть («Адрес BTC», «Адрес USDT · TRC20»). Длинный текст: `label` — одна строка, многоточие.
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: подпись и статус одна строка «…». RTL: адрес изолируется по направлению (остаётся слева направо), подпись и статус — по направлению письма.
- Текст 200 %: те же пределы — подпись и статус одна строка «…», Short — 6 + «•••» + 6, Full — целиком, без предела строк (блок растёт по высоте); полный адрес Short — копированием и в тултипе; кнопки не меняют размер (`control/height/sm`).

## 7. Events
- `click` «Копировать» — адрес целиком в буфер, State → Copied на 2 с.
- `click` QR — открывает Address QR.

## 8. Behavior
- Copied держится 2 с и возвращается в Default; в App — хаптик success.
- Copied показывается только после успешной записи в буфер. Буфера нет или запись отклонена — на месте подписи «Не удалось скопировать» (`text/danger`, 2 с), галочки нет (08.12, E-548).

## 9. Accessibility
- Кнопки с именами «Копировать адрес» и «Показать QR-код»; статус копирования — `role=status`.
- Предупреждение о сети, ошибка адреса и ошибка копирования получают `role="alert"`. Появление сообщения сохраняет текущий фокус.
- Полный адрес доступен читалке и в Short (`aria-label`).
- Клавиатура: Tab — по кнопкам, Enter / Пробел — действие.

## 10. Tokens
- `корень`: интервал `space/6`; мин. ширина `size/card/min`.
- `label`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `row`: заливка / цвет `surface/next`; интервал `space/4`; отступы `space/12`, `space/4`, `space/6`; радиус `radius/control`; обводка `status/danger/border`, `status/warning/border`; толщина обводки `border/width/default`.
- `address`: заливка / цвет `text/primary`; типографика `font-weight/regular`, `font/family/mono`, `type/body/md`.
- `copy`: интервал `space/6`; высота `control/height/sm`; радиус `radius/sm`; ширина `control/height/sm`.
- `show QR`: интервал `space/6`; высота `control/height/sm`; радиус `radius/sm`; ширина `control/height/sm`.
- `status`: заливка / цвет `text/success`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `copied`: интервал `space/6`; высота `control/height/sm`; радиус `radius/sm`; ширина `control/height/sm`.
- `message row`: интервал `space/4`.
- `message`: заливка / цвет `text/danger`, `text/warning`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 8 (напр. `(root):w=360`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Хаптик success при копировании — только App.

## 12. Figma projection
- Набор `Address`, вариантов 8 из 8; оси: Format, State.
- Борда: «Address — борда · шаблон v3», разделов 12.
- Описание: 1633 знаков, разделы: Status: Level: Short — Копировать — Когда использовать: Когда нет: A11y: Формат адреса: Правила: State (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Address`), Vue `packages/vue/src/DsAddress.vue`, CSS `claude-ds/components/Address/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAddress>`; Flutter: `DsAddress`.
- Props: `format`: short | full; `state`: default | copied | warning | error — без него считается сам (копирование, проверка); `address`, `label`: строка; `showQR`: boolean = true; `message`: свой текст предупреждения или ошибки; `network`, `networkLabel`: выбранная сеть — адрес другой сети даёт Warning; `verify(address, family)`: проверка контрольной суммы продуктом — false даёт Error; `onCopy` / событие `copy`, `onQR` / событие `qr`; `copyLabel`, `qrLabel`, `copiedText`; `texts`: словарь текстов проверки от продукта (`format`, `network`, `checksum`); без него — нейтральные тексты ядра (E-570).
- Состояния (Default, Copied, Warning, Error): Copied — из значения или внутреннее, не props; Copied, Warning, Error — значения prop `state` или считаются сами: Copied — 2 с после копирования, Warning / Error — по `network` и `verify` (08.12, GOAL-7 Q2).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %; булевых свойств нет; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- Legacy нет (DS Web / App — «—»): адрес набирался текстом с отдельной кнопкой копирования → Address (Format, State). Продуктовый экран в таблицах не назван, нужен скрин прода.
