// Лёгкая дельта docs/ds-manifest.json (07.12, E-295): статус, длина и разделы описаний наборов, разделы бордов, каркасы (layouts).
// См. docs/LESSONS.md#l-100 — манифест не пересобирали после правок описаний и бордов в Figma, agent-tree / legacy сверялись со старым снимком.
// Вход — ответы scripts/figma/manifest-desc.plugin.js. Токены, слои, свойства не трогает (для них — manifest.plugin.js + manifest-delta.mjs).
// Запуск: node scripts/manifest-desc-delta.mjs --ids [--part=i/N]   — ARGS для плагина (наборы, борды, каркасы)
//         node scripts/manifest-desc-delta.mjs <ответ.json>… [--date=ГГГГ-ММ-ДД]
import fs from 'node:fs';
const FILE = 'docs/ds-manifest.json';
const SECTIONS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
export const LAYOUT_IDS = ['3148:4932', '3149:5179']; // Layout / Web, Layout / Compact — Components → «📐 Лейауты»
const args = process.argv.slice(2);
const M = JSON.parse(fs.readFileSync(FILE, 'utf8'));
if (args.includes('--ids')) {
  const sets = M.pages.flatMap((p) => p.sets.map((s) => s.id)), boards = M.pages.flatMap((p) => p.boards.map((b) => b.id));
  const m = (args.find((a) => a.startsWith('--part=')) || '').match(/=(\d+)\/(\d+)$/); const [i, n] = m ? [+m[1], +m[2]] : [1, 1];
  const cut = (l) => l.slice(Math.floor(((i - 1) * l.length) / n), Math.floor((i * l.length) / n));
  const h = (s) => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0; return x; };
  const known = {};
  for (const p of M.pages) { for (const s of p.sets) known[s.id] = h((s.status || '') + '|' + s.descLen + '|' + (s.descHeads || []).join('¦'));
    for (const b of p.boards) known[b.id] = h(b.name + '|' + b.sections.join('¦')); }
  const S = cut(sets), B = cut(boards);
  console.log(JSON.stringify({ sets: S, boards: B, layouts: i === 1 ? LAYOUT_IDS : [], known: Object.fromEntries([...S, ...B].map((id) => [id, known[id]])) })); process.exit(0);
}
const date = (args.find((a) => a.startsWith('--date=')) || '').slice(7) || new Date().toISOString().slice(0, 10);
let ns = 0, nb = 0, nl = 0; const miss = [];
for (const f of args.filter((a) => !a.startsWith('--'))) {
  const raw = fs.readFileSync(f, 'utf8').trim(); const r = JSON.parse(raw.startsWith('"') ? JSON.parse(raw) : raw);
  for (const p of M.pages) {
    for (const s of p.sets) { const x = r.sets && r.sets[s.id]; if (x === undefined) continue; if (!x) { miss.push('набор ' + s.name); continue; }
      s.status = /^DEPRECATED\b/.test(x.status) ? 'deprecated' : (x.status.match(/^Status:\s*(\w+)/) || [, null])[1]; s.statusFirstLine = /^Status:/.test(x.status);
      s.descLen = x.descLen; s.descHeads = x.descHeads; ns++; }
    for (const b of p.boards) { const x = r.boards && r.boards[b.id]; if (x === undefined) continue; if (!x) { miss.push('борда ' + b.name); continue; }
      b.name = x.name; b.v3 = /шаблон v3/.test(x.name); b.sections = x.sections.filter((s) => s !== 'Frame' && s !== 'Шапка'); nb++; }
    const v3 = p.boards.filter((b) => b.v3); const have = new Set(v3.flatMap((b) => b.sections.map((s) => s.slice(0, 2))));
    p.boardMissing = v3.length ? SECTIONS.filter((s) => !have.has(s)) : SECTIONS;
  }
  if (r.layouts && r.layouts.length) { M.layouts = r.layouts; nl = r.layouts.length; }
}
if (miss.length) { console.error('manifest-desc-delta: нет узлов в Figma — ' + miss.join(', ')); process.exit(1); }
M.summary.pagesWithFullBoard = M.pages.filter((p) => p.boardMissing.length === 0).length;
M.summary.status = M.pages.flatMap((p) => p.sets).reduce((o, s) => ((o[s.status || 'нет'] = (o[s.status || 'нет'] || 0) + 1), o), {});
M.generated = date;
fs.writeFileSync(FILE, JSON.stringify(M, null, 1) + (fs.readFileSync(FILE, 'utf8').endsWith('\n') ? '\n' : ''));
console.log(`manifest-desc-delta: наборов ${ns}, бордов ${nb}, каркасов ${nl} (${date})`);
