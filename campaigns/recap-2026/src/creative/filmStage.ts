// Film Stage (concept J — One Scene): the recap is one continuous film, played from a manifest.
// v2 package (public/film-v2/, Kling motion candidates, see film-src/handoff-v2/CLAUDE-README.md):
//   reveal  genesis_reveal.mp4 plays once on the very first show of genesis, then the genesis loop starts at t=0;
//   loop    <id>.mp4 repeats until the user (or the genesis timer) moves on;
//   morph   <a>__<b>.mp4 forward camera move whose last frame = frame 0 of loop <b>; <b>__<a>.mp4 is the same frames reversed (Back).
// Only clips the manifest lists are played. Missing morph or non-adjacent jump → short crossfade (never a misleading morph).
// The art is a square; the CSS frames it (portrait: on top of the copy, landscape: right of the copy), see .film in styles.css.
// Two encodes: 60/ (RIFE + mci motion interpolation) and 24/ (model originals). 24 is the fallback for Save-Data,
// weak devices and decode trouble. Reduced motion shows the still. Old v1 assets stay in public/film/ untouched.
export const FILM_ORDER = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'efficiency', 'dna', 'poster', 'next'] as const;
// Optional fleet / network have no picture of their own yet: they hold on best, so the film never jumps backwards (docs/OPEN-QUESTIONS.md).
const PLACE: Record<string, string> = { onboarding: 'genesis', fleet: 'best', network: 'best' };
export const filmPlace = (id: string) => PLACE[id] ?? ((FILM_ORDER as readonly string[]).includes(id) ? id : 'genesis');

export interface FilmManifest {
  version: number; order: string[];
  variants: Record<string, { dir: string; fps: number; size: number }>;
  reveal: Record<string, string>; loops: Record<string, string>; transitions: Record<string, string>; stills: Record<string, string>;
}
type Variant = '60' | '24';

/** Pick the encode: 60 fps unless the device or the user asks to save (overridable with ?film=24|60 for QA). */
export function pickVariant(): Variant {
  try {
    const q = new URLSearchParams(location.search).get('film'); if (q === '24' || q === '60') return q;
    const n = navigator as any;
    if (n.connection?.saveData) return '24';
    if (/2g|slow-2g|3g/.test(n.connection?.effectiveType ?? '')) return '24';
    if ((n.hardwareConcurrency ?? 8) < 4 || (n.deviceMemory ?? 8) < 3) return '24';
  } catch { /* defaults */ }
  return '60';
}

export class FilmStage {
  private root = document.createElement('div');
  private art = document.createElement('div');
  private loopA = this.video(); private loopB = this.video(); private trans = this.video();
  private still = document.createElement('img');
  private cur = ''; private front: HTMLVideoElement; private token = 0;
  private man: FilmManifest | null = null; private ready: Promise<void>;
  private variant: Variant = pickVariant(); private revealed = new Set<string>();
  private warmed = new Set<string>(); private morphing = false;
  opts = { reduced: false, paused: false };
  /** QA hooks: what is on screen (read by e2e). */
  state = { place: '', phase: 'idle' as 'idle' | 'reveal' | 'loop' | 'morph' | 'fade' | 'still', clip: '', variant: '' as string, log: [] as string[] };
  private mark(place: string, phase: FilmStage['state']['phase'], clip: string) {
    Object.assign(this.state, { place, phase, clip }); this.state.log.push(`${place}:${phase}:${clip}`); if (this.state.log.length > 60) this.state.log.shift();
  }

  constructor(private host: HTMLElement, private fallbackStill: (id: string) => string, private base = 'film-v2/') {
    this.root.className = 'film';
    this.art.className = 'film__art';
    this.still.className = 'film__still'; this.still.alt = '';
    this.art.append(this.still, this.loopA, this.loopB, this.trans); this.root.append(this.art); host.appendChild(this.root);
    this.front = this.loopA;
    this.ready = fetch(`${base}manifest.json`).then(r => (r.ok ? r.json() : null)).then(m => { this.man = m; }).catch(() => { this.man = null; });
    (window as any).__film = this;
  }
  private video() {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
    v.disablePictureInPicture = true; v.setAttribute('disableremoteplayback', ''); v.className = 'film__v';
    return v;
  }
  private url(file: string) { const m = this.man!; return `${this.base}${m.variants[this.variant]?.dir ?? ''}${file}`; }
  private stillUrl(id: string) { const f = this.man?.stills[id]; return f ? `${this.base}${f}` : this.fallbackStill(id); }
  private play(v: HTMLVideoElement) { if (!this.opts.paused && !this.opts.reduced) v.play().catch(() => { /* autoplay blocked: poster stays */ }); }
  private vis(v: HTMLElement, on: boolean, ms = 450) { v.style.transition = ms ? `opacity ${ms}ms ease` : 'none'; v.style.opacity = on ? '1' : '0'; }
  /** If the 60 fps file cannot be decoded, drop to the originals for the rest of the session. */
  private degrade(tok: number, id: string) { if (this.variant === '60') { this.variant = '24'; if (tok === this.token) this.show(id, { instant: true, force: true }); return true; } return false; }

