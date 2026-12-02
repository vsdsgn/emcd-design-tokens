// Render Stage (concept H — Cinematic): animates the hero renders themselves — no overlays.
// Each scene has its own camera move over the render (push-in, dolly, pan, tilt), a subtle
// specular glint that travels over the metal, and a designed transition into the next render:
//   zoom   — fly into the focal point of A (fan, aisle light, record pillar…) and land in B
//   light  — a bright seam sweeps across; behind it the next render is revealed
//   liquid — A melts into B, displaced by B's own luminance (liquid metal)
//   blinds — horizontal plates flip like hashboards, revealing B
//   fade   — reduced motion / fallback
import * as THREE from 'three';

export type RTrans = 'zoom' | 'light' | 'liquid' | 'blinds' | 'fade' | 'cut';
export interface ShotDef { focus: [number, number]; move: 'push' | 'dolly' | 'pan' | 'tilt' | 'drift' | 'orbit' | 'hold' }

// focal points in image UV (0,0 = top-left) — where the eye goes and where zooms fly to
export const SHOTS: Record<string, ShotDef> = {
  genesis: { focus: [0.31, 0.33], move: 'push' },
  journey: { focus: [0.5, 0.31], move: 'dolly' },
  rewards: { focus: [0.82, 0.2], move: 'pan' },
  scale: { focus: [0.5, 0.06], move: 'tilt' },
  consistency: { focus: [0.55, 0.3], move: 'drift' },
  best: { focus: [0.5, 0.22], move: 'push' },
  dna: { focus: [0.5, 0.35], move: 'orbit' },
  poster: { focus: [0.5, 0.28], move: 'hold' },
  fleet: { focus: [0.5, 0.2], move: 'tilt' },
  network: { focus: [0.5, 0.35], move: 'orbit' },
  efficiency: { focus: [0.55, 0.3], move: 'drift' },
  next: { focus: [0.45, 0.22], move: 'dolly' },
};
/** Shots that have a rendered loop (Blender, real 3D motion). Stills are used for the rest. */
// Cycles loops rendered from the team's asic.glb (scratchpad Blender script asic_scenes.py): fans spin, coins orbit, camera glides.
export const VIDEOS: Record<string, string> = {
  genesis: 'renders/genesis.mp4', journey: 'renders/journey.mp4', scale: 'renders/scale.mp4', fleet: 'renders/scale.mp4',
};
// a different transition for each cut, chosen for what the two shots share
export const CUTS: Record<string, RTrans> = {
  'genesis>journey': 'zoom', 'journey>rewards': 'zoom', 'rewards>scale': 'liquid', 'scale>consistency': 'blinds',
  'consistency>best': 'zoom', 'best>dna': 'light', 'dna>poster': 'liquid', 'poster>next': 'light',
};
const IDX: Record<RTrans, number> = { zoom: 0, light: 1, liquid: 2, blinds: 3, fade: 4, cut: 4 };

