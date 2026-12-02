// Share Engine — poster composition (2D canvas), privacy filter, MOCK public links.
import type { Insight } from './personalization';
import { ARCHETYPES } from './personalization';
import type { ShareSettings } from '../studio/config';
import type { Concept } from '../creative/concepts';
import { WORDMARK_PATHS } from '../creative/logo';
import { publicFingerprint } from '../data/derive';
import { cellOf } from '../creative/formations';
import { fmtDate } from '../data/rng';

export const FORMATS = { stories: { w: 1080, h: 1920, safeTop: 250, safeBottom: 340, label: 'Stories 9:16' }, feed: { w: 1080, h: 1350, safeTop: 96, safeBottom: 96, label: 'Feed 4:5' }, square: { w: 1080, h: 1080, safeTop: 80, safeBottom: 80, label: 'Universal 1:1' } } as const;

export const NEVER_PUBLIC = ['email', 'account ID', 'worker names', 'subaccount names', 'wallet addresses', 'farm location', 'live telemetry', 'Watcher Link'];

/** Fields allowed on the image, after the privacy filter. */
export function shareFields(ins: Insight, s: ShareSettings) {
  const pub = s.variant === 'public';
  const allowed = ins.achievements.filter(a => {
    if (!s.achievements.includes(a.id)) return false;
    if (!pub) return true;
    if (a.id === 'peak' || a.id === 'workers') return s.showHashrate;
    if (a.id.startsWith('rewards_')) return s.showFinancials;
    return !a.sensitive;
  }).slice(0, 4);
  return {
    achievements: allowed,
    archetype: s.showArchetype && ins.recap.archetype ? ARCHETYPES[ins.recap.archetype.id].name : s.showArchetype && !ins.recap.archetype ? 'My Mining Journey' : null,
    archetypeLine: s.showArchetype && ins.recap.archetype ? ARCHETYPES[ins.recap.archetype.id].line : null,
    dates: !pub || s.showDates ? `${fmtDate(ins.d.periodStart, false)} – ${fmtDate(ins.d.periodEnd)}` : '2026',
    referral: s.showReferral ? 'Join with my code · EM-7Q4K (MOCK)' : null,
    calendar: pub ? 'abstract' as const : 'daily' as const,
  };
}

