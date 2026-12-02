# Stepper vertical

Вертикальные шаги многошагового процесса — 1:1 из legacy DS Web «Stepper vertical» + «Step text vertical» (цвета — токены DS 2.0).

**Оси (как в Figma «🟠 Stepper vertical»):** Spacing × Leading Text × Trail Type Line · Dotted; шаг «Step text vertical» — Type Numbered · Icon · Bullet · Checked × State Default · Active · Success.

**Символ 24:** Default — `surface/level-2` + `border/subtle`, `text/tertiary`; Active — `surface/level-0` + `border/accent`, подпись `text/accent`; Success — `status/success/solid`, подпись `text/success`. Checked — заливка (`surface/level-3` · `action/primary` · `status/success/solid`) с галочкой. Подпись Label/MD, зазор 10 (`showLabels`).

**Линия:** 1 px `surface/level-3`, 60 между шагами; `spacing` — зазор 8 и линия 44; `trail="dotted"` — пунктир.

**Когда использовать:** KYC, настройка воркера на узких экранах и в сайдбаре. **Когда нет:** горизонтальный — Step / Step progress.

**Доступность:** список `ol` с именем; текущий шаг — `aria-current="step"`, состояние — скрытым текстом.

Классы: `emcd-stepper-v [--dotted] [--spacing]`, `__item`, `__trail`; шаг — `emcd-step-v --{default|active|success} --{numbered|icon|bullet|checked}`, `__symbol`, `__dot`, `__label`.
