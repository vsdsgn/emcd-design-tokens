# Tooltip tour

Подсказка онбординга с шагами: заголовок и крестик, пояснение, картинка, точки шагов и «Далее», уголок на элемент.

**Оси (как в Figma «🟡 Tooltip tour»):** Placement Top · Bottom × Tone Neutral · Accent; Show step, Show skip, Show close, Show media, Show progress.

**Состав (как legacy base tooltip tour, 01.12):** заголовок Heading/SM (до 2 строк) + крестик (`showClose`), текст Label/MD `text/secondary` (до 3 строк), картинка 120 (`media`, `radius/inner`), внизу точки шагов (Page indicator, `step` из `total`) и «Далее» — Button Secondary S (`onNext`; на последнем шаге — «Готово»). «Шаг N из M» (`showStep`) и «Пропустить» (`showSkip`, `onSkip`) по умолчанию выключены.

**Правила:** ширина 320; один шаг — одна подсказка; Placement выбирается по месту на экране; тур показывается один раз. Accent — шаг, который надо выделить: подложка `surface/accent`, текст и крестик `on-accent`, «Далее» — `action/secondary/default` + `text/primary`.

**Когда нет:** Короткая подсказка на hover или фокус — Tooltip; постоянное объяснение — Suggest.

**Доступность:** `role=dialog` с именем по заголовку; Esc — `onSkip` (или `onClose`); шаги — «Шаг N из M» у точек.

Классы: `emcd-tour --{top|bottom} [--accent]`, `__step`, `__header`, `__title`, `__close`, `__desc`, `__media`, `__footer`, `__progress`, `__spacer`; уголок — `emcd-tooltip__arrow`.

**Выход из тура (08.12, E-497):** с шага, кроме последнего, должен быть выход — крестик (`showClose`, по умолчанию) или «Пропустить» (`showSkip`); выключить оба можно только на последнем шаге (в разработке — предупреждение).
