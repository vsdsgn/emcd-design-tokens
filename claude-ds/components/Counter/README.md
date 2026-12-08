# Counter

> 22.11: в Figma Counter слит в Badge — Content=Number (Size XS · S, Tone Neutral · Accent · Danger). В коде — `Counter`; в макетах и спецификации переноса — «Badge Content=Number (код Counter)». Миграция: `docs/migration/next-major.md`.

Число рядом с табом, пунктом меню или иконкой (уведомления). Не статус.

**Оси кода (в Figma — Badge Content=Number):** Size S 16 · M 20 × Tone Neutral · Accent · Danger; свойство Value.

**Когда какой:** Neutral (`status-neutral-subtle`) — количество в табах и фильтрах; Accent (`control-checked`) — новое, требует внимания; Danger (`status-danger-solid`) — ошибки и проблемы (неактивные воркеры). S — в табах M и на иконках; M — в табах L и пунктах меню.

**Когда нет:** суммы и проценты — текст или Badge; статус — Badge / Status.

**Правила:** квадрат `radius-sm` (17.11), min-width = высота, растёт с числом до `size-counter-max`; Neutral — обводка `border-subtle`, цифра `text-secondary`; цифры табличные.

**Состояния:** нет, неинтерактивен.

**Доступность:** число читается вместе с подписью родителя («Выплаты 3»); на иконке без текста — подпись в `aria-label` кнопки.

Классы: `emcd-counter [emcd-counter--m] [emcd-counter--{accent|danger}]`.
