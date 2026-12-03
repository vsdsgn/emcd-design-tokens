# Icon button

Квадратная кнопка с одной иконкой — для частых и понятных без подписи действий.

**Статус: 🟡 beta** — дизайн готов — в макеты и разработку; правки ещё возможны.

**Оси (как в Figma «🟡 Icon button», матрица 30.11):** Type — Primary · Secondary · Tertiary · Link; Tone — Default · Accent · Danger (Accent — только Secondary, Danger — Secondary и Link); Size — XS 24 · S 32 · M 40 · L 48 (квадрат; XL снят 17.11); State — Default · Hover · Pressed · Disabled. Loading — свойство (False · True), как у Button, а не значение State. В коде по умолчанию — Primary · M (как в Figma, 03.12).

**Когда:** действие узнаётся по иконке (закрыть, копировать, ещё, фильтры, обновить) и места мало — тулбары, строки таблиц, шапки, поля. Link (бывший Ghost) — самый частый тип: нейтральная иконка `icon-primary` без подложки (подложка — только слоем состояния на Hover / Pressed), Danger — `icon-danger`. Secondary — серая подложка, иконка Default `icon-primary` · Accent `icon-accent` · Danger `icon-danger`; Tertiary — обводка, `icon-primary`; Primary — главное действие иконкой («+»).

**Когда нет:** действие не очевидно по иконке или оно главное на экране — Button с подписью; переключение режима — Segmented или Toggle.

**Label обязателен:** это `aria-label` и подпись в тултипе на Web (тултип показывается по наведению и фокусу; в приложении тултипа нет). Подпись — глагол: «Скопировать адрес», не «Копия».

**Правила:** одна иконка, без текста; иконка 16 (XS, S) / 20 (M) / 24 (L); Loading — свойство, только при State = Default: спиннер вместо иконки, `aria-busy`. Disabled — только если ясно, почему недоступно.

**Состояния, фокус, движение:** как у Button — слой `state-layer` 6 % / 10 %, нейтральное кольцо 2 px с зазором 2 px, нажатие 0.96 за 120 мс, зона нажатия ≥ `touch-min` (Web 24, касание 44), `haptic/press` на касании.

По умолчанию в коде: `type="tertiary"`, `size="m"`. **Следующий major (NM-03):** `type` по умолчанию `primary` (как Figma); без `type` в разработке — предупреждение — задавайте `type` явно. `docs/migration/next-major.md`.

Классы: `emcd-btn emcd-icon-btn emcd-btn--{primary|secondary|tertiary|link} [emcd-btn--{accent|danger}] [emcd-btn--{xs|s|l}]` + `aria-label` (+ `data-tooltip` на Web). Сняты 02.12: `ghost` / `text` → `link`, `tertiary-outline` → `tertiary`, `inverted` — нет.
