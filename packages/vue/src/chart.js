// Геометрия Chart plot для DsChartPlot — та же, что в packages/react/src/index.js (ChartPlot): шкала «круглых» делений, столбцы, линии, области, подписи осей, hover (перекрестие + тултип).
import { devWarn } from './nextMajor.js';
// @chart-core:begin
// Геометрия Chart plot — один текст на React и Vue (packages/vue/src/chart.js; tests/code/dom.mjs сверяет блоки). 08.12 (GOAL-7 Q2, E-484):
// шкала со знаком (линия нуля, столбцы и области — от нуля), пропуск (null / '' / NaN / ±Infinity) — не ноль: линия рвётся с точками на концах, под пропуском полоса,
// ноль — столбец 2 px, минус — «−» U+2212; Empty — только когда нет ни одной конечной точки. См. docs/LESSONS.md#l-116
const CHART_KIND = { bars: ['bar'], line: ['line'], area: ['area'], 'line-bars': ['line', 'bar'], 'multi-line': ['line'], 'dual-area': ['area', 'area'], 'stacked-bars': ['stack'] };
const CHART_SERIES_4_DASH = '6 3';
const CHART_FILL_TEXTURES = {
  4: 'M-2 2L2-2 M0 8L8 0 M6 10L10 6',
  6: 'M0 2H8 M0 6H8'
};
const chartNum = (v) => { if (v == null || v === '' || typeof v === 'boolean') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const chartMinus = (t) => String(t).replace(/^-/, '−');
// Number uses exponential notation for small ticks, including satoshi-sized BTC values (E-670).
const chartDecimalPlaces = (value) => {
  const [mantissa, exponent = '0'] = String(value).split('e');
  return Math.max(0, (mantissa.split('.')[1] || '').length - Number(exponent));
};
const chartTickValue = (step, index) => Number((step * index).toPrecision(14));
function chartScale(max, ticks = 4, fixed, min = 0) {
  // Своя шкала (ticks): деления — как заданы, но поле охватывает и данные вне шкалы — значение не прижимается к краю, тултип = геометрия (E-550)
  if (fixed && fixed.length) { const m = Math.max(Number(max) || 0, ...fixed); const lo = Math.min(0, Number(min) || 0, ...fixed); return { min: lo, max: m > lo ? m : lo + 1, ticks: fixed, fixed: true, outside: Number(max) > Math.max(...fixed) || Number(min) < Math.min(0, ...fixed), digits: Math.max(0, ...fixed.map(chartDecimalPlaces)) }; }
  const hi = Number(max) > 0 ? Number(max) : 0; const lo = Number(min) < 0 ? Number(min) : 0;
  const raw = Math.max(Number.MIN_VALUE, (hi - lo > 0 ? hi - lo : 1) / ticks); // нет данных — шкала 0…1
  const p = Math.max(Number.MIN_VALUE, Math.pow(10, Math.floor(Math.log10(raw))));
  const digitsOf = (step) => chartDecimalPlaces(chartTickValue(step, 1));
  if (!lo) {
    const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s / raw >= 1 - 1e-12) || 10 * p;
    return { min: 0, max: chartTickValue(step, ticks), ticks: Array.from({ length: ticks + 1 }, (_, i) => chartTickValue(step, i)), digits: digitsOf(step) };
  }
  // со знаком: шаг — «круглый», делений вверх и вниз вместе не больше ticks; ноль — всегда деление
  let step = 100 * p; let up = 0; let down = 0;
  for (const s of [1, 2, 2.5, 5, 10, 20, 25, 50, 100].map((k) => k * p)) { up = Math.ceil(hi / s - 1e-9); down = Math.ceil(-lo / s - 1e-9); if (up + down <= ticks) { step = s; break; } }
  up = Math.ceil(hi / step - 1e-9); down = Math.ceil(-lo / step - 1e-9);
  return { min: chartTickValue(step, -down), max: chartTickValue(step, up), ticks: Array.from({ length: up + down + 1 }, (_, i) => chartTickValue(step, i - down)), digits: digitsOf(step) };
}
// Две оси со знаком: ноль левой и правой — на одной высоте (делений вверх и вниз поровну у обеих шкал), иначе столбцы «растут из середины» без линии нуля (E-551).
function chartAlignZero(a, b) {
  if (!b || a.fixed || b.fixed || (a.min >= 0 && b.min >= 0)) return;
  const parts = (sc) => { const step = sc.ticks.length > 1 ? sc.ticks[1] - sc.ticks[0] : sc.max - sc.min || 1; return { step, up: Math.round(sc.max / step), down: Math.round(-sc.min / step) }; };
  const pa = parts(a); const pb = parts(b); const up = Math.max(pa.up, pb.up, 1); const down = Math.max(pa.down, pb.down);
  for (const [sc, p] of [[a, pa], [b, pb]]) { sc.min = chartTickValue(p.step, -down); sc.max = chartTickValue(p.step, up); sc.ticks = Array.from({ length: up + down + 1 }, (_, i) => chartTickValue(p.step, i - down)); }
}
// → { W, H, n, L, R, grid: [y], zero: y | null, gaps: [{ key, x, width }], marks: [{ tag, key, cls, attrs }], xl: [{ key, left, text }], left: [{ t, top, text }], right: [...], skeleton, empty, error, hoverAt(k) }
function chartModel({ type = 'bars', series = [], labels = [], xTicks = 6, yLeft, yRight, format, height = 200, state = 'default', dates, times, valueFormat, noDataText = 'Нет данных' }) {
  const W = 1000; const H = Number(height) || 200;
  const kinds = CHART_KIND[type] || CHART_KIND.bars;
  const n = Math.max(1, ...series.map((s) => (s.data || []).length), labels.length);
  const slot = W / n;
  const dual = type === 'line-bars' || type === 'dual-area';
  const stacked = type === 'stacked-bars';
  const kindOf = (i) => (stacked ? 'stack' : kinds[Math.min(i, kinds.length - 1)]);
  const axisOf = (i) => (dual && i === 1 ? 'right' : 'left');
  const colorOf = (i) => (dual && i === 1 ? 4 : i + 1);
  const nums = series.map((s) => (s.data || []).map(chartNum));
  const sums = (sign) => Array.from({ length: n }, (_, k) => nums.reduce((a, d) => a + (d[k] != null && d[k] * sign > 0 ? d[k] : 0), 0));
  const ofAxis = (axis) => nums.filter((_, i) => axisOf(i) === axis).flat().filter((v) => v != null);
  const maxOf = (axis) => Math.max(0, ...(stacked ? sums(1) : ofAxis(axis)));
  const minOf = (axis) => Math.min(0, ...(stacked ? sums(-1) : ofAxis(axis)));
  const L = chartScale(maxOf('left'), 4, yLeft && yLeft.ticks, minOf('left'));
  const R = dual ? chartScale(maxOf('right'), 4, yRight && yRight.ticks, minOf('right')) : null;
  chartAlignZero(L, R);
  if (L.outside || (R && R.outside)) devWarn('ChartPlot.ticks', 'данные выходят за свою шкалу (yLeft.ticks / yRight.ticks): поле расширено до данных, деления остались прежними — задайте шкалу, которая охватывает значения.');
  if (R && (L.fixed || R.fixed) && (L.min < 0 || R.min < 0) && Math.abs(L.max / (L.max - L.min) - R.max / (R.max - R.min)) > 1e-6) devWarn('ChartPlot.zero', 'ноль левой и правой оси на разной высоте: при своей шкале (ticks) и отрицательных значениях задайте обе шкалы с нулём на одной доле высоты.');
  const fmt = (v, axis, sc) => (format ? format(v, axis) : v === 0 ? '0' : chartMinus(sc.digits <= 100 ? v.toFixed(sc.digits) : v.toExponential()));
  const y = (v, sc) => Math.min(H, Math.max(0, ((sc.max - v) / (sc.max - sc.min)) * H));
  const x = (k) => (k + 0.5) * slot;
  const skeleton = state === 'skeleton';
  const error = state === 'error';
  const empty = !error && (state === 'empty' || (!skeleton && !nums.some((d) => d.some((v) => v != null))));
  const barKind = kinds[0] === 'bar' || kinds[0] === 'stack';
  const bars = series.map((s, i) => i).filter((i) => kindOf(i) === 'bar');
  const marks = [];
  const gapAt = new Set();
  // Skeleton: столбцы — «пила», линии и области — силуэт; составные — по базовому (Line + Bars как Line, 19.11), колонки осей и строка X сохраняют место
  if (skeleton) {
    if (barKind) { const m = n > 1 ? Math.min(n, 24) : 12; const w = W / m; for (let k = 0; k < m; k++) { const v = 0.35 + 0.25 * ((k % 4) / 3); marks.push({ tag: 'rect', key: 'k' + k, z: 0, cls: 'emcd-chart-plot__bone', attrs: { x: k * w + w * 0.3, y: H * (1 - v), width: w * 0.4, height: H * v } }); } }
    else marks.push({ tag: 'path', key: 'k', z: 0, cls: 'emcd-chart-plot__bone', attrs: { d: `M0 ${H * 0.55} C ${W * 0.2} ${H * 0.25}, ${W * 0.35} ${H * 0.75}, ${W * 0.55} ${H * 0.45} S ${W * 0.85} ${H * 0.3}, ${W} ${H * 0.5} L ${W} ${H} L 0 ${H} Z` } });
  } else if (!empty && !error) {
    const bw = slot * (stacked ? 0.5 : 0.45) / Math.max(1, bars.length);
    const up = new Array(n).fill(0); const down = new Array(n).fill(0);
    nums.forEach((d, i) => {
      const kind = kindOf(i); const sc = axisOf(i) === 'right' ? R : L; const y0 = y(0, sc);
      const seriesNumber = colorOf(i);
      const cls = `emcd-chart-plot__series emcd-chart-plot__series--${seriesNumber}`;
      const texture = CHART_FILL_TEXTURES[seriesNumber] ? seriesNumber : undefined;
      d.forEach((v, k) => { if (v == null) gapAt.add(k); });
      if (kind === 'bar') {
        const j = bars.indexOf(i);
        d.forEach((v, k) => {
          if (v == null) return;
          const yv = y(v, sc); const bx = x(k) - (bw * bars.length) / 2 + j * bw;
          if (v === 0) marks.push({ tag: 'rect', key: `b${i}-${k}`, z: 0, cls: cls + ' emcd-chart-plot__bar emcd-chart-plot__bar--zero', attrs: { x: bx, y: Math.min(H - 2, Math.max(0, y0 - (sc.min < 0 ? 1 : 2))), width: bw, height: 2 } });
          else marks.push({ tag: 'rect', key: `b${i}-${k}`, z: 0, cls: cls + ' emcd-chart-plot__bar', texture, attrs: { x: bx, y: Math.min(yv, y0), width: bw, height: Math.abs(yv - y0) } });
        });
      } else if (kind === 'stack') {
        d.forEach((v, k) => {
          if (v == null || v === 0) return;
          const acc = v > 0 ? up : down; const a = y(acc[k], sc); acc[k] += v; const b = y(acc[k], sc);
          marks.push({ tag: 'rect', key: `s${i}-${k}`, z: 0, cls: cls + ' emcd-chart-plot__bar', texture, attrs: { x: x(k) - bw / 2, y: Math.min(a, b), width: bw, height: Math.abs(a - b) } });
        });
      } else {
        // непрерывные участки между пропусками: линия не соединяет точки через пропуск и не интерполирует
        const runs = []; let run = null;
        d.forEach((v, k) => { if (v == null) { run = null; return; } if (!run) { run = []; runs.push(run); } run.push(k); });
        runs.forEach((ks, ri) => {
          const pts = ks.map((k) => `${x(k).toFixed(1)} ${y(d[k], sc).toFixed(1)}`);
          const a = ks[0]; const b = ks[ks.length - 1];
          if (kind === 'area' && ks.length > 1) marks.push({ tag: 'path', key: `a${i}-${ri}`, z: 0, cls: cls + ' emcd-chart-plot__area', texture, attrs: { d: `M${x(a).toFixed(1)} ${y0.toFixed(1)} L${pts.join(' L')} L${x(b).toFixed(1)} ${y0.toFixed(1)} Z` } });
          if (ks.length > 1) marks.push({
            tag: 'path', key: `l${i}-${ri}`, z: 1,
            cls: cls + ' emcd-chart-plot__line' + (i >= 4 ? ` emcd-chart-plot__line--dash-${i + 1}` : ''),
            attrs: { d: 'M' + pts.join(' L'), ...(seriesNumber === 4 ? { style: { strokeDasharray: CHART_SERIES_4_DASH } } : {}) }
          });
          // точки на концах участка у пропуска; одиночная точка между пропусками — только точка
          // ряд из одной точки — тоже точка: данные есть, поле не пустое (E-549)
          const ends = ks.length === 1 ? [a] : [a > 0 ? a : null, b < d.length - 1 ? b : null].filter((k) => k != null);
          ends.forEach((k) => marks.push({ tag: 'path', key: `p${i}-${k}`, z: 2, cls: cls + ' emcd-chart-plot__dot', attrs: { d: `M${x(k).toFixed(1)} ${y(d[k], sc).toFixed(1)}h0.01` } }));
        });
      }
    });
  }
  marks.sort((a, b) => a.z - b.z); // линии — поверх столбцов и областей, точки разрыва — поверх линий
  const gaps = [...gapAt].sort((a, b) => a - b).map((k) => ({ key: k, x: k * slot, width: slot }));
  const filled = labels.map((t, k) => (t != null && t !== '' ? k : -1)).filter((k) => k >= 0);
  const step = Math.max(1, Math.ceil(filled.length / Math.max(1, xTicks)));
  const xl = filled.filter((_, j) => j % step === 0).map((k) => ({ key: k, left: ((k + 0.5) / n) * 100 + '%', text: labels[k] }));
  const bare = skeleton || empty || error;
  const ticks = (sc, side) => (bare ? [] : sc.ticks.map((t) => ({ t, top: ((sc.max - t) / (sc.max - sc.min)) * 100 + '%', text: fmt(t, side, sc) })));
  const grid = skeleton && !barKind ? [] : L.ticks.map((t) => y(t, L));
  const zero = !bare && (L.min < 0 || (R && R.min < 0 && !R.fixed && !L.fixed)) ? y(0, L) : null;
  // Hover: точка k → Chart crosshair (линии — точки серий, столбцы — полоса) + строки Chart tooltip + текст для aria-live. Пропуск — строка «—» + «Нет данных», точки перекрестия нет
  const band = barKind;
  const name = (s, i) => s.name ?? `Серия ${i + 1}`;
  const value = (s, i, v) => (s.format ? s.format(v) : valueFormat ? valueFormat(v, i) : `${chartMinus(v)}${s.unit ? ' ' + s.unit : ''}`);
  const hoverAt = (k) => {
    const hx = ((k + 0.5) / n) * 100;
    const points = band ? [] : series.map((s, i) => i).filter((i) => kindOf(i) === 'line' || kindOf(i) === 'area').filter((i) => nums[i][k] != null)
      .map((i) => ({ series: colorOf(i), y: (y(nums[i][k], axisOf(i) === 'right' ? R : L) / H) * 100 }));
    const rows = series.map((s, i) => { const v = nums[i][k]; return v == null ? { label: name(s, i), value: '—', noData: true, noDataText, series: colorOf(i), marker: s.marker } : { label: name(s, i), value: value(s, i, (s.data || [])[k]), series: colorOf(i), marker: s.marker }; });
    const date = dates ? dates[k] : labels[k];
    const time = times ? times[k] : undefined;
    const summary = [date, time, ...rows.map((r) => `${r.label} ${r.noData ? String(noDataText).toLowerCase() : r.value}`)].filter((t) => t != null && t !== '').join(', ');
    return { x: hx, target: band ? 'bar' : 'line', band: (band ? 70 : 0) / n, points, rows, date, time, summary };
  };
  return { W, H, n, L, R, grid, zero, gaps: bare ? [] : gaps, marks, xl: bare ? [] : xl, left: ticks(L, 'left'), right: R ? ticks(R, 'right') : [], skeleton, empty, error, hoverAt };
}

