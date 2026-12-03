# Account widget — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Account widget`. Status: draft. Level: widget.
- Figma: Components, страница «Account widget» (`2741:2`), набор `2741:2791`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `header`, `label row`, `label`, `icon/info`, `amount`, `decimals`, `panel`, `list`, `row · Кошелек`, `value`, `row · Coinhold`, `icon/lock`, `badge`, `row · P2P`, `row · На выводе`, `actions`, `action group`, `action · Пополнить`, `icon/plus`, `separator`, `action · Перевести`, `icon/exchange`, `action · Вывести`, `icon/send`, `top`, `changes`, `change · Изменение за день`, `caption`, `change · За все время`, `button`.
- Вложено: иконки ×8, `Badge` ×1, `Divider` ×1, `Button` ×1.
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Main · Trading · Mining | Main |

Матрица полная: 3 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Amount | текст | «$ 0» | 3 из 3 |
| Decimals | текст | «.00» | 3 из 3 |
| Show info | булево | вкл | 3 из 3 |
| Show badge | булево | вкл | 1 из 3 |
| Show changes | булево | выкл | 1 из 3 |

## 6. Content / slots
- Заголовок счёта и подписи строк — одна строка, «…»; значение справа не сжимается (03.12)
- Amount + Decimals — одна строка, не усекаются: длиннее ширины — код сокращает до K / M («$ 12.4K»)
- подписи действий — одна строка по центру колонки, «…» по её ширине
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/20`; мин. ширина `size/card/min`; отступы `space/20`; радиус `radius/md`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `header`: интервал `space/4`.
- `label row`: интервал `space/4`.
- `label`: заливка / цвет `text/on-accent`, `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- `icon/info`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `amount`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`; интервал `space/4`.
- `decimals`: заливка / цвет `text/disabled`, `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/md`.
- `panel`: заливка / цвет `surface/level-2`; интервал `space/32`; отступы `space/20`; радиус `radius/md`.
- `list`: интервал `space/12`; отступы `space/20`.
- `row · Кошелек`: интервал `space/8`.
- `value`: заливка / цвет `text/danger`, `text/success`, `text/tertiary`; типографика `font-weight/bold`, `font-weight/medium`, `font/family/display`, `font/family/text`, `type/heading/md`, `type/label/md`.
- `row · Coinhold`: интервал `space/8`.
- `icon/lock`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `badge`: заливка / цвет `control/checked`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `row · P2P`: интервал `space/8`.
- `row · На выводе`: интервал `space/8`.
- `actions`: отступы `space/8`.
- `action group`: радиус `radius/sm`.
- `action · Пополнить`: заливка / цвет `action/primary/default`; отступы `space/12`, `space/8`.
- `icon/plus`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `separator`: заливка / цвет `surface/level-2`.
- `action · Перевести`: заливка / цвет `surface/level-3`; отступы `space/12`, `space/8`.
- `icon/exchange`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `action · Вывести`: заливка / цвет `surface/level-3`; отступы `space/12`, `space/8`.
- `icon/send`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `top`: интервал `space/20`; отступы `space/20`.
- `changes`: интервал `space/20`.
- `change · Изменение за день`: интервал `space/4`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `change · За все время`: интервал `space/4`.
- `button`: заливка / цвет `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 3 (напр. `(root):w=355`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Account widget`, вариантов 3 из 3; оси: Type.
- Борда: «Account widget — борда · шаблон v3», разделов 7.
- Описание: 964 знаков, разделы: Status: Level: Источник: Type: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`AccountWidget`), Vue `packages/vue/src/DsAccountWidget.vue`, CSS `claude-ds/components/AccountWidget/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAccountWidget>`; Flutter: `DsAccountWidget`.
- Props: `type`: main | trading | mining; `amount`: string или слот; `decimals`: string или слот; `showInfo`: boolean = true; `showBadge`: boolean = true; `showChanges`: boolean = false.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
