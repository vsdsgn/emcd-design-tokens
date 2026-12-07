// Запись «Когда использовать» / «Когда нет» в описания наборов Figma из контрактов (E-297, 07.12). См. docs/LESSONS.md#l-100
// ARGS = { canon: { '<id набора>': [use, not] } } — из `node scripts/when-check.mjs --canon --part=i/N` (пачками, по одному use_figma).
// Что делает с описанием: строки «Когда использовать: …» / «Когда нет: …» (и старый вид одной строкой) убирает, на место первой
// ставит две канонические строки из контракта; заголовок «Когда использовать:» без текста (дальше пункты •) → «Подробно:»;
// «Когда …:» внутри других абзацев → «Подходит:» / «Не подходит:» (правило варианта, не выбор набора).
// Описание с «<» или «&» не пишет (L-095: Figma хранит их сущностями) — вернёт в skipped. После записи — when-read.plugin.js в НОВОМ вызове.
const canon = (typeof ARGS !== 'undefined' && ARGS && ARGS.canon) || {};
const res = { changed: [], same: [], skipped: [] };
for (const [id, [use, not]] of Object.entries(canon)) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n || !(n.type === 'COMPONENT_SET' || n.type === 'COMPONENT')) { res.skipped.push(id + ' нет узла'); continue; }
  const d = n.description || '';
  if (/[<&]/.test(d)) { res.skipped.push(n.name + ' (< или & в описании)'); continue; }
  const out = []; let at = -1;
  for (const l of d.split('\n')) {
    if (/^Когда использовать:\s*\S/.test(l) || /^Когда нет:/.test(l)) { if (at < 0) at = out.length; continue; }
    if (/^Когда использовать:\s*$/.test(l)) { out.push('Подробно:'); continue; }
    out.push(l.replace(/Когда использовать:/g, 'Подходит:').replace(/Когда нет:/g, 'Не подходит:'));
  }
  const pair = ['Когда использовать: ' + use, 'Когда нет: ' + not];
  if (at < 0) { while (out.length && !out[out.length - 1].trim()) out.pop(); out.push(...pair); } else out.splice(at, 0, ...pair);
  const next = out.join('\n');
  if (next === d) { res.same.push(n.name); continue; }
  n.description = next; res.changed.push(n.name);
}
return res;
