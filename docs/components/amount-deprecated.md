# Amount · deprecated — контракт · draft (2026-12-02)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Amount · deprecated`. Status: deprecated. Level: atom.
- Figma: Components, страница «Amount» (`364:4398`), набор `167:78`.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `row`, `value`, `ticker`, `fiat`, `sign`, `skeleton · value`, `skeleton · fiat`.
- Вложено: `Skeleton` ×16.
- Служебные слои (вариантов из 48): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Ось State: Default · Skeleton. Группа модели состояний (`docs/components.md`) — определить при переводе в beta.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M · L · XL | — |
| Sign | None · Positive · Negative | — |
| Align | Start · End | — |
| State | Default · Skeleton | — |
| Tone | Default · Success · Danger | — |

Матрица: 48 из 144.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Value | текст | «0.12345678» | 48 из 48 |
| Ticker | текст | «BTC» | 48 из 48 |
| Fiat | текст | «≈ $2 731.40» | 48 из 48 |
| Show fiat | булево | вкл | 48 из 48 |

## 6. Content / slots
- Не описано: заполнить при переводе в beta.

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: интервал `space/2`.
- `row`: интервал `space/4`, `space/6`, `space/8`.
- `value`: заливка / цвет `text/danger`, `text/primary`, `text/success`; типографика `font-weight/bold`, `font-weight/medium`, `font-weight/regular`, `font/family/display`, `font/family/text`, `type/body/md`, `type/body/sm`, `type/display/sm`, `type/heading/lg`.
- `ticker`: заливка / цвет `text/danger`, `text/secondary`, `text/success`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/lg`, `type/body/md`, `type/body/sm`, `type/heading/lg`.
- `fiat`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`, `type/body/sm`.
- `sign`: заливка / цвет `text/primary`, `text/success`; типографика `font-weight/bold`, `font-weight/regular`, `font/family/display`, `font/family/text`, `type/body/md`, `type/body/sm`, `type/display/sm`, `type/heading/lg`.
- `skeleton · value`: заливка / цвет `skeleton/base`; радиус `radius/container`, `radius/inner`.
- `skeleton · fiat`: заливка / цвет `skeleton/base`; радиус `radius/container`, `radius/inner`.

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Amount · deprecated`, вариантов 48 из 144; оси: Size, Sign, Align, State, Tone.
- Борда: «Amount — борда · шаблон v3», разделов 12.
- Описание: 397 знаков, разделы: DEPRECATED 26. Когда использовать:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Amount`), Vue `packages/vue/src/DsAmount.vue`, CSS `claude-ds/components/Amount/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAmount>`; Flutter: `DsAmount`.
- Props: `size`: s | m | l | xl; `sign`: none | positive | negative; `align`: start | end; `tone`: default | success | danger; `value`: string или слот; `ticker`: string или слот; `fiat`: string или слот; `showFiat`: boolean = true.
- Состояния (Default, Skeleton) — не props: Hover / Pressed / Focus из платформы; `disabled`, `skeleton` — props.

## 14. Acceptance (2026-12-02)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Status: первой строкой, Правила:, A11y:
  - MATRIX: 48 из 144

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
