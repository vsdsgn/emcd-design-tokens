# Badge — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/badge.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Badge`. Status: beta. Level: atom.
- Figma: Components, страница «Badge» (`366:6`), набор `44:255`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), Data presentation (`data-presentation.md`), State management (`state-management.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Неинтерактивная метка статуса или свойства («Активен», «Новое», «−5 %», монета). Нажать нельзя.
- Когда использовать: статус строки или карточки, пометки «Новое», «Beta».
- Когда нет: действие — Button / Chip; количество — Badge Content=Number (бывший Counter); длинный текст — Suggest (в контексте страницы) или Toast (отклик на действие); состояние, которое обновляется само, — Status.
- Правило выбора варианта:
  - Tone: Success — работает / выплачено; Warning — требует внимания; Danger — ошибка / неактивен; Accent — промо / новое, информационная метка (Info = цвет бренда, тона Info нет — 2026-11-16); Neutral — свойство без оценки.
  - Style: Subtle — по умолчанию (таблицы, списки); Solid — одна главная метка на карточке или экране.
  - Size: XS 16 — только Content=Number; S 20 — таблицы и плотные списки; M 24 — карточки и шапки (по умолчанию); L 32 — крупные заголовки, промо. Рядом с Button S — Badge L.
  - Content (22.11, Counter слит в Badge): Text — подпись; Number — только число (в Tab, Nav item, Chip, фильтрах): XS 16 / S 20, квадрат `radius/xs`, Tone Neutral (Subtle) · Accent · Danger (Solid); свойство Value. В коде `content="number"`.
  - Subtle · Neutral (17.11, по продукту и макету сайдбара): обводка `border/subtle`, текст `text/secondary`.
- Не делаем: больше двух бейджей подряд; декоративная иконка; цвет как единственный носитель смысла.

## 3. Anatomy
- Корень: подложка (тон × стиль), радиус, отступы.
- `label` — текст; `icon` — смысловая иконка слева (Icon + Icon · swap). Свойства Focus ring, `Close · deprecated`, `Chevron · deprecated` удалены 14.11: бейдж неинтерактивный, интерактив — Chip.
- Вложено: иконки ×33.
- Служебные слои (вариантов из 39): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; Skeleton — загрузка.
- Default; Skeleton — одна плашка `skeleton/base` на размер, от тона и стиля не зависит (поэтому матрица 33 из 60: 30 Default + 3 Skeleton).
- Кольца фокуса нет: бейдж не нажимается; с крестиком или шевроном — это Chip.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | XS · S · M · L | M |
| Tone | Neutral · Accent · Success · Warning · Danger | Neutral |
| Style | Subtle · Solid | Subtle |
| State | Skeleton · Default | Default |
| Content | Text · Number | Text |

Матрица: 39 из 160.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Label | текст | «Активен» | 33 из 39 |
| Icon | булево | выкл | 33 из 39 |
| Icon · swap | замена экземпляра | `icon/plus` | 33 из 39 |
| Value | текст | «12» | 6 из 39 |

## 6. Content / slots
- Длинный текст: одна строка, усечение многоточием по max-width 160 (подпись 112); полный текст — в `title` / тултипе.
- Иконка — только смысловая: галочка, часы, монета.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- Нет. Удаляемый, раскрывающийся или нажимаемый — Chip, не Badge.

## 8. Behavior
- Статичен. Skeleton — блик `Skeleton` (pulse при «Уменьшить движение»).

## 9. Accessibility
- Текст читается как часть строки; цвет не единственный носитель смысла — текст есть всегда.
- Контраст текста: Subtle — `status/*/on-subtle`, `accent/on-subtle` (≥ 5.7:1); Solid — `text/on-accent` на `action/success|danger/default` (24.11: `status/*/solid` вернули к production #43a047 / #e53935 — для точек и иконок, белый текст на них < 4.5), у Warning — `text/on-warning`.
- Фокуса нет: бейдж не в порядке Tab.

## 10. Tokens
- `корень`: заливка / цвет `accent/subtle`, `action/danger/default`, `action/inverse/default`, `action/success/default`, `control/checked`, `skeleton/base`, `status/danger/subtle`, `status/neutral/subtle`, `status/success/subtle`, `status/warning/solid`, `status/warning/subtle`; интервал `space/4`, `space/6`, `space/8`; высота `size/badge-height/lg`, `size/badge-height/md`, `size/badge-height/sm`; maxw `size/badge/max`, `size/counter/max`; minh `size/counter-height/md`, `size/counter-height/sm`; мин. ширина `size/counter-height/md`, `size/counter-height/sm`; отступы `control/padding-x/md`, `control/padding-x/sm`, `space/4`, `space/6`, `space/8`; радиус `radius/control-sm`, `radius/control-xs`, `radius/full`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `icon`: высота `icon/size/2xs`, `icon/size/sm`, `icon/size/xs`; ширина `icon/size/2xs`, `icon/size/sm`, `icon/size/xs`.
- `label`: заливка / цвет `accent/on-subtle`, `status/danger/on-subtle`, `status/success/on-subtle`, `status/warning/on-subtle`, `text/inverse`, `text/on-accent`, `text/on-warning`, `text/primary`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`, `type/label/sm`.
- `value`: заливка / цвет `text/on-accent`, `text/secondary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`, `type/overline`.
- Min / max корня: maxWidth 160 size/badge/max, minWidth 16 size/counter-height/sm, maxWidth 40 size/counter/max, minHeight 16 size/counter-height/sm, minWidth 20 size/counter-height/md, minHeight 20 size/counter-height/md.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Badge`, вариантов 39 из 160; оси: Size, Tone, Style, State, Content.
- Борда: «Badge — борда · шаблон v3», разделов 12.
- Описание: 2655 знаков, разделы: Status: Level: Content: Бейдж: Когда использовать: Когда нет: Правила тона: Правила стиля: Размер: Цвета текста: Иконка: A11y:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Badge`), Vue `packages/vue/src/DsBadge.vue`, CSS `claude-ds/components/Badge/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsBadge>`; Flutter: `DsBadge`.
- Props: `size`: xs | s | m | l; `tone`: neutral | accent | success | warning | danger; `style`: subtle | solid; `content`: text | number; `label`: string или слот; `icon`: boolean = false; `value`: string или слот; `skeleton`: boolean.
- Состояния (Skeleton, Default): `skeleton` — props.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — `maxWidth 112 @label` числом (корень — `size/badge/max`).
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, текст 200 % — снимаются при замене набора (фаза C, после точки отката).

## 15. Migration
- DS Web `base badge / {neutral|brand|danger|success|warning} --1.5` → Tone Neutral | Accent | Danger | Success | Warning. MAJOR 2026-11-16: тон Info удалён (Info = цвет бренда) — экземпляры Info → Accent.
- size sm | md | lg → Size S | M | L; style tinted | filled → Style Subtle | Solid; state skeleton → State=Skeleton.
- var `text eraseble` → Chip с Remove; `next` → Chip с Trailing icon; `text counter` → Counter; `coin` → Icon + Icon · swap (монеты — в Symbols).
