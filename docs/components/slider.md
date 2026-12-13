# Slider — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/slider.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Slider`. Status: draft. Level: molecule.
- Figma: Components, страница «Slider» (`367:192`), набор `107:1423`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Слайдер: Type=Single — значение из шкалы шагов (3 / 5 / 10: плечо, срок, доля реинвеста); Type=Range — диапазон «от–до» на непрерывной шкале, два ползунка, заливка между ними (фильтры: комиссия, хешрейт; вернули 23.11 по B2B Coins).
- Когда использовать: выбор значения или диапазона, когда важна наглядность шкалы и точность ±шаг; диапазон в фильтрах Side panel / Sheet — вместе с полями «от / до» или вместо них.
- Когда нет: точное число (сумма, адрес) — Input / Input amount; 2–4 варианта — Segmented.
- Правило выбора варианта:
  - Type: Single — одно значение из шкалы шагов (плечо, срок, доля реинвеста); Range — диапазон «от–до», два ползунка (фильтры: комиссия, хешрейт).
  - Steps: 3 / 5 / 10 — шкала с шагами (промежуточные числа шагов — тем же устройством); Continuous — непрерывная шкала.
  - Labels: On — подписи шагов под дорожкой, когда значения шагов нужно видеть; Off — значение только в строке «подпись — значение».
  - Info icon — по умолчанию Off (ⓘ — исключение, 04.12): включать, только когда шкалу без пояснения не понять
  - Size: M — дорожка 18 с точками шагов (legacy base slider, Web); S — дорожка 4, ползунок 12, без точек (legacy amount slider, App).
- Не делаем: точная сумма или адрес слайдером — Input / Input amount; больше 10 шагов на шкале; значение только положением ползунка, без числа

## 3. Anatomy
- Строка «подпись — значение» (`label row`): Label, Value, Info icon.
- Дорожка (`track`): фон `control/track`, заливка `control/checked` до ползунка, точки шагов (6, `size/dot/sm`; у S нет), ползунок `control/knob` с обводкой.
- Подписи шагов (`step labels`) — при Labels = On.
- Описание (`description`) — Show description.
- Слои с токенами: `label row`, `label`, `label text`, `value`, `bg`, `fill`, `step`, `thumb`, `step label`, `description`, `thumb · start`, `thumb · end`.
- Вложено: иконки ×56.
- Служебные слои (вариантов из 56): кольцо фокуса 56 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · Disabled · Hover · Pressed. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Single · Range | Single |
| Steps | 3 · 5 · 10 · Continuous | 3 |
| Labels | On · Off | On |
| State | Default · Disabled · Hover · Pressed | Default |
| Size | S · M | M |

Матрица: 56 из 128.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Плечо» | 56 из 56 |
| Value | текст | «x3» | 56 из 56 |
| Description | текст | «Чем выше плечо, тем выше риск ликвидации» | 56 из 56 |
| Show label | булево | вкл | 56 из 56 |
| Show description | булево | вкл | 56 из 56 |
| Info icon | булево | выкл | 56 из 56 |
| Focus ring | булево | выкл | 56 из 56 · служебное |

## 6. Content / slots
- Подпись — одна строка, «…» (FILL, `maxLines` 1); значение — в той же строке справа, одна строка, не усекается, по локали (разделители, единицы) (03.12)
- Подписи шагов — число или одно слово, одна строка: длинные не помещаются под точкой шага
- Описание — до 2 строк, дальше «…»
- min ширины — `size/field/min`
- RTL: шкала зеркалится (минимум справа), ←/→ следуют направлению; цифры не зеркалятся.

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Ползунок следует за пальцем без задержки; при отпускании «примагничивается» к ближайшему шагу за `motion/duration/feedback`.
- Хаптик `haptic/selection` на каждом шаге (App).
- ←/→ — шаг, Home / End — края шкалы.

## 9. Accessibility
- role=slider, aria-valuemin / max / now / valuetext; у Range два ползунка с именами «от» / «до»; ←/→ — шаг, Home / End — края. Нажатие на дорожку выбирает ближайший доступный шаг. У Range меняется ближайшая граница, порядок границ сохраняется.

## 10. Tokens
- `корень`: интервал `space/16`; мин. ширина `size/field/min`.
- `label row`: интервал `space/8`.
- `label`: интервал `space/4`.
- `label text`: заливка / цвет `text/disabled`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `value`: заливка / цвет `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `bg`: заливка / цвет `control/track`, `control/track-disabled`; высота `size/track/sm`; радиус `radius/chip`.
- `fill`: заливка / цвет `control/checked`, `control/knob-disabled`; высота `size/track/sm`; радиус `radius/chip`.
- `step`: заливка / цвет `control/knob-disabled`, `icon/on-accent`, `icon/tertiary`; высота `size/dot/sm`; ширина `size/dot/sm`.
- `thumb`: заливка / цвет `control/knob`, `control/knob-disabled`; высота `icon/size/2xs`; обводка `control/checked`; ширина `icon/size/2xs`.
- `step label`: заливка / цвет `text/disabled`, `text/tertiary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `description`: заливка / цвет `text/disabled`, `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `thumb · start`: заливка / цвет `control/knob`, `control/knob-disabled`; высота `icon/size/2xs`; обводка `control/checked`; ширина `icon/size/2xs`.
- `thumb · end`: заливка / цвет `control/knob`, `control/knob-disabled`; высота `icon/size/2xs`; обводка `control/checked`; ширина `icon/size/2xs`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/chip`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · fine`: видимость `touch/is-fine` · `hit area · coarse`: видимость `touch/is-coarse` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`.
- Min / max корня: minWidth 160 size/field/min.
- Значений без переменной: 292 (напр. `(root):w=343`, `track:h=18`, `thumb:sw=3`, `thumb:w=18`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Slider`, вариантов 56 из 128; оси: Type, Steps, Labels, State, Size.
- Борда: «Slider — борда · шаблон v3», разделов 12.
- Описание: 1553 знаков, разделы: Status: Level: Слайдер: Движение: A11y: Когда использовать: Когда нет: Хаптик: Поиск: Legacy: 01. Size (01.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Slider`), Vue `packages/vue/src/DsSlider.vue`, CSS `claude-ds/components/Slider/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSlider>`; Flutter: `DsSlider`.
- Props: `type`: single | range; `steps`: 3 | 5 | 10 | continuous; `labels`: boolean; `size`: s | m; `label`: string или слот; `value`: string или слот; `description`: string или слот; `showLabel`: boolean = true; `showDescription`: boolean = true; `infoIcon`: boolean = false; `disabled`: boolean.
- Состояния (Default, Disabled, Hover, Pressed): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:
  - MATRIX: 56 из 128
  - AXES: `Labels` — булева ось (On | Off)
  - RAW: `track:h=18`, `thumb:sw=3`, `thumb:w=18`, `thumb:h=18` и ещё 2
  - SERVICE: нет безопасного поля

## 15. Migration
- Legacy: base slider (var, with num, label, description, value in label, info icon) (DS Web)
