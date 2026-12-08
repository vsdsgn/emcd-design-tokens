// Exports DS 2.0 icons from Figma into the repo.
//   icons/svg/<name>.svg      — web: strokes kept, currentColor, stroke-width from token
//   icons/flutter/<name>.svg  — Flutter: strokes converted to filled outlines (picosvg)
//   icons/manifest.json       — name, description, tokens
//
// Needs a Figma personal access token in the environment (never commit it):
//   echo 'FIGMA_TOKEN=figd_...' > .env      (.env is gitignored)
// Run: npm run icons
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const FRAME_NAME = 'icons/ui';
if (existsSync('.env')) for (const l of readFileSync('.env', 'utf8').split('\n')) { const m = l.match(/^(\w+)=(.*)$/); if (m) process.env[m[1]] ??= m[2].trim(); }
const FILE_KEY = process.env.FIGMA_ICONS_FILE_KEY; // ◆ EMCD DS 2.0 — Icons (ключ в .env / docs/private/LINKS.md)
const TOKEN = process.env.FIGMA_TOKEN;
if (!FILE_KEY) { console.error('FIGMA_ICONS_FILE_KEY is not set (.env or environment).'); process.exit(1); }
if (!TOKEN) { console.error('FIGMA_TOKEN is not set (.env or environment).'); process.exit(1); }
const api = async (p) => { const r = await fetch('https://api.figma.com/v1' + p, { headers: { 'X-Figma-Token': TOKEN } }); if (!r.ok) throw new Error(`${r.status} ${p}`); return r.json(); };

// 1. Find components inside the icons frame
const file = await api(`/files/${FILE_KEY}?depth=4`);
const find = (n) => (n.name === FRAME_NAME ? n : (n.children || []).map(find).find(Boolean));
const frame = file.document.children.map(find).find(Boolean);
if (!frame) throw new Error(`Frame "${FRAME_NAME}" not found`);
const comps = frame.children.filter((c) => c.type === 'COMPONENT');
const meta = file.components || {};
console.log(`Found ${comps.length} icons`);

// 2. Ask Figma to render SVGs (in chunks)
const urls = {};
for (let i = 0; i < comps.length; i += 50) {
  const ids = comps.slice(i, i + 50).map((c) => c.id).join(',');
  const res = await api(`/images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=svg&svg_outline_text=true&svg_include_id=false&svg_simplify_stroke=true`);
  Object.assign(urls, res.images);
}

// 3. Download, normalise to 24×24 + currentColor, write
// icons added in the repo before Figma (manifest «Источник: репо») must not vanish silently on a full re-export
const before = existsSync('icons/manifest.json') ? JSON.parse(readFileSync('icons/manifest.json', 'utf8')).icons.map(i => i.name) : [];
for (const d of ['icons/svg', 'icons/flutter']) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
const manifest = [];
for (const c of comps) {
  const name = c.name.replace(/^icon\//, '').replace(/\//g, '-');
  let svg = await (await fetch(urls[c.id])).text();
  svg = svg
    .replace(/<svg[^>]*>/, (m) => m.replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', '<svg class="ds-icon"'))
    .replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"')
    .replace(/(fill|stroke)="black"/gi, '$1="currentColor"')
    // keep stroke weight constant at any rendered size (same as Figma); override via CSS: .ds-icon { stroke-width: var(--icon-stroke-regular) }
    .replace(/<(path|circle|rect|line|polyline|polygon|ellipse)([^>]*stroke="currentColor"[^>]*?)(\/?)>/g, (m, tag, attrs, close) => `<${tag}${attrs.includes('vector-effect') ? attrs : attrs + ' vector-effect="non-scaling-stroke"'}${close}>`);
  writeFileSync(`icons/svg/${name}.svg`, svg);
  manifest.push({ name, figma: c.name, description: (meta[c.id] && meta[c.id].description) || '' });
}

// 4. Flutter: outline strokes with picosvg (pip install picosvg)
let outlined = 0;
for (const { name } of manifest) {
  try {
    const tmp = `/tmp/ds-icon-${name}.svg`;
    writeFileSync(tmp, readFileSync(`icons/svg/${name}.svg`, 'utf8').replace(/ vector-effect="non-scaling-stroke"/g, '').replace(' class="ds-icon"', ''));
    const out = execFileSync(existsSync('.venv/bin/picosvg') ? '.venv/bin/picosvg' : 'picosvg', [tmp], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    writeFileSync(`icons/flutter/${name}.svg`, out.replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"'));
    outlined++;
  } catch { /* picosvg missing or failed for this icon — web SVG still exported */ }
}
const lost = before.filter(n => !manifest.some(m => m.name === n));
if (lost.length) { console.error(`Not in Figma Icons, removed by this export: ${lost.join(', ')}. Add them to Figma (icons/ui) first, or restore with git checkout icons/.`); process.exitCode = 1; }
writeFileSync('icons/manifest.json', JSON.stringify({ source: `figma:icons`, count: manifest.length, icons: manifest }, null, 2) + '\n');
console.log(`Wrote ${manifest.length} web SVGs, ${outlined} Flutter SVGs`);
