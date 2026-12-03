# Currency item — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Currency item`. Status: draft. Level: widget.
- Figma: Components, страница «Currency item» (`2745:61258`), набор `2964:358`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Строка одной монеты в основном майнинге: монета, тикер и название, справа курс с изменением за 24 ч (Trailing=Rate) или сумма и ≈ фиат (Trailing=Balance); Layout Row — строка списка, Inline — в одну строку (03.12).
- Когда использовать: список курсов монет на дашборде и в «Начисления и выплаты» (Rate, Row); монеты по группам PPS+ / PPLNS и строки счёта (Balance); полоса и лента тикеров (Inline).
- Когда нет: таблица активов — Table row; история — Transaction; метрика без монеты — Stat card / Chart metric; выбор монеты — Select.
- Правило выбора варианта:
  - Trailing — что справа: Rate (курс + изменение, Badge Subtle S, тон по знаку: + Success, − Danger, 0 Neutral) или Balance (сумма + ≈ фиат); Layout — Row в списке на всю ширину контейнера, Inline — в полосе или ленте в одну строку
- Не делаем: плашку изменения на Balance; курс в Table row через Currency item

## 3. Anatomy
- lead (coin · text: title тикер · name название)
- trailing (value · caption ≈ фиат · change Badge)
- Слои с токенами: `lead`, `text`, `title`, `name`, `trailing`, `value`, `caption`, `change`.
- Вложено: `Avatar` ×4, `Badge` ×4.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Trailing | Rate · Balance | Rate |
| Layout | Row · Inline | Row |

Матрица полная: 4 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Name | текст | «Bitcoin» | 4 из 4 |
| Value | текст | «20 961.10» | 4 из 4 |
| Ticker | текст | «BTC» | 4 из 4 |
| Show name | булево | вкл | 4 из 4 |
| Caption | текст | «≈ $ 1 254.30» | 4 из 4 |

## 6. Content / slots
- Ticker и Name — одна строка, «…»: Row — FILL до границы курса, Inline — ≤ 96 и ≤ 120
- Value и Caption — числа, не усекаются: до 2 знаков после запятой у фиата, больше 6 цифр — K / M
- Badge — по своему контракту
- min ширины Row — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- не интерактивна; нажатие и шеврон — у строки списка (List item) или Table row

## 9. Accessibility
- строка — элемент списка (listitem у родителя); изменение читается со знаком словами, не только цветом; монета декоративная.

## 10. Tokens
- `корень`: интервал `space/12`, `space/8`; мин. ширина `size/card/min`; отступы `space/4`.
- `lead`: интервал `space/12`, `space/8`.
- `text`: интервал `space/8`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `name`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `trailing`: интервал `space/8`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `caption`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `change`: заливка / цвет `status/success/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 2 (напр. `(root):w=343`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Currency item`, вариантов 4 из 4; оси: Trailing, Layout.
- Борда: «Currency item — борда · шаблон v3», разделов 10.
- Описание: 1493 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет: Правила: A11y:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`CurrencyItem`), Vue `packages/vue/src/DsCurrencyItem.vue`, CSS `claude-ds/components/CurrencyItem/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsCurrencyItem>`; Flutter: `DsCurrencyItem`.
- Props: `trailing`: rate | balance; `layout`: row | inline; `name`: string или слот; `value`: string или слот; `ticker`: string или слот; `showName`: boolean = true; `caption`: string или слот.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечаний по манифесту нет.

## 15. Migration
- Legacy: Geometria «Currency Item» (монета, название, крупный курс — прежний вид без `layout` в коде, NM-10); Web App «Дашборд» mobile (блок курсов), «Начисления и выплаты» (список курсов, группы монет), App «Все счета» и лента тикеров
