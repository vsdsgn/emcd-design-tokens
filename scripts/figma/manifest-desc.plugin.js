// Лёгкая дельта манифеста (только чтение, 07.12, E-295): после правок описаний и бордов — без пересъёмки токенов и слоёв.
// См. docs/LESSONS.md#l-100. На набор — status (первая строка описания), descLen, descHeads (как в manifest.plugin.js);
// на борду — разделы (имена детей). ARGS = { sets: ['id', …], boards: ['id', …] } (списки: node scripts/manifest-desc-delta.mjs --ids [--part=i/N]).
// Ответ сохранить в файл и влить: node scripts/manifest-desc-delta.mjs <файл.json>… [--date=ГГГГ-ММ-ДД]
// Каркасы (ARGS.layouts = ['3148:4932', '3149:5179']): имя, id, оси вариантов, начало описания → раздел layouts манифеста (дерево §7.2, E-296).
const A = (typeof ARGS !== 'undefined' && ARGS) || {};
const out = { sets: {}, boards: {}, layouts: [] };
// ARGS.known = { '<id>': djb2 } — то, что уже в манифесте (из --ids): совпало — не возвращаем (короткий ответ).
const known = A.known || {};
const h = (s) => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0; return x; };
const stat = (l) => (/^DEPRECATED\b/.test(l) ? 'deprecated' : (l.match(/^Status:\s*(\w+)/) || [, ''])[1]);
for (const id of A.sets || []) {
  const s = await figma.getNodeByIdAsync(id); if (!s) { out.sets[id] = null; continue; }
  const d = (s.description || '').trim();
  const x = { status: (d.split('\n')[0] || '').slice(0, 60), descLen: d.length, descHeads: d.split('\n').map((l) => (l.match(/^[^:.—]{2,24}[:.—]/) || [''])[0]).filter(Boolean).slice(0, 12) };
  if (known[id] !== h(stat(x.status) + '|' + x.descLen + '|' + x.descHeads.join('¦'))) out.sets[id] = x;
}
for (const id of A.boards || []) { const b = await figma.getNodeByIdAsync(id); if (!b) { out.boards[id] = null; continue; }
  const x = { name: b.name, sections: (b.children || []).map((c) => c.name).filter((n) => n !== 'Frame' && n !== 'Шапка') };
  if (known[id] !== h(x.name + '|' + x.sections.join('¦'))) out.boards[id] = x; }
for (const id of A.layouts || []) {
  const s = await figma.getNodeByIdAsync(id); if (!s || s.type !== 'COMPONENT_SET') { out.layouts.push({ id, missing: true }); continue; }
  const axes = {}; for (const [k, df] of Object.entries(s.componentPropertyDefinitions)) if (df.type === 'VARIANT') axes[k] = df.variantOptions;
  let pg = s.parent; while (pg && pg.type !== 'PAGE') pg = pg.parent;
  out.layouts.push({ name: s.name, id: s.id, page: pg && pg.name, axes, variants: s.children.length, desc: (s.description || '').slice(0, 600) });
}
return JSON.stringify(out);
