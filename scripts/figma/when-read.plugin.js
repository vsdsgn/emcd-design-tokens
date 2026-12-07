// «Когда использовать» / «Когда нет» из описаний наборов Figma (только чтение) — вход для scripts/when-check.mjs (E-297, 07.12).
// См. docs/LESSONS.md#l-100 (описания Figma и контракты расходились, сверки не было).
// Запуск: Figma → Components → use_figma; ARGS = { ids: ['44:255', …] } — id наборов (список: node scripts/when-check.mjs --ids [--part=i/N]).
// Ответ — JSON { "<имя набора>": [use, not, extra] } сохранить в папку и передать when-check: node scripts/when-check.mjs <папка>.
// Канон (07.12): в описании ровно одна строка «Когда использовать: …» и одна «Когда нет: …» (обе с начала строки).
// ARGS.hash = true — вместо текстов djb2 нормализованных строк (короткий ответ; --merge подставит текст контракта при совпадении хеша).
// extra — сколько ещё раз «Когда использовать:» / «Когда нет:» встречаются в описании (внутри других абзацев, повторы) — должно быть 0.
const ids = (typeof ARGS !== 'undefined' && ARGS && ARGS.ids) || [];
const hash = !!(typeof ARGS !== 'undefined' && ARGS && ARGS.hash);
const h = (s) => { if (s == null) return null; s = s.replace(/\s+/g, ' ').trim(); let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0; return x; };
const out = {};
// ARGS.boards = { '<имя набора>': '<id борды v3>' } — ещё и раздел «01 · Когда применять» борды: пункты блоков «Когда использовать» /
// «Когда не использовать» → out['board:<имя>'] = [use, not, лишних пунктов] (07.12, E-297; борды Checkbox и Radio — таблица, не судим).
const boards = (typeof ARGS !== 'undefined' && ARGS && ARGS.boards) || {};
for (const [name, bid] of Object.entries(boards)) {
  const b = await figma.getNodeByIdAsync(bid); const s01 = b && b.children.find((c) => /^01/.test(c.name));
  if (!s01) { out['board:' + name] = [null, null, -1]; continue; }
  const r = []; let extra = 0;
  for (const title of ['Когда использовать', 'Когда не использовать']) {
    const t = s01.findOne((n) => n.type === 'TEXT' && n.characters === title);
    const txt = t ? t.parent.children.filter((c) => c !== t).flatMap((x) => (x.type === 'TEXT' ? [] : x.findAll((n) => n.type === 'TEXT' && n.characters !== '—'))).map((n) => n.characters) : [];
    extra += Math.max(0, txt.length - 1); r.push(txt.length ? txt.join(' ') : null);
  }
  out['board:' + name] = hash ? [h(r[0]), h(r[1]), extra] : [r[0], r[1], extra];
}
for (const id of ids) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n || !('description' in n)) { out['?' + id] = [null, null, -1]; continue; }
  const lines = (n.description || '').split('\n');
  let use = null, not = null, extra = 0;
  for (const l of lines) {
    const u = l.match(/^Когда использовать:\s*(.*)$/), w = l.match(/^Когда нет:\s*(.*)$/);
    // старый вид «Когда использовать: … Когда нет: …» одной строкой — читаем, но отмечаем extra (канон — две строки)
    if (u && use === null && u[1].trim()) { const [a, b] = u[1].split(/\s*Когда нет:\s*/); use = a.trim(); if (b !== undefined && not === null) { not = b.trim(); extra++; } continue; }
    if (w && not === null) { not = w[1].trim(); continue; }
    extra += (l.match(/Когда использовать:|Когда нет:/g) || []).length;
  }
  out[n.name] = hash ? [h(use), h(not), extra] : [use, not, extra];
}
return JSON.stringify(out);
