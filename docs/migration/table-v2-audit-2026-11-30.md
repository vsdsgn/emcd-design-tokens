# Таблица «Компоненты prod → DS 2.0 · v2» — построчная сверка 30.11 (L-049)

Принцип: Стало = тот же компонент по смыслу, в том же состоянии, с тем же содержимым (тексты, иконки / монеты, бейджи, число пунктов), что в Было. Если в DS 2.0 нет равного — пишем «нет в DS 2.0: …» и это строка-задача, а не подмена другим компонентом.

| № | Было (legacy) | Сейчас в Стало | Нужно |
|---|---|---|---|
| 07 | Sidebar item «Кошелек» + бейдж «0% Fee» | Nav item (Sidebar mining) | `_Sidebar nav item`: Label «Кошелек», Badge On, Badge text «0% Fee», иконка icon/nav wallet |
| 14 | input L: подпись «Получи», значение «0», «USDT», helper | Input L «Сумма 0.00», без helper | Input L: те же тексты, unit USDT, Show helper On с тем же текстом |
| 15 | Selector small «USDT» с монетой и шевроном | Button Secondary «USDT» без монеты | Button Secondary M: Icon left = монета USDT (Avatar Coin / symbol), Icon right = chevron-down |
| 17 | Dropdown item: монета Bitcoin + «BTC» второй строкой | Menu item «+ Bitcoin» | Menu item с ведущей монетой и описанием «BTC» (если у Menu item нет описания — List item Type=Option) |
| 21 | List (App): USDC + «USD Coin», справа бейдж «До 10%» | List item с суммой справа | List item: тексты USDC / USD Coin, Trailing — Badge «До 10%» вместо суммы |
| 32 | notification: одна кнопка «Main button» | Toast Card с двумя действиями | Toast Card Success: одно действие (Primary), тексты как в legacy |
| 34 | Stepper Horizontal: номера в кружках + линии | Step progress (сегменты) | ряд Step (Step symbol Numbered) · Step trail · Step …, 5 шагов, 1-й текущий |
| 36 | .field.right Type=Icon (иконка в поле) | Input целиком без иконки | Input M c Trailing-иконкой (видна), подпись как в legacy |
| 38 | Coinhold list item: заголовок, описание, Toggle On справа | List item с суммой | List item: тексты как в legacy, Trailing — Toggle On |
| 39 | tabs / fix, 4 вкладки (Ото, Тех, …) | Tabs 5 вкладок с бейджем | Tabs M ровно 4 вкладки, те же подписи, без бейджа |
| 40 | sidebar (legacy) | Sidebar Layout=Sidebar (майнинг) | Sidebar Layout=Full |
| 41 | navigation bar App: статус-бар, крупный заголовок «Header», иконка «?» | Top bar App Root (аккаунт / монета / +) | Page header Size=Compact (заголовок «Header», действие — Icon button «?»), над ним OS status bar |
| 42 | tabbar (App, старый) | непонятный «Tab bar» с 5 фиолетовыми пунктами | Tab bar (новый набор) Selected=Home |
| 45 | cell: «Майнинг» + подпись | Table cell с текстом «overflowGuide» | Table cell: те же тексты |
| 51 | DateRange.Panel: два месяца + пресеты | Date range panel: один месяц | если в DS нет двух месяцев — Стало как есть + в «Что изменилось»: «в DS 2.0 один месяц — нужен вариант с двумя (задача)» |
| 52 | bar widget: сумма + горизонтальный stacked-бар + легенда | Chart card со столбиками | ближайшее: Chart card с Chart plot Type=Stacked (горизонтальная полоса) + Legend; если нет — «нет в DS 2.0: виджет суммы со stacked-полосой (задача)» |
| 60 | txn-card-history: карточка (дата, статус «В обработке», Tether +16 USDT, подпись) | Transaction строкой | Transaction внутри Card (Level 2) с теми же текстами и статусом; в «Что изменилось» — «карточка → строка в Card» |
| 61 | Success screen: полноэкранный зелёный | Status screen модальный | если нет полноэкранного варианта — «нет в DS 2.0: полноэкранный экран результата (задача)» |
| 77 | ic-emcd-icon mining (не видно) | icon/nav mining (не видно) | показать на светлой ячейке или Active-вариант, чтобы было видно обе |

Остальные строки — совпадают по компоненту, состоянию и содержимому (проверено скриншотами 30.11).

## Результат после исправления (проверено мной построчно, скриншоты 30.11)
- Совпадают: 14, 15, 17, 21, 32, 34, 36, 38, 39, 42, 45, 60, 77; 40 — пункты бизнес-сайдбара повторены в экземпляре Sidebar Full (отличия — задачи тюнинга: третья группа, растяжка по высоте).
- 41 — Page header Compact: кнопка «?» встаёт под заголовком, а не справа (раскладка компонента) — задача.
- Строки-задачи «нет в DS 2.0»: 07 (`_Sidebar nav item` служебный, не публикуется — показан внутри Sidebar Full), 51 (два месяца), 52 (виджет суммы со stacked-полосой), 61 (полноэкранный экран результата).
