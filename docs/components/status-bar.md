# Status bar — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/status-bar.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Status bar`. Status: draft. Level: molecule.
- Figma: Components, страница «Status bar» (`2385:2`), набор `3379:399`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Полоса статусов парка: подпись, дорожка из сегментов по статусам (Danger → Warning → Success → Neutral, ширина — доля, минимум 8; дорожка — слот Track, ширины задаются на экземпляре) и легенда «Status + число». Новый набор 21.11 (Мониторинг «Главная», B2B Analytics «Workers»). State (08.12): Default; No data — пустая дорожка status/neutral/subtle, легенды нет, «Нет данных» (не нули); Stale — дорожка приглушена, значения text/secondary, часы и давность (Updated).
- Когда использовать: сводка парка устройств / воркеров по статусам на дашборде; счётчики статусов у таблицы (только легенда).
- Когда нет: одна доля «занято / всего» — Progress; 2–3 статуса крупными числами с переходом — Status summary; динамика — Chart card.
- Правило выбора варианта:
  - порядок сегментов фиксирован: Danger → Warning → Success → Neutral
  - сегмент Danger и его маркер в легенде используют диагональную штриховку
  - статус с известным нулём — сегмента в дорожке нет, в легенде «0» (ноль — значение); значение не пришло — «—» (08.12, E-499; E-158 пересмотрена)
  - Show danger / warning / success / neutral = Off — только если статуса нет в продукте: сегмент и пункт легенды скрываются вместе

## 3. Anatomy
- Слои с токенами: `caption`, `Track`, `segment · Danger`, `segment · Warning`, `segment · Success`, `segment · Neutral`, `legend`, `item · Danger`, `marker`, `label`, `value`, `item · Warning`, `item · Success`, `item · Neutral`, `segment · empty`, `no data`, `caption row`, `stale`, `updated`.
- Вложено: `Marker` ×12, иконки ×1.
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · No data · Stale. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| State | Default · No data · Stale | Default |

Матрица полная: 3 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Caption | текст | «Статусы активных устройств» | 3 из 3 |
| Show caption | булево | вкл | 3 из 3 |
| Show legend | булево | вкл | 2 из 3 |
| Danger value | текст | «1 000» | 3 из 3 |
| Show danger | булево | вкл | 3 из 3 |
| Warning value | текст | «3 000» | 3 из 3 |
| Show warning | булево | вкл | 3 из 3 |
| Success value | текст | «16 500» | 3 из 3 |
| Show success | булево | вкл | 3 из 3 |
| Neutral value | текст | «61» | 3 из 3 |
| Show neutral | булево | вкл | 3 из 3 |
| Track | слот | — | 3 из 3 |
| Danger label | текст | «Сбой» | 3 из 3 |
| Warning label | текст | «Риск» | 3 из 3 |
| Success label | текст | «Норма» | 3 из 3 |
| Neutral label | текст | «Выкл» | 3 из 3 |
| Updated | текст | «5 мин назад» | 1 из 3 |

## 6. Content / slots
- Подпись — одна строка, «…» (03.12)
- Подпись пункта легенды — одна строка, не шире 120, дальше «…»; полное имя — во всплывающей подсказке (title) пункта (07.12, E-146; Figma после E-136; код — под `emcd-fit`, NM-08)
- Значения легенды — числа, одна строка, не усекаются, min-width 24; больше 5 цифр — продукт сокращает до K («32.6K») до передачи, в коде DS сокращения нет (E-159)
- min ширины — `size/card/min` 280
- Языки (de, ar, hi, th, ja, kk): подписи легенды — до 120, «…»; числа целиком; легенда переносится на следующий ряд
- RTL: порядок сегментов и пунктов легенды зеркалится (Danger справа), маркер — перед подписью по направлению текста; цифры не зеркалятся

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- дорожка — role=img с текстом всех статусов; легенда — текст, не только цвет.

## 10. Tokens
- `корень`: интервал `space/12`; мин. ширина `size/card/min`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Track`: интервал `space/4`; прозрачность `chart/opacity/inactive`.
- `segment · Danger`: заливка / цвет `status/danger/solid`; радиус `radius/xs`.
- `segment · Warning`: заливка / цвет `status/warning/solid`; радиус `radius/xs`.
- `segment · Success`: заливка / цвет `status/success/solid`; радиус `radius/xs`.
- `segment · Neutral`: заливка / цвет `status/neutral/solid`; радиус `radius/xs`.
- `legend`: gap2 `space/4`; интервал `space/24`.
- `item · Danger`: интервал `space/6`.
- `marker`: высота `size/dot/md`; ширина `size/dot/md`.
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `value`: заливка / цвет `text/primary`, `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `item · Warning`: интервал `space/6`.
- `item · Success`: интервал `space/6`.
- `item · Neutral`: интервал `space/6`.
- `segment · empty`: заливка / цвет `status/neutral/subtle`; радиус `radius/xs`.
- `no data`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `caption row`: интервал `space/8`.
- `stale`: интервал `space/4`.
- `updated`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 3 (напр. `(root):w=480`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Status bar`, вариантов 3 из 3; оси: State.
- Борда: «Status bar — борда · шаблон v3», разделов 9.
- Описание: 1636 знаков, разделы: Status: Level: Полоса статусов парка: Когда использовать: Когда нет: Правила: A11y: State (08.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`StatusBar`), Vue `packages/vue/src/DsStatusBar.vue`, CSS `claude-ds/components/StatusBar/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsStatusBar>`; Flutter: `DsStatusBar`.
- Props: `caption`: строка или слот; `showCaption`: boolean = true; `showLegend`: boolean = true; `segments`: [{ tone: danger | warning | success | neutral, label, count, value }] — вместо свойств Figma «Danger label», «Danger value», «Show danger» и т. д.: сегмент дорожки — при count > 0, пункт легенды — у каждого статуса, значение `value` или count: известный ноль — «0», count не задан — «—» (08.12, E-499; E-158 пересмотрена); статуса нет в продукте — не передавать; `state`: default | no-data | stale; `updated`: давность для stale; `noDataText` = «Нет данных».
- Состояния (Default, No data, Stale): No data, Stale — значения prop `state` (08.12, GOAL-7 Q2); No data: «Нет данных» (Label/SM) на месте легенды, высота = Default и при переносе пунктов (ит. 2, E-543).

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечаний по манифесту нет.

## 15. Migration
- Legacy: Мониторинг «Статусы активных устройств», B2B «Workers» (полоса + легенда).
