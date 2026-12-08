# Account widget — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/account-widget.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Account widget`. Status: draft. Level: widget.
- Figma: Components, страница «Account widget» (`2741:2`), набор `2741:2791`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Metric (`metric.md`), Data presentation (`data-presentation.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Financial operations (`financial-operations.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Баланс счёта пользователя в основном майнинге: заголовок счёта с подсказкой ⓘ, сумма с дробной частью; Type Main — подсчета (Кошелек, Coinhold, P2P), «На выводе» и действия, Trading — «Перевести», Mining — только сумма; Layout Compact — карточка 355 (App, mobile web), Web — строка на всю ширину контента (03.12).
- Когда использовать: раздел «Активы → Все счета» Web App (Web) и App / mobile web (Compact): сумма счёта, разбивка по подсчетам и быстрые действия со счётом.
- Когда нет: одна метрика без действий — Stat card; баланс в полосе дашборда и майнинг-пул без кошелька — ячейка Stat strip «Майнинг счет» + Link «Вывести»; список операций — Transaction; доли одного итога по категориям — Status bar + Legend item (patterns §7.10).
- Правило выбора варианта:
  - Type — по счёту: Main — основной (подсчета, «На выводе», 4 действия в порядке §3.1: Пополнить · Обменять · Перевести · Вывести — на Compact все 4, как на Web; 06.12, E-048), Trading — торговый («Перевести»), Mining — майнинг-счёт, всегда без действий
  - Show info — по умолчанию Off (ⓘ — исключение, 04.12): заголовок счёта понятен без подсказки; в коде showInfo пока true — NM-16
  - Layout — по вьюпорту: Web на ширине Web (кнопки справа, подсчета полосой с отводом от суммы), Compact в App и mobile web (подсчета списком, действия сегментами снизу, у Trading — кнопка на всю ширину)
- Не делаем: действия у Mining; подсчета у Trading и Mining; второй способ показать «Майнинг счет + Вывести» в этом виджете — для пула без кошелька это Stat strip

## 3. Anatomy
- top — lead (header: label row · amount; changes) и buttons (action buttons · Перевести)
- panel — list (connector · strip: accounts — строки и separator, pending — divider и «На выводе») и actions (action group)
- transfer — кнопка «Перевести» (Compact · Trading)
- Слои с токенами: `top`, `header`, `label row`, `label`, `icon/info`, `amount`, `decimals`, `changes`, `change · Изменение за день`, `caption`, `value`, `change · За все время`, `buttons`, `action buttons`, `button · Пополнить`, `button · Обменять`, `button · Вывести`, `button · Перевести`, `panel`, `list`, `line`, `dot`, `strip`, `accounts`, `row · Кошелек`, `separator · 1`, `row · Coinhold`, `icon/lock`, `badge`, `separator · 2`, `row · P2P`, `pending`, `row · На выводе`, `actions`, `action group`, `action · Пополнить`, `icon/plus`, `separator`, `action · Обменять`, `icon/refresh`, `action · Перевести`, `icon/exchange`, `action · Вывести`, `icon/send`, `transfer`, `button`.
- Вложено: иконки ×42, `Button` ×30, `Badge` ×6, `Divider` ×6.
- Служебные слои (вариантов из 6): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Type | Main · Trading · Mining | Main |
| Layout | Compact · Web | Compact |

Матрица полная: 6 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Amount | текст | «$ 0» | 6 из 6 |
| Decimals | текст | «.00» | 6 из 6 |
| Show info | булево | выкл | 6 из 6 |
| Show badge | булево | вкл | 6 из 6 |
| Show changes | булево | выкл | 6 из 6 |
| Show sub-balances | булево | вкл | 6 из 6 |
| Show pending | булево | вкл | 6 из 6 |

## 6. Content / slots
- Заголовок счёта — одна строка, «…»: Compact FILL до ⓘ, Web ≤ 240
- подписи подсчетов — одна строка, «…»: Compact FILL, Web ≤ 160
- суммы (Amount + Decimals, значения строк) — числа, не усекаются: длиннее ширины — продукт сокращает до K / M («$ 12.4K») до передачи, в коде DS сокращения нет (E-159)
- подписи действий — одна строка по центру колонки, «…»; Compact Main, 4 сегмента: место под подпись (W − 61) / 4 − 4 (поля карточки 2 × 21, поля actions 2 × 8, 3 разделителя по 1, поля сегмента 2 × 2): 343 — 66.5, 329 — 63, 288 — 52.75; «Пополнить» 63 (рамка текста в Figma, Roobert PRO 12 Medium; глифы 61.3) — все 4 подписи целиком от ширины виджета 329 (E-170); уже 329 (телефон 320 → 288) — «Попол…», полное имя — aria-label; правило для узких — OPEN-QUESTIONS (07.12, E-153)
- min ширины — `size/card/min` 280 (Compact), `size/modal/md` 560 (Web: на узкой ширине кнопки и подсчета переносятся, кнопки — не уже `size/field/max` 480)

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- действия — кнопки (Web — Button L, Compact — сегменты 64 с иконкой и подписью); ⓘ — Tooltip на Web, Sheet в App; Show changes — изменения за день / за всё время, тон по знаку

## 9. Accessibility
- карточка — group с именем счёта; ⓘ — кнопка с подсказкой (aria-label); сумма читается целиком, целая и дробная часть вместе; действия — кнопки с подписью текстом, иконки декоративные.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/20`, `space/8`; мин. ширина `size/card/min`, `size/modal/md`; отступы `space/20`, `space/32`; радиус `radius/md`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `top`: gap2 `space/16`; интервал `space/20`, `space/24`; отступы `space/20`.
- `header`: интервал `space/4`.
- `label row`: интервал `space/4`.
- `label`: заливка / цвет `text/on-accent`, `text/primary`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- `icon/info`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `amount`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`; интервал `space/4`.
- `decimals`: заливка / цвет `text/disabled`, `text/tertiary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/md`.
- `changes`: интервал `space/20`; отступы `space/20`.
- `change · Изменение за день`: интервал `space/4`.
- `caption`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `value`: заливка / цвет `text/danger`, `text/success`, `text/tertiary`; типографика `font-weight/bold`, `font-weight/medium`, `font/family/display`, `font/family/text`, `type/heading/md`, `type/label/md`.
- `change · За все время`: интервал `space/4`.
- `buttons`: gap2 `space/8`; интервал `space/32`; мин. ширина `size/field/max`.
- `action buttons`: gap2 `space/8`; интервал `space/8`.
- `button · Пополнить`: заливка / цвет `action/primary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `button · Обменять`: заливка / цвет `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `button · Вывести`: заливка / цвет `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `button · Перевести`: заливка / цвет `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- `panel`: заливка / цвет `surface/level-2`; интервал `space/32`; отступы `space/20`; радиус `radius/md`.
- `list`: интервал `space/16`.
- `line`: обводка `border/default`; толщина обводки `border/width/default`.
- `dot`: заливка / цвет `surface/level-1`; обводка `border/default`; толщина обводки `border/width/default`.
- `strip`: заливка / цвет `surface/level-2`; интервал `space/12`, `space/20`; отступы `space/12`, `space/20`; радиус `radius/md`.
- `accounts`: gap2 `space/8`; интервал `space/12`, `space/20`.
- `row · Кошелек`: интервал `space/8`.
- `separator · 1`: заливка / цвет `border/subtle`.
- `row · Coinhold`: интервал `space/8`.
- `icon/lock`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `badge`: заливка / цвет `control/checked`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `separator · 2`: заливка / цвет `border/subtle`.
- `row · P2P`: интервал `space/8`.
- `pending`: интервал `space/12`.
- `row · На выводе`: интервал `space/8`.
- `actions`: отступы `space/8`.
- `action group`: радиус `radius/sm`.
- `action · Пополнить`: заливка / цвет `action/primary/default`; отступы `space/12`, `space/2`.
- `icon/plus`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `separator`: заливка / цвет `surface/level-2`.
- `action · Обменять`: заливка / цвет `surface/level-3`; отступы `space/12`, `space/2`.
- `icon/refresh`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `action · Перевести`: заливка / цвет `surface/level-3`; отступы `space/12`, `space/2`.
- `icon/exchange`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `action · Вывести`: заливка / цвет `surface/level-3`; отступы `space/12`, `space/2`.
- `icon/send`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `transfer`: отступы `space/8`.
- `button`: заливка / цвет `action/secondary/default`; интервал `space/4`; высота `control/height/lg`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- Min / max корня: minWidth 280 size/card/min, minWidth 560 size/modal/md.
- Значений без переменной: 18 (напр. `(root):w=355`, `dot:w=6`, `dot:h=6`, `(root):w=1110`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Account widget`, вариантов 6 из 6; оси: Type, Layout.
- Борда: «Account widget — борда · шаблон v3», разделов 11.
- Описание: 3001 знаков, разделы: Status: Level: Источник: Type: Layout: Web (03. Свойства: Правила: A11y: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`AccountWidget`), Vue `packages/vue/src/DsAccountWidget.vue`, CSS `claude-ds/components/AccountWidget/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAccountWidget>`; Flutter: `DsAccountWidget`.
- Props: `type`: main | trading | mining; `layout`: compact | web; `label`, `amount`, `decimals`: строка или слот; `rows`, `pending`, `actions`, `changes`: данные; `showInfo`: boolean = true (Figma Show info = Off; false — в следующем major, NM-16); `showBadge`: boolean = true; `showChanges`: boolean = true (Figma Show changes = Off; false — в следующем major, NM-11); `showSubBalances`: boolean = true; `showPending`: boolean = true; `onTransfer`, `transferLabel`.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - RAW: `dot:w=6`, `dot:h=6`

## 15. Migration
- Legacy: legacy «Account» (Web App, 3 варианта — сейчас Layout=Compact, прежний вид кода без `layout`); Web App «Все счета» Web 49380:48203 / 81344:41086, Compact 49889:30177 / 155916:35524
