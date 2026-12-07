# Badge

Неинтерактивная метка статуса или свойства: «Активен», «Новое», «−5 %», монета. Нажать нельзя.

**Оси (как в Figma «🟡 Badge»):** Size — S 20 · M 24 · L 32; Tone — Neutral · Accent · Success · Warning · Danger; Style — Subtle (по умолчанию; у Neutral — обводка `border-subtle`, текст `text-secondary`) · Solid; State — Default · Skeleton. Свойства: Label, Icon.

**Когда какой:** Success — работает, выплачено; Warning — требует внимания; Danger — ошибка, неактивен; Accent — промо, новое, информационная метка; Neutral — свойство без оценки. Subtle — таблицы и списки; Solid — одна главная метка на карточке или экране.

**Размер:** S — таблицы и плотные списки; M — карточки и шапки; L — крупные заголовки, промо (рядом с Button S — Badge L).

**Когда нет:** Действие — Button / Chip; количество — Badge Content=Number (бывший Counter); длинный текст — Suggest (в контексте страницы) или Toast (отклик на действие); состояние, которое обновляется само, — Status.

**Правила:** не больше двух бейджей подряд; иконка — только смысловая (галочка, часы, монета), слева; цвет — не единственный носитель смысла. Одна строка, ширина ≤ 160 px, дальше многоточие, полный текст — в `title`. Радиус — `radius-sm` (S, M) и `radius-control-sm` (L), не «пилюля».

**Доступность:** текст читается как обычный; бейдж не нажимается и не в порядке Tab: закрываемая метка — Chip. Skeleton — `aria-hidden`.

Классы: `emcd-badge [emcd-badge--{s|l}] [emcd-badge--{accent|success|warning|danger}] [emcd-badge--solid] [emcd-badge--skeleton]`; внутри — `svg` (иконка), `emcd-badge__label`. Тона Info нет: Info = цвет бренда, это Accent (2026-11-16).
