// Дельта манифеста без старой папки сырья (26.11): вливает пересъёмку отдельных страниц в docs/ds-manifest.json.
// Вход: файлы ответов scripts/figma/manifest.plugin.js — <имя>.<кусок>.txt (первая строка «chunk i/N»), одна или несколько страниц.
// Страница заменяется по pageId, уровень берётся из прежней записи; сводка пересчитывается по тем же правилам, что в manifest-build.mjs.
// Новая страница (нет в манифесте): уровень по первой букве батча — A atom, M molecule, O organism, W widget (01.12), иначе unknown.
// Необязательно в той же папке: levels.json — {pageId: уровень} для всех страниц (по разделам ━━ АТОМЫ / МОЛЕКУЛЫ / ОРГАНИЗМЫ / ВИДЖЕТЫ ━━
// в Figma); bases.json — ответ scripts/figma/manifest-bases.plugin.js (без первой строки с длиной) → раздел bases целиком.
// Описание «DEPRECATED …» первой строкой (Amount, 02.12) → статус deprecated (statusFirstLine = false).
// Запуск: node scripts/manifest-delta.mjs <папка> [--date=ГГГГ-ММ-ДД] [--allow-old]
import fs from 'node:fs';
import path from 'node:path';
import { partialOk } from './partial-bound.mjs';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/manifest-delta.mjs <dir> [--date=YYYY-MM-DD]'); process.exit(1); }
const date = (process.argv.find(a => a.startsWith('--date=')) || '').slice(7) || new Date().toISOString().slice(0, 10);
const LEVEL = { A: 'atom', M: 'molecule', O: 'organism', W: 'widget' };
const SECTIONS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const M = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));

// 07.12 (E-145): в папке остались куски прошлых съёмок — дельта откатила 15 страниц к старым данным. Куски старше 12 ч — ошибка, если не задан --allow-old. См. docs/LESSONS.md#l-015
const allowOld = process.argv.includes('--allow-old');
const stale = fs.readdirSync(dir).filter(f => /^[\w-]+\.\d+\.txt$/.test(f) && Date.now() - fs.statSync(path.join(dir, f)).mtimeMs > 12 * 3600e3);
if (stale.length && !allowOld) { console.error(`manifest-delta: в папке куски старше 12 ч (${stale.join(', ')}) — вынести их или --allow-old`); process.exit(1); }
const batches = {};
for (const f of fs.readdirSync(dir).filter(f => /^[\w-]+\.\d+\.txt$/.test(f))) {
  const [batch, chunk] = f.split('.'); const text = fs.readFileSync(path.join(dir, f), 'utf8');
  const nl = text.indexOf('\n'); const m = text.slice(0, nl).match(/^chunk (\d+)\/(\d+)$/);
  if (!m || +m[1] !== +chunk) throw new Error(`${f}: заголовок «${text.slice(0, nl)}» не совпадает с именем файла`);
  (batches[batch] = batches[batch] || { total: +m[2], parts: [] }).parts[+chunk] = text.slice(nl + 1);
}
const replaced = [];
for (const [batch, b] of Object.entries(batches)) {
  for (let i = 0; i < b.total; i++) if (b.parts[i] == null) throw new Error(`батч ${batch}: нет куска ${i} из ${b.total}`);
  for (const p of JSON.parse(b.parts.join(''))) {
    const idx = M.pages.findIndex(x => x.pageId === p.id); const old = M.pages[idx];
    const boardSections = new Set(p.board.filter(x => /шаблон v3/.test(x.name)).flatMap(x => x.sections.map(s => s.slice(0, 2))));
    const page = {
      level: old ? old.level : (LEVEL[batch[0]] || 'unknown'), page: p.page.replace(/^\P{L}+/u, ''), pageId: p.id, pageMark: (p.page.match(/^\P{L}+/u) || [''])[0].trim(),
      boards: p.board.map(x => ({ name: x.name, id: x.id, v3: /шаблон v3/.test(x.name), sections: x.sections.filter(s => s !== 'Frame' && s !== 'Шапка') })),
      boardMissing: p.board.some(x => /шаблон v3/.test(x.name)) ? SECTIONS.filter(s => !boardSections.has(s)) : SECTIONS,
      sets: p.sets.map(s => ({ ...s, status: /^DEPRECATED\b/.test(s.status) ? 'deprecated' : (s.status.match(/^Status:\s*(\w+)/) || [, null])[1], statusFirstLine: /^Status:/.test(s.status) })),
    };
    if (idx >= 0) M.pages[idx] = page; else M.pages.push(page);
    replaced.push(page.page + ' (' + page.sets.map(s => s.name + ' ' + s.variants + '/' + s.full).join(', ') + ')');
  }
}
const levelsFile = path.join(dir, 'levels.json');
if (fs.existsSync(levelsFile)) { const lv = JSON.parse(fs.readFileSync(levelsFile, 'utf8')); let n = 0; for (const p of M.pages) if (lv[p.pageId] && lv[p.pageId] !== p.level) { p.level = lv[p.pageId]; n++; } console.log(`levels.json: уровень изменён у ${n} страниц`); }
const basesFile = path.join(dir, 'bases.json');
if (fs.existsSync(basesFile)) { M.bases = JSON.parse(fs.readFileSync(basesFile, 'utf8')).map(p => ({ page: p.page.replace(/^\P{L}+/u, ''), pageId: p.id, sets: p.sets })); console.log('bases.json: ' + M.bases.map(p => p.sets.map(s => s.name + ' ' + s.variants).join(', ')).join('; ')); }
const list = M.pages; const sets = list.flatMap(p => p.sets.map(s => ({ ...s, level: p.level, page: p.page })));
const count = (arr, key) => arr.reduce((o, x) => (o[key(x)] = (o[key(x)] || 0) + 1, o), {});
M.summary = { ...M.summary,
  pages: count(list, p => p.level), sets: count(sets, s => s.level), status: count(sets, s => s.status || 'нет'),
  variants: sets.reduce((n, s) => n + s.variants, 0), incompleteMatrix: sets.filter(s => s.variants < s.full).length,
  propsNotBoundEverywhere: sets.filter(s => s.props.some(p => p.bound < s.variants && !partialOk(s.name, p.name))).length,
  rawMinMax: sets.filter(s => s.minmax.some(m => / RAW$/.test(m))).length, withRawValues: sets.filter(s => s.rawCount > 0).length,
  withFocusRing: sets.filter(s => s.layers.ring > 0).length, withHitArea: sets.filter(s => s.layers.hitWeb + s.layers.hitApp + s.layers.hit > 0).length,
  withSafeMargin: sets.filter(s => s.layers.safe > 0).length, pagesWithoutV3Board: list.filter(p => !p.boards.some(b => b.v3)).length,
  pagesWithFullBoard: list.filter(p => p.boardMissing.length === 0).length, baseSets: (M.bases || []).reduce((n, p) => n + p.sets.length, 0) };
M.generated = date;
fs.writeFileSync('docs/ds-manifest.json', JSON.stringify(M, null, 1));
console.log('заменено:\n- ' + replaced.join('\n- '));
