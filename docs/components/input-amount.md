# Input amount — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/input-amount.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Input amount`. Status: beta. Level: molecule.
- Figma: Components, страница «Input amount» (`353:1785`), набор `106:1358`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Financial operations (`financial-operations.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Поле суммы для пополнения, вывода, обмена и депозита: подпись с иконкой info, баланс и «Макс», сумма крупно, описание лимитов, выбор монеты (вложенный `Button` Secondary M: монета слева, chevron-down справа → `Menu`; 08.12, E-468 — было Select compact, deprecated). Ошибка — рамка `control/border/error` и сообщение снизу.
- Когда использовать: суммы вывода и перевода с монетой и «Макс».
- Когда нет: обычное число — Input.
- Правило выбора варианта:
  - State: Default — суммы нет, плейсхолдер (`text/tertiary`); Hover — указатель над полем; Focus — идёт ввод; Filled — сумма введена (`text/primary`); Error — сумма не прошла проверку (рамка, красное описание и сообщение снизу); Disabled — ввод недоступен; Skeleton — данные грузятся. Как у семьи полей: Filled — значение State, не ось (7 вариантов).
  - «Макс» подставляет доступную сумму с учётом комиссии.
  - Сумма — Numeric в коде, разделители тысяч пробелом; ввод десятичных — по точности монеты.
  - Суммы (08.12, GOAL-7): Show fee — строка под полем: Fee слева, Receive («К получению») справа, до подтверждения. Точность — по монете: лишние знаки не вводятся, вставка длиннее — State=Error с Message. Ошибки (Message): недостаточно средств — с учётом комиссии; меньше минимума; больше лимита операции. «Макс» ставит баланс минус комиссию. Введённое значение в Error — `text/primary`.
  - Если поле отклоняет символ или лишнюю цифру при наборе, оно восстанавливает последнюю принятую строку и показывает причину в сообщении ошибки. Отклонённое изменение не передаётся в модель. Число, вставленное с превышением точности, остаётся целиком в поле и строковой модели с ошибкой точности. Фокус остаётся в поле.

## 3. Anatomy
- Корень: подложка `control/surface/default`, рамка `control/border/*`, `radius/control`, отступы `space/20`, зазор `space/16`; min-width `size/field/min` (160).
- `header` (`space/12`): `label` (`label text` + иконка info, Info icon) и `balance` (`balance value` + `max` — вложенный Button Type=Link Size=S «Макс»; Show balance — оба вместе).
- `input row`: `amount` (`value` — `type/heading/lg`, `font/family/display`; под ним `description` — `type/label/sm`) и `currency` — вложенный `Button` Type=Secondary Size=M: Icon left — монета (`Coin`), Label — тикер, Icon right — chevron-down; открывает `Menu` монет (Compact — `Sheet`) (Show currency; по Figma 106:1358, 08.12, E-468).
- `message` — текст ошибки (`text/danger`), виден в State=Error.
- Служебные слои: `state layer`, `focus ring`, `hit area · web` / `hit area · app`, `safe area · outer`.
- Вложено: иконки ×7, `Button` ×14, `_Hit area` ×14, `_Safe margin` ×7.
- Служебные слои (вариантов из 7): кольцо фокуса 7 · зона Web 7 · зона касания 7 · безопасное поле 7.

## 4. States
- Группа модели состояний (`docs/components.md`): Поле: Hover — слой `state/layer` × `state/hover`, обводка остаётся `control/border/default`; Pressed нет; Focus — `control/border/focus` + кольцо; Disabled — токены `*/disabled`.
- Default — рамка `control/border/default`, сумма цветом плейсхолдера; Filled — та же рамка, сумма основным цветом.
- Focus — рамка `control/border/focus`.
- Error — рамка `control/border/error` толщиной `border/width/default`, как у семьи полей (было 2 px, исправлено 15.11); описание красным (`text/danger`), снизу сообщение; поле выше на строку.
- Disabled — заливка `control/surface/disabled`, рамка `control/border/disabled`; подпись, баланс, «Макс», сумма и описание — `text/disabled`, иконка info — `icon/disabled`, кнопка монеты `currency` — Button State=Disabled.
- Hover — слой `state/layer` × `state/hover` поверх поля.
- Skeleton — плашка `skeleton/base` вместо поля.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| State | Default · Focus · Error · Disabled · Hover · Skeleton · Filled | Default |

Матрица полная: 7 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Пополняю» | 7 из 7 |
| Value | текст | «1 250.00» | 7 из 7 |
| Description | текст | «От 1 000 USDT» | 7 из 7 |
| Balance | текст | «0.40004192» | 7 из 7 |
| Info icon | булево | выкл | 7 из 7 |
| Show balance | булево | вкл | 7 из 7 |
| Message | текст | «Недостаточно средств на балансе» | 7 из 7 |
| Show currency | булево | вкл | 7 из 7 |
| Focus ring | булево | выкл | 7 из 7 · служебное |
| Show hit area | булево | выкл | 7 из 7 · служебное |
| Safe margin | булево | выкл | 7 из 7 · служебное |
| Info focus ring | булево | выкл | 7 из 7 |
| Show fee | булево | выкл | 7 из 7 |
| Fee | текст | «Комиссия сети 1 USDT» | 7 из 7 |
| Receive | текст | «К получению 1 250.00 USDT» | 7 из 7 |

## 6. Content / slots
- Label — что делает сумма («Пополняю»); Value — число с разделителем тысяч пробелом; Description — лимит («От 1000 USDT»); Balance — доступная сумма; Message — причина ошибки («Недостаточно средств на балансе»).
- Длинный текст: подпись — одна строка ≤ 180, многоточие; Balance — одна строка до 160 с многоточием, «Макс» не сжимается; Value и Description — одна строка с многоточием (15.11).
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: подпись ≤ 180 и Balance ≤ 160 в одну строку, «…». RTL: цифры суммы и тикер не зеркалятся.
- Текст 200 %: сумма, описание и кнопка монеты помещаются; подпись усекается; Message в Error — до 2 строк (`maxLines` 2), дальше «…» (03.12).

## 7. Events
- `input` / `change` — ввод суммы; `focus` / `blur`.
- `click` по «Макс» — подставляет доступную сумму с учётом комиссии.
- Выбор монеты — `click` вложенной кнопки `currency` открывает `Menu` монет (Compact — `Sheet`); `change` — выбрана монета.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Проверка суммы — State=Error: рамка и сообщение снизу `text/danger`. Описание лимитов (`description`) остаётся `text/secondary`: красным выделяется только названная в сообщении причина, не весь набор лимитов (08.12, E-540).
- Разряды в подсказке лимитов — как в поле: «От 1 000 USDT». Комиссия по умолчанию — сверх суммы: «К получению» = сумма, списание = сумма + комиссия (`feeMode: on-top`; `inside` — из суммы).
- Хаптик: `haptic/error` при ошибке суммы.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- Label связан с полем; описание и ошибка — `aria-describedby`; ошибка различается не только цветом — текстом.
- «Макс» — кнопка с `aria-label` «Подставить максимальную сумму».

## 10. Tokens
- `корень`: заливка / цвет `control/surface/default`, `control/surface/disabled`, `skeleton/base`; интервал `space/16`; мин. ширина `size/field/min`; отступы `surface/padding/md`; радиус `radius/control`; обводка `control/border/default`, `control/border/disabled`, `control/border/error`, `control/border/focus`; толщина обводки `border/width/default`.
- `header`: интервал `space/12`.
- `label`: интервал `space/4`.
- `label text`: заливка / цвет `text/disabled`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `info`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `balance`: интервал `space/8`.
- `balance value`: заливка / цвет `text/disabled`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `max`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- `input row`: интервал `space/8`.
- `amount`: интервал `space/4`.
- `value`: заливка / цвет `text/disabled`, `text/primary`, `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`.
- `description`: заливка / цвет `text/disabled`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `currency`: заливка / цвет `action/disabled`, `action/secondary/default`; интервал `space/4`; высота `control/height/md`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `fee row`: интервал `space/8`.
- `fee`: заливка / цвет `text/disabled`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `receive`: заливка / цвет `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `message`: заливка / цвет `text/danger`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/focus-ring`, `radius/full`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`; радиус `radius/control`.
- Min / max корня: minWidth 160 size/field/min.
- Значений без переменной: 23 (напр. `(root):w=395`, `hit area · web:w=395`, `hit area · web:h=110`, `hit area · web:h=142`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Input amount`, вариантов 7 из 7; оси: State.
- Борда: «Input amount — борда · шаблон v3», разделов 12.
- Описание: 1668 знаков, разделы: Status: Level: A11y: Когда использовать: Когда нет: Хаптик: Поиск: Legacy: State: Info focus ring — Комиссия (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`InputAmount`), Vue `packages/vue/src/DsInputAmount.vue`, CSS `claude-ds/components/InputAmount/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsInputAmount>`; Flutter: `DsInputAmount`.
- Props: `state`: default | focus | hover | filled | error | disabled | skeleton; `label`: строка; `value` / `onChange` (React), v-model (Vue) — сумма строкой; `description`: лимиты под суммой; `balance`; `showBalance`: boolean = true; `maxLabel`; «Макс» — `onMax` / событие `max`; `infoIcon`: boolean = false + `infoText`; `message`: текст ошибки; `showCurrency`: boolean = true; `currency`, `coin`; `onCurrency` / событие `currency`; `showFee`: boolean = false; `fee`, `receive`: строки комиссии и «К получению»; `rules`: { decimals, min, max, balance, fee, feeSameAsset, feeMode, reserve, ticker } — проверка на месте (`amountCheck`).
- Состояния (Default, Focus, Error, Disabled, Hover, Skeleton, Filled): Focus, Hover — из платформы, не props; Filled — из значения или внутреннее, не props; Error, Disabled, Skeleton — значения prop `state`; Error ставится и сам по `rules` (текст называет число); Focus / Hover — из платформы; Filled — когда сумма введена (08.12, GOAL-7 Q2).

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — только реестр: maxWidth текстового слоя числом (label text 180).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- DS Web widget `Input amount` (Info icon, Input message, State Default / Error / Focus, Filled) → Input amount: Info icon, Message, State Default | Focus | Error, Filled → State=Filled; Disabled, Hover и Skeleton — новые; кнопка Max → Button Type=Link Size=S; Show balance, Show currency — новые свойства; `Selector small` → Select compact.
- MAJOR 2026-11-15: ось Filled удалена → State=Filled (было 11 вариантов, стало 7); на `_Field base` не пересажен — паттерн-исключение семьи полей (другая анатомия).
- DS App `input amount` + `amount slider` → Input amount; слайдер суммы (DS Web `base slider`) не переносим: набора Slider в библиотеке нет.
