# Text block — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/text-block.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Text block`. Status: draft. Level: molecule.
- Figma: Components, страница «Text block» (`2729:2`), набор `2729:44`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Accessibility (`accessibility.md`).

## 2. Intent
- Текстовый блок «заголовок + описание» — 1:1 из legacy DS Web baseTextComp / text with description (01.12).
- Когда использовать: подпись к блоку данных, пункт настроек, строка в карточке без интерактива.
- Когда нет: строка списка с действием — List item; пара «ключ — значение» — Key-value row; заголовок раздела — Section header.
- Правило выбора варианта:
  - Size: M — Label/LG 16 + Body/MD 14; S — Label/MD 14 + Body/SM 12; в одном блоке — один размер
  - Order: Title first

## 3. Anatomy
- Description first (бывший invert)
- Слои с токенами: `title`, `description`.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M | M |
| Order | Title first · Description first | Title first |

Матрица полная: 4 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Text» | 4 из 4 |
| Description | текст | «Description» | 4 из 4 |
| Show description | булево | вкл | 4 из 4 |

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
- `title`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`.
- `description`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`, `type/body/sm`.
- Значений без переменной: 4 (напр. `(root):w=269`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Text block`, вариантов 4 из 4; оси: Size, Order.
- Борда: «Text block — борда · шаблон v3», разделов 7.
- Описание: 528 знаков, разделы: Status: Level: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`TextBlock`), Vue `packages/vue/src/DsTextBlock.vue`, CSS `claude-ds/components/TextBlock/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsTextBlock>`; Flutter: `DsTextBlock`.
- Props: `size`: s | m; `order`: title-first | description-first; `title`: string или слот; `description`: string или слот; `showDescription`: boolean = true.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
