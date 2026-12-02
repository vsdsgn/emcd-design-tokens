// Motion Engine — easing set (DS tokens + campaign curves) and a tiny tween helper.
import type { Easing } from '../creative/concepts';

export const EASINGS: Record<Easing, string> = {
  standard: 'cubic-bezier(0.2, 0, 0, 1)',   // DS --easing-standard
  out: 'cubic-bezier(0, 0, 0.58, 1)',       // DS --easing-out
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
  back: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  linear: 'linear',
};

export function ease(kind: Easing, t: number): number {
  t = Math.max(0, Math.min(1, t));
  switch (kind) {
    case 'standard': return bezier(0.2, 0, 0, 1, t);
    case 'out': return bezier(0, 0, 0.58, 1, t);
    case 'inOut': return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'expo': return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    case 'back': { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
    default: return t;
  }
}

function bezier(x1: number, y1: number, x2: number, y2: number, x: number) {
  // Newton-Raphson on the x curve, then evaluate y
  let t = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
    const dx = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
    if (Math.abs(dx) < 1e-6) break; t -= cx / dx; t = Math.max(0, Math.min(1, t));
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
}

/** Motion spec per effect (documentation surfaced in the studio). */
export const MOTION_SPEC = [
  { effect: 'Matter morph (all scenes)', trigger: 'Scene enter / phase time', duration: 'Motion › Duration (default 2.2 s)', easing: 'Motion › Easing', camera: 'Fit-to-frame + choreography', material: 'Particles (shader), modules (PBR)', interrupt: 'Snapshot of current blend → new target, no jump', fallback: 'Reduced motion: 0.35 s fade, no noise; no WebGL: DOM-only story' },
  { effect: 'Burst transition (B)', trigger: 'Scene change', duration: '= morph', easing: 'smoothstep per particle + random stagger', camera: 'Orbit ±12°', material: 'Additive glow + bloom', interrupt: 'Same as morph', fallback: 'Morph without burst' },
  { effect: 'Sweep fill (A, D, calendar)', trigger: 'Scene change', duration: '= morph', easing: 'Ordered by date → the year fills Jan → Dec', camera: 'Dolly-in 12%', material: 'Anodised modules, contact shadow', interrupt: 'Same', fallback: 'Instant grid' },
  { effect: 'Calendar → Landscape', trigger: 'Consistency phase 2 (4.2 s) or toggle', duration: '= morph', easing: 'Motion › Easing', camera: 'Top-down → 3/4 view', material: 'Height = own p95-normalized hashrate', interrupt: 'Toggle back anytime', fallback: 'Flat SVG calendar (accessible table)' },
  { effect: 'Best moment highlight', trigger: 'Morph 60% complete', duration: '1.2 s', easing: 'exp smoothing', camera: 'Landscape view', material: 'Accent emissive on the record day', interrupt: 'Fades on exit', fallback: 'Static accent' },
  { effect: 'DNA reveal', trigger: 'Fingerprint (0 s) → sculpture (2–2.8 s)', duration: '= morph + sculpture fade', easing: 'Motion › Easing', camera: 'Portrait framing, archetype motion', material: 'Physical (metal/glass), violet rim light', interrupt: 'Sculpture fades out on exit', fallback: 'Static poster image' },
  { effect: 'Count-up numbers', trigger: 'Copy enter', duration: '1.2 s', easing: 'DS standard', camera: '—', material: 'Tabular numerals', interrupt: 'Jumps to final value; skip button', fallback: 'Final value, no count' },
];
