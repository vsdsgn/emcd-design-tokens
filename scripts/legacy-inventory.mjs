// Инвентаризация legacy (DS Web, DS App, Icons + symbols) → DS 2.0: docs/migration/legacy-inventory.csv (L-045, P5 07.12).
// Считает, сколько legacy-наборов ещё не закрыто (статус не «перенесён» / «слит» / «не нужен»), и сверяет «перенесён» с манифестом:
// каждый набор из ds2_component (через « / ») есть в docs/ds-manifest.json (иконки и логотипы icon/…, logo/… — в файле Icons, не судим).
// Файл хранится с CRLF — проверка падает, если концы строк смешаны.
// 07.12 (E-303): закрытая строка («перенесён» / «слит» / «не нужен») с пометкой «проверить» в note — ошибка (статус проставлен до проверки).
// См. docs/LESSONS.md#l-100
// Запуск: node scripts/legacy-inventory.mjs [--check]   (--check: код 1 при ошибке сверки; остаток legacy — только отчёт)
import fs from 'node:fs';

const FILE = 'docs/migration/legacy-inventory.csv';
const raw = fs.readFileSync(FILE, 'utf8');
const errors = [];
const lf = (raw.match(/\n/g) || []).length, crlf = (raw.match(/\r\n/g) || []).length;
if (lf !== crlf) errors.push(`${FILE}: смешанные концы строк (CRLF ${crlf}, LF ${lf}) — файл хранится с CRLF`);

// CSV с кавычками (поля с запятыми).
const parse = (s) => { const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); } return rows; };
const [head, ...rows] = parse(raw);
const col = Object.fromEntries(head.map((h, i) => [h, i]));
const manifest = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));
const names = new Set(manifest.pages.flatMap((p) => p.sets.map((s) => s.name.replace(/ · deprecated$/, ''))));
for (const b of manifest.bases || []) for (const s of b.sets) names.add(s.name);
const DONE = new Set(['перенесён', 'слит', 'не нужен']);
const remaining = [];
for (const r of rows) {
  const st = r[col.ds2_status], comp = r[col.ds2_component] || '';
  if (!DONE.has(st)) { remaining.push(`${r[col.source]} · ${r[col.legacy_set]} — ${st}`); continue; }
  if (/провер/i.test(r[col.note] || '') && !/проверено/i.test(r[col.note] || '')) errors.push(`«${r[col.legacy_set]}» — статус «${st}», а в note «${r[col.note]}»: сначала проверить, потом закрывать (статус «проверить»)`);
  if (st !== 'перенесён') continue;
  for (const n of comp.split(' / ').map((x) => x.trim()).filter(Boolean)) {
    if (/^(icon|logo)\//.test(n) || n === 'Icons') continue;
    // «Toast Layout=Informer», «Progress circle Timer», «Platform: OS status bar» — набор + вариант / страница
    const bare = n.replace(/^[A-Za-zА-Яа-я]+: /, '');
    if (!names.has(bare) && ![...names].some((x) => bare.startsWith(x + ' '))) errors.push(`«${r[col.legacy_set]}» перенесён в «${n}» — такого набора нет в манифесте`);
  }
}
console.log(`legacy-inventory: строк ${rows.length}, закрыто ${rows.length - remaining.length}, осталось ${remaining.length}`);
for (const x of remaining) console.log('  - ' + x);
if (errors.length) { console.error(errors.join('\n')); if (process.argv.includes('--check')) process.exit(1); }