const FS = /* glsl */ `
precision highp float;
uniform sampler2D tA, tB; uniform float uP, uT, uType, uAsp, uImgA, uImgB, uWide, uGlint, uBlackA, uBlackB;
uniform vec4 camA, camB; // xy = pan offset (uv), z = scale, w = rotation
uniform vec2 fA, fB;     // focal points
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
// screen uv → image uv with cover (portrait) or contain-right (wide), then the camera move
vec2 imgUv(vec2 uv, float imgAsp, vec4 cam){
  vec2 p = uv;
  if (uWide > 0.5) { float w = imgAsp / uAsp; p.x = (uv.x - (1.0 - w)) / w; }
  else if (uAsp < imgAsp) { p.x = (uv.x - 0.5) * (uAsp / imgAsp) + 0.5; }
  else { p.y = (uv.y - 0.5) * (imgAsp / uAsp) + 0.5; }
  p.y = 1.0 - p.y; // texture top-left
  vec2 c = p - 0.5; float cs = cos(cam.w), sn = sin(cam.w);
  c = mat2(cs, -sn, sn, cs) * c; c /= cam.z; return c + 0.5 + cam.xy;
}
vec3 samp(sampler2D t, vec2 q){ if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec3(0.); return texture2D(t, q).rgb; }
vec3 shade(sampler2D t, vec2 q, float glintPhase){
  vec3 c = samp(t, q);
  float l = dot(c, vec3(.299,.587,.114));
  // specular glint: a soft diagonal band of light travelling over the brightest metal
  float band = exp(-pow((q.x + q.y*0.6 - glintPhase) * 7.0, 2.0));
  c += c * smoothstep(0.35, 0.9, l) * band * uGlint * 1.4;
  return c;
}
void main(){
  vec2 uv = vUv;
  float p = uP, e = p*p*(3.-2.*p);
  float gA = fract(uT*0.07) * 2.6 - 0.8, gB = fract(uT*0.07 + 0.35) * 2.6 - 0.8;
  vec3 col;
  if (uType < 0.5) {            // ZOOM: fly into A's focal point, land in B from its focal point
    vec4 a = camA; a.z *= 1.0 + pow(e, 1.6) * 3.2; a.xy += (fA - 0.5) * (1.0 - 1.0/a.z);
    vec4 b = camB; b.z *= 1.0 + pow(1.0 - e, 1.8) * 0.9; b.xy += (fB - 0.5) * (1.0 - 1.0/b.z);
    // radial streak blur toward the focal point
    vec3 ca = vec3(0.), cb = vec3(0.);
    for (int i = 0; i < 8; i++) { float k = float(i)/8.0; vec2 qa = imgUv(uv, uImgA, a); qa = mix(qa, fA, k*0.035*e); ca += shade(tA, qa, gA);
      vec2 qb = imgUv(uv, uImgB, b); qb = mix(qb, fB, k*0.05*(1.0-e)); cb += shade(tB, qb, gB); }
    ca /= 8.0; cb /= 8.0;
    float flash = exp(-pow((p - 0.52) * 7.0, 2.0));
    col = mix(ca, cb, smoothstep(0.35, 0.65, p)) + vec3(0.8, 0.72, 1.0) * flash * 0.22;
  } else if (uType < 1.5) {     // LIGHT: a bright seam sweeps diagonally
    float s = (uv.x * 0.7 + (1.0 - uv.y) * 0.5) - (e * 1.7 - 0.25);
    vec3 ca = shade(tA, imgUv(uv, uImgA, camA), gA), cb = shade(tB, imgUv(uv, uImgB, camB), gB);
    col = mix(cb, ca, smoothstep(-0.02, 0.02, s));
    col += vec3(0.75, 0.6, 1.0) * exp(-s*s*900.0) * 1.2 + vec3(0.55, 0.35, 1.0) * exp(-s*s*40.0) * 0.18 * step(0.01, p) * step(p, 0.99);
  } else if (uType < 2.5) {     // LIQUID: A melts into B along B's luminance
    vec2 qb0 = imgUv(uv, uImgB, camB); float lb = dot(samp(tB, qb0), vec3(.33));
    float n = noise(uv * 6.0 + uT * 0.2) * 0.35 + lb * 0.65;
    float m = smoothstep(n - 0.12, n + 0.12, e * 1.25 - 0.1);
    vec2 d = vec2(noise(uv*4.0+3.1)-0.5, noise(uv*4.0+7.7)-0.5) * sin(3.14159*p) * 0.08;
    vec3 ca = shade(tA, imgUv(uv + d * (1.0 - m), uImgA, camA), gA), cb = shade(tB, imgUv(uv - d * m, uImgB, camB), gB);
    col = mix(ca, cb, m) + vec3(0.9, 0.85, 1.0) * (m * (1.0 - m)) * 1.4;
  } else if (uType < 3.5) {     // BLINDS: plates flip top→bottom
    float rows = 14.0, r = floor(uv.y * rows), f = fract(uv.y * rows);
    float local = clamp(e * 1.6 - (1.0 - r / rows) * 0.6, 0.0, 1.0);
    float ang = local * 3.14159;
    float h = abs(cos(ang)); float edge = 1.0 - smoothstep(0.0, 0.08, abs(f - 0.5) * 2.0 - (h - 0.08));
    vec2 uvS = vec2(uv.x, (r + 0.5 + (f - 0.5) / max(h, 0.001)) / rows);
    vec3 c = local < 0.5 ? shade(tA, imgUv(uvS, uImgA, camA), gA) : shade(tB, imgUv(uvS, uImgB, camB), gB);
    float inside = step(abs(f - 0.5) * 2.0, h);
    col = c * inside * (0.55 + 0.45 * h) + vec3(0.8, 0.8, 0.85) * edge * inside * (1.0 - h) * 0.6;
  } else {                      // FADE (reduced motion)
    col = mix(shade(tA, imgUv(uv, uImgA, camA), gA), shade(tB, imgUv(uv, uImgB, camB), gB), e);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class RenderStage {
  private renderer: THREE.WebGLRenderer;
  private mat: THREE.ShaderMaterial;
  private scene = new THREE.Scene(); private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private tex = new Map<string, THREE.Texture>(); private videos: HTMLVideoElement[] = []; private loader = new THREE.TextureLoader();
  private cur = 'genesis'; private prev = 'genesis'; private trans: RTrans = 'fade';
  private tScene = 0; private tCut = 99; private raf = 0; private clock = new THREE.Clock();
  private ro: ResizeObserver;
  opts = { duration: 1.6, speed: 1, glint: 0.6, reduced: false, paused: false, scrub: null as number | null, moveAmount: 1 };

  constructor(private host: HTMLElement, private srcFor: (id: string) => string) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    const cv = this.renderer.domElement; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
    this.mat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FS,
      uniforms: { tA: { value: blank }, tB: { value: blank }, uP: { value: 1 }, uT: { value: 0 }, uType: { value: 4 }, uAsp: { value: 1 }, uImgA: { value: 0.5625 }, uImgB: { value: 0.5625 },
        uWide: { value: 0 }, uGlint: { value: 0.6 }, uBlackA: { value: 0 }, uBlackB: { value: 0 }, camA: { value: new THREE.Vector4(0, 0, 1, 0) }, camB: { value: new THREE.Vector4(0, 0, 1, 0) },
        fA: { value: new THREE.Vector2(0.5, 0.3) }, fB: { value: new THREE.Vector2(0.5, 0.3) } } });
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
    Object.keys(SHOTS).forEach(id => this.texture(id)); // preload all shots
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); this.resize();
    const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
  }
  private texture(id: string) {
    const key = SHOTS[id] ? id : 'genesis';
    let t = this.tex.get(key);
    if (!t) {
      const vid = VIDEOS[key];
      if (vid) {
        // a rendered loop (Blender): real motion of the 3D object, not a camera move over a still
        const v = document.createElement('video'); v.src = vid; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
        v.play().catch(() => { /* autoplay blocked → first frame */ }); this.videos.push(v);
        const vt = new THREE.VideoTexture(v); vt.flipY = false; vt.colorSpace = THREE.NoColorSpace; vt.minFilter = THREE.LinearFilter; vt.generateMipmaps = false;
        (vt as any).image = Object.assign(v, { width: 864, height: 1536 }); t = vt;
      } else { t = this.loader.load(this.srcFor(key)); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; }
      this.tex.set(key, t);
    }
    return t;
  }
  /** Cut to a shot. Interrupting a running transition continues from the shot that was on screen. */
  show(id: string, opts: { instant?: boolean; transition?: RTrans | 'auto' } = {}) {
    const key = SHOTS[id] ? id : id === 'onboarding' ? 'genesis' : 'genesis';
    if (key === this.cur && !opts.instant) return;
    const midway = this.tCut < this.opts.duration;
    this.prev = midway && this.tCut / this.opts.duration > 0.5 ? this.cur : (midway ? this.prev : this.cur);
    this.cur = key;
    const pair = `${this.prev}>${this.cur}`, back = `${this.cur}>${this.prev}`;
    const want = opts.transition && opts.transition !== 'auto' ? opts.transition : (CUTS[pair] ?? CUTS[back] ?? 'light');
    this.trans = this.opts.reduced ? 'fade' : want;
    this.tCut = opts.instant ? 99 : 0; this.tScene = 0;
  }
  private resize() {
    const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(w, h, false);
    this.mat.uniforms.uAsp.value = w / h; this.mat.uniforms.uWide.value = w / h > 1.25 ? 1 : 0;
  }
  private camFor(id: string, t: number) {
    const s = SHOTS[id]; const k = this.opts.reduced ? 0 : this.opts.moveAmount; const f = s.focus;
    const ease = 1 - Math.exp(-t / 9);
    switch (s.move) {
      case 'push': return [(f[0] - 0.5) * 0.06 * ease * k, (f[1] - 0.5) * 0.06 * ease * k, 1.02 + 0.12 * ease * k, 0];
      case 'dolly': return [(f[0] - 0.5) * 0.12 * ease * k, (f[1] - 0.5) * 0.12 * ease * k, 1.02 + 0.28 * ease * k, 0];
      case 'pan': return [(-0.05 + 0.1 * ease) * k, -0.02 * k, 1.12, 0];
      case 'tilt': return [0, (0.06 - 0.1 * ease) * k, 1.12, 0];
      case 'drift': return [Math.sin(t * 0.15) * 0.025 * k, -0.02 * ease * k, 1.08 + 0.05 * ease * k, Math.sin(t * 0.1) * 0.01 * k];
      case 'orbit': return [Math.sin(t * 0.2) * 0.02 * k, 0, 1.06 + 0.06 * ease * k, Math.sin(t * 0.18) * 0.035 * k];
      default: return [0, 0, 1.02 + 0.03 * ease * k, 0];
    }
  }
  private frame() {
    const dt = Math.min(0.1, this.clock.getDelta()) * this.opts.speed;
    if (!this.opts.paused) { this.tScene += dt; this.tCut += dt; }
    const tS = this.opts.scrub ?? this.tScene;
    const tc = this.opts.scrub != null ? Math.min(this.tCut, this.opts.scrub) : this.tCut;
    const u = this.mat.uniforms;
    const dur = this.trans === 'cut' ? 0.0001 : this.opts.reduced ? 0.35 : this.opts.duration;
    const p = Math.min(1, tc / dur);
    const a = this.texture(this.prev), b = this.texture(this.cur);
    u.tA.value = a; u.tB.value = b; u.uP.value = p; u.uType.value = IDX[this.trans];
    u.uImgA.value = a.image ? a.image.width / a.image.height : 0.5625; u.uImgB.value = b.image ? b.image.width / b.image.height : 0.5625;
    // outgoing shot keeps moving through the cut; incoming starts its own move
    u.camA.value.set(...this.camFor(this.prev, tS + 8));
    u.camB.value.set(...this.camFor(this.cur, tS));
    u.fA.value.set(...SHOTS[this.prev].focus); u.fB.value.set(...SHOTS[this.cur].focus);
    u.uT.value += this.opts.reduced ? 0 : dt; u.uGlint.value = this.opts.reduced ? 0 : this.opts.glint;
    this.renderer.render(this.scene, this.cam);
  }
  /** Still of the current shot at a size (poster export). */
  capture(w: number, h: number) {
    const pr = this.renderer.getPixelRatio(); this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false);
    this.mat.uniforms.uAsp.value = w / h; this.mat.uniforms.uWide.value = 0; this.mat.uniforms.uP.value = 1;
    this.renderer.render(this.scene, this.cam);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0);
    this.renderer.setPixelRatio(pr); this.resize(); return c;
  }
  dispose() { this.videos.forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); cancelAnimationFrame(this.raf); this.ro.disconnect(); this.tex.forEach(t => t.dispose()); this.mat.dispose(); this.renderer.dispose(); this.renderer.domElement.remove(); }
}
