# Button

Кнопка запускает действие: отправить, сохранить, перейти к шагу.

**Оси (как в Figma «🟡 Button», матрица 30.11):** Type — Primary · Secondary · Tertiary · Link; Tone — Default · Accent · Danger: Primary — только Default, Secondary — Default · Accent · Danger, Tertiary — только Default, Link — Default · Danger; Size — XS 24 · S 32 · M 40 · L 48 (XL 56 в Figma снят 03.12; в коде `size="xl"` пока рисуется 56 с предупреждением, удаление — следующий major, NM-07); State — Default · Hover · Pressed · Disabled. Loading — свойство, а не состояние оси.

**Когда какой:** Primary — одно главное действие на экране. Secondary — второе по важности: серая подложка `action-secondary-default`, тон только текстом (Default `text-primary` · Accent `text-accent` · Danger `text-danger`); Отмена, Назад, Фильтры — тоже Secondary. Tertiary — с обводкой `control-border-default`: третье по важности и на L2–L3 / пёстрой подложке. Link — действие в строке или внутри текста, без подложки и отступов. Danger — разрушающее действие (удалить, отключить), только Secondary и Link; необратимое в подтверждении — Secondary · Danger.

**Размер:** XS 24 — мелкие действия в шапке сайдбара и плотных панелях (только Web, без min-width); S — таблицы и плотные панели; M — Web по умолчанию; L — App и мобильный веб по умолчанию, главный CTA внизу экрана App, футер Modal. Поля и зазор иконка — подпись (замер Figma 19.11): XS — 4 и 2; S — 6 и 4; M — 12 и 4; L — 12 и 4; min-width 64, кроме XS; иконки — цвета подписи; Link — без отступов, брендовый `action-primary-default`.

**Поверхности:** Primary — на L0–L2; Secondary — только на L0–L1; на L2–L3 — Tertiary.

**Когда нет:** ссылка внутри абзаца — текстовая ссылка; переключение режима — Segmented или Toggle; только иконка — Icon button (обязателен Label).

**Правила:** подпись — глагол, 1–3 слова; ширина ≤ 280 px, дальше многоточие. Disabled — только если ясно, почему недоступно; иначе кнопка активна и объясняет ошибку после нажатия. Загрузка — свойство Loading (`aria-busy`): спиннер, ширина не меняется, повторное нажатие блокируется.

**Состояния:** Hover и Pressed — слой краски темы поверх заливки (`state-layer`, 6 % / 10 %): в светлой теме кнопка темнее, в тёмной светлее. Link — меняет только цвет текста (`text-accent-hover` / `-pressed`), без подчёркивания.

**Доступность:** `<button>`; фокус — нейтральное кольцо 2 px `border-focus-ring` с зазором 2 px; зона нажатия ≥ `touch-min` (Web 24, касание 44). Статус не только цветом.

**Движение и хаптики:** Hover и Pressed — 120 мс `motion-easing-standard`; нажатие — масштаб 0.96; касание — `haptic/press`; reduced motion — без анимаций и масштаба.

Классы: `emcd-btn emcd-btn--{primary|secondary|tertiary|link} [emcd-btn--{accent|danger}] [emcd-btn--{xs|s|l}]`. React / Vue: `type` = primary | secondary | tertiary | link; тон вне матрицы не применяется. Сняты 02.12 (нет в Figma с 30.11): `tertiary-outline` → `tertiary`, `text` → `link`, `inverted` — нет.
