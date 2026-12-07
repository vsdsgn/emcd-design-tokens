// Генератор борды v3: собирает борду набора из контракта (данные D из `scripts/board-data.mjs`) и живого набора в Figma.
// Запуск: Figma MCP use_figma в файле Components; тело ждёт объект D (см. board-data.mjs). Текст — только из контракта, оси, варианты и свойства — из набора.
// Старая борда D.board заменяется на месте (D.archive — id страницы, куда её убрать; без него удаляется; D.keepOld — не трогать); если в ней есть компоненты — выход без изменений. Раздел без данных не рисуется и попадает в «— · Не собрано в этой версии».
// Возврат: { board, w, h, level, sections, skipped, errors }.
figma.skipInvisibleInstanceChildren = false;
const page = await figma.getNodeByIdAsync(D.pageId); await figma.setCurrentPageAsync(page);
const old = D.board ? await figma.getNodeByIdAsync(D.board) : null;
if (old && old.findOne(n => n.type === 'COMPONENT' || n.type === 'COMPONENT_SET')) return { error: 'в старой борде есть компоненты — не заменяю' };
const roots = figma.root.children; let level = D.level || ''; // уровень из манифеста (docs/levels.md); без него — по разделу страниц
for (let i = roots.indexOf(page); i >= 0 && !level; i--) { const n = roots[i].name; level = /АТОМ/i.test(n) ? 'атом' : /МОЛЕКУЛ/i.test(n) ? 'молекула' : /ОРГАНИЗМ/i.test(n) ? 'организм' : ''; }
const C = {}; const V = {}; const fams = new Set();
const famOf = async (val, d) => { if (typeof val === 'string') fams.add(val); else if (val && val.type === 'VARIABLE_ALIAS' && d < 5) { const a = await figma.variables.getVariableByIdAsync(val.id); if (a) for (const x of Object.values(a.valuesByMode)) await famOf(x, d + 1); } };
for (const c of await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync()) { const vs = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(c.key); if (!vs.length) continue;
  const first = await figma.variables.importVariableByKeyAsync(vs[0].key); C[c.name] = await figma.variables.getVariableCollectionByIdAsync(first.variableCollectionId);
  for (const lv of vs) { if (['surface/current', 'text/primary', 'text/secondary', 'border/subtle'].includes(lv.name)) V[lv.name] = await figma.variables.importVariableByKeyAsync(lv.key);
    if (/font\/family|font-family/.test(lv.name)) { const v = await figma.variables.importVariableByKeyAsync(lv.key); for (const x of Object.values(v.valuesByMode)) await famOf(x, 0); } } }
// Шрифты всех брендов и платформ: без них экземпляр нельзя вставить во фрейм с другим режимом.
for (const f of await figma.listAvailableFontsAsync()) if (fams.has(f.fontName.family)) await figma.loadFontAsync(f.fontName);
const MONO = { family: 'Roboto Mono', style: 'Regular' }; await figma.loadFontAsync(MONO);
for (const s of ['Regular', 'Medium', 'Semi Bold', 'Bold']) await figma.loadFontAsync({ family: 'Inter', style: s });
const INK = '#0a0a0a', GREY = '#6b6b6b', LINE = '#e6e6e6', SOFT = '#f6f6f7';
const solid = h => [{ type: 'SOLID', color: { r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 } }];
const paint = v => [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }, 'color', v)];
const F = (dir, gap, pv, ph) => { const f = figma.createFrame(); f.layoutMode = dir; f.itemSpacing = gap || 0; f.paddingTop = f.paddingBottom = pv || 0; f.paddingLeft = f.paddingRight = ph === undefined ? pv || 0 : ph; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.fills = []; f.clipsContent = false; return f; };
const fixW = (f, w) => { f.resize(w, Math.max(f.height, 1)); if (f.layoutMode === 'VERTICAL') { f.counterAxisSizingMode = 'FIXED'; f.primaryAxisSizingMode = 'AUTO'; } else { f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'AUTO'; } return f; };
const gapW = w => { const f = figma.createFrame(); f.resize(w, 1); f.fills = []; return f; };
const wrap = (w, gap) => { const f = F('HORIZONTAL', gap); f.layoutWrap = 'WRAP'; f.counterAxisSpacing = gap; return fixW(f, w); };
// Текст; фрагменты в `обратных кавычках` — моноширинным. color — hex или переменная (для подписей на тематической подложке).
const T = (s, size, style, color, w) => { const t = figma.createText(); t.fontName = { family: 'Inter', style: style || 'Regular' }; t.fontSize = size; t.lineHeight = { unit: 'PERCENT', value: 145 };
  let plain = ''; const spans = []; String(s).split('`').forEach((p, i) => { if (i % 2 && p) spans.push([plain.length, plain.length + p.length]); plain += p; });
  t.characters = plain; for (const [a, b] of spans) t.setRangeFontName(a, b, MONO);
  t.fills = typeof color === 'string' ? solid(color) : paint(color); if (w) { t.textAutoResize = 'HEIGHT'; t.resize(w, t.height); } return t; };
