# Референсы DS 2.0 — что откуда брать

Основа не меняется: наш скилл design-studio (правила и его референсы), токены DS 2.0, legacy DS и продукты. Всё ниже — **дополнительные** библиотеки: подсматривать поведение и детали, когда наших источников не хватает. Значения всегда наши.

- Arc UI — подсказки по состояниям, клавиатуре, доступности и движению продуктовых компонентов.
- designsystems.surf (03.12, от Стефана) — каталог: по каждому компоненту (~2500) ссылки на его документацию в ~70 зрелых системах (Material, Carbon, Atlassian, Fluent, Spectrum, Apple HIG…). Своего контента об анатомии и состояниях нет — это навигатор. Берём для сверки бордов: «какие состояния и блоки бывают у компонента» — смотреть 3–5 систем по ссылкам и решать по нашему тесту (`docs/levels.md`), а не копировать. Платные инструменты сайта (аудит токенов, экспорт) не используем: у нас свои проверки.
- Componentry, Space UI, Skecher UI, Planes — идеи для выразительного слоя (промо, сайт, онбординг, AI-сценарии); не в рабочих экранах.

## Arc UI (uiarc.dev) — где может пригодиться

144 компонента и 84 блока, у каждого markdown-спецификация: when / when not, props, keyboard, accessibility, motion, responsive. Индекс: uiarc.dev/llms.txt.

| Наша задача | Arc | Что берём |
|---|---|---|
| Ввод кода 2FA | OTP input (block), Sign in | вставка кода, автопереход, Backspace назад, `autocomplete="one-time-code"`, одна «скользящая» рамка фокуса, встряска при ошибке, role=group + aria-label «цифра N из M» |
| Пароль с требованиями | Password field, Password strength, Sign up form | показ пароля, сила пароля, требования по мере ввода |
| Подтверждение опасного (вывод, удаление) | Confirm morph, Hold to confirm | подтверждение на месте с отменой; удержание для необратимого |
| Копирование адреса | Copy button | мгновенное подтверждение на месте (иконка → галочка) |
| Datepicker, период | Date picker, Date range picker, Calendar, Time picker | диапазон с пресетами, растущая подсветка диапазона |
| Multiselect, поиск | Multi-select, Combobox, Search field, Tag input | выбранные значения не ломают поле, поиск в списке |
| Сумма, лимиты | Number field, Usage meter, Animated counter | ограничения с отталкиванием на пределе, «докрутка» чисел |
| Пагинация, таблицы | Pagination, Sortable data table, Filter toolbar | границы, сброс фильтров рядом с ними |
| Таймлайн статуса | Timeline, Stepper | события по дням, новые сверху |
| Загрузка файла (KYC) | File dropzone, File upload | ограничения, прогресс, ошибка на файле |
| Уведомления | Notification center, Toast stack | группировка, прочитано, стек тостов |
| Графики | Line chart, Bar chart, Donut, Gauge, Sparkline, Brush chart | скраб по графику, морфинг между периодами, тултип |
| Карточки | Card, Metric card | структура, состояния загрузки |
| Пустые состояния, скелетоны | Empty state, Skeleton, Skeleton morph | скелетон «вырастает» в контент |
| Безопасность | Security settings, API keys | пошаговая настройка 2FA, секрет показывается один раз |

### Правила движения, взятые у Arc (дополняют motion.md)

- **Пружины для прерываемого**: `smooth` 0.4 s, bounce 0 — панели, высота, переключатель, прогресс; `snappy` 0.26 s, bounce 0.12 — нажатия, мелкие индикаторы; `morph` 0.42 s, bounce 0.16 — скользящая подсветка (табы, сегменты). Всё, что показывает состояние, — без отскока.
- **Кнопка, открывающая меню/поповер, не сжимается** при нажатии — только цвет (иначе меню позиционируется от уменьшенного размера).
- **Одно непрерывное движение** на взаимодействие, не «проявление, потом сдвиг, потом масштаб».
- **Числа докручиваются** до нового значения, `tabular-nums`, фиксированная ширина.
- **Подтверждение действия на переднем плане — на месте** (кнопка → «Сохранено»), без тоста. Тост — для фоновых результатов.

## Выразительный слой

| Источник | Для чего у нас | Границы |
|---|---|---|
| Componentry (componentry.dev) | промо-герои сайта, лендинги продуктов (Coinhold, Geometria), сторителлинг | только Site и Media & Promo |
| Space UI (spaceui.one) | AI-сценарии (ассистент), лоадеры ожидания, выразительные слайдеры в промо | не в формах и таблицах |
| Skecher UI (skecher-ui.com) | микровзаимодействия онбординга, анимация текста заголовков, AI-чат | одно выразительное место на экран |
| Planes (useplanes.com) | логины, промо-блоки, command palette; модель «agent-ready» (MCP + llms.txt) | шейдеры и физика — только промо |

Обязательно для всего выразительного: `prefers-reduced-motion` → статичная версия; режим Lite (`data-perf="low"`) → без WebGL и blur; брендовые цвета только из токенов.

