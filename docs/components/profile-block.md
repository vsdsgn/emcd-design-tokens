# Profile block — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/profile-block.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Profile block`. Status: draft. Level: widget.
- Figma: Components, страница «Profile block» (`2746:56576`), набор `2995:1584`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Сводка аккаунта основного майнинга: аватар, логин ⓘ, UUID с копированием; ячейки «Верификация личности» (Badge Neutral с точкой статуса), ✎ после логина, «Безопасность» › (Badge «Низкая»), «Валюта отображения» ›, «Последний вход» ›; ссылка наблюдателя (Show address). Layout Row — Web, Stack — App и mobile web (03.12, 1:1 Web App «Профиль»).
- Когда использовать: вверху раздела «Профиль» / настроек: кто вошёл, UUID, верификация, безопасность, валюта отображения, последний вход.
- Когда нет: аватар с именем в шапке или меню — Avatar + текст / Menu item; строка контрагента — List item; Sheet аккаунта в App (переключение аккаунтов) — экран продукта.
- Правило выбора варианта:
  - Layout — по вьюпорту: Row на ширине Web, Stack в App и mobile web
  - верификация и безопасность — Badge S, не Status; Show security включён по умолчанию
  - Show info — по умолчанию Off (ⓘ — исключение, 04.12): подпись «Логин» понятна без подсказки; в коде showInfo пока true — NM-16
- Не делаем: Status вместо Badge; второй способ показать UUID или валюту вне виджета

## 3. Anatomy
- head (user: avatar · login — label row, login row: login · ✎ edit; uuid: id · copy)
- facts — ячейки verification · security · currency · last login (divider · row: body — label row · значение; chevron)
- watcher link — Input L Read-only
- Слои с токенами: `head`, `user`, `avatar`, `login`, `label row`, `label`, `icon/info`, `login row`, `edit`, `uuid`, `id`, `copy`, `facts`, `row`, `body`, `badge`, `icon/chevron-right`, `chevron`, `currency`, `value`, `symbol`, `watcher link`.
- Вложено: `Avatar` ×4, иконки ×16, `Icon button` ×2, `Divider` ×8, `Badge` ×4, `Input` ×2.
- Служебные слои (вариантов из 2): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Layout | Stack · Row | Stack |

Матрица полная: 2 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Login | текст | «Alexandrewang» | 2 из 2 |
| Show security | булево | вкл | 2 из 2 |
| Last login | текст | «Macbook Pro M2 Max • 1 янв 2023, 15:45:55» | 2 из 2 |
| Show address | булево | вкл | 2 из 2 |
| Show info | булево | выкл | 2 из 2 |
| Show UUID | булево | вкл | 2 из 2 |
| UUID | текст | «UUID 57a5ee68-902c-4332-8c09-f07da0f23b8f» | 2 из 2 |
| Show currency | булево | вкл | 2 из 2 |
| Currency | текст | «Рубль» | 2 из 2 |

## 6. Content / slots
- Login, Last login, UUID, валюта и подписи ячеек — одна строка, «…» (03.12)
- Row: подписи и валюта — HUG ≤ 240 (`size/chip/max`), UUID ≤ 360 (`size/popover/max`), «Последний вход» — HUG ≤ 360; на узкой ширине UUID и ячейки переносятся (шапка — min `size/card/min`)
- Stack: всё FILL по ширине карточки
- логин — HUG ≤ 200 числом, «…», сразу за ним ✎ (icon/edit 16, icon/tertiary)
- подпись «Логин» с иконкой — max 221 числом
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- строки с шевроном — кнопки с подписью ячейки; «копировать» — Icon button «Копировать UUID» / «Копировать ссылку»; бейджи — текстом, не только цветом

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/24`, `space/32`; мин. ширина `size/card/min`; отступы `space/16`, `space/20`, `space/24`, `space/32`; радиус `radius/sm`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `head`: gap2 `space/16`; интервал `space/16`, `space/24`.
- `user`: интервал `space/16`; мин. ширина `size/card/min`.
- `avatar`: высота `size/media/xl`; ширина `size/media/xl`.
- `login`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/xl`; интервал `space/4`.
- `label row`: интервал `space/4`.
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `icon/info`: высота `icon/size/2xs`; ширина `icon/size/2xs`.
- `login row`: интервал `space/4`.
- `edit`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `uuid`: заливка / цвет `surface/level-2`; интервал `space/4`; отступы `space/12`, `space/4`, `space/8`; радиус `radius/full`.
- `id`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `copy`: интервал `space/6`; высота `control/height/sm`; радиус `radius/sm`; ширина `control/height/sm`.
- `facts`: gap2 `space/16`; интервал `space/40`.
- `row`: интервал `space/8`; отступы `space/16`.
- `body`: интервал `space/8`.
- `badge`: заливка / цвет `status/danger/subtle`, `status/neutral/subtle`; интервал `space/4`; высота `size/badge-height/sm`; maxw `size/badge/max`; отступы `space/8`; радиус `radius/control-xs`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `icon/chevron-right`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `chevron`: высота `icon/size/lg`; ширина `icon/size/lg`.
- `currency`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`; интервал `space/8`.
- `symbol`: высота `size/media/xs`; ширина `size/media/xs`.
- `watcher link`: мин. ширина `size/field/min`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 2 (напр. `(root):w=343`, `(root):w=1110`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Profile block`, вариантов 2 из 2; оси: Layout.
- Борда: «Profile block — борда · шаблон v3», разделов 9.
- Описание: 1505 знаков, разделы: Status: Level: Источник: Правила: Когда использовать: Когда нет: A11y:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ProfileBlock`), Vue `packages/vue/src/DsProfileBlock.vue`, CSS `claude-ds/components/ProfileBlock/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsProfileBlock>`; Flutter: `DsProfileBlock`.
- Props: `layout`: stack | row; `login`: string или слот; `showSecurity`: boolean = true; `lastLogin`: string или слот; `showAddress`: boolean = true; `showInfo`: boolean = false; `showUUID`: boolean = true; `uUID`: string или слот; `showCurrency`: boolean = true; `currency`: string или слот.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечаний по манифесту нет.

## 15. Migration
- Legacy: Geometria Web / App, Mining US «Profile block»; основной майнинг — Web App «Профиль» (Web, mobile web)
