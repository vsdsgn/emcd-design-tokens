#!/usr/bin/env node
// Код компонентов: один CSS на React, Vue и HTML + бандл React для Claude DS.
//   packages/styles/components.css ← claude-ds/components/*/style.css + packages/styles/src/*.css (порядок ORDER)
//   claude-ds/bundle/bundle.js      ← packages/react/src/index.js (classic script → window.EMCD, React из window)
//   claude-ds/bundle/index.d.ts     ← packages/react/index.d.ts
// Без сборщика: исходник React написан без JSX, импортирует только react.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const r = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const w = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); const old = fs.existsSync(path.join(ROOT, p)) ? r(p) : null; if (old !== s) fs.writeFileSync(path.join(ROOT, p), s); return old !== s; };
const CHECK = process.argv.includes('--check');
const PACKAGES_ONLY = process.argv.includes('--packages-only');

const ORDER = ['Button', 'IconButton', 'Badge', 'Chip', 'Checkbox', 'Radio', 'Toggle', 'Input', 'Textarea', 'Modal',
  // пачка 2: простые → составные; Select после Input и Menu, Transaction после ListItem
  'Counter', 'Status', 'Avatar', 'Divider', 'Spinner', 'Skeleton', 'Progress', 'StatusBar', 'BulkActionBar', 'Amount', 'Card', 'SectionHeader', 'Breadcrumbs', 'PageHeader', 'StatCard', 'Tooltip', 'Toast', 'Suggest',
  'Tabs', 'Segmented', 'Slider', 'ListItem', 'Notification', 'Transaction', 'Menu', 'Select', 'PasswordField',
  // пачка 3 — экраны майнинга: атомы → молекулы → организмы → конструкции (draft)
  'Icon', 'Coin', 'CoinStack', 'AvatarGroup', 'LegendSwatch', 'LegendItem', 'PageIndicator', 'NavItem', 'KeyValueRow', 'Search', 'SelectCompact', 'DateRangeField', 'Calendar', 'DateRangePanel', 'ChartMetric',
  'TableHeaderCell', 'TableCell', 'TableRow', 'Table', 'PromoCard', 'Sidebar', 'ChartCrosshair', 'ChartTooltip', 'ChartPlot', 'Sparkline', 'ChartCard', 'TopBar', 'StatusSummary', 'PromoCarousel', 'ActionBar', 'Sheet',
  // пачка 5 — App: плавающая кнопка, нижняя навигация
  'FloatingButton', 'TabBarItem', 'TabBar'];
const sources = new Map(fs.readdirSync(path.join(ROOT, 'claude-ds/components'))
  .map(d => [d, `claude-ds/components/${d}/style.css`]).filter(([, p]) => fs.existsSync(path.join(ROOT, p))));
for (const file of fs.readdirSync(path.join(ROOT, 'packages/styles/src')).filter(file => file.endsWith('.css'))) {
  const name = path.basename(file, '.css');
  if (sources.has(name)) throw new Error(`code-build: у ${name} два исходника CSS`);
  sources.set(name, `packages/styles/src/${file}`);
}
const ordered = [...ORDER.filter(d => sources.has(d)), ...[...sources.keys()].filter(d => !ORDER.includes(d)).sort()];
// Мост имён: CSS компонентов написан под имена Claude DS (tokens.json); в build/css часть имён другая.
const BRIDGE = `:where(:root) {
  --font-sans: var(--brand-font-family-text), "Inter", system-ui, sans-serif;
  --font-display: var(--brand-font-family-display), "Inter", system-ui, sans-serif;
  --font-mono: var(--brand-font-family-mono), "IBM Plex Mono", ui-monospace, monospace;
  --radius-xs: var(--brand-radius-xs); --radius-sm: var(--brand-radius-sm); --radius-control-xs: var(--brand-radius-control-xs);
  --radius-2xs: var(--brand-radius-2xs); --radius-full: var(--brand-radius-full); --radius-lg: var(--brand-radius-lg); --radius-md: var(--brand-radius-md);
}`;
const css = ['/* EMCD DS 2.0 — стили компонентов (классы emcd-*). Генерируется scripts/code-build.mjs; токены — build/css (подключить раньше). */', BRIDGE]
  .concat(ordered.map(d => r(sources.get(d)).trim())).join('\n\n') + '\n';

// Комментарий с «*/» внутри (например «status/*/solid») закрывается раньше времени, и браузер выбрасывает следующие правила — см. docs/LESSONS.md#l-054
{
  let depth = 0; let i = 0;
  const bad = [];
  for (const d of ordered) {
    const t = r(sources.get(d)).replace(/\/\*[\s\S]*?\*\//g, '');
    if (/\*\//.test(t)) bad.push(`${d}: лишнее «*/» вне комментария`);
    depth = 0; for (i = 0; i < t.length; i++) { if (t[i] === '{') depth++; else if (t[i] === '}') depth--; if (depth < 0) break; }
    if (depth !== 0) bad.push(`${d}: скобки { } не сходятся`);
  }
  if (bad.length) { console.error('code-build: CSS компонентов —\n  ' + bad.join('\n  ')); process.exit(1); }
}

const src = r('packages/react/src/index.js');
const names = [...src.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]).filter((n) => n !== 'components');
// 08.12 (GOAL-7 Q2): функции-помощники (проверка сумм, адресов, дат) экспортируются списком `export { a, b };` — в window.EMCD попадают, компонентами в шапке бандла не числятся
const helpers = [...src.matchAll(/^export \{([^}]*)\};\n/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim()).filter(Boolean));
let body = src
  .replace(/^export \{[^}]*\};\n/gm, '')
  .replace(/^import \* as React from 'react';\n/m, '')
  .replace(/^export const components = \{[\s\S]*?\};\n/m, '')
  .replace(/^export (const|function) /gm, '$1 ');
if (/^\s*(import|export)\b/m.test(body)) throw new Error('code-build: в исходнике React остались import / export');
if (/<\/script|<!--/i.test(body)) throw new Error('code-build: литерал </script или <!-- в бандле');
const header = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: 'EMCD', components: names.map((name) => ({ name })) })} */`;
const bundle = `${header}
/* EMCD DS 2.0 — компоненты React 18. Генерируется scripts/code-build.mjs из packages/react/src/index.js — не править руками. */
(function () {
'use strict';
var React = window.React;
${body.trim()}
window.EMCD = { ${[...names, ...helpers].join(', ')} };
})();
`;

const targets = [['packages/styles/components.css', css]];
if (!PACKAGES_ONLY) targets.push(['claude-ds/bundle/bundle.js', bundle], ['claude-ds/bundle/index.d.ts', r('packages/react/index.d.ts')]);
targets.push(['packages/styles/base.css', BRIDGE + '\n']);
targets.push(['packages/styles/manifest.json', JSON.stringify(ordered, null, 2) + '\n']);
for (const d of ordered) targets.push([`packages/styles/components/${d}.css`, r(sources.get(d))]);
let changed = 0;
for (const [p, s] of targets) {
  if (CHECK) { const cur = fs.existsSync(path.join(ROOT, p)) ? r(p) : ''; if (cur !== s) { console.error(`code-build: ${p} устарел — node scripts/code-build.mjs${PACKAGES_ONLY ? ' --packages-only' : ''}`); changed++; } }
  else if (w(p, s)) { console.log('записан:', p); changed++; }
}
console.log(`code-build: компонентов React ${names.length}, CSS из ${sources.size} наборов; ${CHECK ? 'расходится' : 'обновлено'} ${changed}`);
if (CHECK && changed) process.exit(1);
