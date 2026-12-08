# Changelog

All notable changes to EMCD DS 2.0 libraries and tokens. Format: [Keep a Changelog](https://keepachangelog.com), versions: [SemVer](https://semver.org).

- **MAJOR** — something removed or renamed in a way that breaks consumers (variable/style/component deleted, mode removed).
- **MINOR** — new tokens, styles, components, icons, illustrations, brands or modes.
- **PATCH** — value tweaks and fixes that keep names and structure.

One version covers all libraries released together. In the Figma *Publish* dialog write only `vX.Y.Z — <one line>` and keep the details here.

## [Unreleased]

- **Components + Code (08.12, GOAL-6 ит. 2):** Promo card с картинкой — текст не заходит под картинку: в Figma колонка + `side` (резерв до края картинки S 84 · M 99 · L 221 или место крестика 32), крестик абсолютно в углу (E-471); в коде — под `emcd-fit` (NM-25). `_Top bar trigger` — сумма не усекается, растёт с числом; многоточие только у имени аккаунта (E-472). Привязки Table row / Stat card / Nav item / Chart plot / Tab — `space/N` вместо deprecated `space/xs|sm|2xs` (E-422, значения те же). Foundations: code syntax `radius/2xs`, `radius/control-xs` с префиксом brand (E-414).

- **Code (03.12, L-081) — ломающих изменений в этой версии нет:** правки кода 03.12 (Spinner — имена размеров, LegendSwatch и Icon / Floating button — умолчания, размер по умолчанию M, Button XL, текст без переноса) возвращены к прежнему поведению и стоят в очереди следующего major — `docs/migration/next-major.md` (NM-01…NM-08) с путём миграции; в разработке без свойства — предупреждение `[EMCD DS next-major]`. Button `size="xl"` — deprecated (рисуется 56). Spinner `xs` — синоним `s` (MINOR). «Всё умещается» — по согласию, класс `emcd-fit`. Проверка API — `npm run api-diff`.

- **Code (MINOR, 03.12):** Avatar — до 2 инициалов (имя и фамилия; 2xs / xs — 1), «…» внутри круга; Modal — `header="illustration"` (слот `illustration`, описание до 3 строк); Table summary bar — без переноса, лишние статусы — «+N» (`maxStatuses`, `showMore`, `more`).

- **Foundations (PATCH, 24.11, «Б»):** `status/success/solid` → green/500 #43a047, `status/danger/solid` → red/500 #e53935 (обе темы, как production); `action/success/default` → green/650. **Components:** Badge Solid Success / Danger, Toast Informer Success / Danger — фон `action/success|danger/default` (белый текст ≥ 4.5).

- **Foundations (MINOR):** `type/display/sm/size|line-height` 32/40 на всех ширинах + текстовый стиль Display/SM — крупные числа в компонентах. **Tooltip** — текст Label/LG 16 `text/secondary` (как production). **Code cell L** — цифра Heading/XL. **Amount XL** (код) — Display/SM.

- **Modal** — заголовок Size=MD: Heading/XL вместо Display/MD (на десктопе было 48, в production 28). **Chart card** — значение Heading/XL. Превью кода — суммы с десятичной точкой. Скрипт миграции цветов `scripts/figma/color-swap.plugin.js`.

- Components + Code (2026-11-23, MINOR): `Slider` возвращён из архива (draft) с Type=Range — диапазон «от–до», два ползунка; новый `Sparkline` (draft) — мини-график всех видов Chart plot; Progress — fill в слоте Track (доля задаётся в экземпляре). Code: `Slider`, `Sparkline` (React / Vue / CSS).
- Code (2026-11-23, MINOR): новый компонент `Breadcrumbs` (React / Vue / CSS; PageHeader принимает массив пунктов, длинный путь сворачивается с Menu). PATCH: `.emcd-td` — Label/MD для простого текста в ячейке (наследовал 16 px). Components (ждёт Publish): Stat card `value` max-width 180 → 240.
- Foundations (2026-11-23, решение Стефана «плотнее»): шкала отступов — `layout/gutter` Web 16 / Compact 12 (было 24 / 16), `space/section` 40 / 24 (было 48 / 32), `card/gap` 8 (было 12); новые (MINOR) `surface/padding/lg|md|sm` (24 · 16 · 12 Web / 16 · 12 · 8 Compact) и `surface/gap` (16 / 12). Код: Card, Chart card (28 → 24), Modal (32 → 24), Sheet, Stat card, Suggest, Promo card, Toast, Calendar, Date range panel — на новых токенах.
- Foundations (2026-11-22, PATCH, решение Стефана): светлая тема — слои перевёрнуты: `surface/level-0` (фон) white → neutral/100, `level-1` (карточки) neutral/100 → white, `level-2` neutral/150 → neutral/100, `level-3` neutral/200 → neutral/150. Subtle-цвета непрозрачные в обеих темах: `status/success|warning|danger/subtle` → green|amber|red /100 (Light) · /900 (Dark), `status/neutral/subtle` → neutral/150 · neutral/700, `accent/subtle` → brand `accent/100` · `accent/900`. Components (22.11): скругление по высоте, Floating button — `radius/control`, слияния наборов (Toast+Snack, Badge+Counter, Selection group, Marker, Progress circle, Avatar+Coin, Avatar group+Coin stack).
- Foundations (2026-11-22, PATCH): `space/section` (Viewport) — Expanded 48 → 40, Large 64 → 48, XLarge 80 → 64 (products draw 48 at 1440). Components (2026-11-21/22): Table row — Column 7–10 (MINOR); Section header — Size L (MINOR); new draft Status bar (MINOR); 25 component sets back to a variant grid (no wrap auto-layout). Icons: new `icon/asic` (MINOR).
- Foundations (2026-11-04): new primitives `color/green/650` (#317b34), `color/red/550` (#d43430). `status/success/solid` → green/650 (both themes), `status/danger/solid` Dark → red/550, `status/info/solid` Dark → blue/600 (half step fails WCAG, 4.23); white on solid statuses ≥ 4.5. `skeleton/base` Dark → `alpha/white/12`. Brand `accent/tint-strong` scopes.
- Components (after 2026-10-31): Alert — icon on by default (`Icon=true`), glyphs by tone (`icon/on-subtle/*`); Toast and Banner — glyphs by tone (`icon/success|danger|warning|info`), Banner border `border/subtle`. Table cell / Transaction: Direction `Debit` → `Unexpected` (rename of a variant value). Skeleton: shimmer hidden in masters. New molecule Multiselect (Display Count | Chips × State Default | Open | Error | Disabled). Beta status in descriptions: Chip, Tab, Status, Tab bar item, Breadcrumb item, Checkbox, Radio, Toggle, Input, Textarea, Badge, Counter, Segment, Button, Icon button. Stage 2: Button, Icon button, File upload (Default) `border/default` → `control/border/default`. Icons: page «Logos and media» (pilot label removed).
- Components (2026-11-04): pages grouped ATOMS / MOLECULES / ORGANISMS by Level; 22 sets moved to own pages with boards; 86 boards v3, 55 with section 12 «Locales and RTL» (9 Locale samples modes). Master fixes: Notification (hug height), File upload, Floating button Extended, Status screen icons, Tab bar (safe area absolute, height 91 → 57 pending decision), truncation and max-width (Segment 200, Status 240, Tab bar item 72, Menu item 2 lines), Input paddingTop → `space/8`, Date cell corners, Chart gap, Badge.
- Icons (2026-11-04): Symbols page (107 `symbol/coin|fiat|flag|os/…`), Logos and media pilot; `icon/social/*` and `icon/store/*` Deprecated.
- Foundations (2026-10-30, designer decision «half step»): dark-theme coloured text and icons move half a step on the scale. New primitives `color/violet/350`, `color/electric-blue/350`, `color/red/350`, `color/blue/350`, `color/green/450`, `color/amber/450`; Brand `accent/350` (per brand), `accent/fg-on-dark` → `accent/350`; Theme Dark `text/*` and `icon/*` for danger, success, warning, info use the new primitives. Colour chosen by eye; APCA Lc of coloured roles in dark is 44–51 (warning 62), below the 75 target on purpose. APCA token proposal stays not applied.
- Foundations (2026-10-30): APCA token changes (`df4aecb`) rolled back — coloured text in dark became pastel (135 pairs needed ΔL > 0.12 with no designer decision). Figma and export are back to `9c32fec`. APCA levels stay as targets; for coloured text roles they are not mandatory until the designer picks steps.
- A11y (2026-10-30): APCA (SAPC 0.98G-4g) as the second contrast metric next to WCAG 2.2 — `docs/a11y-contrast-standard.md` (levels per token role), `scripts/apca-check.py` (report `docs/apca-report.md`, `--strict` exits 1 below the hard floor), `npm run a11y`, CI report step (report only, `--strict` off). WCAG stays the blocking baseline.
- Components / Foundations (Figma, 2026-10-30, not yet published): Button root padding → `space/6|8|12|16` (S–XL), gap and pad L / pad R spacers → `space/2`, min-width → `size/button/min` (144 variants, values unchanged; `Type=Text` padding → `space/4`). Input: `paddingTop` (Label position = On border) → `space/8`, notch label padding → `space/2`. Badge glyphs rebound `text/*` → `icon/*`; built-in counter removed from Badge (use the separate Counter component). Brand `radius/focus-ring-lg` code syntax fixed to `var(--brand-radius-focus-ring-lg)`; Web code syntax set on `surface/current`.
- Components backlog (2026-10-30): to bind to variables — gap in Chart and Floating button, corner radii in Date cell. Intentional exceptions (no token): Card content, Chart bars, Sheet 34 px. Idea: token `os/safe-area/bottom`.
- Foundations export 2026-10-30 (icons on tinted / warning surfaces): new Theme tokens `icon/on-subtle/accent|success|warning|danger|info` (aliases of `accent/on-subtle`, `status/*/on-subtle`) and `icon/on-warning` (alias of `text/on-warning`) — `--icon-on-subtle-*`, `--icon-on-warning`; same colours as the text pairs, so glyphs bind to `icon/*` and text to `text/*` (minor, nothing renamed). Waiting for Publish Foundations; then Badge glyphs are rebound.
- Foundations export 2026-10-30: new `status/neutral/solid` (Theme: black 48 % / white 40 %); `skeleton/base` → translucent 8 % (visible on L0–L3); focus ring is neutral — `border/focus` = black 56 % (light) / white 56 % (dark), `border/focus-ring` and `control/border/focus` alias it, `border/width/focus-ring` → `stroke/2`; Brand fallback fonts `font/family/fallback-arabic|devanagari|thai|japanese`. Verified against Figma per variable. Component work since 2026-10-18 is logged in `docs/CHANGELOG-components.md` (v3 boards, Card, Dot, Divider Dotted, Chip trailing icon, Button/Icon button radii, locales, motion prototypes); Components published 2026-10-30.
- Surface context (Figma collection, modes L0–L3): variable `surface/current` → exported as `tokens/surface/l0..l3.json` and `build/css/surface-context.css` (`--surface-current`, `data-surface="0|1|2|3"`, default L0). Not part of Flutter JSON.
- Release not cut since v0.2.0: renames since then (`dimension/x*` → `dimension/N`, `space/3xs…` → `space/N`, Button axis Tone) are MAJOR for consumers — warn development before tagging.
- Claude DS (2026-10-07): Design System artifact for Claude Design synced from the repo — `scripts/claude-ds.mjs --base <artifact project/>` merges token values from `build/json`, statuses from `claude-ds/status.json` and repo-owned components from `claude-ds/components/`, keeping usage notes and README prose; idempotent. Button rewritten to the beta spec. docs/claude-ds.md.
- Components (Figma): Textarea, Breadcrumbs (+ item), Datepicker (Date cell, Calendar Single/Range), Multiselect (option, menu with search, field), Address (Short/Full, copy, QR) + Address QR card, Amount, Locale stress test page, long-text fixes (max widths, truncation, wrapping errors). Design System artifact: 19 components in HTML/CSS on tokens.
- Devices (2026-10-05): `npm run test:ios` (Safari in every iOS Simulator runtime) and `npm run test:android` (Chrome on an emulator via adb); stress page self-reports (`?report=`). iOS 17.5 → Base, 18.3+ → Expressive; Android 16 with software GPU → guard switches to Base on first scroll.
- Fonts: WL Default → Inter; CSS sans fallback stack starts with Inter, then system, then Noto per script (Arabic, Devanagari, IBM Plex Sans Thai, Noto Sans JP). New primitives font-family/inter, noto-sans-devanagari, noto-sans-jp.
- Performance (2026-10-05): `build/css/ds.css` / `ds.min.css` — one-file bundle (59 KB, ~8 KB gzip; on 3G CSS ready 1.0 s vs 2.6 s with the @import chain). `build/js/perf.js` — perf guard: sets `data-perf="low"` from Save-Data, 2G/3G, low memory, or ≥30% slow frames during the first scroll (all browsers, remembered 7 days); `emcdPerf.set()` for a user setting. `npm run test:perf` (stress page, network & CPU emulation), CI workflow `.github/workflows/ci.yml`. docs/performance.md.
- Build: nested scopes — theme/platform re-evaluated under nested `[data-brand]`, style under nested brand/theme/platform; `scope.css` sets text colour on nested `[data-theme]`/`[data-brand]`. Style: `decor/nav-expressive`, `decor/nav-base`.
- Components (Figma): Button types → Primary · Secondary · Secondary error · Error · Tertiary · Tertiary outline · Text · Text error · Inverted; Icon button aligned. New: Pagination (+ item), Scrollbar, Page indicator (+ dot), Step progress (+ segment), Nav icon, Skip link. Motion: transitions for Select compact, Input amount, Code cell, chart axis/plot, Pagination item; motion specs in overlay/feedback descriptions.
- Icons (Figma): 105 of 121 redrawn on Lucide 1.52; old glyphs archived («🗄 Glyphs before Lucide»). Kept: logos, file-csv/xls/excel/pdf, mining-coin, profile-status-star.
- Browsers: Expressive gate changed to `@supports (backdrop-filter: blur(1px))` — on in Chromium 76+, Firefox 103+, Safari / iOS 18+; older engines Base; Chromium with reduced transparency still Base via perf-low. Replaces the prefers-reduced-transparency gate.
- Browsers: Expressive gated by `@media (prefers-reduced-transparency: no-preference)` — Chromium 118+ only; Safari and Firefox always render Base. Support floor in package.json `browserslist` (Chrome/Edge 109, Firefox 115, Safari/iOS 15.4, Samsung 21) + `npm run test:compat`; full support target = Baseline Widely available.
- Browsers (2026-10-05): cross-engine test `npm run test:browsers` (Playwright; fixture + probe in `tests/xbrowser/`), docs/browser-support.md. Build fixes: font-family tokens carry system fallback stacks (CSS only); `prefers-contrast: more` no longer collapses border-subtle/default/strong into one colour, `control/border/default` → strong; new `motion-reduced.css` (prefers-reduced-motion / `[data-motion="reduced"]`); forced-colors maps focus to `Highlight`; reduced-transparency / perf-low / contrast layers reach nested `[data-style]`; fluid type behind `@supports` (old Safari keeps stepped sizes).
- Buttons: neutral fills `action/secondary/*` and `action/disabled` are translucent (black 4–12 % light / white 8–16 % dark) so they never blend with L0/L1/L2; dark: segment track/hover, control disabled surface/border, surface/disabled raised to white 8–12 %. Components: Button types → Primary · Secondary (accent soft) · Secondary error · Error · Tertiary (ex Secondary) · Tertiary outline (ex Outline) · Text (ex Tertiary accent + Link) · Text error · Inverted; Icon button aligned (Primary · Secondary · Tertiary · Tertiary outline · Ghost · Text · Text error · Inverted).
- Chart palette `data/1–8`: non-brand, CVD-aware order — blue · yellow · rose · amber · emerald · fuchsia · orange · teal (light 500–700 for 3:1, dark 300). Brand Performa removed (own DS in another unit).
- Platform: Site mode removed (site = Web). Haptics `haptic/selection|press|drag|success|warning|error` (iOS full, Android basic, web none). Build: `contrast-more.css` (prefers-contrast: more — focus ring = border/focus, stronger borders, no decor).
- Platform: modes Web · iOS (was App) · Site · Mobile web · Android; behaviour tokens `os/*` (press feedback, overscroll, back, haptics, material blur, native pickers/dialogs) live here. Flutter JSON now per OS: `<brand>.<theme>.<ios|android>[.expressive].json`. Separate OS collection removed.
- Style collection (Foundations): modes Base (default) / Expressive. Base — all products except EMCD mining pool and WL fallback; Expressive — pool decorations (glass, glow spots, brand tints, gradient edges). 10 tokens `style/*`, new `color/alpha/{violet,electric-blue,yellow}/*`, Brand `accent/tint|glow`, Theme `border/glass`. Build: `data-style`, `build/css/style-*.css`, Flutter `*.expressive.json`. docs/style.md.
- Focus: pale 4 px ring flush to the edge. New `border/focus-ring` (Theme; brand 200 light / 800 dark), `border/width/focus-ring` (Platform, 4), Brand `accent/focus-ring-on-light|dark`. `border/focus` now brand 500 / 400 (was lime / neutral) — stroke of bordered controls in focus. `focus/offset` = 0. `radius/focus-ring(-sm)` kept: Figma ring frame outer radius = object radius + 4.
- Colour: all chromatic ramps now 13 steps (50–950). Chart hues cyan, teal, emerald, indigo, fuchsia, pink, rose, orange generated in OKLCH (500 anchor; 300/700 shifted slightly). electric-blue/-green: added 150, 850, 950. Geometria `accent/150|850|950` now point to the exact steps.

- Motion tokens: `easing/standard`, `easing/out`, `scale/press` (Primitives · Scale); `motion/duration/feedback|enter|exit|overlay`, `motion/easing/standard|enter`, `motion/scale/press` (Platform; overlay App 320). Converter: duration / cubicBezier / number types. docs/motion.md.
- Figma: 202 Smart Animate variant transitions; prototype flows (modal → toast, sheet) on Playground. Live demo: (ссылка в `docs/private/LINKS.md`, не в git)
- Added (from legacy / products, with improvements): Input amount, Accordion, Slider, Divider, Avatar + Avatar group, Step symbol / Step trail / Step / Stepper, Code cell + Code input (2FA).
- docs/references.md — supplementary libraries (Arc UI, Componentry, Space UI, Skecher UI, Planes); base remains design-studio + legacy + products.

### Changed
- Components brought back to legacy form and logic (migration ±4 px, axes 1:1), map in `docs/migration/components.csv`:
  Badge (lg 36 / md 24 / sm 20, Close, Counter, Chevron, State Skeleton); Table cell (9 legacy types, Align = mirror, Skeleton), Table row Regular 72, Table header cell Skeleton; Menu item (label 16, 44/62, Checkbox) and Menu (padding 8, Search); Toast (416, padding 20, icon 24, title 16, Timer, full-width Button); Alert (tinted + tone text, no border, icon optional); Banner (Buttons: Bottom filled / Bottom hug / Right hug / None, Align Center, 24 icon, tone border, radius 12); Tabs (indicator 3/2, Skeleton, Size XL 64 = Navigation header); Chip (Layout Vertical 64×64); Tooltip (1.5 form: 320, radius 16, text 16, Content Text/Custom); Empty state (illustration 200, Layout H/V, Dashed background); Modal (Header Title/Coin/Empty × Footer Single/Stacked/Horizontal/None, 540, Display/MD, XL buttons); List item (Content types, Style Plain/Card, Size L/M, Leading 36); Legend item (State Default/Hover/Active/Skeleton + Legend swatch); Sheet (Type Menu = bottom sheet menu); Nav item (36, radius 12, icon 24, text 16); Sidebar (header 72, Balance widget, nav divider).
- Table cells split into 13 sets mirroring the published legacy `table / …` family (cell 80, text 16, State Default/Skeleton/Disabled); Table row Regular 80; header 44 / 16.
- Page «🔁 Migration» in Components: legacy instance | DS 2.0 instance (dark) | property mapping for 27 components.
- Firmware charts: Chip cell + Chip map (hash-board chip heatmap); Area fills are gradients (stop 0 bound to data/N → transparent).
- Charts from product sandboxes (DS Web → widget Graph → «Песочница графиков»): Chart plot types Line / Area / Line + Bars / Multi-line / Dual area / Stacked bars (+ Loading / Empty / Disabled for Line, Area), Chart tooltip, Chart crosshair, Chart metric, Chart card Type=Line (metrics + period + two Y axes).
- Added: Chart card (Bars / Horizontal / Gauge = legacy bar widget), Chart plot, Chart axis label (= widget Graph .graphics / .chart); Tab/Tabs Size S (32). Reference screen uses Chart card.
- Added: Select compact (legacy Selector small), Balance widget, Legend swatch.

### Added
- Components (Status: beta): Menu item + Menu (slots Leading/Trailing/Items), Select (built from Input instances), Alert, Banner, Toast, Empty state (slots Illustration/Actions), Progress + Progress circle, Legend item, Modal, Sheet, Side panel (slots Header actions/Body/Footer), List item, Stat card (Default + Skeleton), Table header cell, Table cell, Table row, Table (slots Toolbar/Rows/Footer), Nav item, Tab bar item, Tab bar, Sidebar, Top bar, Page header, Shell (Large/Compact, slot Content). Reference screen «Дашборд Mining» (Large Light/Dark, Compact) on 🧪 Playground.
- Icons: `alert-circle`, `check-circle`, `alert-triangle` (Lucide geometry on the keyline).
- `status/{success,warning,danger,info}/on-subtle`, `accent/on-subtle` — text on subtle tints, ≥ 5.7:1 in both themes (light 700, amber 800; dark 300).
- Components (Status: beta): Tab + Tabs (M 48 / L 56, underline, Counter), Segment + Segmented (S/M/L/XL = field sizes, tone only on the selected segment: Neutral / Accent / Success / Danger), Chip (S 32 / M 40, selected = inverse, Meta, Remove), Badge (6 tones × Subtle/Solid × S/M/L, non-interactive), Counter (S/M, Neutral/Accent/Danger), Status (dot + label, 5 tones), Tooltip (Top/Bottom/Left/Right/None). Every component has the usage block (when / when not / rules / a11y / search / legacy).
- `control/segment-track`, `control/segment`, `control/segment-hover` (Segmented; translucent so it reads on L1 and L2).
- `text/on-warning` (neutral/950 in both themes) — text and icons on `status/warning/solid` (amber/500). White on amber fails contrast (2.15:1), dark passes (9.8:1).
- Exported to repo: `control/box`, `control/box-hover`, `control/track-hover`, `control/track-disabled`, `control/knob`, `control/knob-disabled`, `touch/is-fine`, `touch/is-coarse` (were in Figma, missing in `figma/export-*.json`).
- `surface/nested` (level 2: dark #1a1a1a, light #fafafa); surface level rules and button pairing in `docs/components.md`.
- Button-aligned tokens: `action/success/*`, `action/inverse/*`, `radius/control-sm`, `radius/focus-ring(-sm)`, `focus/offset`, `control/height/xl`, `control/padding-x/xl`.
- Accessibility rules for all components (focus, keyboard map, VoiceOver/TalkBack, touch targets, reduced motion) in `docs/components.md`.

### Changed
- Dark `status/*/subtle` and `accent/subtle` 900 → 950 (`accent/subtle-hover` 850 → 900) — matches legacy tinted surfaces.
- Rebound after publish: Segment/Segmented → `control/segment*`; Badge Subtle text → `on-subtle`, Badge Warning Solid → `text/on-warning`; Alert/Banner/Toast status icons → `check-circle` / `alert-triangle` / `alert-circle`.
- Colour ramps regenerated in OKLCH (violet, green, red, amber, blue, lime, yellow, electric-green, electric-blue): step 500 is the anchor and keeps its hex; lightness evenly spaced to 50 / 950; dark half keeps the 500 hue; one chroma curve; sRGB clip. Fixes lime (flat 50–500, cliff at 600, olive drift from 700), electric-green (400 darker than 500), yellow (cliff 700→800). Neutral and alpha unchanged. Before/after page «🎨 Ramps · OKLCH» in Foundations.
- EMCD `accent/focus-on-light` lime/700 → lime/800 (5.0:1 on white); `data/8` light lime/600 → lime/800.
- Control fills are translucent so controls read on every surface level (L0 / L1 / L2 / raised) in both themes: `control/track` black 12% / white 16%, `-hover` 16% / 24%, `-disabled` 4% / 8%; `control/box` dark white 8%, `-hover` 12%; `control/knob-disabled` dark white 24%; `control/surface/disabled` black 4% / white 4% (disabled no longer darker than its background).
- Components: Checkbox, Radio, Toggle rebuilt on `control/*` tokens, label centred on the control; Toggle has no Danger. Button, Icon button, Checkbox, Radio, Toggle: two hit-area layers — `fine` max(size, 24) shown by `touch/is-fine`, `coarse` max(size, 44) shown by `touch/is-coarse`.
- Control heights 32 / 40 / 48 / 56 (S/M/L/XL), paddings 10 / 14 / 16 / 20.
- Dark theme matches current products: `action/secondary/*`, `action/disabled` = #1a1a1a; danger/success fills = legacy Error/Success; EMCD primary hover = violet/700.
- EMCD focus colour = lime (lime/500 dark, lime/700 light); `border/accent` now brand `accent/solid` (not focus).
- `Focus/Ring` effect: two-layer gap ring (2px background gap + 2px `border/focus`).
- `docs/color-migration.csv` + Figma page «🔁 Migration · legacy → DS 2.0» in Foundations: 66 legacy colour tokens (DS Web, DS App, DS Site) mapped to DS 2.0 Theme tokens with status (= / ≈ / Δ).
- Lite mode `build/css/perf-low.css`: no blur, opaque glass for `[data-perf="low"]`, reduced transparency, no backdrop-filter.
- Icons in repo: `icons/svg` (118, strokes, currentColor, non-scaling stroke), `icons/flutter` (outlined), `icons/manifest.json`; `npm run icons` exports from Figma.
- Blur: primitives `blur/*`, semantic `effect/blur/glass-sm|md|lg`, `effect/blur/edge`, `effect/blur/backdrop` (Platform), `layout/edge-fade`; Glass styles bound to tokens; progressive `Edge/Top`, `Edge/Bottom` styles; `docs/effects.md`.
- `docs/icons.md`: icon rules — strokes not outlines, stroke weight token, optical keylines, sizes, colour, export (web SVG strokes / Flutter outlined).
- `stroke/1-7`; `icon/stroke/regular` is now 1.7 on App (Web/Site 1.5).
- `docs/icons-audit.csv`: usage audit of icons in Mining Web App + App (52 pages), mapping legacy names → `icon/<name>`; audit board in Figma (Icons › Audit).
- `CONTRIBUTING.md`: simple rules for designers (who edits, how to propose a change, naming, versioning).

### Fixed
- Icons: `icon/arrow-up` pointed down (copy of `arrow-down` without rotation).
- Boolean tokens (`mode/is-*`, `touch/is-*`) were built as `dimension` (`truepx`, `NaNrem`); now `$type: boolean`.

## [0.2.0] — 2026-10-01

### Added
- **Brand** mode *Performa* (experimental, other business unit) with yellow ramp; brand-aware `accent/fg-on-light|dark`, `accent/fg-strong-on-light|dark`, `accent/focus-on-light|dark` so accent text and focus stay ≥4.5:1 / ≥3:1 on every brand.
- **Theme**: `fixed/light`, `fixed/dark`, `shadow/ambient|key|strong`, `surface/glass`, boolean `mode/is-light`, `mode/is-dark` (drive theme-specific art layers).
- **Fonts**: `font/family/mono` (IBM Plex Mono) for tables, charts, hashes; free fallbacks IBM Plex Sans Thai, IBM Plex Sans Hebrew, Noto Sans Arabic. WL Default switched to IBM Plex Sans.
- **Styles** (Figma): 20 text styles bound to Brand font family and Viewport size/line-height; 9 effect styles (Elevation 1–4, Hairline, Focus ring, Glass S/M/L); grid styles `Layout/Columns` (adaptive 4/8/12) and `Layout/Baseline 4`.
- **Code syntax** on every variable (Dev Mode shows `var(--token-name)`).
- **Build**: rem output for sizes, px for strokes, em media queries, fluid type 360→1600 px, root scaling at 2560/3840/7680 px, Flutter JSON with numeric sizes.
- **Icons** (pilot, 12): single glyph bound to `icon/primary` and `icon/size/md`, hidden editable `source` layer.
- **Illustrations**: `status/success|pending|error|warning|attention`, `security/2fa|api-keys` — square, theme-switching art layers.

### Changed
- Dimension primitives renamed to rem notation: `dimension/16` → `dimension/x1` (1rem), `dimension/4` → `dimension/x0-25`.
- `shadow/color` → `shadow/key`.

### Fixed
- CSS layer order: default (`:root`) layers are imported first so `[data-brand|theme|platform]` overrides win.

## [0.1.0] — 2026-10-01

### Added
- Foundations: Primitives (Color, Scale), Brand (EMCD, Geometria, WL Default), Theme (Light, Dark), Platform (Web, App, Site), Viewport (Compact → XLarge). WCAG 2.2 AA checked semantic colours.
- Repo: Figma export → DTCG tokens → Style Dictionary (CSS layers, Flutter JSON).
