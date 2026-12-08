# Currency item — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/currency-item.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Currency item`. Status: draft. Level: widget.
- Figma: Components, страница «Currency item» (`2745:61258`), набор `2964:358`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), Financial operations (`financial-operations.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Строка одной монеты в основном майнинге: монета, тикер и название, справа курс с изменением за 24 ч (Trailing=Rate) или «сумма тикер» и ≈ фиат в одну строку (Trailing=Balance); Layout Row — строка списка, Inline — плашка ленты тикеров App (монета 16, курс, изменение текстом, период «24Ч»), Account — строка App «Все счета» (сумма + ≈ фиат слева, курс + изменение справа, шеврон) (03.12).
- Когда использовать: список курсов монет на дашборде и в «Начисления и выплаты» (Rate, Row); монеты по группам PPS+ / PPLNS и строки счёта (Balance); полоса и лента тикеров (Inline).
- Когда нет: таблица активов — Table row; история — Transaction; метрика без монеты — Stat card / Chart metric; выбор монеты — Select.
- Правило выбора варианта:
  - Trailing — что справа: Rate (курс + изменение, тон по знаку: + Success, − Danger, 0 Neutral) или Balance (сумма + ≈ фиат); Layout — Row в списке на всю ширину контейнера (Rate — изменение Badge Subtle S; Balance — «сумма тикер» и ≈ фиат в одну строку), Inline — плашка ленты тикеров (изменение текстом, период Badge S «24Ч»), Account — строка счёта App (сумма + ≈ фиат, курс + изменение текстом, шеврон)
- Не делаем: плашку изменения на Balance; Badge изменения в Inline и Account; курс в Table row через Currency item

## 3. Anatomy
- lead (coin · text: line — amount сумма · title тикер; name row — name название; fiat ≈ фиат)
- trailing (value · caption ≈ фиат · change Badge · delta изменение текстом · period Badge)
- chevron (Account)
- Слои с токенами: `lead`, `text`, `line`, `amount`, `title`, `name`, `fiat`, `trailing`, `value`, `caption`, `change`, `delta`, `period`, `chevron`.
- Вложено: `Avatar` ×5, `Badge` ×10, иконки ×5.
- Служебные слои (вариантов из 5): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Trailing | Rate · Balance | Rate |
| Layout | Row · Inline · Account | Row |

Матрица: 5 из 6.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Name | текст | «Bitcoin» | 5 из 5 |
| Value | текст | «20 961.10» | 5 из 5 |
| Ticker | текст | «BTC» | 5 из 5 |
| Show name | булево | вкл | 5 из 5 |
| Caption | текст | «≈ $ 1 254.30» | 5 из 5 |
| Coin amount | текст | «0.185412» | 5 из 5 |
| Change | текст | «+ 7.10 %» | 5 из 5 |

## 6. Content / slots
- Ticker и Name — одна строка, «…»: Row и Account — FILL до границы курса, Inline — тикер ≤ 96
- Coin amount, Value, Caption, Change — числа, не усекаются (min 40): до 2 знаков после запятой у фиата, больше 6 цифр — K / M
- Badge — по своему контракту
- min ширины Row и Account — `size/card/min` 280
- монета Row / Account — Avatar M 32 (Web 28 — ближайшая ступень), Inline — 2XS 16

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- не интерактивна; нажатие и шеврон — у строки списка (List item) или Table row

## 9. Accessibility
- строка — элемент списка (listitem у родителя); изменение читается со знаком словами, не только цветом; монета декоративная.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/12`, `space/20`; мин. ширина `size/card/min`; отступы `space/12`, `space/4`, `space/8`; радиус `radius/control-sm`.
- `lead`: интервал `space/12`, `space/4`.
- `text`: интервал `space/4`.
- `line`: интервал `space/4`.
- `amount`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`.
- `title`: заливка / цвет `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`.
- `name`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `fiat`: заливка / цвет `text/secondary`, `text/tertiary`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/sm`, `type/label/sm`.
- `trailing`: интервал `space/4`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/md`, `type/label/sm`.
- `caption`: заливка / цвет `text/secondary`, `text/tertiary`; типографика `font-weight/medium`, `font-weight/regular`, `font/family/text`, `type/body/md`, `type/label/md`, `type/label/sm`.
- `change`: заливка / цвет `status/success/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `delta`: заливка / цвет `text/primary`, `text/success`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`, `type/label/sm`.
- `period`: заливка / цвет `status/neutral/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `chevron`: высота `icon/size/md`; ширина `icon/size/md`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 3 (напр. `(root):w=343`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Currency item`, вариантов 5 из 6; оси: Trailing, Layout.
- Борда: «Currency item — борда · шаблон v3», разделов 10.
- Описание: 1701 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет: Правила: A11y:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`CurrencyItem`), Vue `packages/vue/src/DsCurrencyItem.vue`, CSS `claude-ds/components/CurrencyItem/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsCurrencyItem>`; Flutter: `DsCurrencyItem`.
- Props: `trailing`: rate | balance; `layout`: row | inline | account; `name`: string или слот; `value`: string или слот; `ticker`: string или слот; `showName`: boolean = true; `caption`: string или слот; `coinAmount`: string или слот; `change`: string или слот.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - MATRIX: 5 из 6

## 15. Migration
- Legacy: Geometria «Currency Item» (монета, название, крупный курс — прежний вид без `layout` в коде, NM-10); Web App «Дашборд» mobile (блок курсов), «Начисления и выплаты» (список курсов, группы монет), App «Все счета» и лента тикеров
