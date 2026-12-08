# Cursor — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/cursor.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Cursor`. Status: draft. Level: atom.
- Figma: Components, страница «Cursor» (`2728:2`), набор `2728:61`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты: нет — только для макетов: курсор рисует платформа, в код не выходит.

## 2. Intent
- Курсоры Web — 1:1 из legacy DS Web «Cursor» (01.12), только для макетов.
- Когда использовать: макеты Web — показать, где указатель / ожидание / перетаскивание (кликабельные области, hover-состояния в прототипах).
- Когда нет: в App и Mobile web (там касание); в коде — системные CSS-курсоры (cursor: pointer / default / grab), компонент только для макетов.
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: —.
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Pointer · Arrow · Grabbed | Pointer |

Матрица полная: 3 вариантов.

## 6. Content / slots
- Не описано: заполнить при переводе в beta.

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- —
- Значений без переменной: 20 (напр. `(root):w=24`, `(root):h=24`, `Shape:f=#ffffff`, `Shape:s=#000000`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Cursor`, вариантов 3 из 3; оси: Type.
- Борда: «Cursor — борда · шаблон v3», разделов 7.
- Описание: 507 знаков, разделы: Status: Level: Курсоры Web — Когда использовать: Когда нет: Цвета —

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsCursor>`; Flutter: `DsCursor`.
- Props: `type`: pointer | arrow | grabbed.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - RAW: `Shape:f=#ffffff`, `Shape:s=#000000`, `Shape:sw=0.75`, `Shape:f=#000000` и ещё 2

## 15. Migration
- Legacy: DS Web «Cursor» (01.12)
