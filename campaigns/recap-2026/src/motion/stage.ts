// MotionStage: plays a theme manifest in the square art zone. Executes plans from resolve.ts; owns no business logic.
//  - at most 2 <video> decoders (A: what is on screen, B: the next clip); preloading is HTTP-only (fetch), never a decoder;
//  - transition end → the loop starts at t=0 under the frozen last frame, then swaps (same master frame: no visible cut);
//  - stale handlers are cancelled by a token; a new show() during a transition crossfades (never chains morphs);
//  - weak network: a transition that is not playable within `transitionTimeoutMs` is skipped (crossfade to the loop);
//  - decoding stops on pause, on tab hide / pagehide, on dispose; reduced motion shows stills only;
//  - reveal is played once per session per asset (sessionStorage, best effort); re-entry crossfades.
import type { ArchetypeV1Id } from '../engine/archetypeV1';
import type { MotionAsset, PlaybackPlan, SceneKey, ThemeManifest } from './types';
import { likelyNext, plan, preloadFor } from './resolve';

export interface StageState { scene: SceneKey | ''; phase: 'idle' | 'reveal' | 'transition' | 'loop' | 'fade' | 'still' | 'stopped'; clip: string; plan: string; log: string[]; decoders: number }

export class MotionStage {
  private root = document.createElement('div');
  private art = document.createElement('div');
  private vA = this.video(); private vB = this.video();
  private still = document.createElement('img');
  private badge = document.createElement('div');
  private front: HTMLVideoElement; private token = 0; private cur: SceneKey | null = null;
  private man: ThemeManifest | null = null; private ready: Promise<void>;
  private revealed = new Set<string>(); private warmed = new Set<string>(); private busy = false; private hidden = false;
  private stories: SceneKey[] = []; private archetype: ArchetypeV1Id | null = null;
  opts = { reduced: false, paused: false, transitionTimeoutMs: 1500 };
  state: StageState = { scene: '', phase: 'idle', clip: '', plan: '', log: [], decoders: 0 };

  constructor(private host: HTMLElement, private base = 'themes/digital-v1/') {
    this.root.className = 'film motion'; this.art.className = 'film__art';
    this.still.className = 'film__still'; this.still.alt = '';
    this.badge.className = 'motion__badge'; this.badge.hidden = true; this.badge.textContent = 'Placeholder media';
    this.art.append(this.still, this.vA, this.vB); this.root.append(this.art, this.badge); host.appendChild(this.root);
    this.front = this.vA;
    try { (JSON.parse(sessionStorage.getItem('emcd-motion-revealed') ?? '[]') as string[]).forEach(x => this.revealed.add(x)); } catch { /* private mode */ }
    this.ready = fetch(`${base}manifest.json`).then(r => (r.ok ? r.json() : null)).then(m => { this.man = m; this.badge.hidden = !m?.placeholder; }).catch(() => { this.man = null; });
    document.addEventListener('visibilitychange', this.onVis); addEventListener('pagehide', this.onHide);
    (window as any).__motion = this;
  }
  private onVis = () => { this.hidden = document.visibilityState === 'hidden'; this.hidden ? this.halt() : this.resume(); };
  private onHide = () => { this.hidden = true; this.halt(); };
  private video() {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
    v.disablePictureInPicture = true; v.setAttribute('disableremoteplayback', ''); v.className = 'film__v'; return v;
  }
  private url(a: MotionAsset) { return this.base + a.file; }
  private mark(scene: SceneKey, phase: StageState['phase'], clip: string, p = '') {
    Object.assign(this.state, { scene, phase, clip, plan: p || this.state.plan, decoders: [this.vA, this.vB].filter(v => v.getAttribute('src')).length });
    this.state.log.push(`${scene}:${phase}:${clip}`); if (this.state.log.length > 80) this.state.log.shift();
  }
  private vis(e: HTMLElement, on: boolean, ms = 400) { e.style.transition = ms ? `opacity ${ms}ms ease` : 'none'; e.style.opacity = on ? '1' : '0'; }
  private play(v: HTMLVideoElement) { if (!this.opts.paused && !this.opts.reduced && !this.hidden) v.play().catch(() => { /* autoplay blocked: poster stays */ }); }
  private load(v: HTMLVideoElement, a: MotionAsset, loop: boolean, poster: MotionAsset | null) {
    v.onerror = v.oncanplay = v.onended = v.onplaying = null; v.loop = loop; if (poster) v.poster = this.base + poster.file;
    v.src = this.url(a); v.currentTime = 0; v.load();
  }
  /** Story context for preloading and the archetype that selects folders (assigned once per recap). */
  setContext(stories: SceneKey[], archetype: ArchetypeV1Id | null) { this.stories = stories; this.archetype = archetype; }

