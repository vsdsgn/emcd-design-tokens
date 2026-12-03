# Profile block — контракт · draft (2026-12-03)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Profile block`. Status: draft. Level: widget.
- Figma: Components, страница «Profile block» (`2746:56576`), компонент `2746:56577`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Не описано.
- Когда использовать: не описано
- Когда нет: не описано
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `user`, `avatar`, `login`, `label row`, `label`, `icon/info`, `verification`, `status`, `security`, `icon/chevron-right`, `badge`, `last login`, `value`, `watcher link`.
- Вложено: `Avatar` ×1, иконки ×3, `Status` ×1, `Badge` ×1, `Input` ×1.
- Служебные слои (вариантов из 1): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Осей нет: один компонент.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Login | текст | «Alexandrewang» | 1 из 1 |
| Show security | булево | выкл | 1 из 1 |
| Last login | текст | «Macbook Pro M2 Max • 1 янв 2023, 15:45:55» | 1 из 1 |
| Show address | булево | вкл | 1 из 1 |
| Show info | булево | вкл | 1 из 1 |

## 6. Content / slots
- Login, Last login и подписи разделов — одна строка, «…» (03.12)
- подпись «Логин» с иконкой — max 221 числом (ширина колонки при 343), токена нет
- min ширины — `size/card/min` 280

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-1`; интервал `space/24`; мин. ширина `size/card/min`; отступы `space/16`, `space/20`; радиус `radius/sm`; обводка `border/subtle`; толщина обводки `border/width/default`.
- `user`: интервал `space/16`.
- `avatar`: высота `size/media/xl`; ширина `size/media/xl`.
- `login`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/xl`; интервал `space/4`.
- `label row`: интервал `space/4`.
- `label`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `icon/info`: высота `icon/size/2xs`; ширина `icon/size/2xs`.
- `verification`: интервал `space/8`.
- `status`: интервал `space/8`.
- `security`: интервал `space/8`.
- `icon/chevron-right`: высота `icon/size/sm`; ширина `icon/size/sm`.
- `badge`: заливка / цвет `status/danger/subtle`; интервал `space/6`; высота `size/badge-height/md`; maxw `size/badge/max`; отступы `control/padding-x/sm`; радиус `radius/control-xs`.
- `last login`: интервал `space/8`.
- `value`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `watcher link`: мин. ширина `size/field/min`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 1 (напр. `(root):w=343`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Компонент `Profile block`; оси: нет.
- Борда: «Profile block — борда · шаблон v3», разделов 6.
- Описание: 805 знаков, разделы: Status: Level: Источник: Когда использовать: Когда нет:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`ProfileBlock`), Vue `packages/vue/src/DsProfileBlock.vue`, CSS `claude-ds/components/ProfileBlock/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsProfileBlock>`; Flutter: `DsProfileBlock`.
- Props: `login`: string или слот; `showSecurity`: boolean = false; `lastLogin`: string или слот; `showAddress`: boolean = true; `showInfo`: boolean = true.

## 14. Acceptance (2026-12-03)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
