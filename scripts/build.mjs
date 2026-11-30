// Builds platform outputs from tokens/** with Style Dictionary v4.
//  build/css/   layered CSS custom properties. Sizes in rem (respect the user's browser font size),
//               strokes in px, viewport via em media queries, fluid type 360→1600px, root scaling for 2560/3840+ screens.
//  build/json/  resolved flat tokens per brand × theme for Flutter (App platform, Compact viewport), sizes as numbers (dp).
import StyleDictionary from 'style-dictionary';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';

const BASE = 16; // 1rem
const T = 'tokens';
const list = (dir) => readdirSync(join(T, dir)).filter((f) => f.endsWith('.json')).map((f) => basename(f, '.json'));
const brands = list('brand'), themes = list('theme'), platforms = list('platform'), styles = list('style');
const viewports = ['compact', 'medium', 'expanded', 'large', 'xlarge'];
const prim = [`${T}/primitives/*.json`];
const DEFAULT = { brand: 'emcd', theme: 'dark', platform: 'web', style: 'base' };
const px = (v) => parseFloat(String(v));
const rem = (n) => `${+(n / BASE).toFixed(4)}rem`;

// px stays px for hairlines and "infinite" radius; everything else becomes rem.
const keepPx = (t) => t.path[0] === 'stroke' || t.path[0] === 'blur' || t.path.at(-1).endsWith('blur') || t.path.at(-1) === 'full';
// state/hover, state/pressed, chart/opacity/* are layer opacity in percent ($type number): CSS gets a unitless 0–1 for `opacity`, JSON keeps the percent.
const isOpacity = (t) => (t.path[0] === 'state' && (t.path[1] === 'hover' || t.path[1] === 'pressed' || t.path[1] === 'disabled')) || (t.path[0] === 'chart' && t.path[1] === 'opacity');
StyleDictionary.registerTransform({
  name: 'emcd/size/rem', type: 'value',
  filter: (t) => t.$type === 'dimension',
  transform: (t) => (keepPx(t) ? `${px(t.$value)}px` : rem(px(t.$value))),
});
StyleDictionary.registerTransform({
  name: 'emcd/state/opacity', type: 'value',
  filter: (t) => t.$type === 'number' && isOpacity(t),
  transform: (t) => `${px(t.$value) / 100}`,
});
StyleDictionary.registerTransform({
  name: 'emcd/size/number', type: 'value',
  filter: (t) => t.$type === 'dimension',
  transform: (t) => px(t.$value),
});
// Brand fonts are web fonts: without a generic fallback a failed or blocked load renders the browser default (Times).
const SANS_FALLBACK = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'IBM Plex Sans Thai', 'Noto Sans JP', 'Helvetica Neue', Arial, sans-serif";
const MONO_FALLBACK = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
StyleDictionary.registerTransform({
  name: 'emcd/font/fallback', type: 'value', transitive: true,
  filter: (t) => t.$type === 'fontFamily' && t.path[0] === 'font-family',
  transform: (t) => `'${String(t.$value).replace(/'/g, '')}', ${/mono/i.test(t.$value) ? MONO_FALLBACK : SANS_FALLBACK}`,
});
const CSS = ['attribute/cti', 'name/kebab', 'color/css', 'emcd/font/fallback', 'emcd/size/rem', 'emcd/state/opacity'];
const JSONT = ['attribute/cti', 'name/camel', 'color/hex', 'emcd/size/number'];
const quiet = { verbosity: 'silent', warnings: 'disabled' };

