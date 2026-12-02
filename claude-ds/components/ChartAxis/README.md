# Chart axis

Подписи осей графика рядом с Chart plot: Y слева и справа, X снизу.

**Ось (как в Figma «🟠 Chart axis»):** Position Left · Right · Bottom.

**Правила:** Left — ось Y основной серии, текст по правому краю (ширина 48); Right — вторая ось Y (серия с другими единицами), текст по левому краю; Bottom — ось X, подписи по краям и равномерно. Подписи Y — по линиям сетки Chart plot (`labels` сверху вниз, центр текста на линии; `height` — как у Chart plot, 140). Вторая ось — только при двух сериях с разными единицами; подписи не красим в цвет серии. Единицы — у каждой подписи.

**Сборка:** ряд [Chart axis Left] [Chart plot] [Chart axis Right] + под ним Chart axis Bottom шириной Chart plot.

**Текст:** Body/SM, `text/tertiary`, табличные цифры.

**Доступность:** декоративна (`aria-hidden`) — значения озвучивает график.

Классы: `emcd-chart-axis --{left|right|bottom}`, `__label`.
