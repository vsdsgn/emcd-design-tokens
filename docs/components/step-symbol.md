# Step symbol — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/step-symbol.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Step symbol`. Status: beta. Level: atom.
- Figma: Components, страница «Step symbol» (`1012:11`), набор `108:1416`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Кружок шага в Step: номер, иконка или точка в одном из трёх состояний.
- Когда использовать: только внутри Step — символ шага.
- Когда нет: отдельно в макете; счётчик — Badge Content=Number; статус — Status.
- Правило выбора варианта:
  - Type: Numbered — шаги по порядку (в State=Success вместо номера — галочка); Icon — шаг со смысловой иконкой; Bullet — шаги без номера. В одном ряду — один тип.
  - State: Default — шаг впереди; Current — текущий (ровно один); Success — пройден.
  - Number — номер шага, 1–2 цифры; есть только у Type=Numbered (в Success скрыт галочкой).
  - Bullet · Default — точка `border/strong` (было `border/default`, в Dark на L0 не видна; решение 2026-11-16).
- Не делаем: разные типы в одном ряду; два Current в ряду; символ вне Step; Number длиннее двух цифр.

## 3. Anatomy
- Корень — круг `size/media/sm` (24), `radius/chip`: Default — `status/neutral/subtle` + обводка `border/default` (`border/width/default`); Current — `control/checked`; Success — `status/success/solid`.
- `number` — цифра (`type/label/sm`, `font-weight/medium`): `text/secondary` в Default, `text/on-accent` в Current; в Success вместо цифры — галочка `text/on-accent`.
- Иконка (Icon; галочка у Numbered · Success) — по центру круга; `bullet` — точка без круга: `border/strong` / `control/checked` / `status/success/solid`.
- Вложено: иконки ×4.
- Служебные слои (вариантов из 9): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- Default — серый круг с обводкой (у Bullet — серая точка): шаг впереди.
- Current — заливка `control/checked`, содержимое `text/on-accent`: текущий шаг.
- Success — заливка `status/success/solid`: шаг пройден.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Numbered · Icon · Bullet | Numbered |
| State | Default · Current · Success | Default |

Матрица полная: 9 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Number | текст | «1» | 3 из 9 |
| Icon · swap | замена экземпляра | `icon/star` | 3 из 9 |

## 6. Content / slots
- Number — 1–2 цифры, одна строка (`maxLines` 1, 03.12); «99» вмещается в круг. Больше 99 шагов не бывает: длиннее не передавать.
- Цифры не переводятся: языки на символ не влияют.
- Текст 200 %: круг не меняет размер; число — одна строка, те же пределы («99» вмещается).
- RTL: содержимое круга не зеркалится; порядок шагов зеркалит Stepper.

## 7. Events
- Нет.

## 8. Behavior
- Статичен. Смену State задаёт Step.

## 9. Accessibility
- Декоративный: номер и состояние озвучивает Step («Шаг 2 из 4, текущий»).
- Иконка скрыта от читалки.

## 10. Tokens
- `корень`: заливка / цвет `control/checked`, `status/neutral/subtle`, `status/success/solid`; высота `size/media/sm`; радиус `radius/chip`; обводка `border/default`; толщина обводки `border/width/default`; ширина `size/media/sm`.
- `number`: заливка / цвет `text/on-accent`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `bullet`: заливка / цвет `border/strong`, `control/checked`, `status/success/solid`.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Step symbol`, вариантов 9 из 9; оси: Type, State.
- Борда: «Step symbol — борда · шаблон v3», разделов 12.
- Описание: 796 знаков, разделы: Status: Level: Символ шага: Когда использовать: Когда нет: Правила: A11y:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsStepSymbol>`; Flutter: `DsStepSymbol`.
- Props: `type`: numbered | icon | bullet; `number`: string или слот; `current`: boolean; `success`: boolean.
- Состояния (Default, Current, Success): `current`, `success` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; булевых свойств нет; кода нет — parity props пропущена.

## 15. Migration
- DS Web Stepper: Step Symbol (Type, State) → Step symbol (Type Numbered | Icon | Bullet, State Default | Current | Success). MAJOR 2026-11-15: Type=Checked удалён → Numbered + State=Success (галочка вместо номера).
