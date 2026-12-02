# Sidebar

Основная навигация Web на Large+: плавающая панель L1 на `bg/base` — Header → Nav → Promo → Footer.

**Ось (как в Figma «🟡 Sidebar»):** Collapsed Off (240) · On (72); слоты Header, Nav, Footer; Promo. Header — логотип + язык (Button Tertiary XS) + CTA (Button Primary S); Nav — Nav item, зазор 2; Promo — Promo card S; Footer — аккаунт (Avatar M, имя, «Профиль», шеврон).

**Правила:** все пункты — в одном значении Collapsed с корнем; Selected — ровно один; Collapsed — подписи в Tooltip, промо скрыто. Nav прокручивается внутри, Header и Footer на месте. Баланс и кнопки CHW — не наши.

**Layout=Full (30.11, перенос 1:1 legacy DS Web «sidebar / default»):** `layout="full"` — панель 250: шапка (платформа, логотип, язык), баланс со «Скрыть баланс» (`balance`), круглые кнопки (`hotkeys`: пополнить, обменять, отправить), основная навигация (`items`) и вторая группа под разделителем (`secondaryItems`) — пункты **Sidebar nav item** (служебный `_Sidebar nav item`: 36, иконка `icon/nav` 24 в рамке 32, подпись 16, замок `lock`, бейдж `badge` — Neutral `surface/level-2` + `text/tertiary` / Accent `action/primary` + `text/on-accent`; выбранный — полоска и свечение слева, подложка `surface/hover`), промо и аккаунт. Иконки `nav-*` — `icons/nav`. Баланс и кнопки — из CHW, в макетах майнинга не используются.

**Доступность:** `nav` с `aria-label` «Основная навигация»; текущий пункт — `aria-current="page"`; кнопка «свернуть» — `aria-expanded`.

Классы: Full — `emcd-sidebar-full`, `__panel`, `__header`, `__brand`, `__chip`, `__platform`, `__logo`, `__language`, `__balance`, `__balance-label`, `__balance-value`, `__currency`, `__amount`, `__cents`, `__hide`, `__hotkeys`, `__hotkey`, `__navs`, `__nav`, `__divider`, `__spacer`, `__footer`, `__account…`; пункт — `emcd-side-item [--selected]`, `__mark`, `__icon`, `__text`, `__label`, `__lock`, `__badge [--accent]`. Sidebar — `emcd-sidebar [emcd-sidebar--collapsed]`, `__header`, `__brand`, `__toggle`, `__logo`, `__language`, `__cta`, `__nav`, `__divider`, `__promo`, `__footer`, `__account`, `__account-text`, `__account-name`, `__account-link`, `__account-chevron`.