// E-639: thin X labels by their actual rendered bounds, preserving the point/tooltip data.
function observeChartLabels(root) {
  const row = root && root.querySelector('.emcd-chart-plot__x-row');
  if (!row) return () => {};
  const layout = () => {
    const bounds = row.getBoundingClientRect();
    if (!bounds.width) return;
    let edge = bounds.left - 4;
    for (const el of row.children) {
      const box = el.getBoundingClientRect();
      const show = box.left >= edge + 4 && box.left >= bounds.left - 1 && box.right <= bounds.right + 1;
      el.style.visibility = show ? '' : 'hidden';
      if (show) edge = box.right;
    }
  };
  layout();
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layout) : null;
  observer?.observe(row);
  // Font loading can change glyph widths without changing the row width.
  const fonts = row.ownerDocument.fonts;
  fonts?.addEventListener?.('loadingdone', layout);
  return () => { observer?.disconnect(); fonts?.removeEventListener?.('loadingdone', layout); };
}

// Keep the selected point and its tooltip together when the plot meets a viewport edge.
function trackChartTooltip(box, tip, xPct, yPct) {
  const doc = box?.ownerDocument;
  const view = doc?.defaultView;
  if (!tip || !view || !doc.documentElement.clientWidth) return () => {};
  const inset = 8;
  const gap = 12;
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const place = () => {
    const rect = box.getBoundingClientRect();
    const bw = box.clientWidth;
    const bh = box.clientHeight;
    const vw = doc.documentElement.clientWidth;
    const vh = doc.documentElement.clientHeight;
    if (!bw || !bh || rect.right <= 0 || rect.left >= vw || rect.bottom <= 0 || rect.top >= vh) {
      tip.style.visibility = 'hidden';
      return;
    }
    const scaleX = rect.width / bw;
    const scaleY = rect.height / bh;
    const leftEdge = (inset - rect.left) / scaleX;
    const rightEdge = (vw - inset - rect.left) / scaleX;
    const topEdge = (inset - rect.top) / scaleY;
    const bottomEdge = (vh - inset - rect.top) / scaleY;
    tip.style.maxWidth = `min(var(--size-tooltip-max, 320px), ${rightEdge - leftEdge}px)`;

    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const plotLeft = Math.max(0, leftEdge);
    const plotRight = Math.min(bw, rightEdge);
    const minLeft = plotRight - plotLeft >= tw ? plotLeft : leftEdge;
    const maxLeft = (plotRight - plotLeft >= tw ? plotRight : rightEdge) - tw;
    const point = xPct * bw / 100;
    const right = point + gap;
    const left = point - gap - tw;
    const x = right >= minLeft && right <= maxLeft ? right
      : left >= minLeft && left <= maxLeft ? left
      : clamp(point - tw / 2, minLeft, maxLeft);

    const covers = x < point + gap && x + tw > point - gap;
    const preferredTop = covers && yPct != null && yPct < 50 ? Math.max(0, bh - th) : 0;
    tip.style.left = `${x}px`;
    tip.style.top = `${clamp(preferredTop, topEdge, bottomEdge - th)}px`;
    tip.style.visibility = 'visible';
  };
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(place) : null;
  place();
  observer?.observe(box);
  observer?.observe(tip);
  view.addEventListener('resize', place);
  view.addEventListener('scroll', place, true);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', place);
    view.removeEventListener('scroll', place, true);
  };
}
// @chart-core:end

