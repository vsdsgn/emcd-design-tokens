# Address

Адрес кошелька или хэш с копированием и QR: подпись, строка с адресом и двумя кнопками, статус «Адрес скопирован». Код — с 08.12 (GOAL-7 Q2).

**Оси (как в Figma «🟡 Address»):** Format Short · Full × State Default · Copied · Warning · Error. Свойства: Show QR, Message.

**Когда какой:** Short — в строках и таблицах: первые 6 и последние 6 символов, между ними «•••» (усечение только серединой; полный адрес остаётся для читалки). Full — везде, где адрес сверяют перед отправкой: целиком, моноширинным, без предела строк. Copied — 2 с после «Копировать». Warning — адрес другой сети, чем выбрана: текст называет обе сети («Адрес из другой сети: TRC20, выбрана ERC20»), показывается до отправки. Error — контрольная сумма не сошлась: продолжить нельзя.

**Проверка:** `network` (+ `networkLabel`) — выбранная сеть; формат адреса подсказывает семейство сети только для предупреждения. Контрольную сумму считает продукт — `verify(address, family)`; дизайн-система адрес не подтверждает (`addressCheck` без `verify` возвращает `checksum: 'unverified'`). Свой текст — `message`, своё состояние — `state`.

**Доступность:** кнопки с именами «Копировать адрес» и «Показать QR-код»; статус копирования — `role=status`; Error — `role=alert`; состояние различается значком и текстом, не только цветом.

**Код:** React `Address`, Vue `DsAddress`; помощники `addressShort`, `addressFamily`, `addressCheck`.

Классы: `emcd-address [emcd-address--full] [emcd-address--{warning|error}]`, `emcd-address__label`, `emcd-address__status`, `emcd-address__row`, `emcd-address__value`, `emcd-address__copy`, `emcd-address__qr`, `emcd-address__message`, `emcd-address__message-icon`, `emcd-address__message-text`.

**Копирование (08.12, E-548):** «Адрес скопирован» и галочка — только после успешной записи в буфер. Буфера обмена нет или запись отклонена — на месте подписи «Не удалось скопировать» (`copyFailedText`, `text/danger`, 2 с). Своё копирование: React `onCopy` вернул `false` или отклонённый Promise — неудача; Vue — то же у слушателя `@copy` при `copyToClipboard=false`. Класс: `emcd-address__status--failed`.
