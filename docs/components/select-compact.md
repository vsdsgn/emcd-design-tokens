# Select compact · deprecated — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/select-compact.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Select compact · deprecated`. Status: deprecated. Level: molecule.
- Figma: Components, страница «Select compact» (`2093:1269`), набор `75:1449`. Платформы: Web, Mobile web, iOS, Android.
- Лежит на странице Select.
- Системные контракты (`docs/contracts-system/`): Field (`field.md`), Floating layer (`floating-layer.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Компактный селектор без лейбла: выбор монеты, сети, валюты внутри строки, карточки, шапки виджета («USDT ▾»). По нажатию открывает Menu, на Compact — Sheet.
- Когда использовать: значение выбирается «на месте», рядом с суммой или заголовком.
- Когда нет: поле формы с лейблом и ошибкой — Select.
- Правило выбора варианта:
  - State: Default — покой; Hover — указатель; Open — список открыт (шеврон вверх); Disabled — выбор недоступен (legacy Inactive); Pressed — нажатие.
  - Show leading: On — у значения есть монета или иконка; Off — только текст (сеть, валюта без знака).
  - Leading — слот: принимает Coin или Coin stack (перетащить компонент в слот); по умолчанию одна монета.
  - Высота `size/row/compact` (36), ширина — по содержимому, не больше `size/select-compact/max` (200).
  - Один в строке; список — Menu, на Compact — Sheet.
- Не делаем: лейбл и текст ошибки; два Select compact в одной строке; замена Select в форме.

## 3. Anatomy
- Корень: подложка `action/secondary/default`, `radius/control-sm`, отступ `space/8`, зазор `space/16` между значением и шевроном; высота `size/row/compact`, max-width `size/select-compact/max`.
- `value` (зазор `space/6`): слот `Leading` (атом Coin, `size/media/sm` 24) + `text` (`type/label/md`, `font-weight/medium`, `text/primary`; max-width 122) → шеврон 16.
- `state layer` — `state/layer` × `state/hover` / `state/pressed`, `radius/control-sm`.
- Служебные слои: `focus ring`, `hit area · web` / `hit area · app`, `safe area · outer`.
- Вложено: `Avatar` ×15, иконки ×15, `_Hit area` ×30, `_Safe margin` ×15.
- Служебные слои (вариантов из 15): кольцо фокуса 15 · зона Web 15 · зона касания 15 · безопасное поле 15.

## 4. States
- Группа модели состояний (`docs/components.md`): Плашка: слой `state/layer` × `state/hover` 6 % / `state/pressed` 10 %; Disabled — токены `*/disabled`.
- Default — подложка `action/secondary/default`.
- Hover — слой `state/hover`; Pressed — слой `state/pressed`.
- Open — подложка `action/secondary/default` (без `*-pressed`), шеврон вверх; держится, пока открыт список.
- Disabled — подложка `action/disabled`, текст `text/disabled`, шеврон `icon/disabled`, монета погашена. Подложка по значению совпадает с Default (как у Button Secondary): Disabled отличают погашенные текст, шеврон и монета (стенд и решение 15.11).
- Монета во всех состояниях совпадает с подписью (USDT — монета USDT).
- Кольцо фокуса — только при навигации с клавиатуры, появляется сразу, без анимации (`service-layers.md`).

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M · L | S |
| State | Default · Hover · Open · Disabled · Pressed | Default |

Матрица полная: 15 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Text | текст | «USDT» | 5 из 15 |
| Show leading | булево | вкл | 5 из 15 |
| Leading | слот | — | 5 из 15 |
| Focus ring | булево | выкл | 5 из 15 · служебное |
| Show hit area | булево | выкл | 5 из 15 · служебное |
| Safe margin | булево | выкл | 5 из 15 · служебное |

## 6. Content / slots
- Длинный текст: одна строка, `text` усекается многоточием по max-width 122 (= 200 − отступы 8 + 8 − зазор 16 − шеврон 16 − монета 24 − зазор 6); шеврон всегда внутри подложки.
- С `wrapText` длинное значение и текст пунктов встроенного списка переносятся, включая длинные слова. Высота кнопки растёт, меню учитывает границы окна и прокручивается до активного варианта. При явном `text` показывается переданная подпись (`R-TXT-04`).
- Языки (стенд): de, ar, hi, th, ja, kk — те же пределы: одна строка, «…», шеврон внутри.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.
- Текст 200 %: те же пределы — одна строка, «…» по max-width 122; высота остаётся 36.

## 7. Events
- `click` — открывает Menu (Compact — Sheet).
- `change` — выбрано другое значение; список закрывается.
- Переключатель языка (RU / EN) — Select compact; не Button с переопределённой заливкой (аудит 26.11: Monitoring, WL).

## 8. Behavior
- Hover: слой 0 → 6 %, `motion/duration/feedback` (120 мс), `motion/easing/standard`. «Уменьшить движение»: длительности ≈ 0.
- Open держится, пока открыт список; закрытие — выбор или Esc.
- Зона нажатия ≥ `touch/min`: Web 24, касание 44 (слои `hit area · web` / `hit area · app`, проверка — Show hit area); безопасное поле — `control/safe-margin`.

## 9. Accessibility
- `button` с `aria-haspopup="listbox"` и `aria-expanded`.
- Доступное имя — что выбирается и текущее значение: «Монета: USDT».
- Enter / Space / ↓ — открыть, ↑ / ↓ — выбор, Enter — подтвердить, Esc — закрыть.

## 10. Tokens
- `корень`: заливка / цвет `action/disabled`, `action/secondary/default`; интервал `space/16`; высота `control/height/lg`, `control/height/md`, `control/height/sm`; maxw `size/select-compact/max`; отступы `space/8`; радиус `radius/control-sm`.
- `value`: интервал `space/6`.
- `coin`: высота `size/media/sm`; ширина `size/media/sm`.
- `text`: заливка / цвет `text/disabled`, `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- Служебные слои (общие правила — `service-layers.md`): `focus ring`: радиус `radius/focus-ring-sm`; обводка `border/focus-ring`; толщина обводки `border/width/focus-ring` · `hit area · web`: видимость `touch/is-fine` · `hit area · overlay`: заливка / цвет `status/danger/solid` · `hit area · app`: видимость `touch/is-coarse` · `safe area · outer`: обводка `status/success/solid`; толщина обводки `control/safe-margin` · `state layer`: заливка / цвет `state/layer`; прозрачность `state/hover`, `state/pressed`; радиус `radius/control-sm`.
- Min / max корня: maxWidth 200 size/select-compact/max.
- Значений без переменной: 30 (напр. `hit area · web:w=114`, `hit area · web:h=40`, `hit area · web:h=32`, `hit area · web:h=48`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.
- Hover — только с указателем (Web); на касании Hover нет, Pressed остаётся.
- Список: Web — Menu, Compact — Sheet.

## 12. Figma projection
- Набор `Select compact · deprecated`, вариантов 15 из 15; оси: Size, State.
- Борда: «Select compact — борда · шаблон v3», разделов 12.
- Описание: 207 знаков, разделы: DEPRECATED 26.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`SelectCompact`), Vue `packages/vue/src/DsSelectCompact.vue`, CSS `claude-ds/components/SelectCompact/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSelectCompact>`; Flutter: `DsSelectCompact`.
- Props: `wrapText`: boolean = false. Переносит выбранную подпись и варианты встроенного списка..
- Состояния (Default, Hover, Open, Disabled, Pressed): Focus, Hover, Pressed — из платформы, не props; Open — из значения или внутреннее, не props; `disabled` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — только реестр: maxWidth текстового слоя числом (text 122).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; кода нет — parity props пропущена.

## 15. Migration
- DS Web `Selector small` (Type=Default | Inactive) → Select compact (State Default | Disabled); Hover, Open, Pressed — новые.