async function cssLayer({ name, sources, own, selector }) {
  await new StyleDictionary({
    log: quiet, source: sources,
    platforms: { css: { transforms: CSS, buildPath: 'build/css/', files: [{
      destination: `${name}.css`, format: 'css/variables',
      filter: (t) => t.filePath.includes(own), options: { selector, outputReferences: true } }] } },
  }).buildAllPlatforms();
}
const sel = (attr, v, def) => (v === def ? `:root, [data-${attr}="${v}"]` : `[data-${attr}="${v}"]`);
// Layers that depend on other axes are re-declared where those axes change (custom properties inherit
// already-computed values). A nested [data-brand] without its own data-theme re-evaluates the theme layer
// of the nearest themed ancestor. Limitation: with alternating nested themes the later-declared theme wins.
const scoped = (attr, v, def, deps) => {
  const s = v === def ? [':root', `[data-${attr}="${v}"]`] : [`[data-${attr}="${v}"]`];
  for (const d of deps) { if (v === def) s.push(`[data-${d}]:not([data-${attr}])`); s.push(`[data-${attr}="${v}"] [data-${d}]:not([data-${attr}])`); }
  return s.join(', ');
};

await cssLayer({ name: 'primitives', sources: prim, own: 'primitives/', selector: ':root' });
for (const b of brands) await cssLayer({ name: `brand-${b}`, sources: [...prim, `${T}/brand/${b}.json`], own: `brand/${b}.json`, selector: sel('brand', b, DEFAULT.brand) });
for (const th of themes) await cssLayer({ name: `theme-${th}`, sources: [...prim, `${T}/brand/${DEFAULT.brand}.json`, `${T}/theme/${th}.json`], own: `theme/${th}.json`, selector: scoped('theme', th, DEFAULT.theme, ['brand']) });
for (const p of platforms) await cssLayer({ name: `platform-${p}`, sources: [...prim, `${T}/brand/${DEFAULT.brand}.json`, `${T}/platform/${p}.json`], own: `platform/${p}.json`, selector: scoped('platform', p, DEFAULT.platform, ['brand']) });
for (const s of styles) await cssLayer({ name: `style-${s}`, sources: [...prim, `${T}/brand/${DEFAULT.brand}.json`, `${T}/theme/${DEFAULT.theme}.json`, `${T}/platform/${DEFAULT.platform}.json`, `${T}/style/${s}.json`], own: `style/${s}.json`, selector: scoped('style', s, DEFAULT.style, ['brand', 'theme', 'platform']) });
// Expressive only in modern engines: gate = unprefixed backdrop-filter (Chrome/Edge/Yandex 76+, Firefox 103+, Safari / iOS 18+).
// Older engines (Safari ≤ 17, old WebViews) stay Base. Users who asked for less transparency still get Base where the
// browser reports it (Chromium 118+): perf-low.css @media (prefers-reduced-transparency: reduce) comes later and wins.
// Safari/Firefox don't report that setting → product offers its own «Упрощённое оформление» toggle (data-style="base").
{
  const f = `build/css/style-expressive.css`, c = readFileSync(f, 'utf8');
  const head = c.match(/^\/\*\*[\s\S]*?\*\/\n/)?.[0] || '';
  writeFileSync(f, `${head}/* Modern engines only (unprefixed backdrop-filter: Chromium 76+, Firefox 103+, Safari 18+). Elsewhere: Base. docs/browser-support.md */\n@supports (backdrop-filter: blur(1px)) {\n${c.slice(head.length).trim()}\n}\n`);
}
for (const v of viewports) await cssLayer({ name: `viewport-${v}`, sources: [...prim, `${T}/viewport/${v}.json`], own: `viewport/${v}.json`, selector: ':root' });

// Viewport steps as em media queries (em = scales with browser zoom / default font size).
const vpTokens = Object.fromEntries(viewports.map((v) => [v, JSON.parse(readFileSync(`${T}/viewport/${v}.json`, 'utf8'))]));
const defFirstEarly = (arr, def) => [def, ...arr.filter((x) => x !== def)];
const defFirst = defFirstEarly;
const stripHeader = (css) => css.replace(/^\/\*\*[\s\S]*?\*\/\n/, '');
writeFileSync('build/css/viewport.css', viewports.map((v) => {
  const min = vpTokens[v].layout['breakpoint-min'].$value;
  const css = stripHeader(readFileSync(`build/css/viewport-${v}.css`, 'utf8'));
  return min > 0 ? `@media (min-width: ${min / BASE}em) {\n${css}}\n` : css;
}).join('\n'));

