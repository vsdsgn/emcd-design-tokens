// Film Stage (concept J — One Scene): the whole recap is ONE continuous Blender scene rendered on Stefan's Mac.
// Every slide is a place in that space with a seamless loop (film/<id>.mp4); moving forward plays the camera
// morph between the two slides (film/<a>__<b>.mp4, its last frame = the next loop's first frame), so there are no cuts.
// Going back plays the reverse morph (film/<b>__<a>.mp4, the same frames reversed). Every slide keeps looping until the next morph starts.
// Missing files degrade gracefully: no transition → short crossfade; no loop → the slide's still (film/<id>.jpg, then renders/*.jpg).
export const FILM_ORDER = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'efficiency', 'dna', 'poster', 'next'] as const;
// Optional fleet / network have no picture of their own yet: they hold on best, so the film never jumps backwards (docs/OPEN-QUESTIONS.md).
const PLACE: Record<string, string> = { onboarding: 'genesis', fleet: 'best', network: 'best' };
export const filmPlace = (id: string) => PLACE[id] ?? ((FILM_ORDER as readonly string[]).includes(id) ? id : 'genesis');

export class FilmStage {
  private root = document.createElement('div');
  private loopA = this.video(); private loopB = this.video(); private trans = this.video();
  private still = document.createElement('img');
  private cur = ''; private front: HTMLVideoElement; private token = 0;
  opts = { reduced: false, paused: false };

  constructor(private host: HTMLElement, private fallbackStill: (id: string) => string, private base = 'film/') {
    this.root.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#000';
    this.still.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s';
    this.still.alt = '';
    this.root.append(this.still, this.loopA, this.loopB, this.trans); host.appendChild(this.root);
    this.front = this.loopA;
  }
  private video() {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .45s ease';
    return v;
  }
  private play(v: HTMLVideoElement) { if (!this.opts.paused && !this.opts.reduced) v.play().catch(() => { /* autoplay blocked: poster frame stays */ }); }

  show(id: string, o: { instant?: boolean } = {}) {
    const next = filmPlace(id); if (next === this.cur && !o.instant) return;
    const prev = this.cur; this.cur = next; const tok = ++this.token;
    const back = this.front === this.loopA ? this.loopB : this.loopA; // the loop that will be on screen next
    back.loop = true; back.poster = `${this.base}${next}.jpg`; back.src = `${this.base}${next}.mp4`; back.currentTime = 0;
    let loopOk = true;
    back.onerror = () => { loopOk = false; if (tok === this.token) this.showStill(next); };
    const step = prev ? FILM_ORDER.indexOf(next as any) - FILM_ORDER.indexOf(prev as any) : 0;
    const adjacent = step === 1 || step === -1; // forward morph, or the reverse morph when going back
    const reveal = () => {
      if (tok !== this.token || !loopOk) return;
      back.style.opacity = '1'; this.front.style.opacity = '0'; this.still.style.opacity = '0';
      const old = this.front; this.front = back; setTimeout(() => { if (old !== this.front) old.pause(); }, 500);
      this.play(back); this.trans.style.transition = 'opacity .2s'; this.trans.style.opacity = '0';
    };
    if (adjacent && !o.instant && !this.opts.reduced) {
      // camera flight between the two places; when it ends, the next loop starts exactly where the flight stopped
      const t = this.trans; t.loop = false; t.src = `${this.base}${prev}__${next}.mp4`; t.currentTime = 0; t.style.transition = 'none';
      t.onerror = () => { if (tok === this.token) reveal(); };
      t.onended = () => { if (tok === this.token) { back.style.transition = 'none'; reveal(); requestAnimationFrame(() => { back.style.transition = 'opacity .45s ease'; }); } };
      // short dissolve into the morph hides the loop's phase; the current loop keeps playing underneath until then
      t.oncanplay = () => { if (tok !== this.token) return; t.oncanplay = null; t.style.transition = 'opacity .18s ease'; t.style.opacity = '1'; this.play(t); };
    } else {
      back.oncanplay = () => { back.oncanplay = null; reveal(); };
      if (o.instant) back.style.transition = 'none';
    }
  }
  private showStill(id: string) {
    this.still.onerror = () => { this.still.onerror = null; this.still.src = this.fallbackStill(id); };
    this.still.src = `${this.base}${id}.jpg`; this.still.style.opacity = '1';
    this.front.style.opacity = '0'; this.trans.style.opacity = '0';
  }
  setPaused(p: boolean) { this.opts.paused = p; for (const v of [this.loopA, this.loopB, this.trans]) { if (p) v.pause(); else if (v.style.opacity === '1') this.play(v); } }
  /** Frame for the share poster. */
  capture(w: number, h: number) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
    const src: CanvasImageSource = this.still.style.opacity === '1' ? this.still : this.front;
    const sw = (src as any).videoWidth || (src as any).naturalWidth || w, sh = (src as any).videoHeight || (src as any).naturalHeight || h;
    const k = Math.max(w / sw, h / sh); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    try { g.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); } catch { /* not ready */ }
    return c;
  }
  dispose() { for (const v of [this.loopA, this.loopB, this.trans]) { v.pause(); v.removeAttribute('src'); v.load(); } this.root.remove(); }
}
