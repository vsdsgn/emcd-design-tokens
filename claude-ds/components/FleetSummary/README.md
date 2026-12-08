# Fleet summary

Сводка парка — перенос 1:1 по составу Мониторинга «Главная», блок «Данные организации» (карточки «Устройства» и «Мощность»), и WL B2B «Analytics → Mining» (карточка «Hashrates», 03.12). 🟠 draft: в макеты не брать.

**Type:** Statuses — три числа (Всего · Активные · Ожидание) + Status bar (подпись, дорожка 16, легенда Marker Bar + подпись + число) · Capacity — три числа с единицей (Общая · Используемая · Остаток, kW `text-tertiary`) + подпись «Мощность», полоса занятости 16 (`control-track`, занято `data-5`, `radius-xs`) и легенда «Используемая / Остаток» с «i» · Hashrate (03.12) — заголовок «Хешрейт» (Label/LG `text-primary`), три числа (Средний / Текущий хешрейт TH/s · Реджекты %) + Status bar «Воркеры» из трёх статусов (Отключенные · Нестабильные · Активные), зазор карточки 20.

**Числа:** подпись Label/MD `text-tertiary`, значение и единица Heading/LG (07.12, E-140: 24 на Web, как legacy Мониторинг; Heading/XL на Large давал 32 и «24.14 TH/s» не умещалось в ячейку 156), зазор 8; три в ряд на равной ширине, зазор 16. Карточка `surface-level-1` + `border-subtle`, `radius-md`, поля 20, зазор 40.

**Когда нет:** Числа без полосы — Stat strip; итог под таблицей — Table summary bar; 2–3 статуса плитками с переходом к списку (основной майнинг) — Status summary.

**Код:** React `FleetSummary` (`type` = statuses | capacity | hashrate, `title` (03.12, только добавлено), `metrics: [{ label, value, unit }]`, `caption` + `segments` — как у StatusBar, `capacity: { caption, used, total, usedLabel, restLabel, usedInfo, restInfo }`), Vue `DsFleetSummary`.

Классы: `emcd-fleet` (`data-type`), `__title`, `__metrics`, `__metric`, `__label`, `__value`, `__unit`, `__capacity`, `__caption`, `__track`, `__used`, `__legend`, `__item`, `__item-label`, `__info`.

**Перегрузка и состояния данных (08.12, GOAL-7 Q2; E-485):** занятость больше предела (`used > total`; только по данным — свойства `state="overload"` нет, E-552) — шкала равна факту: до предела `data/5`, сверх предела `status/danger/solid`; Badge «Перегрузка 110 %» в строке подписи, в легенде «Превышение» вместо «Остатка» (ит. 2, как в Figma: число превышения — третья метрика продукта, `title` пункта и имя дорожки для читалки). Предел 0 или неизвестен — «Нет данных», не «0 %». `state="no-data"` — числа «—» без единицы, пустая дорожка, «Нет данных» (Label/SM) на месте легенды; `state="stale"` — числа `text/secondary`, давность один раз — в строке подписи полосы. Оба состояния — у всех `type` и `layout`, высота карточки = Default (ит. 2, E-543): легенда под «Нет данных» остаётся невидимой подложкой (`emcd-fleet__foot`, `emcd-fleet__legend--ghost`) и держит высоту при переносе пунктов. Классы: `emcd-fleet--overload`, `emcd-fleet__over`, `emcd-fleet__caption--row`, `emcd-fleet--no-data`, `emcd-fleet--stale`, `emcd-fleet__no-data`.
