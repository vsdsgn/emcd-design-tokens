# Selection group — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/selection-group.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Selection group`. Status: beta. Level: molecule.
- Figma: Components, страница «Selection group» (`1012:2`), набор `631:1256`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Checkbox group», уровень — молекула. Собран из вложенных Checkbox (по 3 в каждом варианте); подписи вариантов, Status, Tone и служебные слои — свойства вложенных Checkbox.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Группа выбора: подпись группы, варианты (Checkbox, Radio или Toggle), под ними подсказка или ошибка. 22.11: Checkbox group, Radio group и Toggle group слиты.
- Когда использовать: 2–7 независимых вариантов одной темы на виду (фильтры, подписки, согласия).
- Когда нет: 8 и больше вариантов — Multiselect; варианты с пояснением — Radio card; режим или вид — Segmented.
- Правило выбора варианта:
  - Type: Checkbox — несколько независимых вариантов; Radio — один из нескольких; Toggle — настройки, применяются сразу (только Vertical, без Error).
  - Show label = Off — только при заголовке группы снаружи (секция, карточка), связь `aria-labelledby` (решение 2026-11-15).
  - Direction: Vertical — по умолчанию; Horizontal — только 2–3 коротких варианта.
  - Size: S | M (по умолчанию) — как у Checkbox; в группе один размер и одно положение контрола.
  - State: Default; Error — группа не прошла проверку; Disabled — вся группа неактивна, причина — в подсказке.
  - Show label — включено: подпись группы обязательна и формулирует вопрос или тему.
  - Show helper — подсказка или ошибка под группой; в Error — текст ошибки, в Disabled — причина.
- Не делаем: группа без подписи; разные размеры или положение контрола в одной группе; Horizontal для длинных подписей или больше 3 вариантов.

## 3. Anatomy
- Корень: колонка `label` → `items` → `helper`; max-width `size/field/max` (480).
- `label` — подпись группы (`type/label/md`); `items` — вложенные Checkbox в колонку или рядами (Horizontal: варианты уходят на следующий ряд, max-width `size/field/max`); `helper` — подсказка или ошибка (`type/label/sm`).
- Зазоры — токены `space/*`: корень `space/8` / `space/12`, `items` — `space/8`…`space/24`. Значения описания (M 8 / 12 / 24, S 6 / 8 / 16) с набором не совпадали — описание исправлено 2026-11-16.
- Служебных слоёв у набора нет: кольцо фокуса, зоны нажатия и безопасное поле — у вложенных Checkbox.
- Вложено: `Checkbox` ×36, `Radio` ×36, `Toggle` ×12.
- Служебные слои (вариантов из 28): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет своей: состояния наведения и нажатия — у вложенных Checkbox (Контрол выбора: слой `state/layer` на глифе, выбранное — `control/checked`).
- Default — подпись `text/primary`, подсказка `text/secondary`.
- Error — подсказка `text/danger`, у вариантов Tone = Danger (красная обводка коробочек).
- Disabled — подпись, варианты и подсказка `text/disabled`, вложенные Checkbox в Disabled.
- Hover / Pressed / фокус — у отдельного варианта, не у группы. Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Checkbox · Radio · Toggle | Checkbox |
| Direction | Vertical · Horizontal | Vertical |
| Size | S · M | M |
| State | Default · Error · Disabled | Default |

Матрица: 28 из 36.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Show label | булево | вкл | 28 из 28 |
| Show helper | булево | вкл | 28 из 28 |
| Label | текст | «Уведомления» | 28 из 28 |
| Helper | текст | «Можно выбрать несколько» | 28 из 28 |

- Свойства набора: Show label, Show helper, Label, Helper. Подписи вариантов, Status и Tone — у вложенных Checkbox.

## 6. Content / slots
- Label — тема или вопрос группы; Helper — подсказка, в Error — текст ошибки, в Disabled — причина.
- Длинный текст: подпись — одна строка, подсказка — до 2 строк (`maxLines` 2), дальше «…» (03.12); ширина группы ≤ 480; варианты в Horizontal уходят на следующий ряд (раскладка, не текст). Подписи вариантов — одна строка, «…» (как у Checkbox, Radio, Toggle).
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.
- Языки (de, ar, hi, th, ja, kk): подпись группы и подписи вариантов — одна строка, подсказка — до 2 строк, дальше «…» (03.12).
- Текст 200 %: те же пределы — подпись группы и подписи вариантов одна строка, подсказка 2, дальше «…»; Horizontal — варианты рядами в пределах 480.

## 7. Events
- `change` у каждого варианта (Checkbox); значение группы — набор отмеченных. У Disabled событий нет.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0. Отклик — у вложенных Checkbox.
- Ошибка показывается под группой вместо подсказки; варианты независимы, выбор одного не меняет другие.

## 9. Accessibility
- `fieldset` с `legend` (или `role="group"` с `aria-labelledby`); подсказка и ошибка — `aria-describedby`, ошибка — `aria-invalid` на группе.
- Disabled — `aria-disabled` у каждого варианта.
- Клавиатура: Tab — по вариантам, Пробел переключает (как Checkbox).
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`. Слои — во вложенных Checkbox.

## 10. Tokens
- `корень`: интервал `space/12`, `space/8`; maxw `size/field/max`.
- `label`: заливка / цвет `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `items`: gap2 `space/16`, `space/24`; интервал `space/12`, `space/16`, `space/24`, `space/8`; maxw `size/field/max`.
- `Checkbox`: maxw `size/field/max`.
- `helper`: заливка / цвет `text/danger`, `text/disabled`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `Radio`: maxw `size/field/max`.
- `Toggle`: maxw `size/field/max`.
- Min / max корня: maxWidth 480 size/field/max.
- Значений без переменной: 16 (напр. `(root):w=258`, `(root):w=295`, `(root):w=149`, `(root):w=171`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Selection group`, вариантов 28 из 36; оси: Type, Direction, Size, State.
- Борда: «Selection group — борда · шаблон v3», разделов 11.
- Описание: 1607 знаков, разделы: Status: Level: Type: Type=Checkbox: • Direction: • Error — • M: Когда использовать: Когда нет: Правила: A11y: Show label = Off —

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsSelectionGroup>`; Flutter: `DsSelectionGroup`.
- Props: `type`: checkbox | radio | toggle; `direction`: vertical | horizontal; `size`: s | m; `showLabel`: boolean = true; `showHelper`: boolean = true; `label`: string или слот; `helper`: string или слот; `error`: boolean; `disabled`: boolean.
- Состояния (Default, Error, Disabled): `error`, `disabled` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — только реестр: maxWidth текстового слоя числом (label 436, helper 436).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; длинный текст и языки — только в подписи группы и подсказке, подписи вариантов не проверялись; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- Legacy-группы нет (DS Web / App); варианты — Checkbox (DS Web `baseCheckbox with text`); подпись и ошибка группы — по образцу DS App `Radiogroup`.