export function drawPoster(ins: Insight, s: ShareSettings, concept: Concept, visual: HTMLCanvasElement | null, fontFamily: string): HTMLCanvasElement {
  const F = FORMATS[s.format];
  const cv = document.createElement('canvas'); cv.width = F.w; cv.height = F.h;
  const g = cv.getContext('2d')!;
  const bg = s.background === 'concept' ? concept.ground.bg : s.background === 'light' ? '#f2f2f2' : s.background === 'violet' ? '#240e46' : '#0a0a0a';
  const light = s.background === 'light' || (s.background === 'concept' && concept.ground.light);
  const ink = light ? '#0a0a0a' : '#ffffff', muted = light ? 'rgba(10,10,10,.6)' : 'rgba(255,255,255,.6)';
  const accent = concept.palette.accent;
  g.fillStyle = bg; g.fillRect(0, 0, F.w, F.h);
  if (light) { g.strokeStyle = 'rgba(0,0,0,.05)'; g.lineWidth = 1; for (let x = 0; x < F.w; x += 21) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, F.h); g.stroke(); } for (let y = 0; y < F.h; y += 37) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(F.w, y + .5); g.stroke(); } }
  else { const r = g.createRadialGradient(F.w * 0.25, F.h * 0.3, 0, F.w * 0.25, F.h * 0.3, F.w * 0.9); r.addColorStop(0, 'rgba(143,66,255,.32)'); r.addColorStop(1, 'rgba(143,66,255,0)'); g.fillStyle = r; g.fillRect(0, 0, F.w, F.h); }

  const fields = shareFields(ins, s);
  const M = 72, top = F.safeTop * 0.55 + 36, bottom = F.h - F.safeBottom * 0.55 - 30;
  // header: wordmark + year
  g.save(); g.translate(M, top); g.scale(2.4, 2.4); g.fillStyle = ink; WORDMARK_PATHS.forEach(d => g.fill(new Path2D(d))); g.restore();
  g.fillStyle = muted; g.font = `500 28px ${fontFamily}`; g.textAlign = 'right'; g.fillText(fields.dates === '2026' ? 'Mining · 2026' : fields.dates, F.w - M, top + 34); g.textAlign = 'left';

  // visual box
  const vTop = top + 90, statsH = Math.min(420, 110 + Math.ceil(fields.achievements.length / 2) * 150), archH = fields.archetype ? 170 : 40;
  const vBottom = bottom - statsH - archH - 40;
  const vh = Math.max(240, vBottom - vTop), vw = F.w;
  if (s.composition === 'calendar') drawCalendar(g, ins, fields.calendar, M, vTop + 20, F.w - M * 2, vh - 40, concept, light);
  else if (visual) { const sc = Math.max(vw / visual.width, vh / visual.height); const dw = visual.width * sc, dh = visual.height * sc; g.save(); g.beginPath(); g.rect(0, vTop, F.w, vh); g.clip(); g.drawImage(visual, (F.w - dw) / 2, vTop + (vh - dh) / 2, dw, dh);
    const fade = (y0: number, y1: number) => { const lg = g.createLinearGradient(0, y0, 0, y1); lg.addColorStop(0, hexA(bg, 0)); lg.addColorStop(1, hexA(bg, 1)); g.fillStyle = lg; g.fillRect(0, Math.min(y0, y1), F.w, Math.abs(y1 - y0)); };
    fade(vTop + vh * 0.72, vTop + vh + 1); fade(vTop + vh * 0.12, vTop - 1); g.restore(); }
  else drawFingerprint(g, ins, F.w / 2, vTop + vh / 2, Math.min(vw, vh) * 0.42, accent, light);
  // giant year
  g.fillStyle = ink; g.font = `300 ${Math.round(F.w * 0.2)}px ${fontFamily}`; g.globalAlpha = 0.95;
  g.fillText('2026', M - 8, vTop + Math.min(vh, 260)); g.globalAlpha = 1;

  // archetype
  let y = vBottom + 40;
  if (fields.archetype) {
    g.fillStyle = muted; g.font = `500 26px ${fontFamily}`; g.fillText('Mining DNA', M, y + 26);
    g.fillStyle = ink; g.font = `600 64px ${fontFamily}`; g.fillText(fields.archetype, M, y + 96);
    if (ins.recap.archetype?.override) { g.fillStyle = '#ff5b24'; g.font = `600 22px ${fontFamily}`; g.fillText('DESIGN OVERRIDE — not data-assigned', M, y + 132); }
    y += archH;
  }
  // achievements grid (2 cols)
  const colW = (F.w - M * 2) / 2;
  fields.achievements.forEach((a, i) => {
    const x = M + (i % 2) * colW, yy = y + Math.floor(i / 2) * 150;
    g.fillStyle = light ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.14)'; g.fillRect(x, yy, colW - 24, 2);
    g.fillStyle = ink; g.font = `500 76px ${fontFamily}`; g.fillText(a.value, x, yy + 88);
    const vw2 = g.measureText(a.value).width;
    g.fillStyle = muted; g.font = `500 28px ${fontFamily}`; g.fillText(a.unit === '%' ? '%' : a.unit, x + vw2 + 10, yy + 88);
    g.fillText(a.label, x, yy + 128);
  });
  // footer
  g.fillStyle = ink; g.font = `500 30px ${fontFamily}`; g.fillText('Every hash leaves a mark.', M, bottom);
  g.fillStyle = muted; g.font = `400 24px ${fontFamily}`; g.textAlign = 'right'; g.fillText(fields.referral ?? 'emcd.io · discover your mining year', F.w - M, bottom); g.textAlign = 'left';
  g.fillStyle = accent; g.fillRect(M, bottom + 22, 64, 4);
  g.fillStyle = light ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.35)'; g.font = `400 18px ${fontFamily}`; g.fillText(`Prototype · mock data · ${s.variant} version`, M, F.h - 28);
  return cv;
}

