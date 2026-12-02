// Formations: pure, deterministic functions that place the SAME digital matter
// (365 days × K particles, plus 365 day-modules) into a shape for each scene.
// One matter, continuously transformed: Particle → Computation → Accumulation →
// Structure → Activity Landscape → Mining Fingerprint → Sculpture → Poster.
import type { Insight } from '../engine/personalization';
import { mulberry32, toDate } from '../data/rng';
import { publicFingerprint } from '../data/derive';
import { LOGO_POINTS } from './logo';

export type FormationId = 'pedestal' | 'machine' | 'cloud' | 'logo' | 'journey' | 'accumulate' | 'structure' | 'calendar' | 'landscape' | 'highlight' | 'fingerprint' | 'sculpture' | 'horizon' | 'seed';
export type CalendarLayout = 'auto' | 'year' | 'halves' | 'months';

export interface Palette {
  levels: [string, string, string, string, string]; // inactive, l1..l4
  missing: string; outside: string; accent: string; highlight: string; dust: string;
}

export interface FormationCtx {
  insight: Insight;
  K: number;                // particles per day
  aspect: number;
  layout: CalendarLayout;
  depth: number;            // extrusion multiplier
  publicMode: boolean;      // privacy-safe abstractions (no daily data)
  palette: Palette;
  sculptPoints?: Float32Array | null; // surface samples supplied by the sculpture layer
}

export interface Formation {
  pos: Float32Array; col: Float32Array; size: Float32Array;
  mod: { pos: Float32Array; dim: Float32Array; col: Float32Array }; // modules: xyz, (w,h,d), rgb
  frame: { center: [number, number, number]; size: [number, number]; dir: [number, number, number] };
  highlightDay: number;     // -1 none
}

const DAYS = 365;
const JAN1_WD = (toDate('2026-01-01').getUTCDay() + 6) % 7; // Monday = 0 → Thursday = 3