const add = (p, ...ch) => { for (const c of ch) if (c) p.appendChild(c); return p; };
const chip = (s, bg, fg) => { const c = F('HORIZONTAL', 0, 3, 8); c.fills = solid(bg); c.cornerRadius = 6; return add(c, T(s, 12, 'Medium', fg)); };
const board = F('VERTICAL', 0); board.name = D.name + ' — борда · шаблон v3'; board.fills = solid('#ffffff'); page.appendChild(board); fixW(board, 2304);
const RW = 1680; const sections = []; const skipped = []; const errors = [];
const sec = (num, title, note) => { const s = F('HORIZONTAL', 64, 72, 80); s.name = num + ' · ' + title; s.strokes = solid(LINE); s.strokeWeight = 0; s.strokeTopWeight = 1; board.appendChild(s); sections.push(s.name);
  const l = fixW(F('VERTICAL', 12), 400); add(s, l); add(l, T(num, 13, 'Semi Bold', GREY), T(title, 30, 'Semi Bold', INK, 400), note && T(note, 15, 'Regular', GREY, 400));
  const r = fixW(F('VERTICAL', 40), RW); add(s, r); return r; };
const block = (parent, title) => { const b = fixW(F('VERTICAL', 16), RW); add(parent, b); if (title) add(b, T(title, 18, 'Semi Bold', INK)); return b; };
const bullets = (parent, list, w) => { const b = F('VERTICAL', 10); add(parent, b); for (const s of list) add(b, add(F('HORIZONTAL', 12), T('—', 15, 'Regular', GREY), T(s[0].toUpperCase() + s.slice(1), 15, 'Regular', INK, (w || RW) - 28))); return b; };
const table = (parent, cols, rows) => { const t = fixW(F('VERTICAL', 0), RW); add(parent, t); const h = F('HORIZONTAL', 0); h.paddingBottom = 12; add(t, h);
  for (const [name, w] of cols) add(h, T(name, 12, 'Semi Bold', GREY, w - 20), gapW(20));
  for (const row of rows) { const r = fixW(F('HORIZONTAL', 0, 14, 0), RW); r.strokes = solid(LINE); r.strokeWeight = 0; r.strokeTopWeight = 1; add(t, r); row.forEach((c, i) => add(r, T(c || '—', 14, i ? 'Regular' : 'Semi Bold', INK, cols[i][1] - 20), gapW(20))); }
  return t; };
const mode = (col, name) => { const m = C[col] && C[col].modes.find(x => x.name === name); if (!m) throw new Error('нет режима ' + col + ' = ' + name); return m.modeId; };
// Подложка превью: фон — surface/current в заданных режимах; экземпляры внутри наследуют режимы.
const stage = (modes, w, pad) => { const s = F('VERTICAL', 24, pad || 48); s.fills = paint(V['surface/current']); s.strokes = solid(LINE); s.strokeWeight = 1; s.cornerRadius = 12; s.clipsContent = true;
  for (const [col, m] of Object.entries(modes)) s.setExplicitVariableModeForCollection(C[col], mode(col, m)); if (w) fixW(s, w); return s; };
// Компонент только для касания (в «Платформы» нет Web) — кадры в режиме касания, без зоны Web в 05 (ревью 03.12: Tab bar item).
const TOUCH = !/(^|,\s*)Web(\s*,|$)/.test((D.sets[0] && D.sets[0].platforms) || 'Web');
const BASE = { Theme: 'Light', Brand: 'EMCD', Platform: TOUCH ? 'iOS' : 'Web', 'Surface context': 'L0' };
const cap = (s, size) => T(s, size || 12, 'Medium', V['text/secondary']);
const inst = (v, maxW) => { const i = v.createInstance(); if (maxW && i.width > maxW) i.rescale(maxW / i.width); return i; };
const loadFonts = async n => { for (const t of n.findAll(x => x.type === 'TEXT')) for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName); };
const vprops = v => { try { return v.variantProperties || {}; } catch (e) { return Object.fromEntries(v.name.split(', ').map(x => x.split('='))); } };
const SERVICE = ['Focus ring', 'Show hit area', 'Safe margin'];
const TYPE = { VARIANT: 'вариант', BOOLEAN: 'булево', TEXT: 'текст', INSTANCE_SWAP: 'замена экземпляра', SLOT: 'слот' };
const live = async id => { const s = await figma.getNodeByIdAsync(id); if (!s) throw new Error('нет набора ' + id);
  const variants = s.type === 'COMPONENT_SET' ? s.children.filter(x => x.type === 'COMPONENT') : [s]; const defs = s.componentPropertyDefinitions || {};
  const axes = Object.keys(defs).filter(k => defs[k].type === 'VARIANT').map(k => ({ name: k, options: defs[k].variantOptions }));
  const P = new Map(variants.map(v => [v, s.type === 'COMPONENT_SET' ? vprops(v) : {}])); const dv = Object.fromEntries(axes.map(a => [a.name, defs[a.name].defaultValue])); if (dv.Size && defs.Size.variantOptions.includes('M')) dv.Size = 'M'; /* срез борды — типовой размер M, даже если набор по умолчанию отдаёт XS */ const def = variants.find(v => axes.every(a => P.get(v)[a.name] === dv[a.name])) || (s.type === 'COMPONENT_SET' && s.defaultVariant) || variants[0];
  return { s, variants, defs, axes, P, def, key: n => Object.keys(defs).find(k => k.split('#')[0] === n) }; };