// Fluid typography: interpolate every type size / line-height between Compact (360px) and XLarge (1600px).
const refPx = (ref) => +String(ref).match(/(\d+(?:\.\d+)?)\}$/)[1];
const W0 = 360, W1 = 1600;
const fluid = (a, b) => {
  if (a === b) return rem(a);
  const slope = (b - a) / (W1 - W0), icpt = a - slope * W0;
  return `clamp(${rem(Math.min(a, b))}, ${rem(icpt)} + ${+(slope * 100).toFixed(4)}vw, ${rem(Math.max(a, b))})`;
};
const lines = [];
const walk = (node, path) => {
  for (const [k, v] of Object.entries(node)) {
    if (v && v.$value !== undefined) {
      const p = [...path, k];
      const get = (vp) => p.reduce((o, key) => o[key], vpTokens[vp]).$value;
      lines.push(`  --${p.join('-')}: ${fluid(refPx(get('compact')), refPx(get('xlarge')))};`);
    } else walk(v, [...path, k]);
  }
};
walk(vpTokens.compact.type, ['type']);
writeFileSync('build/css/type-fluid.css', `/* Fluid type 360→1600px. Overrides stepped viewport values where clamp() is supported (Safari < 13.1 keeps steps). */\n@supports (width: clamp(1px, 1vw, 2px)) {\n:root {\n${lines.join('\n')}\n}\n}\n`);

// Root scaling for very large logical widths (4K/8K at 100% OS scaling, ultrawide). Percent keeps user font settings.
writeFileSync('build/css/root.css', `/* 320 → 8K: everything in rem scales up on very wide screens. */
html { font-size: 100%; }
@media (min-width: 160em) { html { font-size: 112.5%; } } /* ≥ 2560px */
@media (min-width: 240em) { html { font-size: 125%; } }   /* ≥ 3840px */
@media (min-width: 480em) { html { font-size: 150%; } }   /* ≥ 7680px */
`);

// Low-performance / reduced-transparency layer: no blur, glass becomes opaque, edges keep only the fade,
// and Expressive falls back to Base (Base is the default; Expressive only on capable devices).
const baseStyle = (() => { const c = readFileSync('build/css/style-base.css', 'utf8'); return c.slice(c.indexOf('{') + 1, c.lastIndexOf('}')).trim().replace(/\n\s*/g, ' '); })();
writeFileSync('build/css/perf-low.css', `/* Lite mode: old phones, low-end Android, reduced transparency, no backdrop-filter support. */
[data-perf="low"], [data-perf="low"] [data-style] {
  --effect-blur-glass-sm: 0px; --effect-blur-glass-md: 0px; --effect-blur-glass-lg: 0px;
  --effect-blur-edge: 0px; --effect-blur-backdrop: 0px;
  --surface-glass: var(--surface-raised);
  ${baseStyle}
}
@media (prefers-reduced-transparency: reduce) {
  :root, [data-style] { --effect-blur-glass-sm: 0px; --effect-blur-glass-md: 0px; --effect-blur-glass-lg: 0px; --effect-blur-edge: 0px; --effect-blur-backdrop: 0px; --surface-glass: var(--surface-raised); ${baseStyle} }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  :root, [data-style] { --surface-glass: var(--surface-raised); ${baseStyle} }
}
`);

