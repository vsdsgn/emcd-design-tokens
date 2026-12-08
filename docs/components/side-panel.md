# Side panel — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/side-panel.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Side panel`. Status: draft. Level: organism.
- Figma: Components, страница «Side panel» (`364:3871`), набор `58:457`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Overlay (`overlay.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Side panel: детали объекта и редактирование без ухода со страницы на Large+ (Web) — справа, на всю высоту.
- Когда использовать: быстрый просмотр одного объекта из списка или таблицы на Web (Large+).
- Когда нет: форма, выгрузка, правка настройки — Modal MD (patterns §6.3); короткое подтверждение — Modal SM; Compact — Sheet или экран Inner (patterns §6.3); сценарий из нескольких шагов — отдельная страница.
- Правило выбора варианта:
  - M 400 — просмотр; L 480 — форма
  - Footer липкий снизу: Secondary + Primary; Body скроллится

## 3. Anatomy
- Слои с токенами: `header`, `title`, `Header actions`, `close`, `Body`, `Хешрейт, история, настройки воркера. Контент — в слот Body.`, `Footer`, `Button`.
- Вложено: `Icon button` ×2, `Button` ×4.
- Служебные слои (вариантов из 2): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | M · L | M |

Матрица полная: 2 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Title | текст | «Воркер rig-01» | 2 из 2 |
| Show close | булево | вкл | 2 из 2 |
| Show footer | булево | вкл | 2 из 2 |
| Header actions | слот | — | 2 из 2 |
| Body | слот | — | 2 из 2 |
| Footer | слот | — | 2 из 2 |
| Show header actions | булево | выкл | 2 из 2 |

## 6. Content / slots
- Заголовок — одна строка, «…» (03.12)
- заглушка Body — до 6 строк; содержимое слота — по правилам вложенных компонентов
- ширина M — `size/side-panel` (400), L — 480 (числом, токена нет)

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: эффект `material/thick/blur`, `shadow/ambient`, `shadow/key`; заливка / цвет `material/thick/fill`; интервал `space/16`; отступы `surface/padding/lg`; обводка `border/subtle`; ширина `size/side-panel`.
- `header`: интервал `space/12`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/heading/md`.
- `Header actions`: интервал `space/4`.
- `close`: интервал `space/6`; высота `control/height/md`; радиус `radius/control`; ширина `control/height/md`.
- `Body`: интервал `space/12`.
- `Хешрейт, история, настройки воркера. Контент — в слот Body.`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `Footer`: интервал `space/8`.
- `Button`: заливка / цвет `action/primary/default`, `action/secondary/default`; интервал `space/4`; высота `control/height/md`; мин. ширина `size/button/min`; отступы `space/12`; радиус `radius/control`.
- Значений без переменной: 3 (напр. `(root):h=720`, `(root):w=480`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Side panel`, вариантов 2 из 2; оси: Size.
- Борда: «Side panel — борда · шаблон v3», разделов 6.
- Описание: 1351 знаков, разделы: Status: Level: Side panel: Когда использовать: Когда нет: Правила: A11y: Поиск: Legacy: Motion: Expressive (привязано): Тень:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsSidePanel>`; Flutter: `DsSidePanel`.
- Props: `size`: m | l; `title`: string или слот; `showClose`: boolean = true; `showFooter`: boolean = true; `headerActions`: string или слот; `body`: string или слот; `footer`: string или слот; `showHeaderActions`: boolean = false.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечаний по манифесту нет.

## 15. Migration
- Legacy: Legacy нет; опоры в проде нет: детали устройства (Firmware) и настройка отчёта (Web App) — большая модалка, не боковая панель → детали — Modal (`docs/migration/prod-refs-2026-11-14.md`).
