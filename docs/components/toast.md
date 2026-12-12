# Toast — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/toast.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Toast`. Status: beta. Level: molecule.
- Figma: Components, страница «Toast» (`364:1389`), набор `1576:2`. Платформы: Web, Mobile web, iOS, Android.
- Панель на базе `_Overlay surface` (замена на месте 13.11): фон, радиус и тень — нераскрытый экземпляр `_Overlay surface` (слой `overlay surface`, Kind=Toast). Snack — отдельный набор, в парковке: в проде — Toast Card / Informer (`docs/migration/prod-refs-2026-11-14.md`).
- Системные контракты (`docs/contracts-system/`): Floating layer (`floating-layer.md`), Semantic indicator (`semantic-indicator.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Краткое всплывающее сообщение поверх страницы — отклик на действие («Настройки сохранены», «Вывод создан»). Исчезает само.
- Когда использовать: подтверждение действия, результат фоновой операции.
- Когда нет: сообщение, которое должно остаться на странице, — Suggest; блокирующий вопрос — Modal; событие без участия пользователя в ленте — Notification.
- Правило выбора варианта:
  - Layout: Card — Web (справа сверху): карточка, иконка статуса, заголовок, необязательные описание и кнопки; Informer — только нативное App (сверху, полоса начинается от верха экрана вместе со статус-баром; в макетах стоит в потоке и сдвигает контент вниз, а не накладывается на него — при двух строках заголовка контент не перекрывается): цветная полоса на всю ширину, заголовок и крестик. Web Desktop и Web Mobile — Card (Mobile: сверху по ширине экрана с полями 16).
  - Tone: Success — выполнено; Info — справка о фоновой операции (цвет бренда — Info = Accent, 2026-11-16); Warning — выполнено с оговоркой; Danger — не выполнено; Neutral — без оценки, у Card без иконки (отличие от Info; 2026-11-16). У Card тон несёт иконка, у Informer — заливка полосы (`status/*/solid`, Neutral — `surface/inverse`).
  - Show description, Actions, Icon, Timer — только Card (привязаны в 5 вариантах из 10; Icon — в 4: у Neutral иконки нет). Timer — оставшееся время автоскрытия (Circle timer у крестика).
  - Safe area — только Informer: полоса под статус-баром (`os/safe-area/top`).
  - Snack (22.11; с 2026-11-26 — нейтральная подложка как у Card) — действие «в моменте» (скопировать, удалить, изменить, отменить), у нижнего края над Tab bar / Action bar: плашка 343, одна строка, линейная иконка цвета тона, необязательное действие (Button Link «Отменить»), без крестика и описания. Не для отклика об ошибке или успехе — это Card / Informer. Свойства: Title, Icon, Actions.
  - Close — по умолчанию вкл.
- Не делаем: Informer на Web и Web Mobile; Snack как сообщение об ошибке или успехе; Snack с крестиком; больше 3 Toast одновременно; Toast вместо сообщения, которое должно остаться на странице.

## 3. Anatomy
- Корень: зазор `space/12`, отступы `space/12` / `space/16` / `space/20` / `space/48`, радиус `radius/control`, min-ширина `size/toast/min` (280), ширина 400 (Card) / 375 (Informer) числом.
- `overlay surface` — экземпляр `_Overlay surface` (Kind=Toast): Card — `surface/raised`, обводка `border/subtle`, тени `shadow/key` + `shadow/ambient`; Informer — Success / Danger `action/success|danger/default` (белый текст ≥ 4.5, 24.11), Info / Warning `status/*/solid`, Neutral `surface/inverse`.
- Card: иконка `media/status/*` → `content` (`title` — `type/label/lg`, `text/primary`; `description` — `type/label/md`, `text/secondary`) → `actions` (вложенные Button, `control/height/sm`); `timer` (Circle timer, `icon/size/sm`) и `close` (Icon button, `control/height/sm`).
- Snack: корень `surface/raised`, обводка `border/subtle` (`border/width/default`, 26.11) и тень как у Card (`shadow/key` + `shadow/ambient`), отступы `space/12` / `space/16`, `radius/control`; `icon` 20 (Neutral — `icon/secondary`, остальные — `status/*/solid`) → `title` (`type/label/lg`, `text/primary`, одна строка) → `action` (Button Link M; с 27.11 цвет действия — `text/link`).
- Informer: `safe area` (`os/safe-area/top`, статус-бар входит в полосу — над заголовком пусто до верха экрана) → `row`: `title` (`text/on-accent`; Warning — `text/on-warning`; Neutral — `text/inverse`) и `close`.
- Вложено: `_Overlay surface` ×10, `media/status` ×4, `Button` ×15, `Icon button` ×15, `Progress circle` ×5, иконки ×5.
- Служебные слои (вариантов из 15): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 5.

## 4. States
- Группа модели состояний (`docs/components.md`): нет у самого Toast: неинтерактивен; крестик и кнопки — вложенные Icon button / Button со своими состояниями.
- Оси State нет. Появление, пауза и автоскрытие — поведение, не варианты.
- Tone у Card меняет иконку (Neutral — без иконки, 2026-11-16); у Informer — заливку полосы и цвет текста и крестика.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Layout | Card · Informer · Snack | Card |
| Tone | Info · Success · Warning · Danger · Neutral | Info |

Матрица полная: 15 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Уведомление» | 15 из 15 |
| Show title | булево | вкл | 5 из 15 |
| Description | текст | «Описание уведомления» | 5 из 15 |
| Actions | булево | выкл | 10 из 15 |
| Close | булево | вкл | 10 из 15 |
| Icon | булево | вкл | 9 из 15 |
| Show description | булево | вкл | 5 из 15 |
| Timer | булево | выкл | 5 из 15 |
| Safe area | булево | вкл | 5 из 15 |

## 6. Content / slots
- Title — короткий итог действия («Вывод создан»); Description — что дальше. У Card заголовок — одна строка, описание — до 2 строк (`maxLines` 2), дальше «…» (03.12); длиннее — это текст для страницы.
- Informer — только заголовок, одна строка, «…»; при 200 % — те же пределы, высота полосы по строке (правка 13.11).
- В Snack включите `wrapText`, когда длинный заголовок нужен целиком, включая `emcd-fit`. Заголовок переносится рядом с действием, сохраняя порядок чтения (`R-TXT-04`).
- Языки (Card): de, ar, hi, th, ja, kk — заголовок одна строка, описание до 2 строк, дальше «…».
- RTL: порядок зеркалится; стенд RTL не проверяет.

## 7. Events
- Крестик (Close) — Toast закрывается.
- Кнопка в `actions` (Actions) — действие по результату.
- Автоскрытие по таймеру.

## 8. Behavior
- Web — справа сверху, App — сверху под статус-баром; стек до 3, новые сверху, зазор 8.
- Автоскрытие: 5 с, с кнопкой — 8 с; Danger сам не закрывается (описание набора, 13.11). Таймер на паузе при наведении указателя или фокусе внутри. После окончания обеих пауз отсчёт продолжается с оставшегося времени.
- Фокус не забирает.

## 9. Accessibility
- Warning и Danger получают `role="alert"` с `aria-live="assertive"`. Остальные тона получают `role="status"` с `aria-live="polite"`. Появление тоста сохраняет текущий фокус.
- Крестик — кнопка с `aria-label` «Закрыть». Фокус не забирает.
- Тон дублируется текстом и иконкой. Зоны нажатия и кольцо фокуса — у вложенных Button / Icon button.

## 10. Tokens
- `корень`: эффект `shadow/ambient`, `shadow/key`; заливка / цвет `surface/raised`; интервал `space/12`; maxw `size/toast/max`; мин. ширина `size/toast/min`; отступы `space/12`, `space/16`, `space/48`, `surface/padding/md`; радиус `radius/control`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `overlay surface`: эффект `shadow/ambient`, `shadow/key`; заливка / цвет `status/danger/solid`, `status/info/solid`, `status/success/solid`, `status/warning/solid`, `surface/inverse`, `surface/raised`; радиус `radius/control`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `content`: интервал `space/10`; отступы `space/2`.
- `title`: заливка / цвет `text/inverse`, `text/on-accent`, `text/on-warning`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `description`: заливка / цвет `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `actions`: интервал `space/8`; отступы `space/8`.
- `Button`: заливка / цвет `action/tertiary/default`; интервал `space/4`; высота `control/height/sm`; мин. ширина `size/button/min`; отступы `space/6`; радиус `radius/sm`, `radius/xs`; обводка `control/border/default`; толщина обводки `border/width/default`.
- `close`: интервал `space/6`; высота `control/height/sm`; радиус `radius/control-xs`, `radius/sm`; ширина `control/height/sm`.
- `timer`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `row`: интервал `space/12`; отступы `space/12`, `space/16`.
- `icon`: высота `icon/size/md`; ширина `icon/size/md`.
- `action`: интервал `space/4`; мин. ширина `size/button/min`; радиус `radius/xs`.
- Служебные слои (общие правила — `service-layers.md`): `safe area`: высота `os/safe-area/top`.
- Min / max корня: minWidth 280 size/toast/min, maxWidth 400 size/toast/max.
- Значений без переменной: 15 (напр. `(root):w=400`, `(root):w=375`, `(root):w=343`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Card — Web Desktop и Web Mobile; Informer — только нативное App (iOS · Android); Snack — действия в моменте, App и Web Mobile. Высота `safe area` — `os/safe-area/top` (на Web 0).
- Пауза автоскрытия по наведению — только с указателем (Web).

## 12. Figma projection
- Набор `Toast`, вариантов 15 из 15; оси: Layout, Tone.
- Борда: «Toast — борда · шаблон v3», разделов 11.
- Описание: 2776 знаков, разделы: Status: Level: Layout: Когда использовать: Когда нет: Правила: A11y: Legacy: Токены: Поверхность — Snack (26. Informer (26.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Toast`), Vue `packages/vue/src/DsToast.vue`, CSS `claude-ds/components/Toast/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsToast>`; Flutter: `DsToast`.
- Props: `wrapText`: boolean = false. В Layout=Snack показывает заголовок целиком с переносом, включая `emcd-fit`..

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 после замены на месте 13.11 (OVERLAY и SERVICE 0); после правок 13.11 (ночь: крестик Informer Neutral `icon/inverse`, полоса Informer по высоте, ряд кнопок Card по центру) не перезапускался.
- `variables-check.plugin.js` — ширина корня 400 / 375 числом.
- `audit-parity.plugin.js` — 0 (13.11, прогон по страницам компонентов).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; перепроверка Dark 15.11 пройдена (после принятия в Components `surface/raised` Dark → `neutral/700`): различим на L0–L2; на L3 приподнятая поверхность равна L3 и держится обводкой / тенью — правило, не дефект (Card; Informer — заливка `status/*/solid`); RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- DS Web Toast (`base notification`) → Layout=Card; App `informer` → Layout=Informer. Snack вынесен в отдельный набор 2026-11-09, слит обратно как Layout=Snack 2026-11-22 (экземпляры сохранены: варианты перенесены в набор Toast).