export function hex(c: string): [number, number, number] {
  const n = parseInt(c.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function cellOf(day: number, layout: Exclude<CalendarLayout, 'auto'>): [number, number] {
  const wd = (JAN1_WD + day) % 7;
  const week = Math.floor((JAN1_WD + day) / 7);
  if (layout === 'year') return [week - 26.5, wd - 3];
  if (layout === 'halves') { const h = week < 27 ? 0 : 1; return [week - h * 27 - 13, wd - 3 + (h ? 4.6 : -4.6)]; }
  const d = toDate('2026-01-01'); d.setUTCDate(d.getUTCDate() + day);
  const m = d.getUTCMonth();
  const first = new Date(Date.UTC(2026, m, 1));
  const firstIdx = Math.round((first.getTime() - toDate('2026-01-01').getTime()) / 86400000);
  const wm = Math.floor((JAN1_WD + day) / 7) - Math.floor((JAN1_WD + firstIdx) / 7);
  const cols = 4, bx = (m % cols) * 8 - 12 - 2.5, bz = Math.floor(m / cols) * 9 - 9;
  return [bx + wm, bz + wd - 3];
}

export function resolveLayout(l: CalendarLayout, aspect: number): Exclude<CalendarLayout, 'auto'> {
  if (l !== 'auto') return l;
  return aspect < 0.75 ? 'months' : aspect < 1.25 ? 'halves' : 'year';
}

export function build(id: FormationId, ctx: FormationCtx): Formation {
  const { insight, K } = ctx;
  const N = DAYS * K;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
  const mpos = new Float32Array(DAYS * 3), mdim = new Float32Array(DAYS * 3), mcol = new Float32Array(DAYS * 3);
  const r = mulberry32(hashId(id) ^ insight.d.fixture.seed);
  const a = insight.d.algos[insight.d.primary];
  const states = a?.states, norm = a?.norm, levels = a?.levels;
  const P = ctx.palette;
  const lv = P.levels.map(hex), cMissing = hex(P.missing), cOutside = hex(P.outside), cAccent = hex(P.accent), cHi = hex(P.highlight), cDust = hex(P.dust);
  const dayColor = (d: number): [number, number, number] => {
    if (!states) return cDust;
    const s = states[d];
    if (s === 'active') return lv[levels![d]] ?? lv[1];
    if (s === 'inactive') return lv[0];
    if (s === 'missing') return cMissing;
    return cOutside;
  };
  const vis = (d: number) => !!states && states[d] !== 'outside';
  const setP = (i: number, x: number, y: number, z: number, c: [number, number, number], s: number) => {
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; size[i] = s;
  };
  const setM = (d: number, x: number, y: number, z: number, w: number, h: number, dd: number, c: [number, number, number]) => {
    mpos[d * 3] = x; mpos[d * 3 + 1] = y; mpos[d * 3 + 2] = z; mdim[d * 3] = w; mdim[d * 3 + 1] = h; mdim[d * 3 + 2] = dd; mcol[d * 3] = c[0]; mcol[d * 3 + 1] = c[1]; mcol[d * 3 + 2] = c[2];
  };
  let frame: Formation['frame'] = { center: [0, 0, 0], size: [40, 30], dir: [0, 0.25, 1] };
  let highlightDay = -1;
  const layout = resolveLayout(ctx.layout, ctx.aspect);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;

  switch (id) {
    case 'cloud': case 'seed': {
      const R = id === 'seed' ? 2.2 : 16;
      for (let i = 0; i < N; i++) {
        const u = r() * 2 - 1, t = r() * Math.PI * 2, rr = R * Math.cbrt(r()) * (id === 'seed' ? 1 : 0.6 + 0.4 * r());
        const s = Math.sqrt(1 - u * u);
        setP(i, rr * s * Math.cos(t), rr * u * 0.7, rr * s * Math.sin(t), mixc(cDust, lv[2], r() * 0.6), 0.05 + r() * 0.06);
      }
      for (let d = 0; d < DAYS; d++) { const t = (d / DAYS) * Math.PI * 2; setM(d, Math.cos(t) * 40, -30, Math.sin(t) * 40, 0.01, 0.01, 0.01, cDust); }
      frame = { center: [0, 0, 0], size: [26, 22], dir: [0, 0.15, 1] };
      break;
    }
    case 'logo': {
      const pts = LOGO_POINTS; const S = 16;
      for (let i = 0; i < N; i++) {
        const p = pts[Math.floor(r() * pts.length)];
        setP(i, (p[0] - 0.5) * S + gauss() * 0.06, -(p[1] - 0.5) * S + gauss() * 0.06, gauss() * 0.35, mixc(lv[4], [1, 1, 1], r() * 0.5), 0.05 + r() * 0.05);
      }
      for (let d = 0; d < DAYS; d++) { const p = pts[Math.floor((d * 7919) % pts.length)]; setM(d, (p[0] - 0.5) * S, -(p[1] - 0.5) * S - 0.2, 0, 0.42, 0.42, 0.42, lv[3]); }
      frame = { center: [0, 0, 0], size: [19, 17], dir: [0, 0, 1] };
      break;
    }
    case 'journey': {
      // the year as a thread drawn left → right, slight helix; earlier years arrive from depth
      const portrait = ctx.aspect < 0.8;
      const L = portrait ? 30 : 46;
      for (let d = 0; d < DAYS; d++) {
        const t = d / (DAYS - 1), ang = t * Math.PI * 4;
        // portrait: the year coils downward like a thread on a spool (Jan at top)
        const coil = portrait ? { x: Math.cos(t * Math.PI * 6) * 6, y: (0.5 - t) * L, z: Math.sin(t * Math.PI * 6) * 6 } : null;
        const x = coil ? coil.x : (t - 0.5) * L;
        const c = dayColor(d), on = vis(d);
        const lvl = states?.[d] === 'active' ? levels![d] : 0;
        for (let k = 0; k < K; k++) {
          const i = d * K + k, kk = k / K;
          const rad = 0.25 + (states?.[d] === 'active' ? norm![d] * 1.6 : 0.1);
          const th = ang + kk * Math.PI * 2;
          if (!on) { setP(i, x - L * 0.6 - r() * 30, gauss() * 2, -20 - r() * 40, cDust, r() < 0.15 ? 0.04 : 0); continue; }
          const miss = states![d] === 'missing';
          const px = x + gauss() * 0.06, py = Math.sin(th) * rad * (miss ? 1.2 : 1), pz = Math.cos(th) * rad;
          if (coil) setP(i, coil.x + px - x, coil.y + py, coil.z + pz, c, miss ? 0.035 : 0.05 + lvl * 0.012);
          else setP(i, px, py, pz, c, miss ? 0.035 : 0.05 + lvl * 0.012);
        }
        if (coil) setM(d, coil.x * 1.25, coil.y, coil.z * 1.25, 0.12, on ? 0.1 + (norm?.[d] ?? 0) * 1.2 : 0.001, 0.12, c);
        else setM(d, x, -1.5, 0, 0.1, on ? 0.1 + (norm?.[d] ?? 0) * 2 : 0.001, 0.1, c);
      }
      frame = portrait ? { center: [0, 0, 0], size: [16, L + 2], dir: [0.2, 0.3, 1] } : { center: [0, 0, 0], size: [L + 4, 12], dir: [0.15, 0.25, 1] };
      break;
    }
    case 'accumulate': {
      // rewards: digital matter settles into monthly strata of each coin's vessel (heights ∝ share of the year's accrual)
      const rw = insight.d.rewards.slice(0, 3);
      const nC = Math.max(1, rw.length);
      const W = 7, gap = 3.2;
      const offs = (ci: number) => (ci - (nC - 1) / 2) * (W + gap);
      const cum = rw.map(c => { const tot = c.monthly.reduce((s, v) => s + v, 0) || 1; let acc = 0; return c.monthly.map(v => { const s = acc; acc += v / tot; return [s, acc]; }); });
      const H = 14;
      for (let d = 0; d < DAYS; d++) {
        const m = toDate(insight.d.days[d]).getUTCMonth();
        for (let k = 0; k < K; k++) {
          const i = d * K + k, ci = k % nC; const band = cum[ci]?.[m];
          const on = vis(d) || (insight.d.fixture.rewards_without_telemetry && states?.[d] === 'missing');
          if (!band || !on || band[1] - band[0] < 1e-6) { setP(i, offs(ci) + gauss() * 2, -H / 2 - 0.5 - r() * 0.6, gauss() * 2, cDust, r() < 0.2 ? 0.03 : 0); continue; }
          const y = -H / 2 + (band[0] + r() * (band[1] - band[0])) * H;
          const rr = Math.sqrt(r()) * W / 2, th = r() * Math.PI * 2;
          const c = mixc(lv[1 + (m % 4)], lv[4], (band[1]) * 0.6);
          setP(i, offs(ci) + Math.cos(th) * rr, y, Math.sin(th) * rr * 0.6, c, 0.05 + r() * 0.03);
        }
        // modules: one coin per day, 12 monthly stacks in an arc; coin thickness ∝ that day's accrual (primary coin)
        const r0 = rw[0];
        if (r0) {
          const maxM = Math.max(1e-12, ...r0.monthly), v = r0.daily[d];
          let below = 0; for (let j = d - 1; j >= 0 && toDate(insight.d.days[j]).getUTCMonth() === m; j--) below += r0.daily[j];
          const SH = 9, th2 = (v / maxM) * SH, y = -H / 2 + (below / maxM) * SH;
          const best = m === r0.bestMonth;
          setM(d, (m - 5.5) * 2.25, y, -Math.abs(m - 5.5) * 0.45 - 3, 1.85, Math.max(0.001, th2 * 0.94), 1.85, best ? hex(P.accent) : [0.16, 0.16, 0.17]);
        } else setM(d, 0, -H, 0, 0.001, 0.001, 0.001, cDust);
      }
      frame = { center: [0, 0, -1], size: [Math.max(nC * (W + gap), 28), H + 4], dir: [0.25, 0.22, 1] };
      break;
    }
    case 'structure': {
      // scale: weekly towers — each day is a floor; tower height = weekly average hashrate (same algorithm only)
      const wk = a?.weekly ?? [];
      const max = Math.max(1e-6, ...wk.map(v => v ?? 0));
      const H = 16, sp = 0.9;
      let peakW = -1; if (a?.peak) peakW = Math.floor(insight.d.days.indexOf(a.peak.date) / 7);
      for (let d = 0; d < DAYS; d++) {
        const w = Math.floor(d / 7), f = d % 7, x = (w - 26) * sp;
        const h = ((wk[w] ?? 0) / max) * H;
        const on = vis(d) && h > 0;
        const c = w === peakW ? cAccent : mixc(lv[2], lv[4], h / H);
        for (let k = 0; k < K; k++) {
          const i = d * K + k;
          if (!on) { setP(i, x + gauss() * 0.2, -H / 2 - 0.3, gauss() * 0.2, cDust, r() < 0.3 ? 0.03 : 0); continue; }
          const y0 = -H / 2 + (f / 7) * h, y1 = -H / 2 + ((f + 1) / 7) * h;
          setP(i, x + (r() - 0.5) * 0.55, y0 + r() * (y1 - y0), (r() - 0.5) * 0.55, c, 0.045 + r() * 0.02);
        }
        setM(d, x, -H / 2 + (f / 7) * h, 0, 0.7, on ? Math.max(0.01, h / 7 - 0.06) : 0.001, 0.7, c);
      }
      highlightDay = a?.peak ? insight.d.days.indexOf(a.peak.date) : -1;
      frame = ctx.aspect < 0.8 ? { center: [0, 0, 0], size: [22, H + 9], dir: [1, 0.3, 0.5] } : { center: [0, 0, 0], size: [53 * sp + 2, H + 3], dir: [0.35, 0.18, 1] };
      break;
    }
    case 'calendar': case 'landscape': case 'highlight': {
      const extrude = id !== 'calendar';
      const g = Math.max(1, Math.round(Math.sqrt(K)));
      const Hm = 4.8 * ctx.depth;
      for (let d = 0; d < DAYS; d++) {
        const [cx, cz] = cellOf(d, layout);
        const s = states?.[d] ?? 'outside';
        const n = s === 'active' ? norm![d] : 0;
        const h = extrude ? (s === 'active' ? 0.15 + n * Hm : s === 'inactive' ? 0.06 : 0.02) : 0;
        const c = dayColor(d);
        for (let k = 0; k < K; k++) {
          const i = d * K + k;
          const gx = (k % g) / Math.max(1, g - 1) - 0.5, gz = (Math.floor(k / g) % g) / Math.max(1, g - 1) - 0.5;
          if (s === 'outside') { setP(i, cx, 0, cz, cOutside, k === 0 ? 0.08 : 0); continue; }
          if (s === 'missing') { // hollow outline: missing is NOT zero
            const t = k / K * 4, side = Math.floor(t), u = t - side - 0.5;
            const px = side === 0 ? u : side === 1 ? 0.5 : side === 2 ? -u : -0.5, pz = side === 0 ? -0.5 : side === 1 ? u : side === 2 ? 0.5 : -u;
            setP(i, cx + px * 0.78, 0.02, cz + pz * 0.78, cMissing, 0.05); continue;
          }
          if (s === 'inactive') { setP(i, cx + gx * 0.3, 0.01, cz + gz * 0.3, c, k < 4 ? 0.07 : 0); continue; }
          const y = extrude ? (k / K) * h : 0.02;
          setP(i, cx + gx * 0.72, y, cz + gz * 0.72, extrude ? mixc(c, cHi, (k / K) * n * 0.35) : c, extrude ? 0.085 : (0.85 / g) * 1.45);
        }
        setM(d, cx, 0, cz, 0.86, extrude ? h : 0.06, 0.86, s === 'missing' ? cMissing : c);
      }
      if (id === 'highlight') highlightDay = insight.best?.dayIndex ?? -1;
      const lw = layout === 'year' ? 55 : layout === 'halves' ? 29 : 33;
      const lh = layout === 'year' ? 9 : layout === 'halves' ? 19 : 28;
      frame = extrude
        ? { center: [0, Hm * 0.2, 0], size: [lw * 1.05, Math.max(lh * 0.85, Hm + 5)], dir: [0.55, 0.8, 1] }
        : { center: [0, 0, 0], size: [lw, lh], dir: [0, 1, 0.0001] };
      break;
    }
    case 'fingerprint': {
      // concentric whorl: angle = time, ring = sub-particle, radial displacement = intensity.
      // public mode uses 12 quantized monthly aggregates + seeded noise → cannot be decoded into dates.
      const fp = publicFingerprint(insight.d);
      const rs = mulberry32(fp.seed);
      const phase = Array.from({ length: 6 }, () => rs() * Math.PI * 2);
      const intensityAt = (t: number, d: number) => {
        if (ctx.publicMode || !norm) { const m = t * 12, m0 = Math.floor(m) % 12, m1 = (m0 + 1) % 12, f = m - Math.floor(m); return fp.months[m0] * (1 - f) + fp.months[m1] * f; }
        return states![d] === 'active' ? norm[d] : states![d] === 'missing' ? 0.5 : 0;
      };
      const rings = Math.min(K, 24);
      for (let d = 0; d < DAYS; d++) {
        const t = d / DAYS, th = t * Math.PI * 2 - Math.PI / 2;
        for (let k = 0; k < K; k++) {
          const i = d * K + k, ring = k % rings;
          const v = intensityAt(t, d);
          const wob = Math.sin(th * (3 + (ring % 3)) + phase[ring % 6]) * 0.35 + Math.sin(th * 7 + phase[(ring + 2) % 6]) * 0.15;
          const R = 2.2 + ring * 0.42 + v * 1.1 * (0.4 + ring / rings) + wob * (0.3 + ring / rings * 0.6);
          const off = !ctx.publicMode && states && states[d] === 'outside';
          const c = ctx.publicMode ? mixc(lv[2], lv[4], v) : dayColor(d);
          setP(i, Math.cos(th) * R, Math.sin(th) * R, (r() - 0.5) * 0.25, off ? cOutside : c, off ? 0.02 : 0.045 + v * 0.03);
        }
        const R2 = 13.2 + intensityAt(t, d) * 2.2;
        setM(d, Math.cos(th) * R2, Math.sin(th) * R2 - 0.2, 0, 0.18, 0.1 + intensityAt(t, d) * 0.6, 0.18, mixc(lv[1], lv[4], intensityAt(t, d)));
      }
      frame = { center: [0, 0, 0], size: [30, 30], dir: [0, 0, 1] };
      break;
    }
    case 'sculpture': {
      const sp = ctx.sculptPoints;
      for (let i = 0; i < N; i++) {
        const d = Math.floor(i / K);
        if (sp && sp.length >= 3) {
          const j = (i * 2654435761 >>> 0) % (sp.length / 3);
          const halo = i % 5 === 0 ? 1.12 + r() * 0.5 : 1.002;
          setP(i, sp[j * 3] * halo, sp[j * 3 + 1] * halo, sp[j * 3 + 2] * halo, mixc(dayColor(d), [1, 1, 1], 0.35), i % 5 === 0 ? 0.025 : 0.035);
        } else { const t = r() * Math.PI * 2, u = r() * 2 - 1, s = Math.sqrt(1 - u * u); setP(i, 5 * s * Math.cos(t), 5 * u, 5 * s * Math.sin(t), dayColor(d), 0.04); }
      }
      // modules become a quiet plinth ring under the sculpture
      for (let d = 0; d < DAYS; d++) { const th = (d / DAYS) * Math.PI * 2; const v = norm?.[d] ?? 0; setM(d, Math.cos(th) * 8.2, -6.6, Math.sin(th) * 8.2, 0.2, 0.05 + v * 0.5, 0.2, mixc(lv[0], lv[3], v)); }
      frame = { center: [0, 0, 0], size: [16, 16], dir: [0.3, 0.15, 1] };
      break;
    }
    case 'pedestal': {
      // a black plinth with an extruded number (hero layer); matter becomes a slow orbit of dust coloured by day
      for (let i = 0; i < N; i++) {
        const d = Math.floor(i / K), th = (d / DAYS) * Math.PI * 2 + r() * 0.02, R = 10 + r() * 3.5 + (norm?.[d] ?? 0) * 1.5;
        setP(i, Math.cos(th) * R, -1 + r() * 7, Math.sin(th) * R * 0.75, vis(d) ? mixc(dayColor(d), [1, 1, 1], 0.2) : cDust, vis(d) ? 0.03 + r() * 0.03 : (r() < 0.2 ? 0.02 : 0));
      }
      for (let d = 0; d < DAYS; d++) setM(d, 0, -1, 0, 0.001, 0.001, 0.001, cDust);
      frame = { center: [0, 1.6, 0], size: [17, 12], dir: [0.38, 0.2, 1] };
      break;
    }
    case 'machine': {
      // the ASIC (hero layer) breathes the year out of its fan: day order = distance travelled
      for (let i = 0; i < N; i++) {
        const d = Math.floor(i / K), t = d / DAYS, a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 1.15;
        const spread = 1 + t * 5.5, z = 3.4 + t * 34 + r() * 0.6;
        const tw = t * 9;
        const x = Math.cos(a + tw) * rr * spread, y = Math.sin(a + tw) * rr * spread * 0.8;
        setP(i, x, y, z, vis(d) ? dayColor(d) : cDust, vis(d) ? 0.04 + (levels?.[d] ?? 0) * 0.01 : (r() < 0.15 ? 0.02 : 0));
      }
      for (let d = 0; d < DAYS; d++) setM(d, 0, 0, 0, 0.001, 0.001, 0.001, cDust);
      frame = { center: [0, 0.4, 1], size: [9, 7.5], dir: [0.85, 0.28, 1] };
      break;
    }
    case 'horizon': {
      // next chapter: the matter streams forward; 2027 is open space, modules form steps still to be built
      for (let i = 0; i < N; i++) {
        const lane = (i % 9) - 4, t = r();
        const z = -t * 140 + 10, x = lane * 1.6 + gauss() * 0.3 + Math.sin(t * 9 + lane) * 0.6, y = -3 + gauss() * 0.4 + Math.cos(t * 7 + lane) * 0.4;
        setP(i, x, y, z, mixc(lv[4], cDust, t), 0.05 * (1 - t * 0.6));
      }
      for (let d = 0; d < DAYS; d++) {
        const step = Math.floor(d / 14), j = d % 14;
        const built = step < 2;
        setM(d, (j % 7 - 3) * 1.05, -4 + step * 0.9, -step * 2.2 - Math.floor(j / 7) * 1.05 + 4, 1, built ? 0.9 : 0.04, 1, built ? lv[3] : lv[0]);
      }
      frame = { center: [0, 0, -6], size: [18, 16], dir: [0, 0.35, 1] };
      break;
    }
  }
  return { pos, col, size, mod: { pos: mpos, dim: mdim, col: mcol }, frame, highlightDay };
}

function hashId(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function mixc(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