// Оси набора по роли (эталон — борда Checkbox, 25.11): State — столбцы матрицы состояний; Size — блок «Размеры»;
// оси облика (LOOK) — строки матрицы; остальные (раскладка, содержимое) — блок «Раскладка и содержимое», по одной строке на ось.
// На борде не вся матрица набора, а срез: прочие оси — как у варианта по умолчанию. Полная матрица — в самом наборе.
const LOOK = ['Type', 'Tone', 'Style', 'Selected', 'Status', 'Open', 'Emphasis', 'Sign', 'Mode', 'Color', 'Shape', 'Level', 'Collapsed'];
const roles = L => { const st = L.axes.find(a => a.name === 'State'); const size = L.axes.find(a => a.name === 'Size'); const look = L.axes.filter(a => LOOK.includes(a.name)); const other = L.axes.filter(a => a !== st && a !== size && !look.includes(a)); return { st, size, look, other }; };
// Вариант: оси из want — обязательно, остальные — как можно ближе к варианту по умолчанию.
const pickV = (L, want) => { const dp = L.P.get(L.def); let best = null, bs = -1; for (const v of L.variants) { const p = L.P.get(v); if (Object.entries(want).some(([a, b]) => p[a] !== b)) continue; const sc = L.axes.filter(a => p[a.name] === dp[a.name]).length; if (sc > bs) { best = v; bs = sc; } } return best; };
// Матрица вариантов (срез): столбцы — State (без него — ось облика с наибольшим числом значений), строки — сочетания остальных осей облика. Не помещается по ширине — ячейки с подписью и переносом.
// Оси размера и раскладки (≤ 3 значения) — тоже строки матрицы, если ячеек ≤ 48: иначе варианты Size=S / Label position=Above на борде не видны (E-168, E-171; 07.12).
const mAxes = L => { const R = roles(L); const colAx = R.st || [...R.look].sort((a, b) => b.options.length - a.options.length)[0] || L.axes[L.axes.length - 1]; const rowAxes = R.look.filter(a => a !== colAx);
  const cand = [R.size, ...R.other].filter(a => a && a !== colAx && a.options.length > 1 && a.options.length <= 3); const n = [...rowAxes, ...cand].reduce((m, a) => m * a.options.length, colAx.options.length);
  return { R, colAx, rowAxes: n <= 48 ? [...rowAxes, ...cand] : rowAxes }; };
