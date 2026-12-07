// Сверка «Когда использовать» / «Когда нет»: описания наборов в Figma ↔ контракты docs/components/*.md (E-297, 07.12).
// См. docs/LESSONS.md#l-100 — дерево решений (agent-brief §7.5) строится из контрактов, а описания Figma расходились с ними; сверки не было.
// Источник текста — контракт (scripts/contract-data.mjs, scripts/contract-draft-data.txt → npm run contracts); Figma получает те же две строки.
// Снимок Figma — docs/when-figma.json ({ generated, sets: { имя: [use, not, extra] } }), снимается scripts/figma/when-read.plugin.js.
// Запуск:
//   node scripts/when-check.mjs                 — сверка снимка с контрактами (код 1 при расхождении; входит в npm run contracts:check)
//   node scripts/when-check.mjs --ids [--part=i/N] — id опубликованных наборов для ARGS.ids плагина
//   node scripts/when-check.mjs --boards [--part=i/N] — { набор: id борды | 'id|13 · Набор: X' } для ARGS.boards плагина
//   node scripts/when-check.mjs --canon [--part=i/N] — { id: [use, not] } из контрактов: что записать в описание Figma
//   node scripts/when-check.mjs --merge <файл.json>… [--date=ГГГГ-ММ-ДД] — влить ответы плагина в docs/when-figma.json
//   node scripts/when-check.mjs --fix-claude-ds — переписать «**Когда:** / **Когда нет:**» в claude-ds/components/*/README.md из контрактов
// Третья копия — README Claude DS: строки «**Когда:**» / «**Когда использовать:**» и «**Когда нет:**» = контракт (сверка в той же команде).
// Опубликованный набор — как в scripts/agent-tree.mjs (манифест, без «_», deprecated, service). Платформа без контракта — не сверяется.
import fs from 'node:fs';
import { NO_CONTRACT } from './no-contract.mjs';

const SNAP = 'docs/when-figma.json';
const args = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));
const published = manifest.pages.flatMap((p) => p.sets.map((s) => ({ ...s, level: p.level })))
  .filter((s) => !/^_/.test(s.name) && s.status !== 'deprecated' && !/deprecated/i.test(s.name) && s.status !== 'service');
const kebab = (s) => s.replace(/^_/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const contract = (name) => {
  const f = `docs/components/${kebab(name)}.md`;
  if (fs.existsSync(f)) {
    const t = fs.readFileSync(f, 'utf8');
    const u = (t.match(/^- Когда использовать: (.*)$/m) || [])[1], n = (t.match(/^- Когда нет: (.*)$/m) || [])[1];
    if (u && n && !/^не описано/.test(u)) return [norm(u), norm(n)];
  }
  return NO_CONTRACT[name] ? NO_CONTRACT[name].map(norm) : null;
};
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const djb2 = (s) => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0; return x; };
const part = (list) => { const m = (args.find((a) => a.startsWith('--part=')) || '').match(/=(\d+)\/(\d+)$/); if (!m) return list; const [i, n] = [+m[1], +m[2]]; const k = Math.ceil(list.length / n); return list.slice((i - 1) * k, i * k); };

