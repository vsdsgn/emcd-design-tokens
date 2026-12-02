// Creative Engine — one persistent WebGL canvas. Scenes never remount: the same particles,
// day-modules and sculpture morph between deterministic formations driven by a scene clock
// (scrubbable, interruptible, reversible).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { build, hex, type Formation, type FormationId } from './formations';
import { buildSculpture, type SculptInput } from './sculptures';
import { BG_FS, BG_VS, PARTICLE_FS, PARTICLE_VS } from './shaders';
import type { Concept, ConceptParams, Easing } from './concepts';
import type { Insight, SceneId } from '../engine/personalization';
import { publicFingerprint } from '../data/derive';
import { ease } from '../engine/motion';
import { brandMaterials, makeAsic, makeBackdrop, makePlinth, makeText, maps, type BrandMats, type BackdropId } from './brandkit';

export type Quality = 'auto' | 'low' | 'medium' | 'high';
export interface Look { concept: Concept; params: ConceptParams }
export interface Phase { f: FormationId; at: number }
interface Snapshot { pos: Float32Array; col: Float32Array; size: Float32Array; mod: Formation['mod']; frame: Formation['frame']; id: FormationId | 'snapshot' }

const PRESET_IDX = { void: 0, flow: 1, grid: 2, aurora: 3, none: 9 } as const;
const SHAPE_IDX = { glow: 0, square: 1, ring: 2 } as const;
const COLOR_MAPS: Record<string, [string, string]> = { violet: ['#8f42ff', '#ebff00'], silver: ['#a3a3a3', '#ac65fb'], lime: ['#ebff00', '#8f42ff'], mono: ['#7a7a7a', '#8f42ff'] };

export class CreativeEngine {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private bgScene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private bgMat: THREE.ShaderMaterial;
  private pMat: THREE.ShaderMaterial;
  private points!: THREE.Points;
  private pGeo!: THREE.BufferGeometry;
  private mods!: THREE.InstancedMesh;
  private modMat: THREE.MeshPhysicalMaterial;
  private modUniforms = { uMix: { value: 0 }, uStagger: { value: 0.5 }, uOrder: { value: 0 }, uVis: { value: 0 }, uHiDay: { value: -1 }, uHi: { value: 0 }, uHiCol: { value: new THREE.Color('#8f42ff') }, uScale: { value: 1 } };
  private sculptGroup = new THREE.Group();
  private bm: { dark: BrandMats; light: BrandMats } | null = null;
  private backdrop = new THREE.Group(); private backdropKey = '';
  private hero = { pedestal: new THREE.Group(), machine: new THREE.Group() };
  private heroText = ''; private heroTextMesh: THREE.Mesh | null = null;
  private modGeos = new Map<string, THREE.BufferGeometry>(); private modAttrs: Record<string, THREE.InstancedBufferAttribute> | null = null; private modShapeNow = '';
  private ledU = { uLed: { value: 0 } };
  private sculpt: ReturnType<typeof buildSculpture> | null = null;
  private sculptKey = '';
  private sMat: THREE.MeshPhysicalMaterial;
  private sAccent: THREE.MeshPhysicalMaterial;
  private shadow: THREE.Mesh;
  private key = new THREE.DirectionalLight('#ffffff', 2);
  private rim = new THREE.DirectionalLight('#8f42ff', 2);
  private amb = new THREE.AmbientLight('#ffffff', 0.2);
  private K = 0;
  private insight: Insight | null = null;
  private look: Look | null = null;
  private phases: Phase[] = [];
  private sceneId: SceneId | null = null;
  private entry: Snapshot | null = null;      // matter state when this scene was entered
  private cache = new Map<string, Formation>();
  private applied = { phase: -2, from: '', to: '' };
  private t = 0;                              // scene-local time (s)
  private scrubT: number | null = null;
  private paused = false;
  private clock = new THREE.Clock();
  private time = 0;
  private raf = 0;
  private w = 1; private h = 1; private dpr = 1;
  private quality: Quality = 'auto';
  private frameMs = 16; private slowFrames = 0;
  private camPos = new THREE.Vector3(0, 4, 40); private camTarget = new THREE.Vector3();
  private publicMode = false;
  private safe = { top: 0, bottom: 0 };
  private disposed = false;
  private lastProg = 0;
  private highlightAmt = 0;
  private looks = { bg: new THREE.Color(), b: new THREE.Color(), c: new THREE.Color(), ink: new THREE.Color(), part: 1, mod: 0, sc: 0 };
  onFallback: ((reason: string) => void) | null = null;
  stats = { fps: 60, dpr: 1, particles: 0 };