## Agent-ready: что берём для самой DS 2.0

Arc и Planes отдают агентам `llms.txt` и markdown на каждый компонент. У нас описания компонентов в Figma уже устроены так же (когда / когда нет / правила / A11y / поиск / legacy). План: выгружать их скриптом в `docs/components/<name>.md` + `llms.txt` в репо — это вход для Claude Design и для Claude Code при вёрстке.

## Токены и движение (2026-10-14)

| Источник | Для чего у нас |
|---|---|
| DTCG Format Module 2025.10 (designtokens.org) | целевой формат `tokens/**`: цвет со `colorSpace`, `{value, unit}`, cubicBezier массивом, transition — парковка в OPEN-QUESTIONS |
| Open Props (open-props.style) | референс имён motion-токенов: ~70 кривых, 21 анимация — сверять, когда расширяем `motion/*` (этап 3); значения наши |
| Design Token Kit, Terrazzo `tz lint` | валидация DTCG и поиск дублей в CI — после перехода на 2025.10 |
| TokensBrücke (Figma → DTCG 2025.10) | эталон вывода easing / motion при переходе; наш экспорт не заменяет |
| Springs Studio (springs.studio) | генератор spring → easing / duration с экспортом CSS / JSON — сверять кривые, когда расширяем `motion/*` (этап 3) |
| Balsa UI (balsa-ui.com) | DS и исходники компонентов для агентов — ещё один образец agent-ready упаковки, как Arc / Planes (этап 3, Claude DS) |
| Design Compass Plus (отчёт 2026-10-14) | AI-native DS: Intention · Data · Execution, короткий `design.md`, правила выбора паттерна (Tabs, Select, Text field, Button) — вход для этапа 3 |

## Signal (Archetype AI) — archetypeai.io/signal, 2026-11-04

Дизайн-система для Physical AI (потоки сенсорных данных): legibility, hierarchy, composition. Открыта: MIT, npm `@archetypeai/ds-lib-tokens` (+ `ds-ui-svelte-console`, `-labs`, `ds-cli`, 0.21.0), агентские скиллы — github.com/archetypeai/agent-skills. Страница Signal рендерится JS — читали README и `theme.css` пакета. Значения всегда наши; берём приёмы.

| Что у них | Наше состояние | Решение |
|---|---|---|
| Агентский слой едет вместе с DS: CLI кладёт в репо проекта `CLAUDE.md`/`AGENTS.md` + `ds-manifest.json`; скиллы apply-ds, build-pattern, аудит a11y; правило «scaffold, don't reinvent» | `CLAUDE.md`, `claude-ds/`; `design.md` / `llms.txt` — в парковке | сверить с парковкой «Agent-ready слой»: `ds-manifest.json` = манифест для parity-проверки |
| Интервал у **каждого** кегля: line-height в целых px + letter-spacing (чем крупнее, тем плотнее: 0.02em → −0.04em); запрет `leading-*`/`tracking-*` рядом с `text-*` | `letter-spacing/*` и `line-height` есть в Foundations, но парой с кеглем — не проверено | проверить: у каждого `font-size/N` есть пара; запрет «руками» — в `components.md` |
| `text-2xs` 10 px — нижний предел плотных метаданных, вместо произвольных 10/11 | в шкале 10 не выделен | в парковку: нужен ли пол 10 px (Counter, Chart, Monitoring) |
| Метрически подогнанные fallback-шрифты (`size-adjust` + ascent/descent override, per-OS базы) + preload 3 начертаний (Book, Medium, Mono Book), `crossorigin` обязателен | `performance.md`: «запасной с `size-adjust`» — только план | **пригодится при замене Roobert (п. 9 прошлого этапа)**: взять метод (`@capsizecss`) |
| Поверхности: ступень 850, `--table` отдельным токеном (= card сегодня, но могут разойтись), `--table-header` на ступень назад, `--table-section` глубже | L0–L3 с 150/850 уже есть; отдельных table-токенов нет | проверить: нужны ли `surface/table*` отдельно от Card (Table row / Table header cell) |
| Толщина иконок по роли: default 1 · interactive 1.25 · status 1.5 · emphasis 2 | один `icon/stroke/regular` (Web 1.5 / App 1.7) | в парковку (вместе с «Брендовым характером иконок») |
| Скроллбар темой на `*` (стандартные `scrollbar-color/width`, без `::-webkit-scrollbar`), токены `scrollbar`, `scrollbar-track`, `scrollbar-width` | токены `scrollbar` в theme есть; в build-слое глобального правила нет | быстрое: проверить `ds.min.css`, добавить правило на `*` |
| Базовый слой для голых тегов: `span`, `label`, `code`, `a` намеренно без размера (правило элемента перебивает родителя); `a` — только `cursor:pointer` | не описано | в парковку: правило «структурные теги наследуют» для web base layer |
| Статусы `neutral / good / warning / critical`; радиус интерактивных `--atai-radius-interactive` | `status/*`, `radius/control` | совпадает, ничего не берём |
