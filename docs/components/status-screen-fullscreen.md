# Status screen · Fullscreen — контракт · draft (2026-12-07)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Status screen · Fullscreen`. Status: draft. Level: organism.
- Figma: Components, страница «Status screen · Fullscreen» (`2730:3251`), набор `2730:4323`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Полноэкранный экран результата операции — 1:1 из legacy DS App «Success screen» (01.12), на токенах DS 2.0.
- Когда использовать: итог операции с деньгами на Compact (App и мобильный веб) без строк деталей — заявка создана, пополнение ожидается: иконка, заголовок, описание, кнопки; каркас Layout / Compact Kind=Status (patterns §0 п. 9, §1.7); пока набор draft (тёмный legacy-вид, E-316) — экран Kind=Flow без Top bar по образцу §3.8.
- Когда нет: нужны сумма, комиссия, адрес, хеш — Status screen · Fullscreen · Details; Web — итог в окне формы (Modal Header=Illustration) или Layout / Web Page=Status (§3.8); статус всей страницы — Empty state L; настройки и мелкие действия — Toast.
- Правило выбора варианта:
  - Fullscreen — итог с заголовком и описанием; · Details — итог со строками деталей операции

## 3. Anatomy
- Слои с токенами: `20 July 2018 18:25 Copy`, `Something went wrong`, `type`, `separator`, `term`, `share`, `amount`, `currency`, `remaining`, `Vector`, `Button`, `Отлично`, `Посмотреть в истории`, `from currency`, `arrow`, `to currency`, `Обменять еще`, `Все детали в истории`, `description`, `Хорошо, я попробую позже`.
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Color | Green · Warning · Neutral | Green |

Матрица полная: 3 вариантов.

## 6. Content / slots
- Дата — одна строка; заголовок — до 2 строк, описание — до 3 строк, дальше «…» (03.12)
- строки меток (тип, срок, доля) — по одной строке, каждая часть не шире своей доли ряда, «…»
- сумма — одна строка, не усекается (до 8 знаков после запятой)
- подписи кнопок — одна строка, «…», по центру

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `20 July 2018 18:25 Copy`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Something went wrong`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `type`: заливка / цвет `text/on-accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `separator`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `term`: заливка / цвет `text/on-accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `share`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `amount`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`.
- `currency`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/bold`, `font/family/display`, `type/heading/lg`.
- `remaining`: заливка / цвет `text/inverse`, `text/on-accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Vector`: обводка `border/subtle`, `icon/primary`.
- `Button`: заливка / цвет `surface/level-0`, `text/primary`.
- `Отлично`: заливка / цвет `surface/level-0`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `Посмотреть в истории`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `from currency`: заливка / цвет `text/inverse`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `arrow`: заливка / цвет `text/inverse`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `to currency`: заливка / цвет `text/inverse`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Обменять еще`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `Все детали в истории`: заливка / цвет `surface/level-0`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `description`: типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Хорошо, я попробую позже`: заливка / цвет `surface/level-0`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- Значений без переменной: 187 (напр. `(root):f=#4db051`, `(root):w=375`, `(root):h=812`, `Frame 2085653597:p=40`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Status screen · Fullscreen`, вариантов 3 из 3; оси: Color.
- Борда: «Status screen · Fullscreen — борда · шаблон v3», разделов 9.
- Описание: 896 знаков, разделы: Status: Level: Когда использовать: Когда нет:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsStatusScreenFullscreen>`; Flutter: `DsStatusScreenFullscreen`.
- Props: `color`: green | warning | neutral.

## 14. Acceptance (2026-12-07)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - RAW: `(root):f=#4db051`, `Frame 2085653597:p=40`, `Frame 2085653597:gap=40`, `Frame 2085653596:gap=12` и ещё 24

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