// High contrast (prefers-contrast: more): focus ring = solid brand border colour (passes 3:1), each border one step
// stronger, tertiary text → secondary, no decor (Base). Values are taken per theme from the theme layer, not chained
// through var(--border-default): a chained override would collapse subtle → default → strong into one colour.
// Forced colors: focus uses system colours; components must also keep a transparent outline (box-shadow is removed).
const themeVal = (th, name) => (readFileSync(`build/css/theme-${th}.css`, 'utf8').match(new RegExp(`\\s${name}:\\s*([^;]+);`)) || [])[1];
// Цветной текст и иконки при prefers-contrast: more — та же ступень рампы на шаг дальше от фона (одно правило для всех цветов).
const COLORED = ['text-accent', 'text-link', 'icon-accent', 'text-danger', 'icon-danger', 'text-success', 'icon-success', 'text-warning', 'icon-warning', 'text-info', 'icon-info'];
const SHIFT_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const moreStep = (v, th) => {
  const fg = (v || '').match(/var\(--brand-accent-fg-on-(light|dark)\)/);
  if (fg) v = (readFileSync('build/css/brand-emcd.css', 'utf8').match(new RegExp(`--brand-accent-fg-on-${fg[1]}:\\s*([^;]+);`)) || [])[1];
  const m = (v || '').match(/var\(--(.+)-(\d+)\)/);
  if (!m) return v;
  const i = SHIFT_STEPS.indexOf(m[2]);
  return `var(--${m[1]}-${SHIFT_STEPS[Math.max(0, Math.min(SHIFT_STEPS.length - 1, i + (th === 'dark' ? -1 : 1)))]})`;
};
const contrastBlock = (th) => {
  const sel = th === DEFAULT.theme ? `:root, [data-theme="${th}"]` : `[data-theme="${th}"]`;
  return `  ${sel} {
    --border-focus-ring: var(--border-focus);
    --border-subtle: ${themeVal(th, '--border-default')};
    --border-default: ${themeVal(th, '--border-strong')};
    --control-border-default: ${themeVal(th, '--border-strong')};
    --text-tertiary: ${themeVal(th, '--text-secondary')};
    --icon-tertiary: ${themeVal(th, '--icon-secondary')};
${COLORED.map((n) => `    --${n}: ${moreStep(themeVal(th, `--${n}`), th)};`).join('\n')}
  }`;
};
writeFileSync('build/css/contrast-more.css', `/* prefers-contrast: more */
@media (prefers-contrast: more) {
${defFirstEarly(themes, DEFAULT.theme).map(contrastBlock).join('\n')}
  :root, [data-style] { ${baseStyle} }
}
/* forced-colors (Windows High Contrast): system colours for focus. */
@media (forced-colors: active) {
  :root, [data-theme] { --border-focus: Highlight; --border-focus-ring: Highlight; --edge-highlight: transparent; }
}
`);

// Reduced motion (OS setting or [data-motion="reduced"]): durations ≈ 0, no press scale.
// 0.01ms instead of 0 so transitionend / animationend still fire for components that wait on them.
const motionNames = [...new Set([...readFileSync(`build/css/platform-${DEFAULT.platform}.css`, 'utf8').matchAll(/(--motion-duration-[a-z0-9-]+):/g)].map((m) => m[1]))];
const reduced = `${motionNames.map((n) => `${n}: 0.01ms;`).join(' ')} --motion-scale-press: 1;`;
writeFileSync('build/css/motion-reduced.css', `/* Reduced motion: docs/motion.md §10 */
@media (prefers-reduced-motion: reduce) {
  :root, [data-platform] { ${reduced} }
}
[data-motion="reduced"], [data-motion="reduced"] [data-platform] { ${reduced} }
`);

// Nested theme/brand scopes re-set the text colour (inherited colour was computed by the outer theme).
writeFileSync('build/css/scope.css', `/* A nested [data-theme] / [data-brand] takes its own text colour. Background stays with components. */
[data-theme], [data-brand] { color: var(--text-primary); }
`);

// Interface type: no ligatures / contextual alternates ("->" stays "->", "1x2" stays "1x2", wallet addresses and amounts stay literal).
// Numbers that must align (tables, amounts): Numeric styles (IBM Plex Mono). docs/typography-l10n.md.
writeFileSync('build/css/type-features.css', `/* Interface OpenType features. Form controls do not inherit font by default: components set font-feature-settings: var(--font-features-ui). */
:root {
  --font-features-ui: "liga" 0, "clig" 0, "calt" 0, "dlig" 0;
  font-variant-ligatures: none;
  font-feature-settings: var(--font-features-ui);
}
`);

