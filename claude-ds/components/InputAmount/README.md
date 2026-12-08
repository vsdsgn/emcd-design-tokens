# Input amount

Поле суммы для пополнения, вывода, обмена и депозита: подпись с ⓘ, баланс и «Макс», сумма крупно, описание лимитов, кнопка монеты, строка комиссии, ошибка. Код — с 08.12 (GOAL-7 Q2).

**Оси (как в Figma «🟡 Input amount»):** State Default · Focus · Error · Disabled · Hover · Skeleton · Filled. Свойства: Label, Value, Description, Balance, Info icon, Show balance, Message, Show currency, Show fee, Fee, Receive.

**Правила суммы:** комиссия и «К получению» видны до подтверждения (Show fee). Точность — по монете: лишние знаки не вводятся, вставка длиннее точности — ошибка, а не молчаливая обрезка. «Макс» = баланс − комиссия − резерв сети, вниз по точности; комиссия в другом активе из суммы не вычитается. Ошибка называет число: «Минимум — 10 USDT», «Максимум за операцию — 10 000 USDT», «Недостаточно средств: нужно 1 251.00 USDT с комиссией». Введённое значение в ошибке остаётся `text/primary`.

**Проверка на месте:** `rules` — `{ decimals, min, max, balance, fee, feeSameAsset, feeMode, reserve, ticker }` (функция `amountCheck`, расчёт в целых единицах, без плавающей точки). `feeMode`: `on-top` — комиссия сверх суммы (по умолчанию), `inside` — комиссия из суммы. Без `rules` состояние и текст задаёт продукт: `state="error"` + `message`.

**Доступность:** подпись связана с полем; описание, строка комиссии и ошибка — `aria-describedby`; ошибка — `role=alert`, `aria-invalid`; ошибка различается текстом, не только цветом. Клавиатура цифровая с разделителем (`inputmode=decimal`).

**Код:** React `InputAmount`, Vue `DsInputAmount`; помощники `amountParse`, `amountCheck`, `amountMax`, `amountFormat`. Выбор монеты — `onCurrency` открывает `Menu` (Compact — `Sheet`) продукта.

Классы: `emcd-input-amount [emcd-input-amount--{error|disabled|focus|skeleton}]`, `emcd-input-amount__header`, `emcd-input-amount__label`, `emcd-input-amount__label-text`, `emcd-input-amount__info`, `emcd-input-amount__balance`, `emcd-input-amount__balance-value`, `emcd-input-amount__row`, `emcd-input-amount__amount`, `emcd-input-amount__value`, `emcd-input-amount__description`, `emcd-input-amount__currency`, `emcd-input-amount__fee`, `emcd-input-amount__fee-text`, `emcd-input-amount__receive`, `emcd-input-amount__message`.

**Тексты ошибок (08.12, E-570):** по умолчанию нейтральные, без обращения («Сумма должна быть больше нуля», «Сумма — только число»); словарь продукта — `rules.texts` (`zero`, `format`, `precision`, `min`, `max`, `fee`, `balance`, `balanceWithFee`, `feeBalance`, `rules`; строка с `{value}` или функция). **Отправка операции:** помощники `submitGuard` (двойное нажатие — одна отправка) и `createOperation` (один ключ идемпотентности на операцию, «принято» — ожидание, а не успех; ответ не пришёл — проверка статуса или повтор с тем же ключом) — `docs/patterns.md` §6.13.
