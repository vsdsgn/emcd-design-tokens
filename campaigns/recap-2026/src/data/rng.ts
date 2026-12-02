// Deterministic helpers: same inputs → same output (sculptures, fixtures, fingerprints).
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a 32-bit hash of a string → seed. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

export const DAY = 86400000;
export const toDate = (iso: string) => new Date(iso + 'T00:00:00Z');
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (isoDate: string, n: number) => iso(new Date(toDate(isoDate).getTime() + n * DAY));
export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / DAY);

export function yearDays(year: number): string[] {
  const out: string[] = [];
  let d = `${year}-01-01`;
  while (d.startsWith(String(year))) { out.push(d); d = addDays(d, 1); }
  return out;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (m: number) => MONTHS[m];
export function fmtDate(isoDate: string, withYear = true) {
  const d = toDate(isoDate);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}${withYear ? ', ' + d.getUTCFullYear() : ''}`;
}

/** Smooth 1D value noise for natural-looking daily series. */
export function smoothNoise(rand: () => number, n: number, octaves = 3) {
  const out = new Float32Array(n);
  for (let o = 0; o < octaves; o++) {
    const step = Math.max(2, Math.floor(n / (6 * 2 ** o)));
    const knots = Array.from({ length: Math.ceil(n / step) + 2 }, () => rand() * 2 - 1);
    for (let i = 0; i < n; i++) {
      const k = i / step, k0 = Math.floor(k), f = k - k0, s = f * f * (3 - 2 * f);
      out[i] += (knots[k0] * (1 - s) + knots[k0 + 1] * s) / 2 ** o;
    }
  }
  return out;
}