  show(id: string, o: { instant?: boolean; force?: boolean } = {}) {
    const next = filmPlace(id); if (next === this.cur && !o.force) return;
    const tok = ++this.token;
    if (!this.man) { this.ready.then(() => { if (tok === this.token) { this.cur = ''; this.show(id, { ...o, instant: true, force: true }); } }); return; }
    const m = this.man; const prev = this.cur; this.cur = next;
    if (!m.variants[this.variant]) this.variant = (Object.keys(m.variants)[0] ?? '24') as Variant; // encode not shipped yet
    this.state.variant = this.variant;
    if (this.opts.reduced || !m.loops[next]) { this.showStill(next); return; }
    const back = this.front === this.loopA ? this.loopB : this.loopA; // the loop that will be on screen next
    back.onerror = back.oncanplay = back.onplaying = back.onended = null;
    back.loop = true; back.poster = this.stillUrl(next); back.src = this.url(m.loops[next]); back.currentTime = 0; back.load();
    back.onerror = () => { if (tok === this.token && !this.degrade(tok, id)) this.showStill(next); };
    const step = prev ? FILM_ORDER.indexOf(next as any) - FILM_ORDER.indexOf(prev as any) : 0;
    const key = `${prev}__${next}`; const morph = Math.abs(step) === 1 && !o.instant && !this.morphing ? m.transitions[key] : undefined;
    const reveal = !prev && !this.revealed.has(next) ? m.reveal[next] : undefined;

    // put the loop on screen from frame 0, keeping what is visible now until it can really play
    const toLoop = (cut: boolean) => {
      const go = () => {
        if (tok !== this.token) return;
        this.vis(back, true, cut ? 0 : 450); this.vis(this.still, false, cut ? 0 : 450);
        const old = this.front; this.front = back;
        if (old !== back) this.vis(old, false, cut ? 0 : 450);
        setTimeout(() => { if (old !== this.front) old.pause(); }, 500);
        // the morph stays on top until the loop shows a frame, then hides at once (same picture: no visible cut)
        const hideT = () => { if (tok === this.token) { this.vis(this.trans, false, cut ? 0 : 200); this.morphing = false; } };
        back.onplaying = () => { back.onplaying = null; hideT(); };
        this.play(back); if (this.opts.paused) hideT();
        this.mark(next, 'loop', m.loops[next]);
        this.warm(next);
      };
      if (back.readyState >= 3) go(); else back.oncanplay = () => { back.oncanplay = null; go(); };
    };

    const film = morph ?? reveal;
    if (film) {
      const t = this.trans; t.onerror = t.oncanplay = t.onplaying = t.onended = null;
      t.loop = false; t.src = this.url(film); t.currentTime = 0; t.load(); this.morphing = !!morph;
      this.mark(next, morph ? 'morph' : 'reveal', film);
      t.onerror = () => { if (tok === this.token) { this.morphing = false; if (!this.degrade(tok, id)) toLoop(false); } };
      t.onended = () => { if (tok === this.token) { if (reveal) this.revealed.add(next); toLoop(true); } };
      // the current loop keeps playing underneath until the morph really plays; then a short dissolve hides the loop phase
      t.oncanplay = () => {
        if (tok !== this.token) return; t.oncanplay = null;
        t.onplaying = () => { t.onplaying = null; if (tok === this.token) this.vis(t, true, reveal ? 300 : 180); };
        this.play(t); if (this.opts.paused) this.vis(t, true, 0);
      };
    } else {
      // crossfade: non-adjacent jump, missing morph, interrupted morph, or the first show of a non-reveal place
      this.mark(next, 'fade', m.loops[next]); this.morphing = false;
      const t = this.trans; t.onended = t.oncanplay = t.onplaying = null;
      toLoop(!!o.instant && !prev);
      if (t.style.opacity === '1') back.addEventListener('playing', () => { if (tok === this.token) { this.vis(t, false, 300); t.pause(); } }, { once: true });
    }
  }
  /** Warm the HTTP cache for the next forward morph and loop only (not all 20 clips). */
  private warm(id: string) {
    const m = this.man; if (!m) return;
    const i = FILM_ORDER.indexOf(id as any); const n = FILM_ORDER[i + 1]; if (!n) return;
    for (const f of [m.transitions[`${id}__${n}`], m.loops[n]]) {
      if (!f) continue; const u = this.url(f); if (this.warmed.has(u)) continue; this.warmed.add(u);
      try { fetch(u, { priority: 'low' } as any).then(r => r.blob()).catch(() => this.warmed.delete(u)); } catch { /* ignore */ }
    }
  }
  private showStill(id: string) {
    this.still.onerror = () => { this.still.onerror = null; this.still.src = this.fallbackStill(id); };
    this.still.src = this.stillUrl(id); this.vis(this.still, true);
    for (const v of [this.loopA, this.loopB, this.trans]) { this.vis(v, false); v.pause(); }
    this.mark(id, 'still', '');
  }
  setPaused(p: boolean) {
    this.opts.paused = p;
    for (const v of [this.loopA, this.loopB, this.trans]) { if (p) v.pause(); else if (v.style.opacity === '1') this.play(v); }
  }
  setReduced(r: boolean) { if (r === this.opts.reduced) return; this.opts.reduced = r; if (this.cur) this.show(this.cur, { instant: true, force: true }); }
  /** Frame for the share poster. */
  capture(w: number, h: number) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
    const src: CanvasImageSource = this.still.style.opacity === '1' ? this.still : this.front;
    const sw = (src as any).videoWidth || (src as any).naturalWidth || w, sh = (src as any).videoHeight || (src as any).naturalHeight || h;
    const k = Math.max(w / sw, h / sh); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    try { g.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); } catch { /* not ready */ }
    return c;
  }
  dispose() { ++this.token; for (const v of [this.loopA, this.loopB, this.trans]) { v.pause(); v.removeAttribute('src'); v.load(); } this.root.remove(); if ((window as any).__film === this) delete (window as any).__film; }
}
