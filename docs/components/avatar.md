# Avatar — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/avatar.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Avatar`. Status: beta. Level: atom.
- Figma: Components, страница «Avatar» (`367:265`), набор `108:1270`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Круглое медиа: пользователь, субаккаунт, контрагент (инициал, иконка, фото) или монета (Type=Coin, бывший набор Coin, 22.11).
- Когда использовать: пользователь, субаккаунт, контрагент — в шапке, списках, карточках.
- Когда нет: устройство и раздел — Icon; несколько аватаров или монет стопкой — Avatar group.
- Правило выбора варианта:
  - Type: Image — есть фото; Text — фото нет, известно имя (1–2 заглавные буквы — имя и фамилия, 03.12); Icon — нет ни фото, ни имени.
  - Type=Coin — монета (свойство Coin) и бейдж сети (Network On + Network coin); от темы не зависит.
  - Size — одна шкала для людей и монет (22.11): 2XS 16 — монета в тексте и чипах; XS 20 — строки таблиц, Select compact; S 24 — списки App, поля; M 32 — списки и шапка; L 40 — карточки; XL 56 — профиль.
  - Status — точка «в сети» (`status/success/solid`); только там, где присутствие имеет смысл (чат поддержки, команда).
- Не делаем: три и более символа в инициалах; цвет фона как носитель смысла; квадратная форма; нажатие без обёртки-кнопки.

## 3. Anatomy
- `circle` (обрезает содержимое, `radius/full`; фон `status/neutral/subtle`, у Icon — `accent/subtle`) → `initials` (`text/tertiary`, как legacy — 24.11; было `accent/on-subtle`) | `icon` (`icon/size/md`) | `image (заменить)` + `placeholder`. Type=Text — все 6 размеров (2XS и S добавлены 24.11 по production).
- `status` — точка с обводкой `surface/current` (`border/width/strong`): на любой поверхности L0–L3 обводка совпадает с фоном.
- Вложено: иконки ×8, `symbol/coin/bitcoin-btc` ×18, `symbol/coin/tether-usdt` ×18.
- Служебные слои (вариантов из 46): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; Skeleton — загрузка.
- Default; Skeleton — круг `skeleton/base` того же размера: данные грузятся.
- Нажимаемый аватар — внутри Button / Icon button / строки списка: фокус и зона нажатия — у обёртки.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | 2XS · XS · S · M · L · XL | M |
| Type | Text · Icon · Image · Coin | Text |
| Network | Off · On | Off |
| State | Default · Skeleton | Default |

Матрица: 46 из 96.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Initials | текст | «E» | 12 из 46 |
| Status | булево | выкл | 28 из 46 |
| Coin | замена экземпляра | `symbol/coin/bitcoin-btc` | 18 из 46 |
| Network coin | замена экземпляра | `symbol/coin/tether-usdt` | 18 из 46 |

## 6. Content / slots
- Initials — 1–2 символа (решение 03.12), одна строка (`maxLines` 1, усечение «…»), внутренний отступ от края круга — `space/4` с каждой стороны: `maxWidth` = размер − 2 × `space/4` (2XS 8 · XS 12 · S 16 · M 24 · L 32 · XL 48), «…» остаётся внутри круга. У 2XS и XS два символа не помещаются — один символ. Длиннее 2 не передавать: код берёт первые буквы имени и фамилии до передачи.
- Изображение — заполняет круг (cover), центр кадра; не загрузилось — Type=Text или Icon.
- Текст 200 %: круг и инициалы не меняют размер — фиксирован осью Size (кегль в px); инициалы 1–2 символа, «…» внутри круга (отступ `space/4`).
- RTL: точка статуса — у конца строки (зеркалится), содержимое круга — нет.

## 7. Events
- Нет.

## 8. Behavior
- Статичен. Смена Type при загрузке фото — без анимации.
- Skeleton — блик `Skeleton` (1.2 с; «Уменьшить движение» — пульсация прозрачности).

## 9. Accessibility
- Рядом есть имя — `aria-hidden`; имени рядом нет — `alt` / доступное имя = имя пользователя.
- Status — в доступном имени («в сети»), не только цветом.

## 10. Tokens
- `корень`: заливка / цвет `skeleton/base`; высота `size/media/2xs`, `size/media/lg`, `size/media/md`, `size/media/sm`, `size/media/xl`, `size/media/xs`; радиус `radius/full`; ширина `size/media/2xs`, `size/media/lg`, `size/media/md`, `size/media/sm`, `size/media/xl`, `size/media/xs`.
- `circle`: заливка / цвет `accent/subtle`, `status/neutral/subtle`; высота `size/media/2xs`, `size/media/lg`, `size/media/md`, `size/media/sm`, `size/media/xl`, `size/media/xs`; радиус `radius/full`; ширина `size/media/2xs`, `size/media/lg`, `size/media/md`, `size/media/sm`, `size/media/xl`, `size/media/xs`.
- `initials`: заливка / цвет `text/tertiary`; типографика `font-weight/bold`, `font-weight/medium`, `font/family/display`, `font/family/text`, `type/heading/sm`, `type/label/md`, `type/label/sm`.
- `status`: заливка / цвет `status/success/solid`; высота `size/dot/md`, `size/dot/sm`; обводка `surface/current`; толщина обводки `border/width/strong`; ширина `size/dot/md`, `size/dot/sm`.
- `icon`: высота `icon/size/md`; ширина `icon/size/md`.
- `image (заменить)`: заливка / цвет `accent/subtle`; высота `size/media/lg`, `size/media/md`, `size/media/xl`, `size/media/xs`; ширина `size/media/lg`, `size/media/md`, `size/media/xl`, `size/media/xs`.
- `placeholder`: заливка / цвет `text/accent`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `coin`: высота `size/media/2xs`, `size/media/lg`, `size/media/md`, `size/media/sm`, `size/media/xs`; ширина `size/media/2xs`, `size/media/lg`, `size/media/md`, `size/media/sm`, `size/media/xs`.
- `network`: радиус `radius/full`; обводка `surface/current`; толщина обводки `border/width/strong`.
- Значений без переменной: 18 (напр. `circle:o=0`, `network:o=0`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Avatar`, вариантов 46 из 96; оси: Size, Type, Network, State.
- Борда: «Avatar — борда · шаблон v3», разделов 12.
- Описание: 1103 знаков, разделы: Status: Level: Type: Правила: Когда использовать: Когда нет: A11y: Поиск: Legacy:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Avatar`), Vue `packages/vue/src/DsAvatar.vue`, CSS `claude-ds/components/Avatar/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsAvatar>`; Flutter: `DsAvatar`.
- Props: `size`: 2xs | xs | s | m | l | xl; `type`: text | icon | image | coin; `network`: boolean; `initials`: string или слот; `status`: boolean = false; `skeleton`: boolean.
- Состояния (Default, Skeleton): `skeleton` — props.
- Инициалы (03.12): React `Avatar` / Vue `DsAvatar` — до 2 заглавных: `initials` или первые буквы имени и фамилии из `name`; у `2xs` и `xs` — 1. CSS: `.emcd-avatar__circle > span` — `max-width` = круг − 2 × `space/4`, одна строка «…».

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний сверх реестра.
- `variables-check.plugin.js` — нет: корень — `size/media/xs` / `md` / `lg` / `xl` (привязано 2026-11-16).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячейки — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, Status = On; кода нет — parity props пропущена.

## 15. Migration
- DS Web: avatar (status, size md / sm, state), base avatar / single → Avatar (Size XS–L, Type, Status); интерактивные state убраны — у обёртки; загрузка — State=Skeleton.
