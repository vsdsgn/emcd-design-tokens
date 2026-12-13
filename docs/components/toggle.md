# Toggle — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/toggle.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Toggle`. Status: beta. Level: atom.
- Figma: Components, страница «Toggle» (`323:2`), набор `323:227`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Переключатель: мгновенно включает настройку, без «Сохранить». Основа — legacy `baseToggle` (дорожка 48×28 / 40×24, ползунок 20 / 16).
- Когда использовать: настройка применяется сразу (уведомления, автовывод, 2FA-подтверждения).
- Когда нет: нужна кнопка «Сохранить» или отложенное применение — Checkbox; выбор одного из вариантов — Radio / Segmented.
- Правило выбора варианта:
  - Status: Off | On.
  - Size: S — дорожка 40×24, подпись 14/20 (плотные списки, таблицы); M — 48×28, подпись 16/24 (настройки, формы; по умолчанию).
  - Control position: End (по умолчанию) | Start; в одной группе — одинаково.
  - Ошибки (Tone=Danger) нет: неудача → откат положения + Toast.
  - Без видимой подписи (26.11, аудит 9 продуктов: ~740 из ~750 контролов в таблицах и строках): Show label = Off у вложенного `_Selection control`, в коде `showLabel={false}` — подпись уходит в aria-label. Контрол в строке — слот List item / Table cell.
- Не делаем: Toggle в форме с «Сохранить»; Toggle для выбора одного из вариантов; Disabled без объяснения причины; дублировать состояние текстом «Вкл / Выкл».

## 3. Anatomy
- Строка: `label` + `description` + `track` (дорожка с ползунком). Всё — внутри экземпляра базы `_Selection control`; контрол — экземпляр глифа.
- Служебные: `state layer` и `focus ring` на дорожке, зоны — на всю строку, `safe area · outer`.
- Вложено: `_Selection control` ×32.
- Служебные слои (вариантов из 32): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): Контрол выбора: слой `state/layer` на глифе, выбранное — `control/checked`; Pressed — масштаб 0.96.
- Default, Hover, Pressed, Disabled × Status Off | On.
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`). Кольцо вокруг дорожки, зазор 2.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Status | Off · On | Off |
| Size | S · M | M |
| Control position | End · Start | End |
| State | Default · Hover · Pressed · Disabled | Default |

Матрица полная: 32 вариантов.

## 6. Content / slots
- Label — что включается («Автовывод»), а не действие («Включить автовывод»).
- Длинный текст (03.12): ширина — по содержимому до 480 (`size/field/max`): корень и вложенный `_Selection control` HUG, длинная подпись занимает до 480 и дальше «…» (предел подписи = 480 − контрол − зазор `space/12` у обоих размеров: Box 448, Toggle S 428, M 420; Start и End дают одну ширину, волна 8, 03.12), полный текст — в Tooltip (Web); Description — до 2 строк (`maxLines` 2) той же ширины, дальше «…». В колонке фиксированной ширины (Selection group Vertical) экземпляр FILL, слои `_Selection control` → `text` → `label row` → `description` FILL — подпись усекается по колонке, описание — 2 строки «…» (финальная волна 03.12: в Selection group Vertical так во всех 48 вложенных; отдельный Checkbox / Radio / Toggle в колонке уже 480 — те же переопределения, сам он по содержимому не сжимается: HUG-корень Figma растёт до 480). В коде — само (`max-width: min(480px, 100%)`, `min-width: 0`). Текст 200 % и языки — те же пределы строк.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет. Ползунок в On — у конца строки.

## 7. Events
- `change` (boolean); при неудаче сервер-действия — откат значения.

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Переключение: ползунок едет 200 мс (`motion/duration/enter`, `motion/easing/standard`), цвет дорожки — так же; «Уменьшить движение» — мгновенно.
- Хаптик: `haptic/selection` на касании.
- Кликается вся строка. Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `role="switch"`, `aria-checked`; Пробел и Enter переключают.
- Состояние не только цветом: положение ручки.

## 10. Tokens
- `корень`: maxw `size/field/max`.
- `_Selection control`: интервал `space/12`; maxw `size/field/max`.
- Min / max корня: maxWidth 480 size/field/max.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.

## 12. Figma projection
- Набор `Toggle`, вариантов 32 из 32; оси: Status, Size, Control position, State.
- Борда: «Toggle — борда · шаблон v3», разделов 12.
- Описание: 2544 знаков, разделы: Status: Level: Переключатель: Подробно: • M — • Hover / Pressed — • Переключение — • Кликается вся строка. • В прототипе Figma: • Label — Правила: Сборка:
- Заменён на месте 2026-11-13: набор собран от базы `_Selection control` (`selection-control.md`), ид. набора и экземпляры в продуктах сохранены.
- Свойства Label, Description, Show label, Show description, Show hit area, Safe margin — на вложенном слое `_Selection control`; Focus ring — на глифе контрола. Растянул контрол по ширине (FILL) — слоям `_Selection control`, `text`, `label row` поставить Fill; по умолчанию все HUG — ширина по содержимому до 480 (03.12).
- Автоматическое растяжение при изменении только корня (09.12, E-601) остаётся открытым: изолированные прототипы полной цепочки Fill и поперечной раскладки с абсолютным контролом сжимались до 280, но нарушали естественный рост HUG от длинной подписи. На исходные 32 варианта правки не перенесены; существующие overrides фиксированных колонок остаются действующим способом.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Toggle`), Vue `packages/vue/src/DsToggle.vue`, CSS `claude-ds/components/Toggle/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsToggle>`; Flutter: `DsToggle`.
- Props: `status`: boolean; `size`: s | m; `controlPosition`: end | start; `disabled`: boolean.
- Состояния (Default, Hover, Pressed, Disabled): Focus, Hover, Pressed — из платформы, не props; `disabled` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — `maxWidth 436 @label` числом в базе — ждёт токена `size/*`.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- DS Web `baseToggle with text`: active → Status Off | On; disable → State=Disabled; size sm | md → Size S | M; danger не переносим (ошибка → откат + Toast).
