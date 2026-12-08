# Promo card — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/promo-card.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Promo card`. Status: beta. Level: molecule.
- Figma: Components, страница «Promo card» (`1662:1097`), набор `1662:1174`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Промо-карточка: заголовок, необязательные описание и действие, необязательная картинка справа.
- Когда использовать: предложение продукта или акции в сайдбаре и на экране («Нет оборудования? Получи каталог»).
- Когда нет: системное сообщение, объявление или предупреждение — Suggest; отклик на действие — Toast.
- Правило выбора варианта:
  - Align (19.11): Start — по умолчанию (текст слева, картинка справа); Center — анонс без картинки и без закрытия (07.12, E-148: в Figma у Center `media`, `media reserve` и `close` отвязаны от Show media / Show close и скрыты; в коде так и было) (верхний баннер «Мониторинг» на мобильном дашборде): бейдж над заголовком, текст и действие по центру.
  - Center (19.11): заголовок на всю ширину колонки, ряд «бейдж + заголовок» — столбиком (было: Wrap и max-width 230 — с бейджем заголовок сжимался до ширины бейджа).
  - Size: S — сайдбар (ширина 222); M — экран мобильного веба и App (335; в контенте Compact — FILL 343); L — дашборд Web (545) и контент Web шире 545, в том числе тело Modal (FILL). По эталону Web App «Баннеры» (17.11). S шире сайдбара не растягиваем (07.12, E-154).
  - Tone: Neutral — по умолчанию (обводка `border/subtle`, действие Button Secondary); Accent — главная акция экрана (градиентная обводка `border/accent` → `border/subtle`, свечение `action/primary/default`, действие Button Primary).
  - Show description — описание под заголовком; выключается, когда заголовок говорит всё.
  - Show action — действие, всегда одно; выключается, когда нажимается вся карточка.
  - Действие — Button S: в S — Link (ссылка), в M / L — Primary (Accent) или Secondary (Neutral), как legacy мобильный баннер (baseButton Secondary accent Small; Figma выровнена 07.12, E-151 — было Link во всех размерах); Show close — крестик Icon button Link S, по умолчанию On (промо закрывается пользователем); заголовок до 2 строк (S — до 3, 19.11, как промо сайдбара в продукте), описание до 3 (решение 2026-11-15).
  - Show media — картинка справа снизу со свечением, фоном за текстом (абсолютный слой `media`), выходит за край и обрезается карточкой; колонку текста сужает резервом `media reserve` (виден только при Show media); без картинки текст — на всю ширину колонки (06.12, E-085 / E-096); только как дополнение к тексту.
  - Show badge — Badge S Accent («Новое») рядом с заголовком: новое предложение или раздел.
  - Закрывается пользователем и не возвращается в сессии.
  - Реферальное и партнёрское предложение без картинки — Suggest; ряд из нескольких промо-карточек не делаем (решение 2026-11-16).
- Не делаем: больше одной промо-карточки на экран; два действия; картинка, несущая смысл без текста; возврат закрытой карточки в той же сессии.

## 3. Anatomy
- Корень (17.11, по баннерам Web App): заливка `surface/level-1`, обводка `border/width/default` — Neutral `border/subtle`, Accent — линейный градиент `border/accent` → `border/subtle`; радиус S `radius/container`, M / L `radius/surface`; обрезка по краю; отступы S `surface/padding/md`, M / L `surface/padding/lg` (по платформе: Web 16 / 24, Mobile 12 / 16; 07.12, E-169 — было «space/16 · 24 · 24 / 32»); высота — по содержимому: без картинки HUG без min-height (решение 2.0, 07.12, E-022; legacy DS Web `Sidebar banner` — фиксированный 216 × 120 всегда с картинкой, E-169); с Show media — по картинке через `media reserve`: S 120 (= legacy 120) · M 178 · L 204 (было до 07.12: min-height 120 / 178 / 204 у всех — без картинки пустой низ).
- `body` — ряд `column` + `side`, `close` — абсолютно в правом верхнем углу `body` (08.12, E-471); `column` — `text` и `action` (зазор S `space/8`, M `space/16`, L `space/24`); `text` — на всю ширину колонки (FILL, 06.12). `side` (зазор `space/8` от колонки) — по большему из двух: место крестика `close space` (ширина `control/height/sm` 32) или, при Show media = On, `media reserve` до левого края картинки (S 84 · M 99 · L 221 = отступ + ширина `body` − x картинки): текст никогда не заходит под картинку и под крестик. Колонка текста: без картинки S 158 · M 263 · L 473, с картинкой S 106 · M 196 · L 284 (было 08.12: резерв S 26 · M 96 · L 125 после колонки и крестика — двухстрочный заголовок S и L заходил под картинку, E-471; 19.11: `text` фиксированной ширины всегда, E-096).
- `text` — `title row` (`title` + `badge`, зазор `space/8`; заголовок — до 2 строк по ширине `text` (S — до 3), дальше «…»; бейдж — следующим рядом) и `description` (`text/secondary`), зазор S `space/4`, M / L `space/8`; S — `type/label/sm` (12); M / L — заголовок `type/heading/md` (20, Medium), описание `type/body/md` (14).
- `action` — вложенный Button S (`control/height/sm`).
- `media` — абсолютный слой под содержимым: `glow` (эллипс: Accent — `action/primary/default`, Neutral — `surface/level-3`; размытие слоя 80 / 160) и `image` (плейсхолдер `surface/level-2`, в макете — заливка картинкой) — S 104 · M 172 · L 272.
- Служебных слоёв нет.
- Вложено: `Badge` ×12, `Button` ×12, `Icon button` ×12.
- Служебные слои (вариантов из 12): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивно только действие (Button) или вся карточка как одна цель.
- Своих состояний нет. Hover / Pressed / Focus — у вложенного Button; если нажимается вся карточка — у обёртки в коде.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M · L | M |
| Tone | Neutral · Accent | Neutral |
| Align | Start · Center | Start |

