# Section header — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/section-header.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Section header`. Status: beta. Level: molecule.
- Figma: Components, страница «Section header» (`2342:1340`), набор `2342:1351`. Платформы: Web, Mobile web, iOS, Android.
- Страница «Section header»; новый набор 19.11 (Калькулятор и Настройки App). Вложенных наборов нет: контрол кладётся в слот Trailing. Beta 20.11 по репо: Status в описании набора в Figma меняется отдельно.
- Системные контракты (`docs/contracts-system/`): Action placement (`action-placement.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Заголовок раздела страницы (L) или секции внутри карточки / формы (S, M): Title, необязательная Caption, слот Trailing справа.
- Когда использовать: разделы страницы на фоне над карточкой — Size L («Площадки», «Устройства» с «К площадкам»; Мониторинг 21.11); секции карточки («Переводить на Coinhold», «Типы уведомлений»), подсекции («Сколько переводить?», «Прогноз доходности»).
- Когда нет: заголовок страницы — Page header (L — на шаг ниже: heading/lg при heading/xl у страницы); шапка виджета — Card / Chart card; подпись поля — Label поля.
- Правило выбора варианта:
  - Size: S — `type/label/md` (14) Medium: подсекция; M — `type/label/lg` (16) Medium: секция карточки (по умолчанию); L — `type/heading/lg`, шрифт заголовков (`font/family/display`), Bold: раздел страницы на фоне (21.11).
  - От L до содержимого раздела — `layout/gutter` (patterns 2.2, уровень 8); Trailing у L — Button Link «К разделу».
  - Show caption: On — пояснение под заголовком (`type/body/sm`, `text/secondary`); по умолчанию Off.
  - Show trailing: On — один контрол секции в слоте Trailing: Toggle, Button Link, Badge, Button Tertiary + chevron-down (выбор; Select compact · deprecated, 07.12); по умолчанию Off.
  - Своих отступов сверху / снизу нет — ставит родитель (зазор карточки).
- Не делаем: Section header как заголовок страницы или шапка виджета; L внутри карточки; свои отступы сверху / снизу; заголовок секции простым текстом там, где есть набор.

## 3. Anatomy
- Корень — ряд, зазор `space/16` между текстом и Trailing, Trailing по центру по высоте; ширина образца 360 числом.
- `text` — вертикальный стек: зазор `space/2` (S) / `space/4` (M); занимает остаток ширины.
- `title` — `text/primary`: L `font/family/display` Bold `type/heading/lg`; S / M `font/family/text` Medium `type/label/md` / `type/label/lg`.
- `caption` — `font/family/text`, `type/body/sm`, `text/secondary` (Show caption).
- Слот `Trailing` — зазор `space/12`, не сжимается (Show trailing).
- Служебные слои (вариантов из 3): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент; интерактивно содержимое Trailing.
- Оси State нет: состояния — у контрола в Trailing.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Size | S · M · L | M |

Матрица полная: 3 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Trailing | слот | — | 3 из 3 |
| Title | текст | «Прогноз доходности» | 3 из 3 |
| Caption | текст | «Расчёт по текущему курсу» | 3 из 3 |
| Show caption | булево | выкл | 3 из 3 |
| Show trailing | булево | выкл | 3 из 3 |

- Title, Caption — текст; Show caption, Show trailing — по умолчанию Off; Trailing — слот.

## 6. Content / slots
- Под `emcd-fit` Title и Caption занимают по одной строке и усекаются многоточием. Включите `wrapText`, когда длинный заголовок или пояснение должны читаться целиком (`R-TXT-04`). Текст переносится в своей колонке, Trailing сохраняет ширину. Min ширины — `size/card/min`.
- RTL: порядок слотов зеркалится (leading ↔ trailing), смысловые стрелки и шевроны отражаются, цифры и латиница — нет.

## 7. Events
- Своих нет: события — у контрола в Trailing (Toggle, Button).

## 8. Behavior
- Статичен.

## 9. Accessibility
- Title — настоящий заголовок `h2`–`h4` (`level`, по умолчанию `h3`): секции видны в навигации читалки по заголовкам.
- `wrapText` сохраняет уровень заголовка и порядок обхода. Длинный текст доступен в самой секции без дополнительной остановки фокуса.
- Контрол в Trailing подписан своим текстом (Toggle — с именем секции).

## 10. Tokens
- `корень`: интервал `space/16`; мин. ширина `size/card/min`.
- `text`: интервал `space/2`, `space/4`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font-weight/medium`, `font/family/display`, `font/family/text`, `type/heading/lg`, `type/label/lg`, `type/label/md`.
- `caption`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/sm`.
- `Trailing`: интервал `space/12`.
- Min / max корня: minWidth 280 size/card/min.
- Значений без переменной: 3 (напр. `(root):w=360`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Section header`, вариантов 3 из 3; оси: Size.
- Борда: «Section header — борда · шаблон v3», разделов 11.
- Описание: 1403 знаков, разделы: Status: Level: Size: Когда использовать: Когда нет: Правила: A11y: Поиск: Beta (20.

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`SectionHeader`), Vue `packages/vue/src/DsSectionHeader.vue`, CSS `claude-ds/components/SectionHeader/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSectionHeader>`; Flutter: `DsSectionHeader`.
- Props: `wrapText`: boolean = false. Показывает заголовок и подпись полностью с переносом, включая `emcd-fit`..
- `level` — уровень заголовка 2–4 (по умолчанию `h3`); `trailing` или `children` — слот; `showCaption` / `showTrailing` по умолчанию — есть ли содержимое.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — не прогонялся: перевод в beta 20.11 по репо (код, README, `docs/patterns.md`); плагины — вместе с правкой описания набора в Figma.
- `variables-check.plugin.js` — не прогонялся: перевод в beta 20.11 по репо (код, README, `docs/patterns.md`); плагины — вместе с правкой описания набора в Figma.
- `audit-parity.plugin.js` — не прогонялся: перевод в beta 20.11 по репо (код, README, `docs/patterns.md`); плагины — вместе с правкой описания набора в Figma.
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: стенд (Light / Dark × бренды × платформы × L0–L3, длинный текст, 6 языков, 200 %, RTL); код есть (React / Vue / CSS), манифеста кода нет — parity props пропущена.

## 15. Migration
- Legacy нет: новое 19.11 (Калькулятор, Настройки App). Заголовки секций текстом на `type/label/*` в экранах «Настройки · Уведомления», «Настройки · Вывод», «Watcher-link» — заменить на Section header после Publish (`docs/patterns.md`).

Осталось доделать (после пакета правок beta 2026-11-13):
- Figma: Status в описании набора → beta; добавить раздел «Когда использовать:» (draft-audit DESC).
- Плагины audit / variables-check / audit-parity и стенд.
