// Борда v3, раздел «01 · Когда применять»: блоки «Когда использовать» / «Когда не использовать» = строки контракта (E-297, 07.12).
// См. docs/LESSONS.md#l-100. ARGS = { boards: { '<id борды>': [use, not] } } (первая буква заглавная, как у генератора board-v3).
// В блоке остаётся один пункт «— текст»; лишние пункты удаляются. Шрифт пункта загружается по текущему (L-…, канон figma-use).
// Ответ: { done: [...], miss: [...] }. Проверка — в НОВОМ вызове: тот же поиск, djb2 текста (when-read ARGS.boards).
const boards = (typeof ARGS !== 'undefined' && ARGS && ARGS.boards) || {};
const res = { done: [], miss: [] };
for (const [id, pair] of Object.entries(boards)) {
  const b = await figma.getNodeByIdAsync(id); if (!b) { res.miss.push(id + ' нет борды'); continue; }
  const s01 = b.children.find((c) => /^01/.test(c.name)); if (!s01) { res.miss.push(b.name + ' нет 01'); continue; }
  const titles = ['Когда использовать', 'Когда не использовать'];
  for (let k = 0; k < 2; k++) {
    const t = s01.findOne((n) => n.type === 'TEXT' && n.characters === titles[k]);
    if (!t) { res.miss.push(b.name + ' · ' + titles[k]); continue; }
    const rows = t.parent.children.filter((c) => c !== t);
    const texts = rows.flatMap((r) => (r.type === 'TEXT' ? [] : r.findAll((n) => n.type === 'TEXT' && n.characters !== '—')));
    if (!texts.length) { res.miss.push(b.name + ' · ' + titles[k] + ' без пунктов'); continue; }
    const tn = texts[0];
    for (const f of tn.getRangeAllFontNames(0, tn.characters.length)) await figma.loadFontAsync(f);
    if (tn.characters !== pair[k]) tn.characters = pair[k];
    // пункт — ряд «— текст» (tn.parent) в списке пунктов; остальные ряды списка и лишние списки блока — удалить
    const row = tn.parent, list = row.parent;
    if (list === t.parent) { for (const r of rows) if (r !== row) r.remove(); }
    else { for (const r of [...list.children]) if (r !== row) r.remove(); for (const r of rows) if (r !== list) r.remove(); }
  }
  res.done.push(b.name.split(' — ')[0]);
}
return res;
