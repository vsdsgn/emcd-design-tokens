# Section header

🟡 Beta (20.11) — можно брать в макеты и код. Заголовок секции внутри карточки или формы: Title, необязательная Caption, слот Trailing. Контракт — `docs/components/section-header.md`.

**Оси (как в Figma «Section header»):** Size S · M · L; свойства Title, Caption, Show caption, Trailing, Show trailing.

**Когда какой:** M — label/lg 16 Medium: секция карточки («Переводить на Coinhold», «Типы уведомлений»); S — label/md 14 Medium: подсекция («Сколько переводить?», «Прогноз доходности»). Caption — одна строка body/sm `text-secondary`. Trailing — один контрол секции: Toggle, Button Text, Badge, Select compact.

**Когда нет:** Заголовок страницы — Page header (L — на шаг ниже: heading/lg при heading/xl у страницы); шапка виджета — Card / Chart card; подпись поля — Label поля.

**Правила:** между текстом и Trailing — `space-16`, Trailing по центру по высоте; внутри Trailing — `space-12`. Своих отступов сверху / снизу нет — ставит родитель (зазор карточки).

**Доступность:** Title — настоящий заголовок `h2`–`h4` (`level`, по умолчанию `h3`) — секции видны в навигации читалки по заголовкам; Toggle в Trailing подписан своим текстом.

Классы: `emcd-section-header [emcd-section-header--s]` → `emcd-section-header__text` (`emcd-section-header__title`, `emcd-section-header__caption`), `emcd-section-header__trailing`.
