# Status

Точка + подпись: состояние объекта (воркер, устройство, сервис, выплата) в строке таблицы, списке, шапке.

**Оси (как в Figma «🟡 Status»):** Size S · M × Tone Success · Warning · Danger · Info · Neutral; свойства Label, Show label.

**Когда какой:** Success — работает; Warning — нестабилен, требует внимания; Danger — не работает; Info — в процессе; Neutral — выключен, нет данных. S — таблицы; M — карточки и шапки. Show label = off — только в ячейках под заголовком «Статус» и в легенде графика.

**Когда нет:** Метка-свойство или промо — Badge; сообщение — Suggest / Toast.

**Правила:** состояние, которое обновляется само (online / offline); смена тона — смена данных.

**Состояния:** нет, неинтерактивен.

**Доступность:** статус — словом, не только цветом; без подписи — `role="img"` и `aria-label`.

Классы: `emcd-status [emcd-status--m] [emcd-status--{warning|danger|info|neutral}]`; внутри `emcd-status__dot` (6 у S и M), `emcd-status__label` (Medium). Точка статуса для Tab и Chip — `emcd-dot [emcd-dot--{warning|danger|info|neutral}]`.

**Доступное имя (08.12, E-489):** `showLabel=false` — только со строкой `label` или `aria-label`; без имени точка скрыта от читалки (`aria-hidden`), в разработке — предупреждение. Общие классы семантики данных: `emcd-sr-only` (текст только для читалки), `emcd-data-age` (часы и давность у состояния Stale).

**Без подписи (08.12, E-500):** `showLabel={false}` — название статуса уходит в `aria-label` и в `title`: точка различается не только цветом.
