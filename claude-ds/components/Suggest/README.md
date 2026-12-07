# Suggest

Сообщение или предложение внутри страницы: карточка или полоса — иконка слева, заголовок, описание, 0–2 кнопки, крестик. Заменяет Alert и Banner.

**Оси (как в Figma «🟡 Suggest»):** Layout Card · Strip × Tone Neutral · Accent · Success · Warning · Danger; свойства Title, Show title, Description, Show description, Show leading, слот Leading, Primary action, Secondary action, Close.

**Когда какой:** Card — в колонке или карточке, кнопки под текстом; Strip — вверху страницы на всю ширину: плашка `radius-control-sm` 10, без иконки, заголовок label-md, кнопки и крестик в строку справа. Card — `radius-control` 12. Подложка у всех тонов — `surface-level-2` с обводкой `border-subtle` (01.12, перенос 1:1 legacy Banner 2.0); тон передаёт иконка (в Expressive — ещё обводка цвета тона и свечение). Neutral — по умолчанию; Accent — предложение и информационное объявление (тона Info нет — Info = цвет бренда); Success / Warning / Danger — системное объявление. Leading — по умолчанию иконка тона; можно логотип продукта или монету (Coin).

**Когда нет:** Краткий отклик на действие — Toast; блокирующий вопрос — Modal; промо-карточка с картинкой — Promo card.

**Правила:** 0, 1 или 2 кнопки (Button S); вторая без первой не включается. Действие — Button Secondary S у всех тонов (26.11; Primary внутри Suggest не используем). Вторая — Tertiary (с обводкой). Хотя бы одно из Title / Description. Close — если сообщение можно скрыть. Не делаем: больше двух кнопок, автоскрытие по таймеру.

**Декор Expressive (01.12, перенос legacy Banner 2.0):** только при `data-style="expressive"` — обводка цвета тона (`status/<тон>/solid`, Accent — `border/accent`; `decor/tint`) и свечение снизу `light/status/<тон>` с размытием `light/ambient/blur` (`decor/light`). В Base — нейтрально: `surface/level-2` + `border/subtle`, без свечения (Стефан 01.12). Заголовок Strip — цвета тона (как было; ждёт решения Стефана).

**Состояния:** своих нет: показан, пока причина не устранена, или скрыт крестиком. Hover / Pressed / Focus — у вложенных кнопок.

**Доступность:** `<section>`; крестик — Icon button с `aria-label`; тон дублируется иконкой и текстом.

Классы: `emcd-suggest` + слой декора `__decor` / `__light`; `emcd-suggest [emcd-suggest--strip] [emcd-suggest--{accent|success|warning|danger}] [emcd-suggest--no-close]`; внутри `emcd-suggest__leading`, `emcd-suggest__content` (`emcd-suggest__text` → `emcd-suggest__title`, `emcd-suggest__desc`; `emcd-suggest__actions`), `emcd-suggest__close`.

**Strip · toned (04.12, вариант A):** `toned` — подложка `status-*-subtle` (accent — `accent-subtle`), обводка `status-*-border`, иконка тона, кнопка Tertiary S; уже 560 — кнопки под текстом. Сейчас по prop, для strip по умолчанию — в следующем major (NM-18).
