// Сверка разработчика 27.11, раздел 3 «числа вместо токенов» (30.11): привязка к УЖЕ существующим переменным Platform.
// Запуск: use_figma в файле Components. Повторный запуск безопасен: трогает только свойство, которое стоит числом и равно значению правила.
// Служебные слои (focus ring, hit area, safe area, state layer) не трогает. Новые токены — отдельным шагом после Publish Foundations.
// Правило: [набор, слой (имя или /regexp/), свойство ('both' | 'width' | 'height' | 'strokeBottomWeight' | 'strokeWeight'), значение, токен].
figma.skipInvisibleInstanceChildren = false;
const cols = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
const KEYS = {};
for (const c of cols.filter((c) => c.name === 'Platform'))
  for (const v of await figma.teamLibrary.getVariablesInLibraryCollectionAsync(c.key)) KEYS[v.name] = v.key;
const ICON = /^(icon|icon trailing|remove|mark|filter icon|sort|info icon|info|icon\/chevron-down)$/;
const MEDIA = { 16: '2xs', 20: 'xs', 24: 'sm', 32: 'md', 40: 'lg', 56: 'xl' };
const R = [
  ...['Badge', 'Chip', 'Tab', 'Segment', '_Checkbox control', 'Accordion', 'Table header cell', 'Stat card'].map((s) => [s, ICON, 'both', 16, 'icon/size/sm']),
  ...['Tab bar item', 'Nav item'].map((s) => [s, ICON, 'both', 24, 'icon/size/nav']),
  ['Tab bar item', 'badge dot', 'both', 8, 'size/dot/md'],
  ['Tab bar item', /^plate · /, 'strokeWeight', 1, 'border/width/default'],
  ['Avatar', 'status', 'both', 6, 'size/dot/sm'],
  ['Avatar', 'status', 'both', 8, 'size/dot/md'],
  ...Object.entries(MEDIA).flatMap(([v, t]) => [['Avatar', 'coin', 'both', +v, 'size/media/' + t], ['Avatar', 'image (заменить)', 'both', +v, 'size/media/' + t]]),
  ['Modal', 'coin', 'both', 32, 'size/media/md'],
  ['Table row', 'ROOT', 'strokeBottomWeight', 1, 'border/width/default'],
  ['Tabs', 'ROOT', 'strokeBottomWeight', 1, 'border/width/default'],
  ['Divider', 'line', 'height', 1, 'border/width/default'],
  ['Divider', 'line', 'width', 1, 'border/width/default'],
  ['Accordion', 'divider', 'height', 1, 'border/width/default'],
  ['Modal', 'line', 'height', 1, 'border/width/default'],
  ['Sidebar', 'line', 'height', 1, 'border/width/default'],
  ['Chart plot', 'grid', 'height', 1, 'border/width/default'],
  ['Chart plot', 'point', 'both', 8, 'size/dot/md'],
  ['Chart crosshair', 'line', 'width', 1, 'border/width/default'],
  ['Chart crosshair', 'point', 'both', 8, 'size/dot/md'],
  // Новые токены 30.11 (ждут Publish Foundations; до него попадают в missing)
  ['Badge', ICON, 'both', 12, 'icon/size/2xs'],
  ['Badge', ICON, 'both', 14, 'icon/size/xs'],
  ['Tab', ICON, 'both', 14, 'icon/size/xs'],
  ['_Toggle control', 'knob', 'both', 16, 'size/toggle-knob/sm'],
  ['_Toggle control', 'knob', 'both', 20, 'size/toggle-knob/md'],
  ['_Field base', 'caret', 'width', 2, 'size/caret/width'],
  ['Code cell', 'caret', 'width', 2, 'size/caret/width'],
  ['Code cell', 'ROOT', 'width', 48, 'size/code-cell/md-width'],
  ['Code cell', 'ROOT', 'width', 64, 'size/code-cell/lg-width'],
  ['Chart crosshair', 'halo', 'both', 16, 'chart/halo'],
  ['Chart plot', 'halo', 'both', 16, 'chart/halo'],
  ['Chart crosshair', 'band', 'width', 24, 'chart/band'],
  ['Chart crosshair', 'halo', 'opacity', 0.24, 'chart/opacity/halo'],
  ['Chart plot', 'halo', 'opacity', 0.24, 'chart/opacity/halo'],
  ['Chart plot', 'area', 'opacity', 0.45, 'chart/opacity/area'],
  ['Chart plot', 'bar', 'opacity', 0.35, 'chart/opacity/inactive'],
  // Новые токены 30.11, вторая пачка (сверка разработчика 30.11; ждут Publish Foundations)
  ['Tooltip', 'arrow', 'width', 26, 'size/tooltip/arrow-width'],
  ['Tooltip', 'arrow', 'height', 9, 'size/tooltip/arrow-height'],
  ['Tooltip', 'arrow', 'height', 26, 'size/tooltip/arrow-width'],
  ['Tooltip', 'arrow', 'width', 9, 'size/tooltip/arrow-height'],
  ['Dropdown panel', 'ROOT', 'width', 480, 'size/dropdown-panel/width'],
  ['Date range panel', 'presets', 'width', 180, 'size/date-range/presets'],
  ['Top bar', 'ROOT', 'height', 56, 'size/top-bar/height'],
  ['List item', /^smbl-/, 'opacity', 0.4, 'state/disabled'],
  ['_List row', /^smbl-/, 'opacity', 0.4, 'state/disabled'],
];
const V = {}; const missing = new Set();
for (const t of new Set(R.map((r) => r[4]))) { if (KEYS[t]) V[t] = await figma.variables.importVariableByKeyAsync(KEYS[t]); else missing.add(t); }
const SVC = /^(focus ring|hit area|safe area|state layer)/;
const sets = {};
for (const pg of figma.root.children.filter((p) => /^[🟠🟡🟢🔴_]/u.test(p.name))) {
  await pg.loadAsync();
  for (const s of pg.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) if (!(s.type === 'COMPONENT' && s.parent.type === 'COMPONENT_SET') && R.some((r) => r[0] === s.name)) sets[s.name] = s;
}
const out = {}; const ids = []; const errors = [];
for (const [setName, layer, prop, value, token] of R) {
  const s = sets[setName]; if (!s || !V[token]) continue;
  for (const v of (s.type === 'COMPONENT_SET' ? s.children : [s])) {
    const nodes = [];
    if (layer === 'ROOT') nodes.push(v);
    else { const st = [...v.children]; while (st.length) { const n = st.pop(); if (SVC.test(n.name)) continue; if (layer instanceof RegExp ? layer.test(n.name) : n.name === layer) nodes.push(n); if (n.type !== 'INSTANCE' && 'children' in n) st.push(...n.children); } }
    for (const n of nodes) for (const k of (prop === 'both' ? ['width', 'height'] : [prop])) {
      const b = n.boundVariables || {};
      if (b[k] || Math.abs(n[k] - value) > 0.01) continue;
      if ((k === 'width' || k === 'height') && 'layoutSizingHorizontal' in n && (k === 'width' ? n.layoutSizingHorizontal : n.layoutSizingVertical) !== 'FIXED') continue;
      try {
        if (k === 'strokeWeight') { for (const w of ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight']) n.setBoundVariable(w, V[token]); }
        else n.setBoundVariable(k, V[token]);
        const key = `${setName} | ${layer} ${k} → ${token}`; out[key] = (out[key] || 0) + 1; ids.push(n.id);
      } catch (e) { errors.push(`${setName} / ${n.name} ${k}: ${String(e.message || e).slice(0, 80)}`); }
    }
  }
}
return { bound: out, count: ids.length, missing: [...missing], errors: [...new Set(errors)].slice(0, 20), mutatedNodeIds: ids.slice(0, 30) };
