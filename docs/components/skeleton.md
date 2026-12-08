# Skeleton — контракт (2026-12-08)

Схема разделов — `docs/component-contract.md`. Системные правила (состояния, фокус, зоны, движение) — ссылками, не повтором.
Собрано `scripts/contract-build.mjs` из `docs/contracts/skeleton.json` (источники — `docs/ds-manifest.json` и `scripts/contract-data.mjs`) — править там, не здесь.

## 1. Identity
- Набор: `Skeleton`. Status: beta. Level: atom.
- Figma: Components, страница «Skeleton» (`366:3171`), набор `34:14`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Data presentation (`data-presentation.md`), Accessibility (`accessibility.md`), Motion & interaction (`motion-interaction.md`).

## 2. Intent
- Кирпичи скелетона: из них собираются Skeleton-состояния всех компонентов с данными (List item, Table row, Stat card, Chart card, Coin, Avatar).
- Когда использовать: загрузка данных дольше 1 с, форма будущего контента известна.
- Когда нет: идёт действие — Loading у кнопки; до 300 мс — ничего не показываем; 300 мс–1 с — Progress circle Mode=Indeterminate; известная длительность — Progress.
- Правило выбора варианта:
  - Shape — по форме будущего контента: Text — строка текста; Title — заголовок; Circle — аватар, монета, иконка; Rect — картинка, график, блок.
  - Загрузка контрола (поле, чип, бейдж, таб) — его собственный State=Skeleton, не кирпич; у кнопки Skeleton нет — она появляется вместе с контентом или показывает Loading (фигуры Button / Input / Chip сняты 2026-11-15).
  - Все скелетоны экрана — с одним общим бликом.
- Не делаем: скелетон не в форме контента; несинхронный блик у соседних скелетонов.

## 3. Anatomy
- Один слой — корень: заливка `skeleton/base`; радиус по фигуре (`radius/inner`, `radius/control`, `radius/container`, `radius/full`).
- Слой `shimmer` в Figma скрыт (в макете кадр без движения); блик живёт в коде.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Группа модели состояний (`docs/components.md`): нет: неинтерактивный элемент.
- Состояний нет: сам является состоянием загрузки других компонентов.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Shape | Text · Title · Circle · Rect | Text |

Матрица полная: 4 вариантов.

Свойства:

| Свойство | Тип | По умолчанию | Привязано в вариантах |
|---|---|---|---|
| Shimmer | булево | выкл | 4 из 4 |

## 6. Content / slots
- Текста нет: длинный текст, языки и 200 % не применимы; размер задаёт будущий контент.
- RTL: фигуры симметричны, зеркалить нечего.

## 7. Events
- Нет.

## 8. Behavior
- Блик бежит слева направо, 1.2 с, бесконечно; все скелетоны на экране — синхронно (один общий градиент; решение 2026-10-31).
- «Уменьшить движение»: блик не бежит, вместо него мягкая пульсация прозрачности; статичных скелетонов не делаем (docs/components.md).
- Пороги: до 300 мс — ничего; 300 мс–1 с — Progress circle Mode=Indeterminate; больше 1 с — Skeleton.

## 9. Accessibility
- Контейнер — `aria-busy="true"`; для читалки — «Загрузка…» (`role="status"`).

## 10. Tokens
- `корень`: заливка / цвет `skeleton/base`; радиус `radius/container`, `radius/full`, `radius/inner`.
- Значений без переменной: 8 (напр. `(root):w=200`, `(root):h=12`, `(root):w=160`, `(root):h=20`) — размеры слоёв зон и то, что перечислено в разделе 14.

## 11. Platforms
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

## 12. Figma projection
- Набор `Skeleton`, вариантов 4 из 4; оси: Shape.
- Борда: «Skeleton — борда · шаблон v3», разделов 12.
- Описание: 1453 знаков, разделы: Status: Level: Кирпичи скелетона: Цвет — Правила: A11y: Когда использовать: Когда нет: Поиск: Motion: Shimmer: Legacy:

## 13. Code projection
Код в репо: React `packages/react/src/index.js` (`Skeleton`), Vue `packages/vue/src/DsSkeleton.vue`, CSS `claude-ds/components/Skeleton/style.css`; проверка — `npm run test:code`. Прод (DSP / ui-emcd-web, Flutter) — сверка через `scripts/parity.mjs`, когда появится манифест кода.

- Vue: `<DsSkeleton>`; Flutter: `DsSkeleton`.
- Props: `shape`: text | title | circle | rect; `shimmer`: boolean = false.

## 14. Acceptance (2026-12-08)
- `audit.plugin.js` — 0 замечаний.
- `variables-check.plugin.js` — 0 замечаний.
- `audit-parity.plugin.js` — 0 (2026-11-13).
- `npm run parity` — токены набора есть в репо или ждут Publish (`docs/parity-baseline.json`); сверка props с кодом продукта — по манифесту кода, когда он будет; код в репо проверяет `npm run test:code`.
- Не проверено: полный крест 72 ячеек — на стенде 2026-11-13 просмотрены 24 (Light / Dark × EMCD / Geometria / WL × Web / iOS / Android на L0 и L1–L3 для EMCD Web), длинный текст, 6 языков, 200 %, булевы свойства; RTL стенд не проверяет; текста и булевых свойств нет; блик в Figma скрыт — не проверяется; кода нет — parity props пропущена.

## 15. Migration
- Legacy в описании не указан: state skeleton у компонентов DS Web → Skeleton-состояние компонента, собранное из кирпичей (Shape).
- MAJOR 2026-11-15: Shape Button / Input / Chip удалены → State=Skeleton у семьи полей, Chip, Badge; кнопке Skeleton не нужен.
