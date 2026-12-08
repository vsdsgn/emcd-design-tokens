// Аудит вёрстки экранов (Figma, use_figma): ARGS = { page: '<id страницы>', filter: 'DS 2\\.0$' } или { page, layouts: true } для каркасов.
// Ловит то, что 20.11 нашлось на экранах майнинга глазами (patterns 0.3):
//  OVER       — элемент вылезает за поле родителя (padding box) в автолейауте;
//  COLLAPSED  — свой фрейм FIXED по высоте ниже содержимого (колонки «высотой 10», поля 18);
//  RAW        — отступ / зазор своего фрейма без токена space/*;
//  TABLE      — ширины колонок шапки ≠ ширины ячеек строк, выравнивание содержимого ячейки ≠ шапке;
//  WORD-BREAK — слово шире текстового блока (перенос по буквам);
//  COIN       — символ монеты не совпадает с подписью (KAS с Tether).
//  в ARGS.screens ещё EDGE (по ширине и высоте) / HIDDEN / CLIP / NOSTYLE / DEPRECATED / BRAND (07.12, E-211, E-232, E-246).
// Внутренние слои экземпляров не трогает и не судит (кроме содержимого слотов).
await figma.setCurrentPageAsync(await figma.getNodeByIdAsync(ARGS.page));
const re = new RegExp(ARGS.filter || 'DS 2\\.0$');
const frames = figma.currentPage.children.filter((n) => n.type === 'FRAME' && re.test(n.name));
// 04.12 (E-062): ARGS.layouts — каркасы «📐 Лейауты»: варианты наборов «Layout /» и кадры «Окно поверх ·»; слоты SLOT обходятся как фреймы, ROOT-OVERFLOW — дети корня выше кадра.
if (ARGS.layouts) { frames.length = 0; for (const n of figma.currentPage.children) { if (n.type === 'COMPONENT_SET' && /^Layout \//.test(n.name)) frames.push(...n.children); else if (n.type === 'FRAME' && /^Окно поверх/.test(n.name)) frames.push(n); } }
// 04.12 (E-064): ARGS.screens — образцы «Конструкций» в каркасе: экземпляры «Compact screen · …» (Layout / Compact) и кадры «Окно поверх ·» на странице; содержимое слотов судится как своё. См. docs/LESSONS.md#l-089
// 07.12 (P4 экраны): и экземпляры «Web screen · …» (Layout / Web) на страницах пересборки.
// 08.12 (E-415): и Web-образцы «Конструкций» (кадр «Web sample» 1158) — раньше не судились: график §3.4 Web схлопнулся незамеченным.
if (ARGS.screens) { frames.length = 0; frames.push(...figma.currentPage.findAll((n) => (n.type === 'INSTANCE' && /^(Compact|Web) screen/.test(n.name)) || (n.type === 'FRAME' && /^(Окно поверх|Web sample$)/.test(n.name)))); }
const BOX = (ARGS.layouts || ARGS.screens) ? ['FRAME', 'INSTANCE', 'SLOT'] : ['FRAME', 'INSTANCE'];
// 22.11: findAll не заходит в содержимое слотов экземпляров (карточки, строки) — свой обход
const walkAll = (n, f, acc = []) => { if (f(n)) acc.push(n); for (const c of (n.children || [])) walkAll(c, f, acc); return acc; };
const inInst = (n) => { let p = n.parent; while (p && p.type !== 'PAGE') { if (p.type === 'INSTANCE') return true; p = p.parent; } return false; };
// 07.12 (E-211): свой слой = не внутренности экземпляра. Раньше своим считался только прямой ребёнок слота — ручные рамки внутри слотов каркаса (оси графиков, «Статус пула») не судились. Теперь подъём вверх перескакивает слот к его экземпляру: всё, что лежит в слоте на любой глубине до следующего экземпляра, — своё. См. docs/LESSONS.md#l-098
// 07.12 (E-246): слот вложенного в каркас набора (Sidebar → Header) — тоже своё: подъём после слота дошёл до корня экрана ROOT — свой слой (раньше корень-экземпляр давал false, Select compact в Sidebar не судился).
let ROOT = null;
const own = (n) => { let c = n, crossed = false; while (c && c.type !== 'PAGE') { if (c.type === 'SLOT') { let p = c.parent; while (p && p.type !== 'INSTANCE') p = p.parent; c = p ? p.parent : null; crossed = true; continue; } if (crossed && c === ROOT) return true; if (c !== n && c.type === 'INSTANCE') return false; c = c.parent; } return true; };
const scrolly = (n, top) => { let p = n.parent; while (p && p !== top) { if (/chips|scroll|track|Slides|carousel|tabs/i.test(p.name) || (p.overflowDirection && p.overflowDirection !== 'NONE')) return true; p = p.parent; } return false; };
const TK = { 'tether-usdt': 'USDT', 'kaspa-kas': 'KAS', 'bitcoin-btc': 'BTC', 'litecoin-ltc': 'LTC', 'dogecoin-doge': 'DOGE', 'ethereum-eth': 'ETH' };
const out = {};
for (const f of frames) {
  ROOT = f;
  const iss = [];
  for (const n of walkAll(f, (x) => x.visible && BOX.includes(x.type))) {
    const p = n.parent;
    if (!own(n) || !p || !('layoutMode' in p) || p.layoutMode === 'NONE' || n.layoutPositioning === 'ABSOLUTE') continue;
    if (/chips|scroll|track|Slides|carousel|tabs/i.test(p.name) || /chips/i.test(n.name) || (p.overflowDirection && p.overflowDirection !== 'NONE')) continue; // 08.12: прокручиваемый ряд (карусель шагов) — по overflowDirection
    const pb = p.absoluteBoundingBox, b = n.absoluteBoundingBox; if (!pb || !b) continue;
    const L = pb.x + (p.paddingLeft || 0), R = pb.x + pb.width - (p.paddingRight || 0);
    if (b.x < L - 2 || b.x + b.width > R + 2) iss.push(`OVER ${n.name} в ${p.name}: ${Math.round(b.x - pb.x)}..${Math.round(b.x + b.width - pb.x)}`);
    if ((n.type === 'FRAME' || ((ARGS.layouts || ARGS.screens) && n.type === 'SLOT')) && n.layoutMode && n.layoutMode !== 'NONE') {
      for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing']) if (n[k] > 0 && !(n.boundVariables && n.boundVariables[k])) iss.push(`RAW ${n.name} ${k}=${n[k]}`);
      const kids = n.children.filter((c) => c.visible && c.layoutPositioning !== 'ABSOLUTE');
      if (n.layoutSizingVertical === 'FIXED' && kids.length) {
        const need = n.layoutMode === 'VERTICAL' ? kids.reduce((a, c) => a + c.height, 0) + n.itemSpacing * (kids.length - 1) + n.paddingTop + n.paddingBottom : Math.max(...kids.map((c) => c.height)) + n.paddingTop + n.paddingBottom;
        if (need > n.height + 1) iss.push(`COLLAPSED ${n.name} ${Math.round(n.height)} < ${Math.round(need)}`);
      }
    }
  }
  // 04.12 (E-076, E-087, E-105): FLOAT-FLOW — Floating button в образце Compact стоит в потоке слота, а не прибит к низу экрана (рамка fab — ABSOLUTE). См. docs/LESSONS.md#l-090
  if (ARGS.screens) for (const fb of walkAll(f, (x) => x.visible && x.type === 'INSTANCE' && /^Floating button/.test(x.name))) {
    let q = fb, pinned = false; while (q && q !== f) { if (q.layoutPositioning === 'ABSOLUTE') { pinned = true; break; } if (q.parent && q.parent.type === 'SLOT') break; q = q.parent; }
    if (!pinned && !(q && q.layoutPositioning === 'ABSOLUTE')) iss.push(`FLOAT-FLOW ${fb.name} в потоке (${q ? q.name : '?'})`);
  }
  // 07.12 (E-211, E-192, E-193, E-194): EDGE — любой видимый слой экрана (и хром каркаса: Top bar, Tab bar) вылезает за левый / правый край кадра;
  // CLIP — текст обрезан рамкой с clipsContent (числа плиток, тикер строки); NOSTYLE — свой текст без текстового стиля (E-216); DEPRECATED — свой экземпляр deprecated-набора (E-214);
  // BRAND — режим Brand кадра не совпадает с продуктом из имени (E-202). См. docs/LESSONS.md#l-098
  if (ARGS.screens) {
    const fb = f.absoluteBoundingBox, seen = new Set();
    const under = (n) => { let p = n.parent; while (p && p !== f) { if (seen.has(p.id)) return true; p = p.parent; } return false; };
    for (const n of walkAll(f, (x) => x !== f && x.visible && ['INSTANCE', 'TEXT', 'VECTOR', 'FRAME'].includes(x.type))) {
      const b = n.absoluteBoundingBox; if (!b || b.width < 1 || under(n) || scrolly(n, f)) continue;
      if (b.x < fb.x - 1 || b.x + b.width > fb.x + fb.width + 1) { seen.add(n.id); iss.push(`EDGE ${n.name} ${Math.round(b.x - fb.x)}..${Math.round(b.x + b.width - fb.x)} при ширине ${Math.round(fb.width)}`); }
      // 07.12 (E-232): EDGE и по вертикали — слой ниже / выше кадра экрана.
      else if (b.y < fb.y - 1 || b.y + b.height > fb.y + fb.height + 1) { seen.add(n.id); iss.push(`EDGE ${n.name} y ${Math.round(b.y - fb.y)}..${Math.round(b.y + b.height - fb.y)} при высоте ${Math.round(fb.height)}`); }
    }
    // 07.12 (E-232): HIDDEN — свой слой (в т. ч. ABSOLUTE: Bulk action bar, плавающие панели) целиком или частично вне ближайшей рамки с clip — на экране его не видно. OVER ABSOLUTE не судит. См. docs/LESSONS.md#l-099
    for (const n of walkAll(f, (x) => x !== f && x.visible && own(x) && ['INSTANCE', 'FRAME'].includes(x.type) && x.layoutPositioning === 'ABSOLUTE')) {
      if (scrolly(n, f)) continue;
      let p = n.parent; while (p && p !== f && !p.clipsContent) p = p.parent; if (!p) continue;
      const b = n.absoluteBoundingBox, pb = p.absoluteBoundingBox; if (!b || !pb) continue;
      if (b.y < pb.y - 1 || b.y + b.height > pb.y + pb.height + 1 || b.x < pb.x - 1 || b.x + b.width > pb.x + pb.width + 1) iss.push(`HIDDEN ${n.name} (ABSOLUTE) y ${Math.round(b.y - pb.y)}..${Math.round(b.y + b.height - pb.y)} вне ${p.name} ${Math.round(pb.height)}`);
    }
    for (const t of walkAll(f, (x) => x.type === 'TEXT' && x.visible && x.characters.trim().length > 0)) {
      if (scrolly(t, f)) continue;
      let p = t.parent; while (p && p !== f && !p.clipsContent) p = p.parent; if (!p || p === f) continue;
      const b = t.absoluteRenderBounds || t.absoluteBoundingBox, pb = p.absoluteBoundingBox; if (!b || !pb) continue;
      if (b.y + b.height > pb.y + pb.height + 1 || b.y < pb.y - 1 || b.x + b.width > pb.x + pb.width + 1 || b.x < pb.x - 1) iss.push(`CLIP "${t.characters.slice(0, 20)}" обрезан рамкой ${p.name}`);
    }
    // 08.12 (E-410): SQUASH — автолейаут (свой или внутри экземпляра: плитки Stat card в Status summary) ниже своего содержимого:
    // FILL / FIXED по соседу сжал его, текст уходит под рамку или наезжает на соседей. Судим по фактическим детям. См. docs/LESSONS.md#l-105
    { const sq = new Set();
      for (const n of walkAll(f, (x) => x !== f && x.visible && ['INSTANCE', 'FRAME', 'SLOT'].includes(x.type) && x.layoutMode && x.layoutMode !== 'NONE' && x.layoutSizingVertical !== 'HUG' && !/^(Status Bar - iPhone|OS status bar)/.test(x.name))) {
        let p = n.parent, dup = false; while (p && p !== f) { if (sq.has(p.id) || /^(Status Bar - iPhone|OS status bar)/.test(p.name)) { dup = true; break; } p = p.parent; } if (dup || scrolly(n, f)) continue;
        const kids = n.children.filter((c) => c.visible && c.layoutPositioning !== 'ABSOLUTE'); if (!kids.length || (n.overflowDirection && n.overflowDirection !== 'NONE')) continue; // прокручиваемый слот (L-090) — длиннее себя законно
        // 08.12 (E-415): слот / рамка FILL схлопнулись в 0–2 px вместе с детьми (график §3.4 Web пустой) — по содержимому не видно.
        if (n.height <= 2 && n.layoutSizingVertical === 'FILL') { sq.add(n.id); iss.push(`SQUASH ${n.name} схлопнут: ${Math.round(n.height)} px (${n.parent ? n.parent.name : ''})`); continue; }
        const need = n.layoutMode === 'VERTICAL' ? kids.reduce((a, c) => a + c.height, 0) + Math.max(0, n.itemSpacing) * (kids.length - 1) + n.paddingTop + n.paddingBottom : Math.max(...kids.map((c) => c.height)) + n.paddingTop + n.paddingBottom;
        if (need > n.height + 2) { sq.add(n.id); iss.push(`SQUASH ${n.name} ${Math.round(n.height)} < ${Math.round(need)} (${n.parent ? n.parent.name : ''})`); }
      } }
    for (const t of walkAll(f, (x) => x.type === 'TEXT' && x.visible && own(x))) if (!t.textStyleId) iss.push(`NOSTYLE "${t.characters.slice(0, 24)}"`);
    // 07.12 (E-246): DEPRECATED — и старая версия набора без пометки в имени («Select compact» в файле Web App); и внутри слотов каркаса (Sidebar, шапка Stat strip) — свои экземпляры, в т. ч. в слотах вложенных наборов (own с ROOT).
    for (const i of walkAll(f, (x) => x.type === 'INSTANCE' && x !== f && x.visible && own(x))) { const m = await i.getMainComponentAsync(); const nm = m ? ((m.parent && m.parent.type === 'COMPONENT_SET') ? m.parent.name : m.name) : ''; if (/deprecated/i.test(nm) || /^Select compact$/i.test(nm.trim())) iss.push(`DEPRECATED ${nm} (${i.id})`); }
    const want = /WL/.test(f.name) ? 'WL Default' : /Geometria/.test(f.name) ? 'Geometria' : 'EMCD';
    for (const [cid, mid] of Object.entries(f.resolvedVariableModes || {})) { const col = await figma.variables.getVariableCollectionByIdAsync(cid); if (!col || !/^Brand$/i.test(col.name)) continue; const m = col.modes.find((x) => x.modeId === mid); if (m && m.name !== want) iss.push(`BRAND ${m.name}, нужен ${want}`); }
  }
  if (ARGS.layouts && f.layoutMode === 'VERTICAL') { const need = f.children.filter((c) => c.visible).reduce((a, c) => a + c.height, 0) + f.paddingTop + f.paddingBottom; if (need > f.height + 1) iss.push(`ROOT-OVERFLOW ${Math.round(need)} > ${Math.round(f.height)}`); }
  for (const h of walkAll(f, (n) => n.name === 'header row' && n.children.some((c) => /header cell/i.test(c.name)))) {
    const heads = h.children.filter((c) => c.visible && /header cell/i.test(c.name));
    const row = h.parent.children.find((c) => c.type === 'INSTANCE' && /Table row/.test(c.name) && c.visible); if (!row) continue;
    const cellsRoot = row.findOne((x) => x.type === 'SLOT' && x.name === 'Cells') || row; // Table row 22.11: ячейки в слоте Cells
    const cells = cellsRoot.children.filter((c) => c.visible && c.type === 'INSTANCE' && !/hit|focus|safe|state/.test(c.name));
    if (cells.length !== heads.length) { iss.push(`TABLE колонок: шапка ${heads.length}, строка ${cells.length}`); continue; }
    heads.forEach((hd, i) => {
      if (Math.abs(hd.width - cells[i].width) > 1) iss.push(`TABLE ширина колонки ${i + 1}: шапка ${Math.round(hd.width)}, ячейка ${Math.round(cells[i].width)}`);
      const al = hd.componentProperties && hd.componentProperties.Align && hd.componentProperties.Align.value;
      const slot = cells[i].findOne((x) => x.type === 'SLOT');
      if (al && slot && slot.counterAxisAlignItems !== (al === 'End' ? 'MAX' : 'MIN')) iss.push(`TABLE выравнивание колонки ${i + 1}: шапка ${al}, ячейка ${slot.counterAxisAlignItems}`);
    });
  }
  // 07.12 (P4): усечённый текст (ENDING, одна строка — BUILD-RULES «всё умещается») — не перенос по буквам, не судим.
  for (const t of walkAll(f, (x) => x.type === 'TEXT' && x.visible && x.textAutoResize !== 'WIDTH_AND_HEIGHT' && x.textTruncation !== 'ENDING')) {
    const fs = typeof t.fontSize === 'number' ? t.fontSize : 14;
    const longest = Math.max(0, ...t.characters.split(/\s+/).map((w) => w.length));
    if (longest * fs * 0.48 > t.width + 2) iss.push(`WORD-BREAK "${t.characters.slice(0, 24)}" w${Math.round(t.width)}`);
  }
  for (const s of walkAll(f, (n) => n.type === 'INSTANCE' && /^(Select compact|Select)$/.test(n.name))) {
    const syms = [];
    for (const c of walkAll(s, (x) => x.type === 'INSTANCE' && x.visible)) { const m = await c.getMainComponentAsync(); if (m && /^symbol\/coin\//.test(m.name)) syms.push(m.name.slice(12)); }
    const txt = walkAll(s, (x) => x.type === 'TEXT' && x.visible).map((t) => t.characters).join(' ').toUpperCase();
    if (syms.length && !/\+\s?\d/.test(txt) && !syms.some((x) => txt.includes(TK[x] || x.toUpperCase()) || txt.includes(x.split('-')[0].toUpperCase()))) iss.push(`COIN "${txt.slice(0, 20)}" ← ${syms.join(',')}`);
  }
  out[ARGS.screens ? `${f.name} ${f.id}` : f.name] = iss;
}
return out;
