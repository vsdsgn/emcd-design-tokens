# Status bar (draft)

Полоса статусов парка: подпись, дорожка из сегментов по статусам и легенда «маркер + подпись + число». 02.12 — вид как в Мониторинге 1:1: подпись Label/MD, дорожка 16 (`radius/xs`), легенда — Marker Bar M + Label/SM `text/tertiary` + число Body/SM. Мониторинг «Главная» (статусы активных устройств), B2B Analytics «Workers».

- Когда нет: один показатель «занято / всего» — Progress; 2–3 статуса крупными числами с переходом — Status summary; динамика — Chart card.
- Подпись пункта легенды — одна строка, не шире 120, «…» (под `emcd-fit`, NM-08); число — min-width 24, не усекается (07.12, E-146, как Figma).
- Правила: порядок Danger → Warning → Success → Neutral; ширина сегмента — доля (минимум 8); статус с нулём — сегмента нет, пункт легенды остаётся «—».
- A11y: дорожка — `role="img"` с текстом всех статусов; легенда — текст (не только цвет).

```jsx
<StatusBar caption="Статусы активных устройств" segments={[
  { tone: 'danger', label: 'Сбой', count: 1000, value: '1 000' },
  { tone: 'warning', label: 'Риск', count: 3000, value: '3 000' },
  { tone: 'success', label: 'Норма', count: 16500, value: '16 500' },
  { tone: 'neutral', label: 'Выкл', count: 61 },
]} />
```

**Состояния данных (08.12, GOAL-7 Q2; E-499):** известный ноль (`count: 0`) — сегмента нет, в легенде «0»; значение не пришло (`count` не задан) — «—». `state="no-data"` — пустая дорожка и «Нет данных» (Label/SM) на месте легенды: высота = Default, легенда остаётся невидимой подложкой (`emcd-status-bar__foot`, `emcd-status-bar__legend--ghost`; ит. 2, E-543); `state="stale"` — дорожка приглушена, в строке подписи часы и давность (`updated`). Классы: `emcd-status-bar--no-data`, `emcd-status-bar--stale`, `emcd-status-bar__no-data`, `emcd-status-bar__caption-text`.

**Не только цвет (08.12, E-500):** у каждого сегмента дорожки — `title` «подпись значение».