// Surface context (Figma «Surface context», modes L0–L3): --surface-current = surface level of the container the component sits on.
// Set data-surface="0|1|2|3" on a container; default L0. Needs theme scope above (it aliases --surface-level-N).
{
  const lv = readdirSync(join(T, 'surface')).filter((f) => /^l\d\.json$/.test(f)).sort();
  const ref = (x) => x.$value.replace(/^\{surface\.([a-z0-9-]+)\}$/, 'var(--surface-$1)');
  // --surface-next (2026-11-15) — one level above the container: fill of cards and plates inside it.
  const rule = (f) => { const n = f.slice(1, 2); const s = JSON.parse(readFileSync(join(T, 'surface', f), 'utf8')).surface; return `${n === '0' ? ':root, ' : ''}[data-surface="${n}"] { --surface-current: ${ref(s.current)};${s.next ? ` --surface-next: ${ref(s.next)};` : ''} }`; };
  writeFileSync('build/css/surface-context.css', `/**\n * Generated from tokens/surface/*.json (Figma «Surface context»). Do not edit.\n */\n${lv.map(rule).join('\n')}\n`);
}

// Default layer (:root) must come first, otherwise it overrides [data-*] selectors of equal specificity.
const order = ['root', 'primitives',
  ...defFirst(brands, DEFAULT.brand).map((b) => `brand-${b}`),
  ...defFirst(themes, DEFAULT.theme).map((t) => `theme-${t}`),
  ...defFirst(platforms, DEFAULT.platform).map((p) => `platform-${p}`),
  ...defFirst(styles, DEFAULT.style).map((s) => `style-${s}`),
  'surface-context', 'scope', 'type-features', 'viewport', 'type-fluid', 'perf-low', 'contrast-more', 'motion-reduced'];
writeFileSync('build/css/index.css', order.map((f) => `@import "./${f}.css";`).join('\n') + '\n');

// One-file bundle: index.css is an @import chain (the browser loads 19 files one after another, slow on a weak network).
// ds.css = same layers, same order, one request; ds.min.css = comments and whitespace stripped. index.css stays for dev.
{
  const body = order.map((f) => readFileSync(`build/css/${f}.css`, 'utf8').replace(/\/\*\*[\s\S]*?\*\/\n?/, '').trim()).join('\n\n');
  writeFileSync('build/css/ds.css', `/* EMCD DS 2.0 tokens — all layers in one file. Generated, do not edit. */\n${body}\n`);
  const min = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};:,>])\s*/g, '$1').replace(/;}/g, '}').trim();
  writeFileSync('build/css/ds.min.css', min + '\n');
}

// Runtime perf guard (sets data-perf="low" on weak device / network / slow frames) — docs/performance.md.
mkdirSync('build/js', { recursive: true });
// Thresholds come from config/perf-tiers.json (one source for web and Flutter).
const perfTiers = JSON.parse(readFileSync('config/perf-tiers.json', 'utf8'));
const perfSrc = readFileSync('runtime/perf.js', 'utf8').replace(/var T = \{[^}]*\};/, 'var T = ' + JSON.stringify(perfTiers.web) + ';');
if (!perfSrc.includes(JSON.stringify(perfTiers.web))) throw new Error('perf.js: thresholds not injected');
writeFileSync('build/js/perf.js', perfSrc);

mkdirSync('build/json', { recursive: true });
writeFileSync('build/json/perf-tiers.json', JSON.stringify({ version: perfTiers.version, ...perfTiers.app }, null, 2) + '\n');
for (const b of brands) for (const th of themes) for (const st of styles) for (const os of ['ios', 'android']) {
  await new StyleDictionary({
    log: quiet,
    source: [...prim, `${T}/brand/${b}.json`, `${T}/theme/${th}.json`, `${T}/platform/${os}.json`, `${T}/viewport/compact.json`, `${T}/style/${st}.json`],
    platforms: { json: { transforms: JSONT, buildPath: 'build/json/', files: [{
      destination: `${b}.${th}.${os}` + (st === DEFAULT.style ? '' : `.${st}`) + '.json', format: 'json/flat', filter: (t) => !t.filePath.includes('primitives/') }] } },
  }).buildAllPlatforms();
}
console.log(`Built CSS layers (rem, fluid type, root scaling) + ${brands.length * themes.length * styles.length * 2} Flutter JSON files (iOS / Android)`);