function drawCalendar(g: CanvasRenderingContext2D, ins: Insight, mode: 'daily' | 'abstract', x: number, y: number, w: number, h: number, c: Concept, light: boolean) {
  const a = ins.d.algos[ins.d.primary];
  if (mode === 'abstract' || !a) {
    // privacy-safe: 12 quantized monthly bands — no day can be recovered
    const fp = publicFingerprint(ins.d); const bw = w / 12;
    fp.months.forEach((v, m) => { const bh = 30 + v * (h * 0.55); g.fillStyle = c.palette.levels[Math.max(1, Math.round(v * 4))] ?? c.palette.levels[4]; g.fillRect(x + m * bw + 4, y + h - bh, bw - 8, bh); });
    return;
  }
  const portrait = h > w * 0.6; const layout = portrait ? 'months' : 'year';
  const cells = Array.from({ length: 365 }, (_, d) => cellOf(d, layout));
  const xs = cells.map(c => c[0]), zs = cells.map(c => c[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const s = Math.min(w / (maxX - minX + 1), h / (maxZ - minZ + 1));
  const ox = x + (w - (maxX - minX + 1) * s) / 2, oy = y + (h - (maxZ - minZ + 1) * s) / 2;
  cells.forEach(([cx, cz], d) => {
    const st = a.states[d]; const px = ox + (cx - minX) * s, py = oy + (cz - minZ) * s, q = s * 0.82;
    if (st === 'outside') { g.fillStyle = light ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; g.fillRect(px + q * 0.4, py + q * 0.4, q * 0.2, q * 0.2); return; }
    if (st === 'missing') { g.strokeStyle = c.palette.missing; g.lineWidth = 2; g.strokeRect(px + 2, py + 2, q - 4, q - 4); return; }
    g.fillStyle = st === 'inactive' ? c.palette.levels[0] : c.palette.levels[a.levels[d]]; g.fillRect(px, py, q, q);
  });
}

export function drawFingerprint(g: CanvasRenderingContext2D, ins: Insight, cx: number, cy: number, R: number, accent: string, light: boolean) {
  const fp = publicFingerprint(ins.d);
  for (let ring = 0; ring < 18; ring++) {
    g.beginPath();
    for (let i = 0; i <= 360; i++) {
      const t = i / 360, m = t * 12, m0 = Math.floor(m) % 12, f = m - Math.floor(m), v = fp.months[m0] * (1 - f) + fp.months[(m0 + 1) % 12] * f;
      const th = t * Math.PI * 2 - Math.PI / 2, rr = R * (0.25 + ring * 0.04 + v * 0.08 + Math.sin(th * (3 + ring % 3) + fp.seed % 7) * 0.012 * ring);
      const px = cx + Math.cos(th) * rr, py = cy + Math.sin(th) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.strokeStyle = ring === 12 ? accent : light ? `rgba(0,0,0,${0.15 + ring * 0.02})` : `rgba(255,255,255,${0.12 + ring * 0.025})`; g.lineWidth = ring === 12 ? 3 : 1.5; g.stroke();
  }
}

// ---- MOCK public links (local only). Production: server-issued unguessable token, revocable, no Watcher Link.
export interface PublicLink { token: string; url: string; created: string; revoked: boolean; format: string }
const LINK_KEY = 'emcd-recap-links-v1';
export function listLinks(): PublicLink[] { try { return JSON.parse(localStorage.getItem(LINK_KEY) ?? '[]'); } catch { return []; } }
function saveLinks(l: PublicLink[]) { try { localStorage.setItem(LINK_KEY, JSON.stringify(l)); } catch { /* ignore */ } }
export function createLink(format: string): PublicLink {
  const bytes = new Uint8Array(16); crypto.getRandomValues(bytes);
  const token = Array.from(bytes, b => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 56]).join('');
  const link = { token, url: `https://emcd.io/recap/${token}`, created: new Date().toISOString(), revoked: false, format };
  saveLinks([link, ...listLinks()].slice(0, 20)); return link;
}
export function revokeLink(token: string) { saveLinks(listLinks().map(l => (l.token === token ? { ...l, revoked: true } : l))); }

function hexA(h: string, a: number) { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