Матрица полная: 12 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Нет оборудования?» | 12 из 12 |
| Description | текст | «Получи каталог ASIC по выгодным ценам» | 12 из 12 |
| Show description | булево | вкл | 12 из 12 |
| Show action | булево | вкл | 12 из 12 |
| Show media | булево | выкл | 6 из 12 |
| Show close | булево | вкл | 6 из 12 |
| Show badge | булево | выкл | 12 из 12 |

- Title, Description — текст; Show description (вкл.), Show action (вкл.), Show media (выкл.), Show close (вкл., 2026-11-15), Show badge (выкл., 2026-11-17).

## 6. Content / slots
- Title — короткий вопрос или выгода («Нет оборудования?»); Description — одна фраза («Получи каталог ASIC по выгодным ценам»); действие — глагол.
- Длинный текст: заголовок — до 2 строк (S — до 3, 19.11), описание — до 3, дальше «…» (`maxLines`, 03.12); полный текст — на странице промо.
- Языки (de, ar, hi, th, ja, kk): те же пределы — заголовок до 2 строк (S — до 3), описание до 3, дальше «…» (03.12).
- RTL: картинка переходит в начало, текст выравнивается по концу.
- Текст 200 %: те же пределы — заголовок 2 (S — 3), описание 3, дальше «…»; высота кнопки не меняется.

## 7. Events
- `click` по действию или по всей карточке — переход к предложению.

## 8. Behavior
- Статична; движение — только у вложенного Button.
- Закрытая карточка в текущей сессии не показывается снова.

## 9. Accessibility
- `role=region` с `aria-label`.
- Вся карточка или кнопка — одна цель нажатия.
- Картинка — с пустым `alt`: смысла без текста не несёт.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/8`; отступы `surface/padding/lg`, `surface/padding/md`; радиус `radius/container`, `radius/surface`; обводка `border/accent`, `border/subtle`; толщина обводки `border/width/default`.
- `glow`: заливка / цвет `action/primary/default`, `surface/level-3`.
- `image`: заливка / цвет `surface/level-2`.
- `body`: интервал `space/8`.
- `column`: интервал `space/16`, `space/24`, `space/8`.
- `text`: интервал `space/4`, `space/8`.
- `title row`: gap2 `space/4`; интервал `space/8`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/heading/md`, `type/label/sm`.
- `badge`: заливка / цвет `accent/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`.
- `description`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/body/md`, `type/label/sm`.
- `action`: заливка / цвет `action/primary/default`, `action/secondary/default`; интервал `space/4`; высота `control/height/sm`; мин. ширина `size/button/min`; отступы `space/6`; радиус `radius/sm`, `radius/xs`.
- `close space`: ширина `control/height/sm`.
- `close`: интервал `space/6`; высота `control/height/sm`; радиус `radius/sm`; ширина `control/height/sm`.
- Значений без переменной: 12 (напр. `(root):w=222`, `(root):w=335`, `(root):w=545`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет.

## 12. Figma projection
- Набор `Promo card`, вариантов 12 из 12; оси: Size, Tone, Align.
- Борда: «Promo card — борда · шаблон v3», разделов 12.
- Описание: 1726 знаков, разделы: Status: Level: Промо-карточка: Когда использовать: Когда нет: Правила: A11y: Legacy: Токены: Действие —

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`PromoCard`), Vue `packages/vue/src/DsPromoCard.vue`, CSS `claude-ds/components/PromoCard/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsPromoCard>`; Flutter: `DsPromoCard`.
- Props: `size`: s | m | l; `tone`: neutral | accent; `align`: start | center; `title`: string или слот; `description`: string или слот; `showDescription`: boolean = true; `showAction`: boolean = true; `showMedia`: boolean = false; `showClose`: boolean = true; `showBadge`: boolean = false.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; раскладка body и обводка после правки 13.11 стендом не перепроверены; кода нет — parity props пропущена.

## 15. Migration
- DS Web Sidebar banner → Promo card Size=S; Web App «Баннеры»: 280–374 / 375+ → Size=M, 545 → Size=L (17.11); Tone, Show description, Show action, Show media — новые.
