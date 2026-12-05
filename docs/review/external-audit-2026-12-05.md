# EMCD DS 2.0 — независимый внешний аудит

**Дата:** 2026-12-05  
**Статус:** первый проход, частичный аудит  
**Репозиторий:** [vsdsgn/emcd-design-tokens, main](https://github.com/vsdsgn/emcd-design-tokens)  
**Бриф:** [external-audit-brief.md](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/review/external-audit-brief.md)  
**Режим:** read-only. Изменения в Figma, документацию и код не вносились.

## 0. Контекст для Claude

Это отчёт независимого аудитора, а не утверждённый план изменений. Перед использованием каждой находки необходимо проверить актуальный HEAD, текущий узел Figma и последние решения в HANDOFF / OPEN-QUESTIONS. Ссылки на строки относятся к main на момент проверки и могут сместиться. Если дефект уже исправлен или зарегистрирован, не дублировать его. Не менять публичный API без соблюдения правил миграции 1:1 и next-major. Предложения из раздела 3 не считать принятыми решениями.

Приоритет источников: решения от 04.12 → HANDOFF / OPEN-QUESTIONS → системные правила → контракты → Figma и код. Предусмотренные в next-major расхождения и известные проблемы публикации Foundations (Top bar 48 вместо 52, Sidebar 240 вместо 252) исключены из новых находок.

### Источники

- [CLAUDE.md](https://github.com/vsdsgn/emcd-design-tokens/blob/main/CLAUDE.md)
- [HANDOFF](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/HANDOFF.md), [OPEN-QUESTIONS](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/OPEN-QUESTIONS.md)
- [RULES](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/RULES.md), [BUILD-RULES](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/BUILD-RULES.md), [levels](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/levels.md), [patterns](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md)
- [Component contract](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/component-contract.md), [контракты компонентов](https://github.com/vsdsgn/emcd-design-tokens/tree/main/docs/components), [манифест](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/ds-manifest.json)
- [ERRORS-LOG](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/ERRORS-LOG.md), [LESSONS](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/LESSONS.md), [исключения токенизации](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/exceptions.md)
- [next-major](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/migration/next-major.md), [legacy-map](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/migration/legacy-map.md)
- [Tokens](https://github.com/vsdsgn/emcd-design-tokens/tree/main/tokens), [Figma exports](https://github.com/vsdsgn/emcd-design-tokens/tree/main/figma), [React](https://github.com/vsdsgn/emcd-design-tokens/tree/main/packages/react), [Vue](https://github.com/vsdsgn/emcd-design-tokens/tree/main/packages/vue), [Styles](https://github.com/vsdsgn/emcd-design-tokens/tree/main/packages/styles)
- Figma: [Foundations](figma:file), [Components](figma:file), [Icons / Symbols](figma:file), [Illustrations](figma:file).

## 1. Реестр находок

**14 находок: 5 high, 7 medium, 2 low.** Серьёзность отражает оценку аудитора. Код проверен статически; поведенческие сценарии требуют воспроизведения в браузере.

| ID | Где (файл:строка / Figma) | Что не так | Нарушенное правило или источник | Серьёзность | Что сделать |
|---|---|---|---|---|---|
| EXT-01 | [React Modal:153–178](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L153-L178), [Vue Modal:15–42](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/vue/src/DsModal.vue#L15-L42) | Не реализованы удержание клавиатурного фокуса внутри модального окна и его возвращение на триггер. `aria-modal` сам по себе этого не обеспечивает. | [Modal §8–9](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/modal.md#L82-L91) | high | Реализовать единый механизм управления фокусом в оверлеях React и Vue. |
| EXT-02 | [React Modal:155–177](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L155-L177), [Vue Modal:17–22](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/vue/src/DsModal.vue#L17-L22) | `showClose=false` скрывает крестик, но не блокирует Escape и клик по затемнению. Закрытие необратимого шага не контролируется отдельным свойством. | [Modal §2, §7, §9](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/modal.md#L16-L27) | high | Ввести согласованное управление dismissal, независимое от видимости крестика. |
| EXT-03 | [React Modal:155–160](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L155-L160), [React Sheet:1646–1651](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L1646-L1651) | Каждый открытый оверлей самостоятельно подписывается на Escape. При двух вложенных окнах одно нажатие может вызвать закрытие обоих. Аналогичная реализация в Vue. | [Modal §2](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/modal.md#L23-L27), [patterns §6.3a](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L652-L658) — допускаются два слоя окон. | high | Ввести стек оверлеев. Escape обрабатывает только верхний слой. |
| EXT-04 | [React Sheet:1644–1662](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L1644-L1662), [Vue Sheet:19–45](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/vue/src/DsSheet.vue#L19-L45) | Grabber присутствует визуально, но закрытие свайпом вниз не реализовано. | [Sheet §2, §7–8](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/sheet.md#L64-L70) | medium | Реализовать жест с учётом прокрутки содержимого и запрета закрытия. |
| EXT-05 | [Figma Tab bar, 2681:1078](figma:2681:1078), [React:1809–1822](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L1809-L1822), [Figma App Root](figma:3149:4615) | Центральная кнопка EMCD обязательна во всех четырёх вариантах. Нет варианта без неё. Универсальные App-каркасы используют этот набор. | [OPEN-QUESTIONS D4](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/OPEN-QUESTIONS.md#L8): центральное действие только для pool App, не умолчание. | high | Сделать центральное действие опциональным, синхронизировать Figma, каркасы и API с учётом next-major. |
| EXT-06 | [React Tabs:541–564](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/react/src/index.js#L541-L564) | Если первая вкладка Disabled или Skeleton, она всё равно выбирается по умолчанию. Остальные получают `tabIndex=-1`, поэтому группа становится недоступной при последовательной клавиатурной навигации. | [Tabs §9](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/tabs.md#L68-L74) | high | Выбирать первую доступную вкладку. Обрабатывать изменение доступности выбранного элемента. |
| EXT-07 | [patterns.md:25](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L25) | Расстояние от шапки до контента задано через `space/24`, хотя позднее принят адаптивный `layout/gutter`. | [patterns:299–300](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L299-L300), [D8](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/OPEN-QUESTIONS.md#L12) | medium | Удалить старое правило. Оставить 16 Web / 12 Compact через токен. |
| EXT-08 | [Card:19–25](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/card.md#L19-L25), [patterns:25](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L25) | Для Padding L одновременно описаны горизонтальные отступы 32, симметричные 24/16 и значение 28 для Web. | [patterns:304–312](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L304-L312) — единая шкала поверхностей от 23.11. | medium | Оставить единую симметричную шкалу `surface/padding/*`. Удалить устаревшие числа из Intent. |
| EXT-09 | [Sheet:13–22](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/sheet.md#L13-L22) | Контракт запрещает подтверждение опасного действия в Sheet, хотя правила и продуктовые примеры предусматривают именно такое подтверждение на мобильных. | [patterns:636](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L636), [решение 04.12](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/OPEN-QUESTIONS.md#L2) | medium | Синхронизировать When to use / When not to use с новым правилом мобильных подтверждений. |
| EXT-10 | [Modal:30](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/modal.md#L30), [Modal:94–98](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/modal.md#L94-L98) | Anatomy предписывает `radius/surface` и отступы `space/32`, а раздел Tokens указывает `radius/container` и `surface/padding/lg`. | [patterns §2.2](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L285-L314) — единая шкала поверхностей. | medium | Синхронизировать Anatomy с актуальными привязками токенов. |
| EXT-11 | [Modal:16](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/modal.md#L16), [Figma Header=Illustration, 2796:4742](figma:2796:4742) | В перечне правил выбора Header пропущен Illustration, хотя вариант существует в Figma, контракте свойств и коде. | [BUILD-RULES](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/BUILD-RULES.md) — каждый вариант должен иметь правило применения. | medium | Дополнить Intent и привести описания применимости Title и Description в соответствие с набором. |
| EXT-12 | [Sheet CSS:1912–1926](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/styles/components.css#L1912-L1926) | `overflow: auto` задан всему контейнеру Sheet, а не Body. При длинном содержимом шапка и Footer могут уходить за пределы видимости. | [Sheet:70](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/sheet.md#L70), [patterns §6.3](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/patterns.md#L650) | medium | Ограничить высоту контейнера, прокручивать только Body. |
| EXT-13 | [Tabs:39](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/tabs.md#L39), [Tabs:87](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/tabs.md#L87) | Два разных правила умолчания: M для набора и L для Web. В React используется M. | [BUILD-RULES:39](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/BUILD-RULES.md#L39) — размер по умолчанию M. | low | Разделить техническое значение по умолчанию и рекомендуемый размер для сценария. |
| EXT-14 | [Sheet CSS:1927](https://github.com/vsdsgn/emcd-design-tokens/blob/main/packages/styles/components.css#L1927) | Анимация появления задана сырым значением 240 ms, хотя контракт устанавливает 200 ms для Web и 320 ms для App. | [Sheet:69](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/components/sheet.md#L69) | low | Использовать соответствующий motion-токен. |

## 2. Системные индикаторы риска

Источник: [ds-manifest.json от 04.12](https://github.com/vsdsgn/emcd-design-tokens/blob/main/docs/ds-manifest.json), объект `summary`.

| Метрика | Количество |
|---|---:|
| Варианты компонентов | 1 975 |
| Наборы с сырыми значениями (`withRawValues`) | 105 |
| Неполные матрицы вариантов (`incompleteMatrix`) | 29 |
| Неполная привязка свойств (`propsNotBoundEverywhere`) | 24 |
| Страницы со всеми секциями борды v3 (`pagesWithFullBoard`) | 20 |
| Страницы без борды v3 (`pagesWithoutV3Board`) | 1 |

Эти показатели не включены в реестр новых ошибок: часть значений может быть допустимыми исключениями, часть уже зарегистрирована в журнале. Требуется адресная проверка каждой записи относительно контрактов, исключений и актуальной Figma.

## 3. Предложения на решение (не утверждены)

1. **Единый Overlay Controller.** Modal, Sheet, Side panel, Dropdown должны наследовать общую логику управления фокусом, закрытием, вложенностью и блокировкой фонового интерфейса с учётом различий между модальными и немодальными оверлеями.
2. **Единый источник правил.** Решения из OPEN-QUESTIONS после принятия должны заменять соответствующие правила в контрактах, а не существовать параллельно.
3. **Контракт адаптации.** Для каждого организма и виджета явно определять соответствие Web → Compact: какие блоки сохраняются, меняют представление или скрываются и почему.
4. **Технические и продуктовые умолчания.** Разделить Default компонента и рекомендуемую конфигурацию в конкретном паттерне.
5. **Матрицы вариантов.** Хранить явный перечень недопустимых комбинаций осей. Неполная матрица тогда станет проверяемым правилом, а не потенциальной ошибкой.
6. **Автоматическая проверка доступности.** Добавить поведенческие тесты React и Vue: клавиатура, focus trap, Escape, вложенные окна, Disabled, длинный контент.
7. **Контроль публикации.** Разделять в отчётах состояние исходной Figma-библиотеки, опубликованной библиотеки и кода.

## 4. Ограничения и оставшийся объём аудита

Это первый проход, не исчерпывающий аудит всей дизайн-системы. Проверены выбранные контракты, правила, манифест, участки React/Vue/CSS и структура отдельных узлов Figma. Ссылки на Figma были восстановлены из служебного файла. Данные манифеста относятся к 04.12 и не заменяют проверку текущих узлов.

Не завершены:

- Визуальная проверка всех бордов v3 (состояния, тексты, соответствие наборам).
- Попарная сверка legacy 1:1 и копий продуктов.
- Проверка контраста во всех режимах Theme × Brand × Platform.
- Полный аудит 1 975 вариантов, свойств, порядка осей, токенов и min/max.
- Проверка всех конструкций и каркасов Web → Compact.
- Полная сверка экспортов токенов, мёртвых ссылок и ломающих изменений API.
- Выполнение автоматизированных тестов и поведенческая проверка находок в браузере.

Известные проблемы публикации и зарегистрированные находки из ERRORS-LOG не включены в реестр. Отсутствие новой находки по компоненту не означает, что компонент прошёл аудит.

## 5. Вывод

Наиболее существенный обнаруженный риск — расхождение между задокументированным поведением компонентов и его технической реализацией, особенно в оверлеях, навигации и доступности.

Первыми перепроверить EXT-01, EXT-02, EXT-03, EXT-05, EXT-06. Остальные находки и предложения разбирать после сверки актуального состояния. Не вносить изменения без отдельного разрешения владельца системы.