const matrix = (L, W) => { const { axes, P } = L; const box = F('VERTICAL', 20);
  if (!axes.length) return add(box, inst(L.variants[0], W));
  const { R, colAx, rowAxes } = mAxes(L);
  const combos = rowAxes.reduce((acc, a) => acc.flatMap(c => a.options.map(o => ({ ...c, [a.name]: o }))), [{}]);
  const cell = new Map(); for (const c of combos) for (const o of colAx.options) { const v = pickV(L, { ...c, [colAx.name]: o }); if (v) cell.set(JSON.stringify(c) + '|' + o, v); }
  const keyOfC = c => rowAxes.map(a => c[a.name]).join(' · '); const liveC = combos.filter(c => colAx.options.some(o => cell.has(JSON.stringify(c) + '|' + o)));
  const rowKeys = liveC.map(keyOfC); const byKey = new Map(liveC.map(c => [keyOfC(c), c])); const variants = [...cell.values()];
  const find = (k, c) => cell.get(JSON.stringify(byKey.get(k)) + '|' + c);
  // Столбцы: Default первым; состояние, которое есть только у одной строки (Skeleton у Badge), — не столбец с прочерками, а строка под матрицей.
  let cols = [...colAx.options]; if (R.st) cols.sort((a, b) => (b === 'Default') - (a === 'Default')); const cnt = o => liveC.filter(c => cell.has(JSON.stringify(c) + '|' + o)).length; const extra = liveC.length >= 3 ? cols.filter(o => cnt(o) <= 1) : []; cols = cols.filter(o => !extra.includes(o));
  const cw = Math.max(80, Math.ceil(Math.max(...variants.map(v => v.width)))); const LAB = rowAxes.length ? 200 : 0; const n = cols.length;
  if (LAB + n * cw + (n - 1 + (LAB ? 1 : 0)) * 24 <= W) {
    const h = F('HORIZONTAL', 24); add(box, h); if (LAB) add(h, gapW(LAB)); for (const c of cols) add(h, T(c, 12, 'Semi Bold', V['text/secondary'], cw));
    for (const k of rowKeys) { const r = F('HORIZONTAL', 24); r.counterAxisAlignItems = 'CENTER'; add(box, r); if (LAB) add(r, T(k, 12, 'Medium', V['text/secondary'], LAB));
      let pt = 0, pb = 0; for (const c of cols) { const v = find(k, c); const i = v ? inst(v) : cap('—'); add(r, add(fixW(F('VERTICAL', 0), cw), i)); const rb = v && i.absoluteRenderBounds, y = i.absoluteTransform[1][2]; if (rb) { pt = Math.max(pt, Math.ceil(y - rb.y)); pb = Math.max(pb, Math.ceil(rb.y + rb.height - y - i.height)); } } r.paddingTop = pt; r.paddingBottom = pb; }
  } else for (const k of rowKeys) { const g = F('VERTICAL', 12); add(box, g); if (k) add(g, T(k, 13, 'Semi Bold', V['text/primary'])); const w = wrap(W, 24); add(g, w);
    for (const c of cols) { const v = find(k, c); if (v) add(w, add(F('VERTICAL', 8), cap(c, 11), inst(v, W))); } }
  if (extra.length) { const w = wrap(W, 24); add(box, w); add(w, T('Только у одного варианта:', 12, 'Medium', V['text/secondary'])); for (const o of extra) for (const c of liveC) { const v = cell.get(JSON.stringify(c) + '|' + o); if (v) add(w, add(F('VERTICAL', 8), cap(o + (keyOfC(c) ? ' · ' + keyOfC(c) : ''), 11), inst(v, W))); } }
  return box; };

