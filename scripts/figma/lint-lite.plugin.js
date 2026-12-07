// Проверки в духе FigmaLint по всем компонентам сразу (28.11; FigmaLint анализирует по одному выделению).
// Только чтение. Ловит: нет «Когда использовать» / «Когда нет» в описании (FigmaLint: Usage guidance),
// короткое описание (< 200), безымянные слои (Frame 12, Rectangle…), заливки и обводки без переменной.
// Служебные (_*), deprecated и страницы 🗄 🧪 🔍 ⚑ 📖 📋 📐 пропускает. Слои внутри экземпляров не судит.
// Исключение (03.12): усечение текста — базы (_*) проверяются, во вложенных экземплярах ловятся переопределения, снявшие усечение или поднявшие предел строк.
// 03.12 (волна 7): запуск пачками страниц — ARGS = { pages: ['id', …] } (без ARGS — все страницы); пачки гнать последовательно, по одному use_figma: параллельные вызовы видят неполное содержимое экземпляров (См. docs/LESSONS.md#l-069).
// noTruncateNested — и ширина: текст во вложенном экземпляре с другим layoutSizingHorizontal, чем в главном (FILL ↔ HUG) — переопределение размера; noWidthLimit — ENDING у текста HUG (WIDTH_AND_HEIGHT) без maxWidth не усекает никогда.
// 03.12 (волна 8): скрытые слои читаются (усечение, предел строк, maxWidth; размеры у скрытых не судим — L-067); во вложенных — и maxWidth (расхождение = устаревшая копия главного); числа с minWidth не считаются noWidthLimit; финальная волна: скрытые HUG-тексты тоже в noWidthLimit, число (minWidth + DISABLED) — не noTruncate; счётчики seen.own / ownHidden / nested / nestedHidden.
// 03.12 (L-085): mixedFontVar — у собственного текста (и скрытого) fontSize / lineHeight / fontFamily / fontWeight привязаны к > 1 переменной по диапазонам.
figma.skipInvisibleInstanceChildren = false;
const ONLY = (typeof ARGS !== 'undefined' && ARGS && ARGS.pages) ? new Set(ARGS.pages) : null;
const SKIP = /^(🗄|🧪|🔍|⚑|📖|📋|📐|---|━━)/u;
const DEF = /^(Frame|Group|Rectangle|Ellipse|Vector|Line|Union|Subtract|Polygon|Text|Instance|Component)( \d+)?$/;
// 30.11 (См. docs/LESSONS.md#l-044): мёртвые слои, оборванные описания, ссылки на слитые компоненты, цвет в Disabled.
const MERGED = /Coin stack|Select compact|\bAmount\b(?! input)|— Coin\b|Counter\b/;
const res = { noUsage: [], noWhenNot: [], shortDesc: [], defaultNames: {}, rawColor: {}, deadLayers: {}, brokenDesc: [], mergedRef: [], disabledColor: {}, foreignVars: {}, foreignStyles: {}, noTruncate: {}, noTruncateNested: {}, mixedFontVar: {}, noWidthLimit: {}, defaultNotM: [], seen: { pages: 0, own: 0, ownHidden: 0, nested: 0, nestedHidden: 0, nestedByPage: {} } };
// 01.12 (См. docs/LESSONS.md#l-052): после переноса из legacy не должно остаться переменных чужих коллекций (Basic size, Color…) и текстовых стилей не DS; страница «Платформа» — системные значения без привязок.
const DSC = new Set(['Theme', 'Brand', 'Platform', 'Viewport', 'Style', 'Primitives · Scale', 'Primitives · Color', 'Surface context']);
const VCOL = {}; const vcol = async (id) => { if (!(id in VCOL)) { const v = await figma.variables.getVariableByIdAsync(id); const c = v && await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId); VCOL[id] = c ? c.name : ''; } return VCOL[id]; };
const DSSTYLE = /^(Display|Heading|Label|Body|Numeric)\//;
const SRC = {}; const VARS = {}; const vname = async (id) => { if (!(id in VARS)) { const v = await figma.variables.getVariableByIdAsync(id); VARS[id] = v ? v.name : '?'; } return VARS[id]; };
for (const p of figma.root.children) {
  if (SKIP.test(p.name) || (ONLY && !ONLY.has(p.id))) continue; await p.loadAsync(); res.seen.pages++; let pageNested = 0;
  for (const c of p.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    if (c.type === 'COMPONENT' && c.parent.type === 'COMPONENT_SET') continue;
    const skipDesc = /^_|deprecated/.test(c.name); const d = c.description || '';
    if (!skipDesc && !/Когда использовать/i.test(d)) res.noUsage.push(c.name);
    if (!skipDesc && !/Когда нет/i.test(d)) res.noWhenNot.push(c.name);
    if (!skipDesc && d.length < 200) res.shortDesc.push(`${c.name} (${d.length})`);
    const bal = (a, b) => (d.split(a).length - d.split(b).length);
    if (d && (bal('(', ')') || bal('«', '»') || /…\s*$|[,:(]\s*$/.test(d))) res.brokenDesc.push(c.name);
    if (d && /&(amp|lt|gt|quot);/.test(d)) res.brokenDesc.push(c.name + ': HTML-сущности (&lt; …) — Figma хранит «<» как &lt;, в описании пишем без угловых скобок (E-166). См. docs/LESSONS.md#l-095');
    const dNow = d.replace(/(бывш|был |была |слит|до \d\d\.\d\d|Helper \+ Counter|Helper, Counter|Show counter|счётчик символов)[^.;)\n]*/gi, ''); // история слияний и счётчик символов поля — не ошибка
    if (!/deprecated/.test(c.name) && MERGED.test(dNow)) res.mergedRef.push(`${c.name}: ${dNow.match(MERGED)[0]}`);
    const own = (n) => { let q = n.parent; while (q && q !== c) { if (q.type === 'INSTANCE') return false; q = q.parent; } return true; };
    let dn = 0, rc = 0;
    for (const n of c.findAll(own)) {
      if (DEF.test(n.name)) dn++;
      const vc = n.type === 'COMPONENT' ? n : (() => { let q = n; while (q && q.type !== 'COMPONENT') q = q.parent; return q; })();
      if (vc && /State=Disabled/.test(vc.name) && n.visible !== false) for (const f of ['fills', 'strokes']) { if (!(f in n) || !Array.isArray(n[f])) continue; for (const pt of n[f]) { const id = pt.boundVariables && pt.boundVariables.color && pt.boundVariables.color.id; if (!id) continue; const nm = await vname(id); if (/^(icon|text)\/(primary|secondary|accent)$/.test(nm)) { const k = c.name; (res.disabledColor[k] = res.disabledColor[k] || new Set()).add(n.name + ':' + nm); } } }
      for (const f of ['fills', 'strokes']) { if (!(f in n) || !Array.isArray(n[f])) continue; for (const pt of n[f]) if (pt.type === 'SOLID' && pt.visible !== false && !(pt.boundVariables && pt.boundVariables.color)) rc++; }
      const ids = []; const bv = n.boundVariables || {}; for (const f in bv) for (const a of (Array.isArray(bv[f]) ? bv[f] : [bv[f]])) if (a && a.id) ids.push(a.id);
      for (const f of ['fills', 'strokes']) { if (!(f in n) || !Array.isArray(n[f])) continue; for (const pt of n[f]) { if (pt.boundVariables && pt.boundVariables.color) ids.push(pt.boundVariables.color.id); if (pt.gradientStops) for (const st of pt.gradientStops) if (st.boundVariables && st.boundVariables.color) ids.push(st.boundVariables.color.id); } }
      for (const id of ids) { const cn = await vcol(id); if (cn && !DSC.has(cn)) { const k = c.name; (res.foreignVars[k] = res.foreignVars[k] || new Set()).add(cn); } }
      if (n.type === 'TEXT' && typeof n.textStyleId === 'string' && n.textStyleId) { const st = await figma.getStyleByIdAsync(n.textStyleId); if (st && !DSSTYLE.test(st.name)) { const k = c.name; (res.foreignStyles[k] = res.foreignStyles[k] || new Set()).add(st.name); } }
    }
    // мёртвый слой: скрыт без привязки во ВСЕХ вариантах набора (скрытие вариантом — норма)
    if (!skipDesc || /^_/.test(c.name)) { const st = {}; for (const v of (c.type === 'COMPONENT_SET' ? c.children : [c])) { const ownV = (n) => { let q = n.parent; while (q && q !== v) { if (q.type === 'INSTANCE') return false; q = q.parent; } return true; }; for (const n of v.findAll(ownV)) { const path = []; let q = n; while (q && q !== v) { path.unshift(q.name); q = q.parent; } const k = path.join('/'); const b = (n.componentPropertyReferences && n.componentPropertyReferences.visible) || (n.boundVariables && n.boundVariables.visible); const e = st[k] = st[k] || [0, 0]; if (b || n.visible) e[0]++; else e[1]++; } } const dead = Object.keys(st).filter(k => st[k][1] && !st[k][0]); if (dead.length) res.deadLayers[c.name] = dead.slice(0, 6).join(', '); }
    // 03.12 (BUILD-RULES «Всё умещается»): текст компонента — с усечением «…» (одна строка или предел строк), иначе вылезает или переносится.
    // 03.12: ENDING без maxLines при высоте FILL (textAutoResize TRUNCATE) не держит предел строк. См. docs/LESSONS.md#l-063
    // 03.12: служебные базы (_Field base, _Selection control …) тоже — подпись живёт в них; deprecated пропускаем.
    // 03.12: переопределения во вложенных экземплярах — текст экземпляра не должен терять усечение / предел строк главного компонента (noTruncateNested).
    if (!/deprecated/.test(c.name)) {
      let nt = 0; const nested = [];
      // обход по вариантам через findAll: findAllWithCriteria на наборе до загрузки экземпляров видит не все вложенные тексты (03.12, проверено на Checkbox: 1 из 96)
      let nw = 0;
      for (const v of (c.type === 'COMPONENT_SET' ? c.children : [c])) for (const n of v.findAll((x) => x.type === 'TEXT')) {
        // 03.12 (волна 8): скрытые слои тоже читаются — усечение, предел строк и maxWidth; размеры (FILL / HUG) у скрытых не судим: чтение даёт FIXED (См. docs/LESSONS.md#l-067)
        let hid = false; for (let q = n; q && q !== v; q = q.parent) if (q.visible === false) { hid = true; break; }
        if (own(n)) {
          // 03.12: кегль / строка / семейство / вес привязаны к разным переменным по диапазонам текста (частичная перепривязка клона). См. docs/LESSONS.md#l-085
          { const bv = n.boundVariables || {}; for (const f of ['fontSize', 'lineHeight', 'fontFamily', 'fontWeight']) { const a = bv[f]; if (Array.isArray(a) && new Set(a.map((x) => x && x.id)).size > 1) { const k = c.name; res.mixedFontVar[k] = res.mixedFontVar[k] || []; if (res.mixedFontVar[k].length < 4) res.mixedFontVar[k].push(`${v.name.slice(0, 40)}/${n.name}: ${f}`); else res.mixedFontVar[k].more = (res.mixedFontVar[k].more || 0) + 1; } } }
          // 03.12 (финальная волна): число / сумма — HUG, minWidth, без усечения (DISABLED): не «нет усечения» и не «нет предела»
          const num = n.minWidth != null && n.textTruncation === 'DISABLED' && n.textAutoResize === 'WIDTH_AND_HEIGHT';
          // скрытый HUG-текст без maxWidth / minWidth — тоже noWidthLimit (textAutoResize и maxWidth у скрытых читаются верно; См. docs/LESSONS.md#l-077)
          if (hid) { res.seen.ownHidden++; if (num) continue; if (n.textTruncation !== 'ENDING') nt++; else if (n.textAutoResize === 'WIDTH_AND_HEIGHT' && n.maxWidth == null && n.minWidth == null) nw++; continue; }
          res.seen.own++; if (num) continue; if (n.textTruncation !== 'ENDING' || (n.maxLines == null && n.layoutSizingVertical === 'FILL')) nt++;
          // числа и суммы не усекаются, но держат minWidth — это не «нет предела» (BUILD-RULES «Всё умещается»)
          else if (n.textAutoResize === 'WIDTH_AND_HEIGHT' && n.maxWidth == null && n.minWidth == null) nw++;
          continue;
        }
        if (hid) res.seen.nestedHidden++; else res.seen.nested++; pageNested++;
        const sid = n.id.split(';').pop(); if (!(sid in SRC)) SRC[sid] = await figma.getNodeByIdAsync(sid); const src = SRC[sid];
        if (!src || src.type !== 'TEXT') continue;
        if ((src.textTruncation === 'ENDING' && n.textTruncation !== 'ENDING') || (src.maxLines != null && (n.maxLines == null || n.maxLines > src.maxLines))) nested.push(`${n.parent.name}/${n.name}${hid ? ' (скрыт)' : ''}: ${n.textTruncation}·${n.maxLines} (в главном ${src.textTruncation}·${src.maxLines})`);
        // maxWidth в экземпляре переопределить нельзя: расхождение = экземпляр устаревшей (удалённой / библиотечной) копии главного компонента
        else if ((src.maxWidth || null) !== (n.maxWidth || null)) nested.push(`${n.parent.name}/${n.name}${hid ? ' (скрыт)' : ''}: maxWidth ${n.maxWidth} (в главном ${src.maxWidth})`);
        else if (!hid && src.visible !== false && src.layoutSizingHorizontal !== n.layoutSizingHorizontal) nested.push(`${n.parent.name}/${n.name}: ширина ${n.layoutSizingHorizontal} (в главном ${src.layoutSizingHorizontal})`);
      }
      if (nt) res.noTruncate[c.name] = nt; if (nw) res.noWidthLimit[c.name] = nw;
      if (nested.length) res.noTruncateNested[c.name] = `${nested.length}: ` + [...new Set(nested)].slice(0, 4).join('; ');
    }
    // 03.12: вариант по умолчанию — Size=M, если такое значение есть.
    if (c.type === 'COMPONENT_SET' && !skipDesc) { const pd = c.componentPropertyDefinitions.Size; if (pd && pd.variantOptions.includes('M') && !/Size=M\b/.test(c.defaultVariant.name)) res.defaultNotM.push(c.name + ': ' + c.defaultVariant.name); }
    if (dn) res.defaultNames[c.name] = dn; if (rc) res.rawColor[c.name] = rc;
  }
  res.seen.nestedByPage[p.name] = pageNested;
}
for (const k in res.mixedFontVar) { const a = res.mixedFontVar[k]; res.mixedFontVar[k] = a.join('; ') + (a.more ? ` … +${a.more}` : ''); }
for (const k of ['disabledColor', 'foreignVars', 'foreignStyles']) for (const n in res[k]) res[k][n] = [...res[k][n]].slice(0, 6).join(', ');
return res;
