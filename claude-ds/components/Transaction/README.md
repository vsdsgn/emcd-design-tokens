# Transaction

Строка операции в истории: вывод, пополнение, начисление, обмен. Нажимается целиком — открывает детали.

**Content (03.12, как в Figma; только Compact — App, mobile web):** `content="accrual"` — начисление майнинга: тип («PPLNS начисление») / дата · «+сумма тикер» / «≈ $»; `content="payout"` — выплата: получатель («Кошелек EMCD») / дата · сумма без знака / Link S «В Explorer ↗» (`explorerHref`, `explorerLabel`; ссылка — отдельная цель; строка со ссылкой — обычный контейнер без role и tabindex, детали открывает название как Link `.emcd-tx__details` (`href` → `<a>`, только `onClick` → `<button>`); только `onExplorer` без `explorerHref` — ссылка `<button>`; вложенных интерактивных нет, 03.12); `content="wallet"` — строка операции кошелька ниже. У Accrual / Payout иконки и Status нет по умолчанию (`showLeading` — монета Coin 40). Без `content` — прежний вид (Wallet); умолчание `accrual` — в следующем major (NM-12). Детали — Sheet из Key-value row по нажатию на строку. На Web — Table row.

**Оси Wallet (как в Figma «🟡 Transaction», Content=Wallet):** Type Withdrawal · Deposit · Reward · Exchange × Status Completed · Pending · Failed × State Default · Hover · Pressed (36 вариантов; база `_List row`, Size M, высота 64).

**Когда какой:** Withdrawal — вывод (стрелка вверх); Deposit — пополнение (стрелка вниз); Reward — начисление за майнинг (молния); Exchange — обмен (две стрелки). Completed (19.11) — Status не показываем: справа сумма и фиат «≈ $…» (`fiat`), как в App «История»; Status — только у незавершённых: Pending — «В обработке» (warning); Failed — «Отклонено» (danger).

**Когда нет:** Web — Table row (сумма текстом в Table cell, §0.4; раскрытие строки на месте в Web App — расхождение §0 п.8); детали операции — Sheet из Key-value row по нажатию на строку, не раскрытие.

**Правила:** Leading — плашка `status-neutral-subtle` с иконкой типа; Label — действие и монета («Вывод BTC», «Обмен BTC → USDT»), одна строка; Description — дата; Trailing — Amount S со знаком: у Completed с фиатом, у Pending / Failed — без фиата + Status S. Знак: «−» у вывода, «+» у пополнения и начислений; у Failed и у обмена — без знака (баланс не растёт и не убывает). Не делаем: статус только цветом, отдельную кнопку «Подробнее» — нажимается вся строка.

**Состояния:** Hover / Pressed — слой `state-layer` 6 % / 10 %; Status — данные операции, не состояние строки.

**Layout (01.12):** `layout="row"` — строка списка (Web, история; по умолчанию); `layout="card"` — карточка App, как legacy `txn-card-history`: сверху дата (`date`) и Badge S статуса, посередине монета (Coin M 24, `coin`), название (`asset`) и сумма со знаком (`value`, `ticker`), снизу название операции (`label`). Подложка `surface/level-2`, `radius/control`, поля 16, зазор 12; Hover / Pressed — слой 6 % / 10 %. В Light `surface/level-2` совпадает с L0 — карточки кладём на поверхность L1.

**Доступность:** строка — `<button>` (или `<a>`) целиком (Payout со ссылкой — цель деталей название); статус — точкой и словом.

Классы: карточка — `emcd-tx-card`, `__top`, `__date`, `__main`, `__asset`, `__amount`, `__value`, `__ticker`, `__title`; строка — `emcd-list-item emcd-list-item--m emcd-list-item--interactive emcd-tx emcd-tx--{withdrawal|deposit|reward|exchange} emcd-tx--{completed|pending|failed}`; майнинг — `emcd-tx emcd-tx--{accrual|payout}`, ссылка `emcd-tx__explorer`; плашка `emcd-tx__icon`; в Trailing — Amount и Status.
