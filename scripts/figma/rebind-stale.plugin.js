// Залипшие привязки после принятия обновлений библиотек (E-125, E-347): значение на узле ≠ значению переменной
// (resolveForConsumer), хотя переменная та же. Лечится повторной привязкой (снять → привязать). См. docs/LESSONS.md#l-102
// Запуск: use_figma в рабочем файле, по одной странице за вызов; ARGS = { page: '<id страницы>', fix: false|true }.
// fix=false — только отчёт. fix=true — перепривязывает ТОЛЬКО унаследованное: у главного компонента (или у узла-источника
// по последнему сегменту id экземпляра) то же свойство привязано к той же переменной (по key). Иначе — «left» (своё
// переопределение, чужая библиотека: Radius/x*, glyph stroke).
// Пропуск масштабированных экземпляров (E-349): отношение значения к токену > 1.6 или < 0.6 — экземпляр, растянутый
// rescale() (лендинги, витрины) — не трогаем, иначе ломается пропорция. После fix — снимок экрана отдельным вызовом (L-096).
const PAGE = (typeof ARGS !== 'undefined' && ARGS && ARGS.page) || figma.currentPage.id;
const FIX = !!(typeof ARGS !== 'undefined' && ARGS && ARGS.fix);
const page = await figma.getNodeByIdAsync(PAGE); await figma.setCurrentPageAsync(page);
const F = ['width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom',
  'itemSpacing', 'counterAxisSpacing', 'topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius', 'strokeWeight'];
const vc = {}; const fixed = {}; const left = {}; let nfix = 0;
const nodes = page.findAll((n) => n.boundVariables && Object.keys(n.boundVariables).some((k) => F.includes(k)));
for (const n of nodes) {
  for (const f of F) {
    const b = n.boundVariables[f]; if (!b || Array.isArray(b)) continue;
    let v = vc[b.id]; if (v === undefined) v = vc[b.id] = await figma.variables.getVariableByIdAsync(b.id); if (!v) continue;
    let r; try { r = v.resolveForConsumer(n).value; } catch (e) { continue; }
    if (typeof r !== 'number') continue; const cur = n[f]; if (typeof cur !== 'number' || Math.abs(cur - r) <= 0.5) continue;
    if ((f === 'width' || f === 'height') && (f === 'width' ? n.layoutSizingHorizontal : n.layoutSizingVertical) !== 'FIXED') continue;
    const ratio = r ? Math.abs(cur / r) : 0; const scaled = ratio > 1.6 || ratio < 0.6;
    let src = n.type === 'INSTANCE' ? await n.getMainComponentAsync() : null;
    if ((!src || !(src.boundVariables && src.boundVariables[f])) && n.id.includes(';')) src = await figma.getNodeByIdAsync(n.id.split(';').pop());
    let inh = false; const sb = src && src.boundVariables && src.boundVariables[f];
    if (sb && !Array.isArray(sb)) { const sv = await figma.variables.getVariableByIdAsync(sb.id); inh = !!sv && sv.key === v.key; }
    const k = (scaled ? 'SCALED ' : '') + n.name.slice(0, 22) + '|' + f.replace(/(top|bottom)(Left|Right)Radius/, 'radius') + '|' + v.name + '|' + cur + '→' + r;
    if (inh && !scaled && FIX) { n.setBoundVariable(f, null); n.setBoundVariable(f, v); fixed[k] = (fixed[k] || 0) + 1; nfix++; } else left[k] = (left[k] || 0) + 1;
  }
}
return { nodes: nodes.length, nfix, fixed, left };