if (args.includes('--ids')) { console.log(JSON.stringify(part(published.map((s) => s.id)))); process.exit(0); }
if (args.includes('--canon')) { const o = {}; for (const s of part(published)) { const c = contract(s.name); if (c) o[s.id] = c; } console.log(JSON.stringify(o)); process.exit(0); }
if (args.includes('--merge')) {
  const date = (args.find((a) => a.startsWith('--date=')) || '').slice(7) || new Date().toISOString().slice(0, 10);
  const snap = fs.existsSync(SNAP) ? JSON.parse(fs.readFileSync(SNAP, 'utf8')) : { sets: {} };
  for (const f of args.filter((a) => !a.startsWith('--'))) {
    const raw = fs.readFileSync(f, 'utf8').trim(); const got = JSON.parse(raw.startsWith('"') ? JSON.parse(raw) : raw);
    // ответ с ARGS.hash: числа → текст контракта, если хеш совпал; иначе «#хеш» (сверка упадёт и покажет набор)
    for (const [name, [u, n, extra]] of Object.entries(got)) {
      const isBoard = name.startsWith('board:'); const cc = contract(name.replace(/^board:/, '')); const c = cc ? (isBoard ? cc.map(cap) : cc) : ['', ''];
      if (typeof u === 'number' || typeof n === 'number') { snap.sets[name] = [u === djb2(c[0]) ? c[0] : '#' + u, n === djb2(c[1]) ? c[1] : '#' + n, extra]; }
      else snap.sets[name] = [u, n, extra];
    }
  }
  snap.generated = date; snap.source = 'Figma Components, scripts/figma/when-read.plugin.js (read-only)';
  snap.sets = Object.fromEntries(Object.entries(snap.sets).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(SNAP, JSON.stringify({ generated: snap.generated, source: snap.source, sets: snap.sets }, null, 1) + '\n');
  console.log(`when-check --merge: ${Object.keys(snap.sets).length} наборов в ${SNAP}`); process.exit(0);
}

// README Claude DS: папка = имя набора без пробелов и знаков (Status screen · Fullscreen → StatusScreenFullscreen).
const CDS = 'claude-ds/components';
const folder = (n) => n.replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const cdsErrors = []; let cdsChecked = 0;
const fixCds = args.includes('--fix-claude-ds');
for (const s of published) {
  const c = contract(s.name); const f = `${CDS}/${folder(s.name)}/README.md`; if (!c || !fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, 'utf8'); const lines = t.split('\n'); let changed = false, seen = 0;
  for (let i = 0; i < lines.length; i++) {
    const u = lines[i].match(/^\*\*Когда(?: использовать)?:\*\* (.*)$/), n = lines[i].match(/^\*\*Когда нет:\*\* (.*)$/);
    const want = u ? cap(c[0]) : n ? cap(c[1]) : null; if (want === null) continue; seen++;
    const got = (u || n)[1];
    if (norm(got) !== want) { if (fixCds) { lines[i] = lines[i].replace(got, want); changed = true; } else cdsErrors.push(`${f}: «${(u ? 'Когда' : 'Когда нет')}» ≠ контракт «${s.name}»\n    README:   ${got}\n    контракт: ${want}`); }
  }
  if (seen) cdsChecked++;
  if (changed) fs.writeFileSync(f, lines.join('\n'));
}
if (fixCds) { console.log(`when-check --fix-claude-ds: сверено ${cdsChecked} README`); process.exit(0); }

if (!fs.existsSync(SNAP)) { console.error(`when-check: нет ${SNAP} — снять scripts/figma/when-read.plugin.js и --merge`); process.exit(1); }
const snap = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
const errors = [...cdsErrors]; let checked = 0;
for (const s of published) {
  const c = contract(s.name); if (!c) continue; checked++;
  const f = snap.sets[s.name];
  if (!f) { errors.push(`«${s.name}»: нет в снимке Figma ${SNAP} — переснять`); continue; }
  const [u, n, extra] = f;
  if (norm(u) !== c[0]) errors.push(`«${s.name}» Когда использовать:\n    Figma:    ${u}\n    контракт: ${c[0]}`);
  if (norm(n) !== c[1]) errors.push(`«${s.name}» Когда нет:\n    Figma:    ${n}\n    контракт: ${c[1]}`);
  if (extra) errors.push(`«${s.name}»: в описании Figma ещё ${extra} × «Когда использовать: / Когда нет:» вне двух канонических строк (повтор или внутри абзаца)`);
}
// Борды v3: раздел 01 = контракт (первая буква заглавная). Checkbox и Radio — 01 таблицей «какой контрол» (эталон v3), текст не судим.
const BOARD_TABLE = new Set(['Checkbox', 'Radio']);
const boardOf = Object.fromEntries(manifest.pages.flatMap((p) => p.boards.filter((b) => b.v3).map((b) => [b.name.split(' — борда')[0], b.id])));
// Набор без своей борды — блок 01 в разделе «13 · Набор: X» борды соседа (E-338, 07.12; см. docs/LESSONS.md#l-101): тоже судим.
for (const p of manifest.pages) for (const b of p.boards.filter((x) => x.v3)) for (const sec of b.sections || []) { const m = sec.match(/^13 · Набор: (.+)$/); if (m && !boardOf[m[1]]) boardOf[m[1]] = `${b.id}|${sec}`; }
if (args.includes('--boards')) { const o = {}; for (const s of published) if (boardOf[s.name] && contract(s.name) && !BOARD_TABLE.has(s.name)) o[s.name] = boardOf[s.name]; console.log(JSON.stringify(part(Object.entries(o)).reduce((a, [k, v]) => ({ ...a, [k]: v }), {}))); process.exit(0); }
let boardsChecked = 0;
for (const s of published) {
  const c = contract(s.name); if (!c || !boardOf[s.name] || BOARD_TABLE.has(s.name)) continue; boardsChecked++;
  const f = snap.sets['board:' + s.name];
  if (!f) { errors.push(`борда «${s.name}»: нет в снимке ${SNAP} — переснять (when-read ARGS.boards)`); continue; }
  if (norm(f[0]) !== cap(c[0])) errors.push(`борда «${s.name}» 01 · Когда использовать:\n    Figma:    ${f[0]}\n    контракт: ${cap(c[0])}`);
  if (norm(f[1]) !== cap(c[1])) errors.push(`борда «${s.name}» 01 · Когда не использовать:\n    Figma:    ${f[1]}\n    контракт: ${cap(c[1])}`);
  if (f[2]) errors.push(`борда «${s.name}» 01: ${f[2]} лишних пунктов (должен быть один на блок)`);
}
for (const name of Object.keys(snap.sets).map((n) => n.replace(/^board:/, ''))) if (!published.some((s) => s.name === name)) errors.push(`снимок: «${name}» нет среди опубликованных наборов манифеста — переснять`);
if (errors.length) { console.error(`when-check: ${errors.length} расхождений (снимок ${snap.generated})\n` + errors.join('\n')); process.exit(1); }
console.log(`when-check: ок — сверено ${checked} описаний и ${boardsChecked} бордов (01) с контрактами (снимок Figma ${snap.generated}), README Claude DS ${cdsChecked}`);