  constructor(private host: HTMLElement, quality: Quality = 'auto') {
    this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.autoClear = false;
    const cv = this.renderer.domElement;
    cv.setAttribute('aria-hidden', 'true'); cv.style.display = 'block'; cv.style.width = '100%'; cv.style.height = '100%';
    host.appendChild(cv);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.onFallback?.('WebGL context lost — static fallback'); });

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // background
    this.bgMat = new THREE.ShaderMaterial({ vertexShader: BG_VS, fragmentShader: BG_FS, depthTest: false, depthWrite: false, uniforms: {
      uTime: { value: 0 }, uPreset: { value: 1 }, uNoise: { value: 0.1 }, uDist: { value: 0.3 }, uFlow: { value: 0.5 }, uSpeed: { value: 0.5 }, uTurb: { value: 0.3 },
      uGlow: { value: 0.8 }, uFreq: { value: 0.3 }, uAmp: { value: 0.5 }, uSeed: { value: 7 }, uLight: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
      uA: { value: new THREE.Color('#0a0a0a') }, uB: { value: new THREE.Color('#351664') }, uC: { value: new THREE.Color('#ebff00') }, uInk: { value: new THREE.Color('#000') } } });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bgMat); quad.frustumCulled = false; this.bgScene.add(quad);

    // particles
    this.pMat = new THREE.ShaderMaterial({ vertexShader: PARTICLE_VS, fragmentShader: PARTICLE_FS, transparent: true, depthWrite: false, toneMapped: false, uniforms: {
      uMix: { value: 0 }, uStagger: { value: 0.4 }, uOrder: { value: 0 }, uTime: { value: 0 }, uNoise: { value: 0.1 }, uFreq: { value: 0.3 }, uSpeed: { value: 0.5 }, uTurb: { value: 0.2 },
      uBurst: { value: 0 }, uSize: { value: 1 }, uScale: { value: 1 }, uProj: { value: 500 }, uHi: { value: 0 }, uHiDay: { value: -1 }, uAlpha: { value: 1 }, uDip: { value: 0 }, uFlow: { value: 0 },
      uHiCol: { value: new THREE.Color('#ebff00') }, uShape: { value: 0 }, uAdd: { value: 1 } } });

    // day modules
    this.modMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0.9, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.3 });
    this.modMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.modUniforms, this.ledU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float uMix, uStagger, uOrder, uVis, uHiDay, uHi, uScale;
          attribute vec3 mFrom; attribute vec3 mTo; attribute vec3 dFrom; attribute vec3 dTo; attribute vec3 kFrom; attribute vec3 kTo; attribute vec2 mMeta;
          varying vec3 vModCol; varying float vModHi;`)
        .replace('#include <begin_vertex>', `
          float mDelay = mix(mMeta.x, mMeta.y, uOrder)*uStagger;
          float mm = clamp((uMix - mDelay)/max(0.001, 1.0 - uStagger), 0.0, 1.0); mm = mm*mm*(3.0 - 2.0*mm);
          vec3 dim = mix(dFrom, dTo, mm)*uVis;
          float isHi = uHiDay >= 0.0 ? 1.0 - step(0.5, abs(floor(mMeta.y*364.0 + 0.5) - uHiDay)) : 0.0;
          dim.y *= 1.0 + isHi*uHi*0.35;
          vec3 transformed = (position*dim + mix(mFrom, mTo, mm))*uScale;
          vModCol = mix(kFrom, kTo, mm); vModHi = isHi*uHi;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vModCol; varying float vModHi; uniform vec3 uHiCol; uniform float uLed;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb *= vModCol;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += uHiCol*vModHi*1.5 + vModCol*uLed*0.9;`);
    };
    this.setModuleShape('box');
    this.modMat.addEventListener?.('dispose', () => {});

    // sculpture
    this.sMat = new THREE.MeshPhysicalMaterial({ color: '#d8d8dc', metalness: 1, roughness: 0.2, clearcoat: 1, transparent: true });
    this.sAccent = new THREE.MeshPhysicalMaterial({ color: '#8f42ff', metalness: 0.4, roughness: 0.25, emissive: new THREE.Color('#8f42ff'), emissiveIntensity: 0.4, transparent: true });
    this.scene.add(this.sculptGroup);

    // contact shadow
    const sc = document.createElement('canvas'); sc.width = sc.height = 128;
    const g = sc.getContext('2d')!; const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(0,0,0,0.55)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false }));
    this.scene.add(this.shadow);

    this.key.position.set(-12, 18, 14); this.rim.position.set(10, 6, -16);
    this.scene.add(this.key, this.rim, this.amb);

    // post
    this.composer = new EffectComposer(this.renderer);
    const bgPass = new RenderPass(this.bgScene, this.camera);
    const mainPass = new RenderPass(this.scene, this.camera); mainPass.clear = false; (mainPass as any).clearDepth = true;
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.6, 0.2);
    this.composer.addPass(bgPass); this.composer.addPass(mainPass); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());

    const ro = new ResizeObserver(() => this.resize()); ro.observe(host); (this as any)._ro = ro;
    this.resize();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  // ---------- public API
  setInsight(ins: Insight) { this.insight = ins; this.cache.clear(); this.sculptKey = ''; this.applied.phase = -2; }
  setPublicMode(v: boolean) { if (v !== this.publicMode) { this.publicMode = v; this.cache.clear(); this.applied.phase = -2; } }
  setSafeArea(top: number, bottom: number) { this.safe = { top, bottom }; }
  setPaused(v: boolean) { this.paused = v; }
  scrub(t: number | null) { this.scrubT = t; }
  get sceneTime() { return this.t; }
  setQuality(q: Quality) { this.quality = q; this.resize(); }

  setLook(look: Look) {
    const prev = this.look; this.look = look;
    const p = look.params;
    if (!prev || prev.params.three.particleDensity !== p.three.particleDensity) this.ensureParticles(p.three.particleDensity);
    if (!prev || prev.params.three.moduleShape !== p.three.moduleShape) { this.setModuleShape(this.resolveShape(this.toId)); }
    if (!prev || prev.params.three.calendarLayout !== p.three.calendarLayout || prev.params.three.depth !== p.three.depth || prev.concept.id !== look.concept.id) { this.cache.clear(); this.applied.phase = -2; }
    this.applyMaterials();
  }

  /** Enter a scene. Interrupts any running transition by snapshotting the current matter. */
  show(sceneId: SceneId, phases: Phase[], opts: { instant?: boolean } = {}) {
    if (!this.insight || !this.look) return;
    if (this.sceneId !== null && !opts.instant) this.entry = this.snapshotNow();
    else this.entry = null;
    this.sceneId = sceneId; this.phases = phases.length ? phases : [{ f: 'cloud', at: 0 }];
    this.t = 0; this.applied.phase = -2;
    if (opts.instant || !this.entry) { const f = this.formation(this.phases[0].f); this.entry = { ...f, id: this.phases[0].f }; }
    this.ensureSculpture();
  }

  /** Render a still at an exact pixel size (poster export). */
  capture(w: number, h: number): HTMLCanvasElement {
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    const prevDpr = this.renderer.getPixelRatio(), pw = this.w, ph = this.h;
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(1); this.composer.setSize(w, h);
    this.w = w; this.h = h; this.camera.aspect = w / h; this.updateCamera(1, true); this.camera.updateProjectionMatrix();
    (this.pMat.uniforms.uProj.value as number) = h / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    this.composer.render();
    out.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0, w, h);
    this.renderer.setPixelRatio(prevDpr); this.w = pw; this.h = ph; this.resize();
    return out;
  }

  dispose() {
    this.disposed = true; cancelAnimationFrame(this.raf); (this as any)._ro?.disconnect();
    this.pGeo?.dispose(); this.pMat.dispose(); this.modMat.dispose(); this.bgMat.dispose(); this.sMat.dispose(); this.sAccent.dispose();
    this.composer.dispose(); this.renderer.dispose(); this.renderer.domElement.remove();
  }

  // ---------- internals
  private resize() {
    this.w = Math.max(1, this.host.clientWidth); this.h = Math.max(1, this.host.clientHeight);
    const tierDpr = this.quality === 'low' ? 1 : this.quality === 'medium' ? 1.5 : 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, tierDpr, this.dpr && this.quality === 'auto' ? Math.max(1, this.dpr) : tierDpr);
    if (this.quality !== 'auto') this.dpr = Math.min(window.devicePixelRatio || 1, tierDpr);
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(this.w, this.h, false);
    this.composer.setPixelRatio(this.dpr); this.composer.setSize(this.w, this.h);
    this.bloom.resolution.set(this.w / 2, this.h / 2);
    this.camera.aspect = this.w / this.h; this.camera.updateProjectionMatrix();
    (this.bgMat.uniforms.uRes.value as THREE.Vector2).set(this.w * this.dpr, this.h * this.dpr);
    const aspectBucket = this.camera.aspect < 0.75 ? 0 : this.camera.aspect < 1.25 ? 1 : 2;
    if ((this as any)._bucket !== aspectBucket) { (this as any)._bucket = aspectBucket; this.cache.clear(); this.applied.phase = -2; }
    this.stats.dpr = this.dpr;
  }

  private ensureParticles(K: number) {
    K = Math.max(4, Math.min(48, Math.round(K)));
    if (K === this.K) return;
    this.K = K; this.cache.clear(); this.applied.phase = -2;
    const N = 365 * K;
    if (this.points) { this.scene.remove(this.points); this.pGeo.dispose(); }
    const g = new THREE.BufferGeometry();
    const z3 = () => new THREE.BufferAttribute(new Float32Array(N * 3), 3);
    g.setAttribute('position', z3()); g.setAttribute('aFrom', z3()); g.setAttribute('aTo', z3()); g.setAttribute('cFrom', z3()); g.setAttribute('cTo', z3());
    g.setAttribute('aSz', new THREE.BufferAttribute(new Float32Array(N * 2), 2));
    const meta = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { meta[i * 2] = fract(Math.sin(i * 12.9898) * 43758.5453); meta[i * 2 + 1] = Math.floor(i / K) / 364; }
    g.setAttribute('aMeta', new THREE.BufferAttribute(meta, 2));
    this.pGeo = g; this.points = new THREE.Points(g, this.pMat); this.points.frustumCulled = false; this.points.renderOrder = 2;
    this.scene.add(this.points); this.stats.particles = N;
    if (this.entry && this.entry.pos.length !== N * 3) this.entry = null;
  }

  private setModuleShape(shape: string) {
    if (!this.modAttrs) {
      const z3 = () => new THREE.InstancedBufferAttribute(new Float32Array(365 * 3), 3);
      const meta = new Float32Array(365 * 2); for (let d = 0; d < 365; d++) { meta[d * 2] = fract(Math.sin(d * 78.233) * 43758.5453); meta[d * 2 + 1] = d / 364; }
      this.modAttrs = { mFrom: z3(), mTo: z3(), dFrom: z3(), dTo: z3(), kFrom: z3(), kTo: z3(), mMeta: new THREE.InstancedBufferAttribute(meta, 2) };
    }
    let geo = this.modGeos.get(shape);
    if (!geo) {
      geo = shape === 'rounded' || shape === 'led' ? new RoundedBoxGeometry(1, 1, 1, 2, shape === 'led' ? 0.2 : 0.12)
        : shape === 'cylinder' ? new THREE.CylinderGeometry(0.5, 0.5, 1, 18)
        : shape === 'coin' ? new THREE.CylinderGeometry(0.5, 0.5, 1, 40)
        : shape === 'plate' ? new RoundedBoxGeometry(1, 1, 1, 1, 0.06) : new THREE.BoxGeometry(1, 1, 1);
      geo.translate(0, 0.5, 0);
      Object.entries(this.modAttrs).forEach(([n, a]) => geo!.setAttribute(n, a));
      this.modGeos.set(shape, geo);
    }
    if (!this.mods) { this.mods = new THREE.InstancedMesh(geo, this.modMat, 365); this.mods.frustumCulled = false; this.scene.add(this.mods); }
    else this.mods.geometry = geo;
    this.modShapeNow = shape;
    // brand surface per shape: knurled coin edges, grooved hashboard plates, glowing status LEDs
    const m = maps();
    this.modMat.normalMap = shape === 'coin' ? m.knurl : shape === 'plate' ? m.grooves : shape === 'box' || shape === 'rounded' ? m.dots : null;
    if (this.modMat.normalMap) this.modMat.normalScale.set(0.7, 0.7);
    this.ledU.uLed.value = shape === 'led' ? 0.5 : 0;
    this.modMat.needsUpdate = true;
  }
  private resolveShape(f: string) {
    const s = this.look?.params.three.moduleShape ?? 'box';
    if (s !== 'auto') return s;
    return f === 'accumulate' ? 'coin' : f === 'structure' ? 'plate' : f === 'calendar' || f === 'landscape' || f === 'highlight' ? 'led' : 'rounded';
  }

  // ---------- brand stage (backdrop + hero objects)
  private brand() { if (!this.bm) this.bm = { dark: brandMaterials(false), light: brandMaterials(true) }; return this.bm; }
  private glowMat(kind: string) {
    const c = kind === 'amber' ? '#ff8a1e' : kind === 'lime' ? '#ebff00' : '#8f42ff';
    return new THREE.MeshStandardMaterial({ color: '#100808', emissive: new THREE.Color(c), emissiveIntensity: kind === 'amber' ? 1.7 : 1.9, roughness: 0.4 });
  }
  private ensureBackdrop(light: boolean) {
    const t = this.look!.params.three;
    const key = `${t.backdrop}:${light}:${t.glow}:${this.quality}`;
    if (key === this.backdropKey) return;
    this.backdropKey = key;
    this.scene.remove(this.backdrop);
    this.backdrop = makeBackdrop(t.backdrop as BackdropId, light ? this.brand().light : this.brand().dark, light, this.glowMat(t.glow), this.quality === 'low' ? 0.5 : 1);
    this.scene.add(this.backdrop);
    // hero objects
    this.scene.remove(this.hero.pedestal, this.hero.machine);
    const M = light ? this.brand().light : this.brand().dark;
    this.hero.pedestal = new THREE.Group(); this.hero.pedestal.add(makePlinth(M, 12, 3, 7));
    this.hero.machine = new THREE.Group(); this.hero.machine.add(makeAsic(M, this.glowMat(t.glow)));
    this.heroTextMesh = null; const txt = this.heroText; this.heroText = ''; this.setHeroText(txt);
    this.scene.add(this.hero.pedestal, this.hero.machine);
  }
  /** Extruded number on the plinth (Monument). */
  setHeroText(text: string) {
    if (text === this.heroText) return; this.heroText = text;
    if (this.heroTextMesh) { this.hero.pedestal.remove(this.heroTextMesh); this.heroTextMesh.geometry.dispose(); this.heroTextMesh = null; }
    if (!text || !this.bm) return;
    const M = this.look?.concept.ground.light ? this.brand().light : this.brand().dark;
    const size = Math.min(4.4, 12.5 / Math.max(1, text.length * 0.64));
    const t = makeText(text, M, size, 1.2, M.chrome);
    t.mesh.position.set(0, 0.02, 0.6); this.hero.pedestal.add(t.mesh); this.heroTextMesh = t.mesh;
  }

  private formation(id: FormationId): Formation {
    const k = `${id}:${this.K}:${this.publicMode}`;
    let f = this.cache.get(k);
    if (!f) {
      const p = this.look!.params.three;
      if (id === 'sculpture') this.ensureSculpture();
      f = build(id, { insight: this.insight!, K: this.K, aspect: this.camera.aspect, layout: p.calendarLayout, depth: p.depth, publicMode: this.publicMode, palette: this.look!.concept.palette, sculptPoints: this.sculpt?.points ?? null });
      this.cache.set(k, f);
    }
    return f;
  }

  private sculptInput(): SculptInput {
    const ins = this.insight!, p = this.look!.params.three;
    const fp = publicFingerprint(ins.d);
    const a = ins.d.algos[ins.d.primary];
    const known = a ? a.activeDays + a.inactiveDays : 0;
    return {
      archetype: p.sculptGeometry !== 'auto' ? p.sculptGeometry : (ins.recap.archetype?.id ?? 'journey'), form: p.sculptForm ?? 'sculpture',
      seed: fp.seed, months: fp.months, regularity: known ? a!.activeDays / known : 0.5, growth: a?.growth ?? 0,
      referrals: ins.d.referrals?.activated ?? 0, years: (ins.d.tenureDays ?? 0) / 365, activeShare: a ? a.activeDays / Math.max(1, ins.d.periodDays) : 0,
    };
  }

  private ensureSculpture() {
    if (!this.insight || !this.look) return;
    const inp = this.sculptInput();
    const key = JSON.stringify(inp);
    if (key === this.sculptKey) return;
    this.sculptKey = key;
    if (this.sculpt) { this.sculptGroup.remove(this.sculpt.group); this.sculpt.group.traverse(o => (o as THREE.Mesh).geometry?.dispose()); }
    this.sculpt = buildSculpture(inp, this.sMat, this.sAccent, this.quality === 'low' ? 0.5 : 1);
    this.sculptGroup.add(this.sculpt.group);
    [...this.cache.keys()].filter(k => k.startsWith('sculpture')).forEach(k => this.cache.delete(k));
    this.applied.phase = -2;
  }

  private applyMaterials() {
    const { three: t, shader: s } = this.look!.params;
    const m = this.sMat;
    const presets: Record<string, Partial<THREE.MeshPhysicalMaterialParameters>> = {
      anodised: { metalness: 0.85, roughness: 0.35, transmission: 0, clearcoat: 0.6, iridescence: 0 },
      silver: { metalness: 1, roughness: 0.18, transmission: 0, clearcoat: 1, iridescence: 0 },
      glass: { metalness: 0, roughness: 0.05, transmission: 1, thickness: 2, ior: 1.45, clearcoat: 1, iridescence: 0.3 },
      'violet-glass': { metalness: 0.1, roughness: 0.12, transmission: 0.9, thickness: 3, ior: 1.5, clearcoat: 1, iridescence: 0.6 },
      ceramic: { metalness: 0, roughness: 0.6, transmission: 0, clearcoat: 0.2, iridescence: 0 },
    };
    m.setValues(presets[t.material] ?? {});
    m.color.set(t.color); m.roughness = t.roughness; m.metalness = t.metalness; m.transmission = t.transmission;
    m.emissive.set(t.color); m.emissiveIntensity = t.emission;
    this.sAccent.color.set(t.accentColor); this.sAccent.emissive.set(t.accentColor); this.sAccent.emissiveIntensity = 0.3 + t.emission;
    this.modMat.color.set(t.color); this.modMat.roughness = Math.min(1, t.roughness + 0.05); this.modMat.metalness = Math.min(1, t.metalness);
    this.modUniforms.uHiCol.value.set(this.look!.concept.palette.accent);
    this.pMat.uniforms.uHiCol.value.set(this.look!.concept.palette.highlight === '#ffffff' ? this.look!.concept.palette.accent : this.look!.concept.palette.highlight);
    this.pMat.uniforms.uShape.value = SHAPE_IDX[s.particleShape];
    const add = s.additive && !this.look!.concept.ground.light;
    this.pMat.uniforms.uAdd.value = add ? 1 : 0;
    this.pMat.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; this.pMat.needsUpdate = true;
    this.sMat.needsUpdate = true;
  }

  private snapshotNow(): Snapshot {
    // CPU replica of the shader blend (without noise) so interruptions continue from where matter IS.
    const g = this.pGeo; if (!g) return { ...this.formation('cloud'), id: 'snapshot' };
    const from = g.getAttribute('aFrom').array as Float32Array, to = g.getAttribute('aTo').array as Float32Array;
    const cf = g.getAttribute('cFrom').array as Float32Array, ct = g.getAttribute('cTo').array as Float32Array;
    const sz = g.getAttribute('aSz').array as Float32Array, meta = g.getAttribute('aMeta').array as Float32Array;
    const u = this.pMat.uniforms, mix = u.uMix.value as number, st = u.uStagger.value as number, ord = u.uOrder.value as number;
    const N = from.length / 3, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
    const local = (r: number, o: number) => { const dl = (r + (o - r) * ord) * st; let m = clamp01((mix - dl) / Math.max(0.001, 1 - st)); return m * m * (3 - 2 * m); };
    for (let i = 0; i < N; i++) {
      const m = local(meta[i * 2], meta[i * 2 + 1]);
      for (let c = 0; c < 3; c++) { pos[i * 3 + c] = from[i * 3 + c] + (to[i * 3 + c] - from[i * 3 + c]) * m; col[i * 3 + c] = cf[i * 3 + c] + (ct[i * 3 + c] - cf[i * 3 + c]) * m; }
      size[i] = sz[i * 2] + (sz[i * 2 + 1] - sz[i * 2]) * m;
    }
    const mg = this.mods.geometry, mm = this.modUniforms.uMix.value;
    const mf = mg.getAttribute('mFrom').array as Float32Array, mt = mg.getAttribute('mTo').array as Float32Array, df = mg.getAttribute('dFrom').array as Float32Array, dt = mg.getAttribute('dTo').array as Float32Array, kf = mg.getAttribute('kFrom').array as Float32Array, kt = mg.getAttribute('kTo').array as Float32Array;
    const mod = { pos: lerpArr(mf, mt, mm), dim: lerpArr(df, dt, mm), col: lerpArr(kf, kt, mm) };
    const fr = this.currentFrame ?? this.formation('cloud').frame;
    return { pos, col, size, mod, frame: fr, id: 'snapshot' };
  }
  private currentFrame: Formation['frame'] | null = null;
  private fromId: string = 'cloud'; private toId: string = 'cloud';

  private upload(from: Snapshot | Formation, to: Formation) {
    const g = this.pGeo;
    (g.getAttribute('aFrom').array as Float32Array).set(from.pos); (g.getAttribute('aTo').array as Float32Array).set(to.pos);
    (g.getAttribute('cFrom').array as Float32Array).set(from.col); (g.getAttribute('cTo').array as Float32Array).set(to.col);
    const sz = g.getAttribute('aSz').array as Float32Array;
    for (let i = 0; i < to.size.length; i++) { sz[i * 2] = from.size[i]; sz[i * 2 + 1] = to.size[i]; }
    ['aFrom', 'aTo', 'cFrom', 'cTo', 'aSz'].forEach(n => (g.getAttribute(n).needsUpdate = true));
    const mg = this.mods.geometry;
    const set = (n: string, a: Float32Array) => { (mg.getAttribute(n).array as Float32Array).set(a); mg.getAttribute(n).needsUpdate = true; };
    set('mFrom', from.mod.pos); set('mTo', to.mod.pos); set('dFrom', from.mod.dim); set('dTo', to.mod.dim); set('kFrom', from.mod.col); set('kTo', to.mod.col);
  }

  active = true;
  setActive(v: boolean) { this.active = v; this.renderer.domElement.style.visibility = v ? 'visible' : 'hidden'; }
  private loop() {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    if (!this.active) { this.clock.getDelta(); return; }
    const dt = Math.min(0.1, this.clock.getDelta());
    this.frameMs = this.frameMs * 0.95 + dt * 1000 * 0.05;
    this.stats.fps = Math.round(1000 / Math.max(1, this.frameMs));
    if (this.quality === 'auto') this.adapt();
    if (!this.look || !this.insight || !this.pGeo) { this.composer.render(); return; }
    const mo = this.look.params.motion;
    const reduced = mo.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!this.paused) { this.time += dt * mo.speed; if (this.scrubT == null) this.t += dt * mo.speed; }
    if (this.scrubT != null) this.t = this.scrubT;
    this.step(dt, reduced);
    this.composer.render();
  }

  private adapt() {
    if (this.frameMs > 26) this.slowFrames++; else this.slowFrames = Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 90 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.25); this.slowFrames = 0; this.renderer.setPixelRatio(this.dpr); this.composer.setPixelRatio(this.dpr); this.resize(); }
  }

  private step(dt: number, reduced: boolean) {
    const { three: T, shader: S, motion: Mo } = this.look!.params;
    const c = this.look!.concept;
    // ---- which phase / progress
    let pi = 0; this.phases.forEach((p, i) => { if (this.t >= p.at) pi = i; });
    const phase = this.phases[pi];
    const dur = reduced ? 0.35 : Mo.transition === 'cut' ? 0.0001 : Mo.duration;
    const local = this.t - phase.at - (pi === 0 ? Mo.delay : 0);
    const prog = clamp01(local / dur);
    if (this.applied.phase !== pi || this.applied.to !== phase.f) {
      const to = this.formation(phase.f);
      const from: Snapshot | Formation = pi === 0 ? (this.entry && this.entry.pos.length === to.pos.length ? this.entry : to) : this.formation(this.phases[pi - 1].f);
      { const sh = this.resolveShape(phase.f); if (sh !== this.modShapeNow) this.setModuleShape(sh); }
      this.upload(from, to);
      this.applied = { phase: pi, from: pi === 0 ? 'entry' : this.phases[pi - 1].f, to: phase.f };
      this.fromId = pi === 0 ? ((this.entry as Snapshot)?.id ?? phase.f) : this.phases[pi - 1].f; this.toId = phase.f;
      (this as any)._fromFrame = from.frame; (this as any)._toFrame = to.frame;
      this.highlightTarget = to.highlightDay;
    }
    const e = ease(Mo.easing as Easing, prog);
    this.lastProg = e;
    const order = Mo.transition === 'sweep' ? 1 : 0;
    const stagger = reduced ? 0 : Mo.stagger;
    const u = this.pMat.uniforms;
    u.uMix.value = e; u.uStagger.value = stagger; u.uOrder.value = order;
    u.uBurst.value = reduced ? 0 : Mo.transition === 'burst' ? 1 : Mo.transition === 'morph' ? 0.25 : 0;
    u.uDip.value = Mo.transition === 'fade' || reduced ? 0.95 : 0;
    u.uTime.value = this.time; u.uNoise.value = reduced ? 0 : S.noise * 0.6; u.uFreq.value = S.frequency; u.uSpeed.value = S.speed; u.uTurb.value = S.turbulence; u.uFlow.value = reduced ? 0 : S.flow;
    u.uSize.value = S.particleSize * (this.look!.concept.ground.light ? 1.25 : 1);
    u.uScale.value = T.scale;
    Object.assign(this.modUniforms, {}); this.modUniforms.uMix.value = e; this.modUniforms.uStagger.value = stagger; this.modUniforms.uOrder.value = order; this.modUniforms.uScale.value = T.scale;
    // highlight
    const hiOn = this.highlightTarget >= 0 && this.toId === 'highlight' || (this.toId === 'structure' && this.highlightTarget >= 0 && this.sceneId === 'scale');
    this.highlightAmt += ((hiOn ? clamp01((local - dur * 0.6) / 1.2) : 0) - this.highlightAmt) * Math.min(1, dt * 4);
    u.uHi.value = this.highlightAmt; u.uHiDay.value = this.highlightTarget; this.modUniforms.uHi.value = this.highlightAmt; this.modUniforms.uHiDay.value = this.highlightTarget;

    // ---- look smoothing
    const k = Math.min(1, dt * 3);
    const L = this.look!.params.layout;
    const bgHex = L.ground === 'concept' ? c.ground.bg : L.ground === 'light' ? '#f2f2f2' : L.ground === 'violet' ? '#240e46' : '#0a0a0a';
    const light = L.ground === 'light' || (L.ground === 'concept' && c.ground.light);
    this.looks.bg.lerp(new THREE.Color(bgHex), k);
    const [cm1, cm2] = COLOR_MAPS[S.colorMap];
    const bTarget = light ? new THREE.Color('#d6b0ff') : new THREE.Color(cm1).multiplyScalar(S.colorMap === 'silver' ? 0.22 : 0.3);
    this.looks.b.lerp(bTarget, k); this.looks.c.lerp(new THREE.Color(cm2), k);
    const bu = this.bgMat.uniforms;
    bu.uA.value.copy(this.looks.bg); bu.uB.value.copy(this.looks.b); bu.uC.value.copy(this.looks.c); bu.uInk.value.set(light ? '#000000' : '#ffffff');
    const renderMode = T.backdrop === 'render';
    bu.uPreset.value = renderMode ? 9 : PRESET_IDX[S.preset]; if (renderMode) bu.uA.value.set('#000000'); bu.uTime.value = this.time; bu.uNoise.value = S.noise; bu.uDist.value = S.distortion; bu.uFlow.value = S.flow; bu.uSpeed.value = reduced ? 0 : S.speed;
    bu.uTurb.value = S.turbulence; bu.uGlow.value = S.glow; bu.uFreq.value = S.frequency; bu.uAmp.value = S.amplitude; bu.uSeed.value = S.seed; bu.uLight.value = light ? 1 : 0;
    this.bloom.enabled = !light && S.glow > 0.02 && this.quality !== 'low';
    this.bloom.strength = S.glow * 0.7; this.bloom.threshold = T.backdrop !== 'none' && T.backdrop !== 'render' ? 0.82 : 0.5; this.bloom.radius = 0.38;

    const sculptNow = this.toId === 'sculpture' ? e : this.fromId === 'sculpture' ? 1 - e : 0;
    this.looks.part += (T.particles * (sculptNow > 0.5 && T.sculpture > 0.7 ? 0.55 : 1) - this.looks.part) * k;
    this.looks.mod += (T.modules - this.looks.mod) * k;
    this.looks.sc += (T.sculpture * sculptNow - this.looks.sc) * Math.min(1, dt * 5);
    u.uAlpha.value = this.looks.part;
    this.modUniforms.uVis.value = this.looks.mod; this.mods.visible = this.looks.mod > 0.01;

    // sculpture
    const sv = this.looks.sc;
    this.sculptGroup.visible = sv > 0.01;
    this.sMat.opacity = Math.min(1, sv * 1.2); this.sAccent.opacity = this.sMat.opacity;
    this.sMat.transparent = this.sMat.opacity < 0.99 || T.transmission > 0;
    this.sculptGroup.scale.setScalar(T.scale * (0.85 + 0.15 * sv));
    if (this.sculpt) this.sculpt.motion(reduced ? 0 : this.time * T.rotation, this.sculpt.group);
    if (this.points) this.points.rotation.y = this.sculpt && sculptNow > 0.5 ? this.sculpt.group.rotation.y * (1 - 0) : 0;
    if (this.points && sculptNow <= 0.5) this.points.rotation.y = 0;
    this.points.rotation.x = this.sculpt && sculptNow > 0.5 ? this.sculpt.group.rotation.x : 0;
    this.points.position.y = this.sculpt && sculptNow > 0.5 ? this.sculpt.group.position.y : 0;

    // lights
    this.key.intensity = T.keyLight; this.rim.intensity = T.rimLight; this.rim.color.set(c.palette.accent === '#ebff00' ? '#8f42ff' : c.palette.accent);
    (this.scene as any).environmentIntensity = T.envLight * (light ? 1 : 0.55); this.amb.intensity = light ? 0.6 : 0.15;
    this.renderer.toneMappingExposure = light ? 1.0 : 1.05;

    // brand stage: backdrop follows the camera target; hero objects rise in with their formation
    this.ensureBackdrop(light);
    {
      const fr = this.currentFrame; const s = fr ? Math.max(0.7, Math.min(2.6, Math.max(fr.size[0], fr.size[1]) / 24)) : 1;
      this.backdrop.position.copy(this.camTarget); this.backdrop.scale.setScalar(s);
      this.backdrop.rotation.y = Math.atan2(this.camPos.x - this.camTarget.x, this.camPos.z - this.camTarget.z);
      this.backdrop.visible = T.backdrop !== 'none' && T.backdrop !== 'render';
      const dist = this.camPos.distanceTo(this.camTarget);
      const fogCol = this.looks.bg.clone();
      if (T.backdrop !== 'none' && T.backdrop !== 'render') { if (!(this.scene.fog instanceof THREE.Fog)) this.scene.fog = new THREE.Fog(fogCol, 1, 2); const f = this.scene.fog as THREE.Fog; f.color.copy(fogCol); f.near = dist * 1.05; f.far = dist * (1.9 + T.backdropDepth * 2.2); }
      else this.scene.fog = null;
      const hv = (kind: string) => (this.toId === kind ? e : 0) + (this.fromId === kind ? 1 - e : 0);
      const pv = hv('pedestal'), mv = hv('machine');
      this.hero.pedestal.visible = pv > 0.01; this.hero.pedestal.scale.setScalar(Math.max(0.001, Math.sqrt(pv)) * T.scale); this.hero.pedestal.position.y = -(1 - pv) * 4;
      this.hero.machine.visible = mv > 0.01; this.hero.machine.scale.setScalar(Math.max(0.001, Math.sqrt(mv)) * T.scale); this.hero.machine.position.y = -(1 - mv) * 3;
      const blades = this.hero.machine.getObjectByName('blades'); if (blades) blades.rotation.z -= dt * (reduced ? 0 : 6 + mv * 10);
      this.hero.pedestal.rotation.y = reduced ? 0 : Math.sin(this.time * 0.25 * T.rotation) * 0.35;
      this.backdrop.traverse(o => { if (o.name === 'blades') o.rotation.z -= dt * (reduced ? 0 : 4); });
    }
    // contact shadow under the current object
    const sh = this.shadow; const shOp = T.shadows * (this.toId === 'sculpture' || this.toId === 'landscape' || this.toId === 'highlight' || this.toId === 'structure' || this.toId === 'accumulate' ? 1 : 0);
    (sh.material as THREE.MeshBasicMaterial).opacity += (shOp * (light ? 0.6 : 0.9) - (sh.material as THREE.MeshBasicMaterial).opacity) * k;
    const ff = (this as any)._toFrame as Formation['frame'] | undefined;
    if (ff) { sh.position.set(0, this.toId === 'sculpture' ? -7 : this.toId === 'structure' ? -8.2 : this.toId === 'accumulate' ? -7.5 : -0.05, 0); sh.scale.set(ff.size[0] * 1.3, 1, (this.toId === 'sculpture' ? ff.size[0] : 16) * 1.1); }

    this.updateCamera(k, false, reduced);
  }
  private highlightTarget = -1;

  private updateCamera(k: number, immediate = false, reduced = false) {
    const T = this.look!.params.three, Mo = this.look!.params.motion;
    const f0 = (this as any)._fromFrame as Formation['frame'] | undefined, f1 = (this as any)._toFrame as Formation['frame'] | undefined;
    if (!f1) return;
    const e = this.lastProg;
    const lerp = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * e);
    const frame = f0 ? { center: lerp(f0.center, f1.center), size: lerp(f0.size, f1.size), dir: lerp(f0.dir, f1.dir) } : f1;
    this.currentFrame = frame as Formation['frame'];
    const fov = T.fov; this.camera.fov += (fov - this.camera.fov) * (immediate ? 1 : k);
    const aspect = this.camera.aspect;
    const usable = 1 - this.safe.top - this.safe.bottom;
    const tan = Math.tan(THREE.MathUtils.degToRad(fov) / 2);
    const dist = Math.max((frame.size[1] / 2) / (tan * Math.max(0.35, usable)), (frame.size[0] / 2) / (tan * aspect)) * 1.06 * T.distance;
    const dir = new THREE.Vector3(...(frame.dir as [number, number, number])).normalize();
    const angle = THREE.MathUtils.degToRad(T.cameraAngle), tilt = THREE.MathUtils.degToRad(T.cameraTilt);
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
    if (right.lengthSq() > 0.001) dir.applyAxisAngle(right, -tilt);
    let cd = dist;
    const t = reduced ? 0 : this.t;
    const ch = reduced ? 'static' : Mo.choreography;
    if (ch === 'orbit') dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(t * 0.12) * 0.22);
    if (ch === 'dolly') cd *= 1.08 - Math.min(0.12, t * 0.012);
    const target = new THREE.Vector3(...(frame.center as [number, number, number]));
    const pos = target.clone().add(dir.multiplyScalar(cd));
    if (ch === 'drift') pos.add(new THREE.Vector3(Math.sin(this.time * 0.37) * 0.4, Math.sin(this.time * 0.29) * 0.3, 0));
    if (Math.abs(frame.dir[0]) < 0.001 && Math.abs(frame.dir[2]) < 0.01 && frame.dir[1] > 0.9) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    const kk = immediate ? 1 : Math.min(1, k * 1.2);
    this.camPos.lerp(pos, kk); this.camTarget.lerp(target, kk);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camTarget);
    // shift the image so the object centers in the area not covered by UI copy
    const shift = (this.safe.bottom - this.safe.top) / 2;
    if (Math.abs(shift) > 0.001) this.camera.setViewOffset(this.w, this.h, 0, this.h * shift, this.w, this.h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.pMat.uniforms.uProj.value = (this.h * this.renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
  }
}

const fract = (x: number) => x - Math.floor(x);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
function lerpArr(a: Float32Array, b: Float32Array, t: number) { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; }
export { hex };