let newId = null;
try {
  const S = D.sets[0]; const L = await live(S.id); const { defs, axes, variants, def } = L;
  // Шапка
  const head = F('VERTICAL', 20, 72, 80); head.name = 'Шапка'; add(board, head);
  const ST = { beta: ['#e8f0fb', '#1565c0'], draft: ['#fff4e0', '#b26a00'], stable: ['#eaf6ec', '#2e7d32'] }[S.status] || ['#efeff1', INK];
  const hr = F('HORIZONTAL', 12); hr.counterAxisAlignItems = 'CENTER'; add(head, add(hr, T(D.name, 56, 'Bold', INK), chip(S.status, ST[0], ST[1]), level && chip(level, '#efeff1', INK)));
  add(head, T(S.what || 'Назначение в контракте не описано.', 20, 'Regular', INK, 1500));
  const meta = F('HORIZONTAL', 40); add(head, meta);
  for (const [k, v] of [['Платформы', S.platforms], ['Имя в коде', S.codeName], ['Вариантов', String(variants.length)], ['Контракт', S.file]]) if (v) add(meta, add(F('VERTICAL', 4), T(k, 12, 'Semi Bold', GREY), T(v, 15, 'Medium', INK)));
  const skip = (name, why) => skipped.push(name + ' — ' + (why || 'в контракте не описано'));
  // 01
  if (S.use.length || S.dont.length || S.rule.length) { const r = sec('01', 'Когда применять', 'Одна задача — один способ. Если подходит другой компонент, берём его.');
    if (S.use.length) bullets(block(r, 'Когда использовать'), S.use); if (S.dont.length) bullets(block(r, 'Когда не использовать'), S.dont); if (S.rule.length) bullets(block(r, 'Правило выбора варианта'), S.rule);
  } else skip('01 · Когда применять');
  // 02
  { const R = roles(L); const pax = R.look[0]; const pvs = def.width > 160 || !pax ? [def] : [...new Set(pax.options.map(o => pickV(L, { [pax.name]: o })).filter(Boolean))].slice(0, 8);
    const r = sec('02', 'Превью и анатомия', pvs.length > 1 ? 'Варианты по оси ' + pax.name + ' (' + pvs.length + ') и состав компонента.' : 'Вариант по умолчанию и состав компонента.'); const st = stage(BASE, RW); st.counterAxisAlignItems = 'CENTER'; add(r, st); const pv = F('HORIZONTAL', 32); pv.counterAxisAlignItems = 'CENTER'; add(st, pv); for (const v of pvs) add(pv, inst(v, RW - 96)); // подпись по числу превью — ревью 03.12, Sparkline 02
    if (S.anatomy.length) { const b = block(r, 'Анатомия'); const w = wrap(RW, 12); add(b, w);
      S.anatomy.forEach((a, i) => { const c = F('HORIZONTAL', 12, 16); c.fills = solid(SOFT); c.cornerRadius = 12; const d = F('HORIZONTAL', 0); d.resize(28, 28); d.primaryAxisSizingMode = 'FIXED'; d.counterAxisSizingMode = 'FIXED'; d.primaryAxisAlignItems = 'CENTER'; d.counterAxisAlignItems = 'CENTER'; d.fills = solid(INK); d.cornerRadius = 14;
        add(w, add(c, add(d, T(String(i + 1), 12, 'Semi Bold', '#ffffff')), T(a, 13, 'Regular', INK, S.anatomy.length > 1 ? 754 : 1596))); });
      if (S.nested) add(b, T('Вложено: ' + S.nested, 13, 'Regular', GREY, RW)); } else skip('02 · Анатомия');
    if (R.size) { const rows = R.size.options.map(o => [o, pickV(L, { Size: o })]).filter(x => x[1]).sort((a, b) => a[1].height - b[1].height || a[1].width - b[1].width);
      const b = block(r, 'Размеры'); const st = stage(BASE, RW, 32); st.itemSpacing = 0; add(b, st); const hd = F('HORIZONTAL', 0); hd.paddingBottom = 8; add(st, hd); for (const [n, w] of [['Size', 160], ['Пример', 1000], ['Высота', 160], ['Ширина', 160]]) add(hd, fixW(add(F('VERTICAL', 0), cap(n)), w));
      for (const [o, v] of rows) { const rw = F('HORIZONTAL', 0, 12, 0); rw.counterAxisAlignItems = 'CENTER'; add(st, rw); add(rw, fixW(add(F('VERTICAL', 0), T(o, 14, 'Semi Bold', V['text/primary'])), 160), fixW(add(F('VERTICAL', 0), inst(v, 960)), 1000));
        for (const x of [v.height, v.width]) add(rw, fixW(add(F('VERTICAL', 0), T(Math.round(x) + ' px', 14, 'Regular', V['text/primary'])), 160)); } } }
  // 03
  { const r = sec('03', 'Свойства и варианты', 'Оси и свойства набора в Figma. Служебные свойства в код не переносятся.'); const rows = [];
    for (const k of Object.keys(defs)) { const d = defs[k]; const name = k.split('#')[0]; let vals = '', dv = String(d.defaultValue);
      if (d.type === 'VARIANT') vals = d.variantOptions.join(' · '); else if (d.type === 'BOOLEAN') { vals = 'On · Off'; dv = d.defaultValue ? 'On' : 'Off'; }
      else if (d.type === 'INSTANCE_SWAP') { const n = await figma.getNodeByIdAsync(d.defaultValue); dv = n ? (n.parent && n.parent.type === 'COMPONENT_SET' ? n.parent.name + ' · ' + n.name : n.name) : '—'; vals = 'любой экземпляр'; } else if (d.type === 'SLOT') { vals = 'любое содержимое' + (d.preferredValues && d.preferredValues.length ? ' (предпочтительно: ' + d.preferredValues.length + ')' : ''); dv = '—'; } else vals = 'строка';
      rows.push([name, (TYPE[d.type] || d.type) + (SERVICE.includes(name) ? ' · служебное' : ''), vals, dv]); }
    if (rows.length) table(r, [['Свойство', 300], ['Тип', 260], ['Значения', 760], ['По умолчанию', 360]], rows); else add(r, T('У компонента нет осей и свойств: один вариант.', 15, 'Regular', INK, RW));
    const R = roles(L); const lay = R.other.filter(a => a.options.length > 1);
    if (lay.length) { const b = block(r, 'Раскладка и содержимое'); add(b, T('Каждая ось отдельно, остальное — как у варианта по умолчанию.', 13, 'Regular', GREY, RW));
      for (const a of lay) { const vs = a.options.map(o => [o, pickV(L, { [a.name]: o })]).filter(x => x[1]); const wide = Math.max(...vs.map(x => x[1].width)) > 520; const cw = wide ? RW - 96 : Math.min(520, (RW - 96 - (vs.length - 1) * 24) / Math.min(vs.length, 3));
        const st = stage(BASE, RW, 32); add(b, st); add(st, T(a.name, 13, 'Semi Bold', V['text/primary'])); const w = wrap(RW - 64, 24); w.counterAxisAlignItems = 'MAX'; add(st, w);
        for (const [o, v] of vs) add(w, add(F('VERTICAL', 8), cap(o, 11), inst(v, cw))); } } }
  // 04
  { const R = roles(L); const MA = axes.length ? mAxes(L).rowAxes : []; const fixed = [R.size, ...R.other].filter(a => a && !MA.includes(a)).map(a => a.name + ' = ' + L.P.get(def)[a.name]);
    if (!R.st && !R.look.length) { if (S.states.length) bullets(sec('04', 'Состояния', 'Оси State и осей облика у набора нет.'), S.states); else skip('04 · Состояния', 'нет оси State и осей облика: варианты — в 03 «Раскладка и содержимое»'); } else {
    const r = sec('04', R.st ? 'Состояния' : 'Варианты облика', (R.st ? 'Одна логика состояний' : 'Оси облика') + ' в светлой и тёмной теме.' + (fixed.length ? ' Срез: ' + fixed.join(', ') + '. Полная матрица — в наборе.' : '')); if (S.states.length) bullets(r, S.states);
    for (const [t, name] of [['Light', 'Светлая тема'], ['Dark', 'Тёмная тема']]) { const b = block(r, name); const st = stage({ ...BASE, Theme: t }, RW); add(b, st); add(st, matrix(L, RW - 96)); } } }
  // 05
  { let have = SERVICE.filter(n => L.key(n) && defs[L.key(n)].type === 'BOOLEAN'); let nestedName = null;
    const svcIn = x => { try { return SERVICE.filter(n => Object.keys(x.componentProperties).some(k => k.split('#')[0] === n)); } catch (e) { return []; } };
    let nestedBase = false; // зоны рисуем только на служебной базе «_…», раскрытой на весь корень (надстройка: _List row, _Field base); вложенные части и публичные компоненты (Button, Checkbox, _Top bar trigger) — «Не собрано» (ревью 03.12)
    if (!have.length) { const probe = def.createInstance(); const nx = probe.findAll(x => x.type === 'INSTANCE').find(x => svcIn(x).length); if (nx) { nestedName = nx.name; have = svcIn(nx); const mc = await nx.getMainComponentAsync(); const own = mc && (mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent : mc); nestedBase = !!own && /^_/.test(own.name) && Math.abs(nx.width - probe.width) < 2 && Math.abs(nx.height - probe.height) < 2; } probe.remove(); }
    const target = i => nestedName ? i.findAll(x => x.type === 'INSTANCE' && x.name === nestedName)[0] : i;
    const keyOf = (x, n) => Object.keys(x.componentProperties).find(k => k.split('#')[0] === n);
    if (have.length && nestedName && (!nestedBase || def.width > 420 || def.height > 200)) skip('05 · Зоны', 'у набора нет своих служебных свойств; зоны — у вложенного компонента (' + nestedName + '), см. его борду');
    else if (have.length) { const r = sec('05', 'Зоны', 'Служебные слои: зона нажатия, кольцо фокуса, безопасное поле. Включаются свойствами, в макетах выключены.' + (nestedName ? ' У надстройки — свойства вложенной базы «' + nestedName + '».' : '')); const w = wrap(RW, 16); add(r, w);
      const cells = []; for (const n of have) if (n === 'Show hit area') { if (!TOUCH) cells.push([n, 'Web', 'Зона нажатия · указатель (Web)']); cells.push([n, 'iOS', 'Зона нажатия · касание (iOS)']); } else cells.push([n, BASE.Platform, n === 'Focus ring' ? 'Кольцо фокуса' : 'Безопасное поле']);
      const cw = def.width <= 420 ? 548 : RW;
      for (const [n, pf, label] of cells) { const st = stage({ ...BASE, Platform: pf }, cw, 32); st.counterAxisAlignItems = 'CENTER'; st.clipsContent = false; add(w, st); const lab = cap(label); add(st, lab); lab.layoutAlign = 'STRETCH'; const i = inst(def, cw - 64); add(st, i); try { const tg = target(i); tg.setProperties({ [keyOf(tg, n)]: true }); } catch (e) { errors.push('05 ' + n + ': ' + String(e.message || e).slice(0, 80)); } }
    } else skip('05 · Зоны', 'у набора нет служебных свойств Focus ring / Show hit area / Safe margin'); }
  // 06
  { const r = sec('06', 'На поверхностях', 'Компонент на уровнях L0–L3 в обеих темах: фон — `surface/current`.');
    const reps = [def]; const ax = roles(L).look[0]; if (ax) for (const o of ax.options) { if (reps.length >= 3) break; const v = pickV(L, { [ax.name]: o }); if (v && !reps.includes(v)) reps.push(v); }
    const mw = Math.max(...reps.map(v => v.width)); const cols = mw <= 400 ? 4 : mw <= 768 ? 2 : 1; const cw = (RW - (cols - 1) * 16) / cols; const pad6 = mw > cw - 48 ? Math.max(4, Math.floor((cw - mw) / 2)) : 24; // 4 в ряд до 400 (Side panel; волна 3): отступ карточки ужимается до 4
    for (const [t, name] of [['Light', 'Светлая тема'], ['Dark', 'Тёмная тема']]) { const b = block(r, name); const w = wrap(RW, 16); add(b, w);
      for (const l of ['L0', 'L1', 'L2', 'L3']) { const st = stage({ ...BASE, Theme: t, 'Surface context': l }, cw, pad6); st.paddingTop = st.paddingBottom = 24; st.itemSpacing = 16; add(w, st); add(st, cap(l)); for (const v of reps) add(st, inst(v, cw - 2 * pad6)); } } }
  // 07
  if ((D.usedIn || []).length) { const r = sec('07', 'Примеры в составе', 'Где компонент вложен в другие компоненты Base: вариант по умолчанию родителя.');
    const us = []; for (const u of D.usedIn) { const ps = await figma.getNodeByIdAsync(u.id); if (!ps) { errors.push('07 нет ' + u.name); continue; } const pd = ps.type === 'COMPONENT_SET' ? (ps.defaultVariant || ps.children[0]) : ps; us.push([u, pd]); }
    us.sort((a, b) => a[1].width * a[1].height - b[1].width * b[1].height);
    for (const [u, pd] of us.slice(0, 2)) {
      const b = block(r, 'Внутри ' + u.name); const st = stage(BASE, RW); st.counterAxisAlignItems = 'CENTER'; add(b, st); const pi = inst(pd, RW - 96); add(st, pi); const on = {};
      for (const x of pd.findAll(q => q.type === 'INSTANCE')) { const mc = await x.getMainComponentAsync(); if (!mc || !(mc.id === S.id || (mc.parent && mc.parent.id === S.id))) continue; for (let y = x; y && y !== pd; y = y.parent) { const ref = y.componentPropertyReferences; if (ref && ref.visible) on[ref.visible] = true; } }
      try { if (Object.keys(on).length) pi.setProperties(on); } catch (e) { errors.push('07 ' + u.name + ': ' + String(e.message || e).slice(0, 80)); } }
  } else skip('07 · Примеры в составе', 'набор не вложен в другие компоненты Base: примеры — на экранах (сборка организмов)');
  // 08
  if (S.behavior.length || S.events.length) { const r = sec('08', 'Движение', 'Поведение, переходы и события.'); if (S.behavior.length) bullets(block(r, 'Поведение'), S.behavior); if (S.events.length) bullets(block(r, 'События'), S.events); } else skip('08 · Движение');
  // 09
  if (S.never.length || S.platformNotes.length) { const r = sec('09', 'Правила', 'Чего не делаем с компонентом и что зависит от платформы.');
    if (S.never.length) { const w = wrap(RW, 20); add(r, w); for (const n of S.never) { const c = fixW(F('VERTICAL', 10, 16), 405); c.fills = solid(SOFT); c.cornerRadius = 14; add(w, add(c, chip('✗ Не делаем', '#fdecec', '#c62828'), T(n[0].toUpperCase() + n.slice(1), 14, 'Semi Bold', INK, 373))); } }
    if (S.platformNotes.length) bullets(block(r, 'Платформы'), S.platformNotes); } else skip('09 · Правила');
  // 10
  if (S.a11y.length) { const r = sec('10', 'Доступность', 'Роль, клавиатура, озвучивание.'); const w = wrap(RW, 20); add(r, w); for (const a of S.a11y) { const c = fixW(F('VERTICAL', 0, 16), 830); c.fills = solid(SOFT); c.cornerRadius = 14; add(w, add(c, T(a, 14, 'Regular', INK, 798))); } } else skip('10 · Доступность');
  // 11
  { const r = sec('11', 'Код и токены', 'Проекция в код и токены по слоям. Источник — контракт.');
    if (S.codeLines.length) { const c = fixW(F('VERTICAL', 12, 20), RW); c.fills = solid('#16161a'); c.cornerRadius = 12; add(r, c); add(c, T(S.codeName, 12, 'Semi Bold', '#9b9ba6'));
      const t = figma.createText(); t.fontName = MONO; t.fontSize = 13; t.lineHeight = { unit: 'PERCENT', value: 160 }; t.characters = S.codeLines.join('\n').replace(/`/g, ''); t.fills = solid('#e6e6ea'); t.textAutoResize = 'HEIGHT'; t.resize(RW - 40, t.height); add(c, t); }
    if (S.tokens.length) { const b = block(r, 'Токены по слоям'); table(b, [['Слой', 320], ['Токены', 1360]], S.tokens.map(([a, x]) => ['`' + a + '`', x])); if (S.minmax) add(b, T('Min / max корня: ' + S.minmax, 13, 'Regular', GREY, RW)); if (S.service) add(b, T('Служебные слои: ' + S.service, 13, 'Regular', GREY, RW)); } else skip('11 · Токены');
    if (S.migration.length) bullets(block(r, 'Миграция'), S.migration); }
  // 12
  if (S.content.length) { const r = sec('12', 'Локали и RTL', 'Длинный текст, языки, RTL, масштаб текста.'); bullets(r, S.content);
    const LONG = 'Очень длинный текст, который не помещается в одну строку и должен усечься или перенестись по правилу компонента';
    const LONG_NUM = '1 234 567 890'; // число (HUG + minWidth + DISABLED) не усекается — в стенд длинное число, не текст (E-136, 07.12)
    const b = block(r, 'Длинный текст в контейнере 560'); const st = stage(BASE, RW); add(b, st); const box = fixW(F('VERTICAL', 0), 560); box.clipsContent = false; add(st, box); const i = def.createInstance(); add(box, i); let nT = 0; // экземпляр 1:1, без rescale; длинный текст — и во вложенных открытых экземплярах (Input, Selection group; 03.12)
    try { await loadFonts(i); for (const x of [i, ...i.findAll(n => n.type === 'INSTANCE' && n.isExposedInstance)]) { const cp = x.componentProperties; const u = {}; const numK = new Set(); const mc = await x.getMainComponentAsync(); if (mc) for (const t of mc.findAll(n => n.type === 'TEXT')) { const rf = t.componentPropertyReferences; if (rf && rf.characters && t.minWidth != null && t.textTruncation === 'DISABLED') numK.add(rf.characters); } for (const k in cp) { if (cp[k].type === 'TEXT') { u[k] = numK.has(k) ? LONG_NUM : LONG; nT++; } else if (cp[k].type === 'BOOLEAN' && /^Show (helper|description|caption|subtitle)/i.test(k)) u[k] = true; } if (Object.keys(u).length) x.setProperties(u); } } catch (e) { errors.push('12: ' + String(e.message || e).slice(0, 80)); }
    if (!nT) b.remove(); else if (i.width > 560) try { i.layoutSizingHorizontal = 'FILL'; } catch (e) { errors.push('12 FILL: ' + String(e.message || e).slice(0, 80)); } // усечение и пределы строк — у самого компонента (BUILD-RULES «Всё умещается»), борда их не дописывает
    // Узкая ширина (E-170, 07.12): текст по умолчанию на min корня и ширинах телефона (288 — контент 320, 343 — контент 375); D.narrow — свой список из board-data.
    const NW = D.narrow || (def.minWidth != null && def.width <= 400 ? [def.minWidth, 288, 343] : []); const nw = [...new Set(NW.filter(w => w >= (def.minWidth || 0)))].sort((a, b) => a - b);
    if (nw.length) { const nb = block(r, 'Узкая ширина: ' + nw.join(' · ')); add(nb, T('Текст по умолчанию; подписи, которым не хватает места, усечены «…», числа — целиком.', 13, 'Regular', GREY, RW)); const ns = stage(BASE, RW); add(nb, ns); const row = F('HORIZONTAL', 32); row.counterAxisAlignItems = 'MIN'; add(ns, row);
      for (const w of nw) { const ni = def.createInstance(); add(row, add(F('VERTICAL', 8), cap(w + ' px', 11), ni)); try { ni.resize(w, ni.height); } catch (e) { errors.push('12 узкая ' + w + ': ' + String(e.message || e).slice(0, 60)); } } }
  } else skip('12 · Локали и RTL');
  // Остальные наборы страницы
  for (const X of D.sets.slice(1)) { const r = sec('13', 'Набор: ' + X.name, X.what); const LX = await live(X.id);
    if (X.rule.length) bullets(block(r, 'Правило выбора варианта'), X.rule);
    for (const [t, name] of [['Light', 'Светлая тема'], ['Dark', 'Тёмная тема']]) { const st = stage({ ...BASE, Theme: t }, RW); add(block(r, name), st); add(st, matrix(LX, RW - 96)); }
    if (X.tokens.length) table(block(r, 'Токены по слоям'), [['Слой', 320], ['Токены', 1360]], X.tokens.map(([a, x]) => ['`' + a + '`', x])); }
  if (skipped.length) { const s = F('HORIZONTAL', 64, 72, 80); s.name = '— · Не собрано в этой версии'; s.strokes = solid(LINE); s.strokeWeight = 0; s.strokeTopWeight = 1; add(board, s); sections.push(s.name);
    add(s, add(fixW(F('VERTICAL', 12), 400), T('—', 13, 'Semi Bold', GREY), T('Не собрано в этой версии', 30, 'Semi Bold', INK, 400))); bullets(add(s, fixW(F('VERTICAL', 40), RW)).children[1], skipped); }
  if (old && !D.keepOld) { board.x = old.x; board.y = old.y; const arch = D.archive && await figma.getNodeByIdAsync(D.archive); if (arch) { await arch.loadAsync(); let x = 0; for (const ch of arch.children) x = Math.max(x, ch.x + ch.width + 200); arch.appendChild(old); old.x = x; old.y = 0; } else old.remove(); }
  else { let x = 0; for (const ch of page.children) if (ch !== board) x = Math.max(x, ch.x + ch.width + 200); board.x = x; board.y = 0; }
  newId = board.id;
} catch (e) { board.remove(); return { error: String(e.message || e), stack: String(e.stack || '').slice(0, 400) }; }
return { board: newId, w: Math.round(board.width), h: Math.round(board.height), level, sections, skipped, errors };