  show(scene: SceneKey) {
    if (scene === this.cur) return;
    const tok = ++this.token;
    if (!this.man) { this.ready.then(() => { if (tok === this.token) { this.cur = null; this.show(scene); } }); return; }
    const from = this.cur; this.cur = scene;
    const p: PlaybackPlan = plan(this.man, this.archetype, from, scene, { reduced: this.opts.reduced, revealed: this.revealed, interrupted: this.busy });
    this.state.plan = `${p.kind}: ${p.reason}`;
    if (p.kind === 'still') return this.showStill(scene, p.still);
    const back = this.front === this.vA ? this.vB : this.vA;
    if (p.kind === 'crossfade') { this.busy = false; return this.toLoop(tok, scene, p.loop, p.still, false); }
    const clip = p.kind === 'reveal' ? p.reveal : p.transition;
    this.busy = true; this.load(back, clip, false, null);
    this.mark(scene, p.kind, clip.file);
    let started = false;
    const timer = setTimeout(() => { if (tok === this.token && !started) { this.busy = false; this.toLoop(tok, scene, p.loop, p.still, false); } }, this.opts.transitionTimeoutMs);
    back.onerror = () => { clearTimeout(timer); if (tok === this.token) { this.busy = false; this.toLoop(tok, scene, p.loop, p.still, false); } };
    back.oncanplay = () => {
      if (tok !== this.token) return; back.oncanplay = null;
      back.onplaying = () => { back.onplaying = null; started = true; clearTimeout(timer); if (tok !== this.token) return;
        const old = this.front; this.vis(back, true, p.kind === 'reveal' ? 300 : 160); this.front = back; this.vis(this.still, false, 300);
        setTimeout(() => { if (tok === this.token && old !== this.front) { old.pause(); } }, 200); };
      this.play(back); if (this.opts.paused || this.hidden) { started = true; clearTimeout(timer); this.vis(back, true, 0); this.front = back; }
    };
    back.onended = () => {
      if (tok !== this.token) return;
      if (p.kind === 'reveal') { this.revealed.add(clip.id); try { sessionStorage.setItem('emcd-motion-revealed', JSON.stringify([...this.revealed])); } catch { /* ignore */ } }
      this.busy = false; this.toLoop(tok, scene, p.loop, p.still, true); // the clip holds its last (master) frame until the loop plays
    };
  }

  /** Put the loop on screen from t=0. `cut`: the visible frame is the loop's first frame already (after a transition / reveal). */
  private toLoop(tok: number, scene: SceneKey, loop: MotionAsset, still: MotionAsset | null, cut: boolean) {
    const target = this.front === this.vA ? this.vB : this.vA; // the other decoder (2 max)
    this.load(target, loop, true, still);
    if (!cut) this.mark(scene, 'fade', loop.file);
    target.onerror = () => { if (tok === this.token) this.showStill(scene, still); };
    target.oncanplay = () => {
      if (tok !== this.token) return; target.oncanplay = null;
      target.onplaying = () => { target.onplaying = null; if (tok !== this.token) return;
        const old = this.front; this.vis(target, true, cut ? 0 : 400); this.vis(this.still, false, cut ? 0 : 400);
        if (old !== target) { this.vis(old, false, cut ? 120 : 400); setTimeout(() => { if (old !== this.front) { old.pause(); old.removeAttribute('src'); old.load(); this.state.decoders = 1; } }, 450); }
        this.front = target; this.mark(scene, 'loop', loop.file); this.warm(scene); };
      this.play(target);
      if (this.opts.paused || this.hidden) { this.vis(target, true, 0); this.front = target; this.mark(scene, 'loop', loop.file); }
    };
  }
  private warm(scene: SceneKey) {
    if (!this.man) return;
    for (const f of preloadFor(this.man, this.archetype, scene, likelyNext(this.stories, scene))) {
      const u = this.base + f; if (this.warmed.has(u)) continue; this.warmed.add(u);
      try { fetch(u, { priority: 'low' } as any).then(r => r.blob()).catch(() => this.warmed.delete(u)); } catch { /* ignore */ }
    }
  }
  private showStill(scene: SceneKey, s: MotionAsset | null) {
    if (s) { this.still.src = this.base + s.file; this.vis(this.still, true); } else this.vis(this.still, false);
    for (const v of [this.vA, this.vB]) { this.vis(v, false); v.pause(); }
    this.busy = false; this.mark(scene, 'still', s?.file ?? '');
  }
  private before: StageState['phase'] = 'idle';
  private halt() { for (const v of [this.vA, this.vB]) v.pause(); if (this.state.phase !== 'stopped' && this.state.phase !== 'still') { this.before = this.state.phase; this.state.phase = 'stopped'; } }
  private resume() {
    if (this.opts.paused || this.opts.reduced || this.hidden) return;
    if (this.state.phase === 'stopped') this.state.phase = this.before;
    for (const v of [this.vA, this.vB]) if (v.style.opacity === '1' && v.getAttribute('src') && !v.ended && v.paused) this.play(v);
  }
  /** Idempotent: the Player calls it on every render. */
  setPaused(p: boolean) { if (p === this.opts.paused) return; this.opts.paused = p; p ? this.halt() : this.resume(); }
  setReduced(r: boolean) { if (r === this.opts.reduced) return; this.opts.reduced = r; const c = this.cur; if (c) { this.cur = null; this.show(c); } }
  capture(w: number, h: number) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
    const src: CanvasImageSource = this.still.style.opacity === '1' ? this.still : this.front;
    const sw = (src as any).videoWidth || (src as any).naturalWidth || w, sh = (src as any).videoHeight || (src as any).naturalHeight || h;
    const k = Math.max(w / sw, h / sh); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    try { g.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); } catch { /* not ready */ }
    return c;
  }
  dispose() {
    ++this.token; document.removeEventListener('visibilitychange', this.onVis); removeEventListener('pagehide', this.onHide);
    for (const v of [this.vA, this.vB]) { v.pause(); v.removeAttribute('src'); v.load(); }
    this.root.remove(); this.state.phase = 'stopped'; if ((window as any).__motion === this) delete (window as any).__motion;
  }
}