export { CHART_FILL_TEXTURES, CHART_SERIES_4_DASH, chartNum, chartScale, chartModel, observeChartLabels, trackChartTooltip };

// Chart gauge (02.12) — та же геометрия, что ChartGauge в packages/react/src/index.js: доли дуги (≥ 8 %), дуга через верх (f: 0 — слева, 1 — справа)
export function gaugeShares(counts, min = 0.08) {
  const total = counts.reduce((a, c) => a + c, 0);
  if (!total) return counts.map(() => 0);
  let sh = counts.map((c) => (c > 0 ? c / total : 0));
  for (let k = 0; k < 4; k++) {
    const small = sh.map((x) => x > 0 && x < min); const fixed = small.filter(Boolean).length * min;
    const rest = sh.reduce((a, x, i) => a + (small[i] ? 0 : x), 0);
    sh = sh.map((x, i) => (x <= 0 ? 0 : small[i] ? min : (x / rest) * (1 - fixed)));
  }
  return sh;
}
const arcPt = (cx, cy, r, f) => { const a = Math.PI * (1 - f); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
export const arcPath = (cx, cy, r, f0, f1) => { const [x0, y0] = arcPt(cx, cy, r, f0); const [x1, y1] = arcPt(cx, cy, r, f1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
export function gaugeArcs(segments, empty) {
  const counts = segments.map((sg) => (empty ? 0 : Math.max(0, Number(sg.count) || 0)));
  const live = segments.map((sg, i) => [sg, i]).filter(([, i]) => counts[i] > 0);
  const GAP = 10 / 180; const avail = 1 - GAP * Math.max(0, live.length - 1);
  const shares = gaugeShares(live.map(([, i]) => counts[i]));
  let f = 0;
  return { counts, arcs: live.map(([sg, i], j) => { const f0 = f; const f1 = f + shares[j] * avail; f = f1 + GAP; return { key: i, tone: sg.tone || 'neutral', d: arcPath(153, 153, 137, f0, f1) }; }) };
}
