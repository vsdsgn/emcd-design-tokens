# File upload — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/file-upload.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `File upload`. Status: draft. Level: organism.
- Figma: Components, страница «File upload» (`355:1829`), набор `179:3057`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Action placement (`action-placement.md`), State management (`state-management.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Зона загрузки файла: документы KYC, скриншоты в поддержку.
- Когда использовать: загрузка файла: документы KYC, вложения в поддержку.
- Когда нет: аватар — отдельный сценарий с обрезкой; ввод текста — Textarea.
- Правило выбора варианта:
  - подсказка заранее называет форматы и лимит; ошибка — что не так и что сделать
  - на Compact — кнопка и системный выбор; загруженный файл — строкой с удалением

## 3. Anatomy
- Слои с токенами: `icon/download`, `title`, `hint`.
- Вложено: иконки ×6, `_Hit area` ×12, `_Safe margin` ×6.
- Служебные слои (вариантов из 6): кольцо фокуса 6 · зона Web 6 · зона касания 6 · безопасное поле 6.

## 4. States
- Ось State: Default · Hover · Dragging · Error · Disabled · Pressed. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| State | Default · Hover · Dragging · Error · Disabled · Pressed | Default |

Матрица полная: 6 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Focus ring | булево | выкл | 6 из 6 · служебное |
| Show hit area | булево | выкл | 6 из 6 · служебное |
| Safe margin | булево | выкл | 6 из 6 · служебное |

## 6. Content / slots
- Заголовок — одна строка, «…»; подсказка (форматы, размер) — до 2 строк (`maxLines` 2), дальше «…» (03.12)
- min ширины — `size/field/min`

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `accent/subtle`; интервал `space/8`; мин. ширина `size/field/min`; отступы `space/16`, `space/24`; радиус `radius/container`; обводка `border/accent`, `control/border/default`, `control/border/disabled`, `control/border/error`; толщина обводки `border/width/default`.
- `icon/download`: высота `icon/size/md`; ширина `icon/size/md`.
- `title`: заливка / цвет `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `hint`: заливка / цвет `text/danger`, `text/disabled`, `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/focus-ring-lg`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`; радиус `radius/container`.
- Min / max корня: minWidth 160 size/field/min.
- Значений без переменной: 18 (напр. `(root):w=360`, `hit area · web:w=360`, `hit area · web:h=122`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `File upload`, вариантов 6 из 6; оси: State.
- Борда: «File upload — борда · шаблон v3», разделов 8.
- Описание: 770 знаков, разделы: Status: Level: Зона загрузки файла: На Compact — A11y: Когда использовать: Когда нет: Правила:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsFileUpload>`; Flutter: `DsFileUpload`.
- Props: `error`: boolean; `disabled`: boolean.
- Состояния (Default, Hover, Dragging, Error, Disabled, Pressed): Focus, Hover, Dragging, Pressed — из платформы, не props; `error`, `disabled` — props.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечаний по манифесту нет.

## 15. Migration
- Legacy: Legacy нет (DS Web / App — «—»; File upload · file — 0 использований); опоры в проде нет: KYC идёт через QR → приложение (`docs/migration/prod-refs-2026-11-14.md`) — draft, не развиваем (парковка).
