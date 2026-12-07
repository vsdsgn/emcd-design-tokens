// Выгрузка символов монет symbol/coin/* из ◆ EMCD DS 2.0 — Icons в icons/symbols/coin/<имя>.svg (E-366).
// Все монеты страницы «🔶 Symbols»; растровые (IMAGE) — ошибка, а не пропуск. Нужны FIGMA_TOKEN и FIGMA_ICONS_FILE_KEY (.env).
// Запуск: node scripts/export-coins.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
if (existsSync('.env')) for (const l of readFileSync('.env', 'utf8').split('\n')) { const m = l.match(/^(\w+)=(.*)$/); if (m) process.env[m[1]] ??= m[2].trim(); }
const FILE_KEY = process.env.FIGMA_ICONS_FILE_KEY, TOKEN = process.env.FIGMA_TOKEN;
if (!FILE_KEY || !TOKEN) { console.error('FIGMA_ICONS_FILE_KEY / FIGMA_TOKEN не заданы (.env)'); process.exit(1); }
const api = async (p) => { const r = await fetch('https://api.figma.com/v1' + p, { headers: { 'X-Figma-Token': TOKEN } }); if (!r.ok) throw new Error(`${r.status} ${p}`); return r.json(); };
const { meta } = await api(`/files/${FILE_KEY}/components`);
const coins = meta.components.filter((c) => /^symbol\/coin\//.test(c.name));
if (!coins.length) throw new Error('symbol/coin/* не найдены');
const ids = coins.map((c) => c.node_id);
const { nodes } = await api(`/files/${FILE_KEY}/nodes?ids=${encodeURIComponent(ids.join(','))}`);
const hasImage = (n) => (n.fills || []).some((f) => f.type === 'IMAGE') || (n.children || []).some(hasImage);
const raster = coins.filter((c) => hasImage(nodes[c.node_id].document)).map((c) => c.name);
if (raster.length) throw new Error('Растровые монеты (не выгружаются в SVG): ' + raster.join(', '));
const { images } = await api(`/images/${FILE_KEY}?ids=${encodeURIComponent(ids.join(','))}&format=svg&svg_include_id=false&svg_simplify_stroke=true`);
const dir = 'icons/symbols/coin';
for (const f of existsSync(dir) ? readdirSync(dir) : []) rmSync(`${dir}/${f}`);
mkdirSync(dir, { recursive: true });
for (const c of coins) {
  const name = c.name.replace('symbol/coin/', ''), ticker = name.split('-').pop();
  let svg = (await (await fetch(images[c.node_id])).text()).replace(/<svg[^>]*>/, (m) => m.replace(/\s(width|height)="[^"]*"/g, ''));
  // id → emcd-coin-<тикер>-<n> (тело вставляется инлайном, см. scripts/icons-code.mjs)
  let n = 0; const ren = {};
  svg = svg.replace(/\sid="([^"]+)"/g, (m, id) => ` id="${(ren[id] = `emcd-coin-${ticker}-${++n}`)}"`);
  svg = svg.replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${ren[id] || id})`).replace(/href="#([^"]+)"/g, (m, id) => `href="#${ren[id] || id}"`);
  writeFileSync(`${dir}/${name}.svg`, svg);
}
console.log(`Wrote ${coins.length} coin symbols`);
