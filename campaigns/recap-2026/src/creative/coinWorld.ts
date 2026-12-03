// Coin World — ONE realtime 3D scene built from the team's EMCD coin model (Coin.stl → LODs).
// Every story beat is a formation of the same coins (one per day × slots), driven by the user's data.
// Between beats the coins physically fly, flip and restack into the next formation:
//   (with asic.glb) one hero ASIC → an aisle of miners → a twisted tower of miners; coins: ring → carpet of days → monthly reward stacks → weekly tower row → calendar city → record column
//   → DNA helix → hero coin on a plinth → stairs into 2027.
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { Insight } from '../engine/personalization';
import { cellOf } from './formations';
import coinLoUrl from '../assets/models/coin_lo.stl?url';
import coinHiUrl from '../assets/models/coin_hi.stl?url';
import asicUrl from '../assets/models/asic.glb?url';
// Scene props exported from the team's .blend sources on Stefan's Mac (see docs/RULES.md §2): trophy (best), wallet (rewards), lock (consistency), bull (scale), card (poster).
// Any glb dropped into assets/models/props/ is picked up by name; a missing prop simply isn't shown.
const PROP_URLS = import.meta.glob('../assets/models/props/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>; // hero ASIC from EMCD Miners/Farm-light.blend, fan = separate node
import { mulberry32, toDate } from '../data/rng';

const DAYS = 365;
type Tint = 0 | 1 | 2 | 3; // black · chrome · violet · dim
interface Slot { p: THREE.Vector3; q: THREE.Quaternion; s: number; tint: Tint }
interface Shot { slots: Slot[]; target: THREE.Vector3; cam: THREE.Vector3; spin?: boolean; plinth?: number; hero?: { p: THREE.Vector3; s: number }; units?: Unit[]; heroUnit?: boolean; props?: PropPose[] }
interface PropPose { name: string; p: THREE.Vector3; s: number; yaw: number }
// one ASIC of the fleet: position (base on the floor unless lifted), yaw (front = +Z when yaw 0), uniform scale
interface Unit { p: THREE.Vector3; yaw: number; s: number }
const UNITS = 40;

const TINTS = [new THREE.Color('#1b1b1e'), new THREE.Color('#c9c9cf'), new THREE.Color('#7b4dff'), new THREE.Color('#0d0d0f')];
const UP = new THREE.Vector3(0, 1, 0);
const qFlat = () => new THREE.Quaternion();                                                         // lying flat (axis +Y)
const qEdge = (yaw = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, yaw, 0, 'YXZ')); // standing on edge

export class CoinWorld {
  private renderer: THREE.WebGLRenderer; private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  private composer: EffectComposer; private bloom: UnrealBloomPass;
  private coins: THREE.InstancedMesh | null = null; private hero: THREE.Mesh | null = null;
  // the fleet: instanced ASIC bodies + fans from asic.glb; every scene is a formation of the same machines
  private bodies: THREE.InstancedMesh | null = null; private fans: THREE.InstancedMesh | null = null;
  private fanOff = new THREE.Vector3(); private fanAng = 0; private fanGlow = new THREE.PointLight('#8f42ff', 0, 7, 1.6);
  private uFrom: Unit[] = []; private uTo: Unit[] = []; private uCur: Unit[] = []; private uOrder = new Float32Array(UNITS).map((_, i) => (i * 0.6180339) % 1);
  private props = new Map<string, { g: THREE.Group; k: number }>();
  private ASIC_H = 0.488; // body height when the longest side is 1
  private plinth: THREE.Mesh; private glow: THREE.PointLight;
  private N: number; private S: number;
  private from: Slot[] = []; private to: Slot[] = []; private cur: Slot[] = [];
  private shot: Shot | null = null; private prevShot: Shot | null = null;
  private order: Float32Array; private t = 0; private time = 0; private raf = 0; private clock = new THREE.Clock();
  private insight: Insight | null = null; private sceneId = 'genesis';
  private camPos = new THREE.Vector3(0, 6, 22); private camTgt = new THREE.Vector3(0, 2, 0);
  private ro: ResizeObserver; private ready = false; private pending: string | null = null;
  private T = 0.0725; // coin thickness (diameter = 1), from the model
  private dummy = new THREE.Object3D(); private col = new THREE.Color();
  opts = { duration: 2.4, speed: 1, reduced: false, paused: false, scrub: null as number | null, quality: 'auto' as 'auto' | 'low' | 'medium' | 'high' };

  constructor(private host: HTMLElement, private base = 'models/') {
    this.S = 4; this.N = DAYS * this.S;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.renderer.toneMapping = THREE.AgXToneMapping; this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const cv = this.renderer.domElement; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    this.scene.background = new THREE.Color('#000000');
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (this.scene as any).environmentIntensity = 0.22;
    this.scene.fog = new THREE.Fog('#000000', 30, 75);

    // lights: hard key top-left, violet rim, soft top
    const key = new THREE.DirectionalLight('#ffffff', 3.2); key.position.set(-9, 16, 10); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    const rim = new THREE.DirectionalLight('#8f42ff', 4.5); rim.position.set(10, 6, -12);
    const top = new THREE.DirectionalLight('#ffffff', 0.6); top.position.set(0, 20, 0);
    this.glow = new THREE.PointLight('#8f42ff', 0, 10, 2);
    this.scene.add(key, rim, top, this.glow);

    // floor: dark mirror under a nearly-black satin layer → soft reflections like the brand renders
    const mirror = new Reflector(new THREE.PlaneGeometry(160, 160), { color: new THREE.Color('#2a2a30'), textureWidth: 1024, textureHeight: 1024 });
    mirror.rotation.x = -Math.PI / 2; mirror.position.y = -0.002; this.scene.add(mirror);
    const satin = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: '#000', roughness: 0.6, metalness: 0, transparent: true, opacity: 0.82 }));
    satin.rotation.x = -Math.PI / 2; satin.receiveShadow = true; this.scene.add(satin);
    const plinthMat = new THREE.MeshPhysicalMaterial({ color: '#0d0d10', metalness: 0.85, roughness: 0.34, clearcoat: 0.6 });
    this.plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.42, 128), plinthMat); this.plinth.castShadow = this.plinth.receiveShadow = true;
    this.plinth.position.y = -1; this.scene.add(this.plinth);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.5, 0.88); this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    const r = mulberry32(2026); this.order = new Float32Array(this.N).map(() => r());
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); this.resize();
    this.load().catch(e => console.error('[CoinWorld] load failed', e));
    const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
  }

  private async load() {
    const loader = new STLLoader();
    const prep = (g: THREE.BufferGeometry) => {
      g.deleteAttribute('normal'); let m = mergeVertices(g, 1e-5); m = toCreasedNormals(m, Math.PI / 5);
      m.computeBoundingBox(); const bb = m.boundingBox!; const c = bb.getCenter(new THREE.Vector3()); m.translate(-c.x, -c.y, -c.z);
      const sz = bb.getSize(new THREE.Vector3()); const thin = sz.x < sz.y && sz.x < sz.z ? 'x' : sz.z < sz.y ? 'z' : 'y';
      if (thin === 'x') m.rotateZ(Math.PI / 2); if (thin === 'z') m.rotateX(Math.PI / 2);
      m.computeBoundingBox(); const s2 = m.boundingBox!.getSize(new THREE.Vector3()); const k = 1 / Math.max(s2.x, s2.z); m.scale(k, k, k);
      this.T = s2.y * k; return m;
    };
    // models are inlined as data: URLs; decode them directly — the artifact sandbox may block fetch() of data: URLs (CSP connect-src)
    const gl0 = new GLTFLoader();
    const parseGlb = async (url: string) => { try { return await gl0.parseAsync(await bytes(url), ''); } catch (e) { console.error('[CoinWorld] glb failed', e); return null; } };
    const [lo, hi, gl] = await Promise.all([bytes(coinLoUrl).then(b => loader.parse(b)), bytes(coinHiUrl).then(b => loader.parse(b)), parseGlb(asicUrl)]);
    if (gl) {
      // graphite body that catches the key + violet rim; fans glow violet from inside the shroud
      const bodyM = new THREE.MeshPhysicalMaterial({ color: '#3a3a44', metalness: 0.8, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.3 });
      const fanM = new THREE.MeshPhysicalMaterial({ color: '#141418', metalness: 0.5, roughness: 0.4, emissive: '#5b2bd6', emissiveIntensity: 0.7 });
      gl.scene.updateMatrixWorld(true);
      const bodyMesh = gl.scene.getObjectByName('body') as THREE.Mesh, fanMesh = gl.scene.getObjectByName('fan') as THREE.Mesh;
      const bg = bodyMesh.geometry.clone().applyMatrix4(bodyMesh.matrixWorld); bg.computeBoundingBox();
      const minY = bg.boundingBox!.min.y; this.ASIC_H = bg.boundingBox!.max.y - minY; bg.translate(0, -minY, 0); // base on y = 0
      this.fanOff.copy(fanMesh.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, -minY, 0));
      const fg = fanMesh.geometry.clone();
      this.bodies = new THREE.InstancedMesh(bg, bodyM, UNITS); this.fans = new THREE.InstancedMesh(fg, fanM, UNITS);
      for (const m of [this.bodies, this.fans]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(m); }
      this.scene.add(this.fanGlow);
    }
    await Promise.all(Object.entries(PROP_URLS).map(async ([path, url]) => {
      const name = path.split('/').pop()!.replace(/\.glb$/, '');
      const g = await parseGlb(url); if (!g) return;
      // normalise: longest side 1, base on y = 0, centred in x/z
      const box = new THREE.Box3().setFromObject(g.scene), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const k = 1 / Math.max(size.x, size.y, size.z); g.scene.position.set(-c.x * k, -box.min.y * k, -c.z * k); g.scene.scale.setScalar(k);
      g.scene.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
      const holder = new THREE.Group(); holder.add(g.scene); holder.visible = false; this.scene.add(holder); this.props.set(name, { g: holder, k: 0 });
    }));
    const gLo = prep(lo), gHi = prep(hi);
    const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0.92, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 });
    this.coins = new THREE.InstancedMesh(gLo, mat, this.N); this.coins.castShadow = true; this.coins.receiveShadow = true;
    this.coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.coins.frustumCulled = false;
    this.coins.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.N * 3), 3);
    this.scene.add(this.coins);
    this.hero = new THREE.Mesh(gHi, new THREE.MeshPhysicalMaterial({ color: '#d9d9de', metalness: 1, roughness: 0.16, clearcoat: 1 }));
    this.hero.castShadow = true; this.hero.visible = false; this.scene.add(this.hero);
    this.ready = true;
    const hu = this.hiddenUnits(); this.uCur = hu.map(cloneUnit); this.uFrom = hu.map(cloneUnit); this.uTo = hu.map(cloneUnit);
    const hidden = this.hidden(); this.cur = hidden.map(cloneSlot); this.from = hidden.map(cloneSlot); this.to = hidden.map(cloneSlot);
    if (this.pending) this.show(this.pending, true);
  }

  setInsight(ins: Insight) { this.insight = ins; if (this.ready) this.show(this.sceneId, true); }
  show(id: string, instant = false) {
    this.sceneId = id; if (!this.ready || !this.insight) { this.pending = id; return; }
    this.pending = null;
    this.prevShot = this.shot; this.shot = this.build(id);
    this.from = this.cur.map(cloneSlot); this.to = this.shot.slots; this.t = instant ? 99 : 0;
    this.uFrom = this.uCur.map(cloneUnit);
    // machines not used by the next scene sink into the floor where they stand
    this.uTo = this.shot.units ?? this.uCur.map(u => ({ p: u.p.clone().setY(-this.ASIC_H * u.s - 0.2), yaw: u.yaw, s: u.s * 0.7 }));
  }

  /** Choreography export for the Cycles film on Stefan's Mac (film-src/coinworld): every formation in story order, same data as the realtime scene. */
  exportChoreo(ids: string[]) {
    if (!this.ready || !this.insight) return null;
    const r = (n: number) => Math.round(n * 1e4) / 1e4, v = (x: THREE.Vector3) => [r(x.x), r(x.y), r(x.z)], qq = (x: THREE.Quaternion) => [r(x.x), r(x.y), r(x.z), r(x.w)];
    const hidden = this.hidden().map(sl => [...v(sl.p), ...qq(sl.q), r(sl.s), sl.tint]);
    const shots = ids.map(id => {
      const sh = this.build(id);
      return {
        id, target: v(sh.target), cam: v(sh.cam), spin: !!sh.spin, plinth: sh.plinth ?? 0, heroUnit: !!sh.heroUnit,
        hero: sh.hero ? { p: v(sh.hero.p), s: r(sh.hero.s) } : null,
        // coins: [px,py,pz, qx,qy,qz,qw, scale, tint]  (tint 0 black · 1 chrome · 2 violet · 3 dim)
        coins: sh.slots.map(sl => [...v(sl.p), ...qq(sl.q), r(sl.s), sl.tint]),
        units: sh.units ? sh.units.map(u => [...v(u.p), r(u.yaw), r(u.s)]) : null,
        props: (sh.props ?? []).map(pp => ({ name: pp.name, p: v(pp.p), s: r(pp.s), yaw: r(pp.yaw) })),
      };
    });
    return {
      version: 1, units: UNITS, coinsN: this.N, coinThickness: this.T, asicHeight: r(this.ASIC_H), fanOffset: v(this.fanOff),
      order: Array.from(this.order, r), unitOrder: Array.from(this.uOrder, r), hiddenCoins: hidden,
      hiddenUnits: this.hiddenUnits().map(u => [...v(u.p), r(u.yaw), r(u.s)]),
      tints: TINTS.map(c => '#' + c.getHexString()), timing: { duration: this.opts.duration, stagger: 0.55, unitStaggerK: 0.8 },
      shots,
    };
  }

  // ---------------- formations (deterministic, data-driven)
  private hidden(): Slot[] {
    const r = mulberry32(7);
    return Array.from({ length: this.N }, () => ({ p: new THREE.Vector3((r() - 0.5) * 30, 26 + r() * 14, (r() - 0.5) * 30 - 6), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), s: 0, tint: 0 as Tint }));
  }
  private hiddenUnits(): Unit[] { return Array.from({ length: UNITS }, (_, i) => ({ p: new THREE.Vector3(((i % 8) - 3.5) * 2, -3, -Math.floor(i / 8) * 2), yaw: 0, s: 0.001 })); }
  private build(id0: string): Shot {
    const id = id0 === 'fleet' ? 'scale' : id0 === 'network' ? 'genesis' : id0 === 'efficiency' ? 'consistency' : id0;
    const ins = this.insight!, d = ins.d, a = d.algos[d.primary];
    const slots = this.hidden(); const T = this.T;
    const put = (i: number, p: THREE.Vector3, q: THREE.Quaternion, s = 1, tint: Tint = 0) => { slots[i] = { p, q, s, tint }; };
    const idx = (day: number, k: number) => day * this.S + k;
    const level = (day: number) => (a && a.states[day] === 'active' ? a.levels[day] : 0);
    const rgen = mulberry32(d.fixture.seed);
    let shot: Shot = { slots, target: new THREE.Vector3(0, 1.5, 0), cam: new THREE.Vector3(0, 5, 16) };
    switch (id) {
      case 'genesis': case 'onboarding': {
        // a ring of the year's coins standing on edge around one hero coin
        for (let dd = 0; dd < DAYS; dd++) { const th = (dd / DAYS) * Math.PI * 2; const R = 6.5; put(idx(dd, 0), new THREE.Vector3(Math.cos(th) * R, 0.5, Math.sin(th) * R), qEdge(-th + Math.PI / 2), level(dd) || dd % 2 ? 1 : 0.7, level(dd) >= 3 ? 1 : 0); }
        // the first machine: one ASIC at the centre of the year (it floats in, the rest of the fleet waits below the floor)
        const units = this.bodies ? this.hiddenUnits().map((u, i) => i === 0 ? { p: new THREE.Vector3(0, 0.55, 0), yaw: -0.55, s: 3.4 } : u) : undefined;
        shot = { slots, target: new THREE.Vector3(0, 1.4, 0), cam: new THREE.Vector3(0, 3.2, 13.5), ...(units ? { units, heroUnit: true } : { hero: { p: new THREE.Vector3(0, 1.6, 0), s: 3.0 } }), spin: true };
        break;
      }
      case 'journey': {
        if (this.bodies) {
          // the fleet lines up: an aisle of miners (count ∝ the share of the year you mined), the year's days as a carpet of coins
          const share = Math.max(0, Math.min(1, (d.accountActiveDays ?? a?.activeDays ?? 0) / Math.max(1, a ? a.states.filter(x => x !== 'outside').length : DAYS)));
          const n = Math.max(6, Math.round(UNITS * (0.25 + 0.75 * share)));
          const units = this.hiddenUnits();
          for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 4), lvl = Math.floor(i / 2) % 2;
            units[i] = { p: new THREE.Vector3(side * 2.6, lvl * this.ASIC_H * 2.05 + 0.02, 2 - k * 2.25), yaw: -side * Math.PI / 2, s: 2.05 }; }
          for (let dd = 0; dd < DAYS; dd++) {
            const st = a?.states[dd]; if (st === 'outside') continue;
            const row = Math.floor(dd / 5), col = (dd % 5) - 2;
            put(idx(dd, 0), new THREE.Vector3(col * 0.56, T * 0.5 * 0.5, 4 - row * 0.5), new THREE.Quaternion().setFromAxisAngle(UP, dd), st === 'active' ? 0.5 : 0.36, st === 'active' ? (level(dd) >= 3 ? 1 : 0) : 3);
          }
          shot = { slots, units, target: new THREE.Vector3(0, 0.4, -9), cam: new THREE.Vector3(0.4, 3.6, 11) };
          break;
        }
        // (no ASIC model) the year as a path of coins on edge, spiralling outward from January
        for (let dd = 0; dd < DAYS; dd++) {
          const t = dd / DAYS, th = t * Math.PI * 5.2, R = 1.2 + t * 9.5;
          const st = a?.states[dd];
          if (st === 'outside') continue;
          const p = new THREE.Vector3(Math.cos(th) * R, 0.5, Math.sin(th) * R);
          put(idx(dd, 0), p, qEdge(-th), st === 'active' ? 1 : 0.6, st === 'active' ? (level(dd) >= 3 ? 1 : 0) : 3);
        }
        shot = { slots, target: new THREE.Vector3(0, 0, 0.5), cam: new THREE.Vector3(2, 15, 15) };
        break;
      }
      case 'rewards': {
        // 12 monthly stacks in an arc; height ∝ that month's accrual (primary coin); one coin per day, extra slots fill
        const r0 = d.rewards[0]; const mm = r0 ? r0.monthly : new Array(12).fill(0); const max = Math.max(1e-12, ...mm);
        let used = 0;
        for (let m = 0; m < 12; m++) {
          const n = Math.round((mm[m] / max) * 34); const th = (m - 5.5) * 0.17;
          const base = new THREE.Vector3(Math.sin(th) * 14, 0, -Math.cos(th) * 14 + 12);
          for (let k = 0; k < n && used < this.N; k++, used++) put(used, base.clone().add(new THREE.Vector3((rgen() - 0.5) * 0.03, T * 0.5 + k * T * 1.02, (rgen() - 0.5) * 0.03)), new THREE.Quaternion().setFromAxisAngle(UP, k * 0.7), 1, m === r0?.bestMonth ? (k === n - 1 ? 2 : 1) : 0);
        }
        // rewards come out of the machine: the hero ASIC stands behind the arc of monthly stacks
        const units = this.bodies ? this.hiddenUnits().map((u, i) => i === 0 ? { p: new THREE.Vector3(0, 2.4, -10), yaw: 0, s: 4 } : u) : undefined;
        shot = { slots, target: new THREE.Vector3(0, 1.6, -1), cam: new THREE.Vector3(0.5, 5.5, 24), ...(units ? { units, heroUnit: true } : {}), props: [{ name: 'wallet', p: new THREE.Vector3(0, 0, 2.2), s: 2.6, yaw: 0 }] };
        break;
      }
      case 'scale': {
        if (this.bodies) {
          const mon = a?.monthly ?? []; const months = mon.map((v, m) => ({ v: v ?? 0, m })).filter(x => x.v > 0);
          const maxV = Math.max(1e-9, ...months.map(x => x.v));
          const units = this.hiddenUnits(); let y = 0.02;
          months.forEach((x, i) => { const sc = 1.25 + 0.35 * (x.v / maxV); units[i] = { p: new THREE.Vector3(0, y, 0), yaw: -0.7 + i * 0.16, s: sc }; y += this.ASIC_H * sc + 0.03; });
          const wk = a?.weekly ?? []; const wmax = Math.max(1e-9, ...wk.map(v => v ?? 0)); let used = 0;
          for (let w = 0; w < 53; w++) { const n = Math.round(((wk[w] ?? 0) / wmax) * 12); const th = (w / 53) * Math.PI * 2; const R = 3.4;
            for (let k = 0; k < n && used < this.N; k++, used++) put(used, new THREE.Vector3(Math.cos(th) * R, T * 0.5 + k * T * 1.02, Math.sin(th) * R), new THREE.Quaternion().setFromAxisAngle(UP, k * 0.9 + w), 0.62, w > 40 ? 1 : 0); }
          const top = Math.max(2, y + (this.props.has('bull') ? 1.25 : 0));
          shot = { slots, units, target: new THREE.Vector3(0, top * 0.72, 0), cam: new THREE.Vector3(4, top * 0.3, 10 + top * 1.25), spin: true, props: [{ name: 'bull', p: new THREE.Vector3(0, y, 0), s: 1.7, yaw: -0.4 }] };
          break;
        }
        // weekly stacks in a row receding into depth: a skyline of growth
        const wk = a?.weekly ?? []; const max = Math.max(1e-9, ...wk.map(v => v ?? 0)); let used = 0;
        let peakW = a?.peak ? Math.floor(d.days.indexOf(a.peak.date) / 7) : -1;
        for (let w = 0; w < 53; w++) {
          const n = Math.round(((wk[w] ?? 0) / max) * 26); const x = (w % 2 ? 0.62 : -0.62), z = 6 - w * 0.95;
          for (let k = 0; k < n && used < this.N; k++, used++) put(used, new THREE.Vector3(x, T * 0.5 + k * T * 1.02, z), new THREE.Quaternion().setFromAxisAngle(UP, k * 0.9), 1, w === peakW ? 2 : w > 40 ? 1 : 0);
        }
        shot = { slots, target: new THREE.Vector3(0, 0.6, -10), cam: new THREE.Vector3(6.5, 3.4, 11) };
        break;
      }
      case 'consistency': case 'best': {
        // the calendar as a city: one stack per day (0–4 coins by intensity); missing = a coin on edge; outside = none
        const peakDay = ins.best?.dayIndex ?? -1;
        for (let dd = 0; dd < DAYS; dd++) {
          const [cx, cz] = cellOf(dd, 'halves'); const st = a?.states[dd] ?? 'outside';
          const p0 = new THREE.Vector3(cx * 1.08, 0, cz * 1.08);
          if (st === 'outside') continue;
          if (st === 'missing') { put(idx(dd, 0), p0.clone().setY(0.5), qEdge(0.6), 0.85, 3); continue; }
          const n = st === 'inactive' ? 1 : 1 + level(dd);
          const hi = id === 'best' && dd === peakDay;
          const count = hi ? this.S : Math.min(n, this.S);
          for (let k = 0; k < count; k++) put(idx(dd, k), p0.clone().setY(T * 0.5 + k * T * (hi ? 3.2 : 1.02)), new THREE.Quaternion().setFromAxisAngle(UP, k * 0.8 + dd), st === 'inactive' ? 0.75 : 1, hi ? 2 : id === 'best' ? 3 : level(dd) >= 4 ? 1 : 0);
        }
        shot = id === 'best' && peakDay >= 0
          ? (() => { const [cx, cz] = cellOf(peakDay, 'halves'); const t = new THREE.Vector3(cx * 1.08, 0.4, cz * 1.08);
              // the record day: the violet column, a trophy beside it (when exported)
              return { slots, target: t, cam: t.clone().add(new THREE.Vector3(3.2, 3.4, 6.5)), props: [{ name: 'trophy', p: t.clone().add(new THREE.Vector3(0.8, -0.4, 0.35)), s: 1.05, yaw: 0.46 }] }; })()
          : { slots, target: new THREE.Vector3(0, 0, 0), cam: new THREE.Vector3(5, 17, 17), props: [{ name: 'lock', p: new THREE.Vector3(0, 1.2, 2), s: 2.5, yaw: -0.3 }] };
        break;
      }
      case 'dna': {
        // a double helix of coins facing outward, rungs every few turns
        const n = 120;
        for (let i = 0; i < n; i++) {
          const y = 0.6 + i * 0.075, th = i * 0.28;
          for (const s of [0, 1]) { const a2 = th + s * Math.PI; const p = new THREE.Vector3(Math.cos(a2) * 1.25, y, Math.sin(a2) * 1.25);
            put(i * 2 + s, p, qEdge(-a2 + Math.PI / 2), 0.7, s ? 1 : (i % 15 === 0 ? 2 : 0)); }
          if (i % 6 === 0) for (let k = 1; k < 4; k++) { const p = new THREE.Vector3(Math.cos(th) * 1.25 * (1 - k / 2), y, Math.sin(th) * 1.25 * (1 - k / 2)); put(n * 2 + i * 3 + k, p, qFlat(), 0.32, 1); }
        }
        shot = { slots, target: new THREE.Vector3(0, 5.0, 0), cam: new THREE.Vector3(0, 6.5, 13), spin: true, plinth: 1 };
        break;
      }
      case 'poster': {
        // hero coin on a plinth; the year's monthly stacks as a low crown behind it
        const r0 = d.rewards[0]; const mm = r0 ? r0.monthly : new Array(12).fill(0); const max = Math.max(1e-12, ...mm); let used = 0;
        for (let m = 0; m < 12; m++) { const n = Math.round((mm[m] / max) * 10); const th = Math.PI * (0.15 + 0.7 * (m / 11)); const base = new THREE.Vector3(Math.cos(th) * 5, 0, -Math.sin(th) * 5);
          for (let k = 0; k < n; k++, used++) put(used, base.clone().setY(T * 0.5 + k * T * 1.02), new THREE.Quaternion().setFromAxisAngle(UP, k), 0.8, 0); }
        shot = { slots, target: new THREE.Vector3(0, 1.6, 0), cam: new THREE.Vector3(0.6, 2.6, 10), hero: { p: new THREE.Vector3(0, 1.95, 0), s: 2.6 }, plinth: 1, spin: true, props: [{ name: 'card', p: new THREE.Vector3(-2.5, 0, -1.4), s: 2.6, yaw: 0.55 }] };
        break;
      }
      case 'next': {
        // stairs of stacks rising into the distance; the far steps are violet — not built yet
        let used = 0;
        for (let st = 0; st < 12; st++) { const n = 3 + st * 3; const z = 4 - st * 1.6, x = -2 + st * 0.35;
          for (let col = 0; col < 3; col++) for (let k = 0; k < n && used < this.N; k++, used++) put(used, new THREE.Vector3(x + (col - 1) * 1.02, T * 0.5 + k * T * 1.02, z), new THREE.Quaternion().setFromAxisAngle(UP, k * 0.6), 1, st > 7 ? 2 : st > 4 ? 1 : 0); }
        // the next machine waits on the top step
        const top = 3 + 11 * 3; const units = this.bodies ? this.hiddenUnits().map((u, i) => i === 0 ? { p: new THREE.Vector3(1.85, T * top * 1.02 + 0.02, -13.6), yaw: -0.26, s: 2.2 } : u) : undefined;
        shot = { slots, target: new THREE.Vector3(0.5, 1.4, -4), cam: new THREE.Vector3(-4.5, 2.2, 10), ...(units ? { units, heroUnit: true } : {}) };
        break;
      }
    }
    return shot;
  }

  // ---------------- animation
  private frame() {
    const dt = Math.min(0.1, this.clock.getDelta()) * this.opts.speed;
    if (!this.opts.paused) { this.t += dt; this.time += dt; }
    if (!this.ready || !this.coins || !this.shot) { this.renderer.render(this.scene, this.camera); return; }
    const D = this.opts.reduced ? 0.4 : this.opts.duration, stag = this.opts.reduced ? 0 : 0.55;
    const t = this.opts.scrub != null ? this.opts.scrub : this.t;
    const pAll = Math.min(1, t / (D * (1 + stag)));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sv = new THREE.Vector3(), flip = new THREE.Quaternion();
    for (let i = 0; i < this.N; i++) {
      const A = this.from[i], B = this.to[i];
      let e = Math.min(1, Math.max(0, (t - this.order[i] * stag * D) / D)); e = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
      p.lerpVectors(A.p, B.p, e);
      const moving = A.p.distanceToSquared(B.p) > 0.01;
      if (moving && !this.opts.reduced) { p.y += Math.sin(Math.PI * e) * (1.5 + this.order[i] * 2.5); }
      q.slerpQuaternions(A.q, B.q, e);
      if (moving && !this.opts.reduced) { flip.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.sin(Math.PI * e) * Math.PI * (1 + Math.floor(this.order[i] * 2))); q.multiply(flip); }
      const s = A.s + (B.s - A.s) * e;
      m4.compose(p, q, sv.setScalar(Math.max(0.0001, s))); this.coins.setMatrixAt(i, m4);
      const ca = TINTS[A.tint], cb = TINTS[B.tint]; this.col.copy(ca).lerp(cb, e); this.coins.setColorAt(i, this.col);
      const c = this.cur[i]; c.p.copy(p); c.q.copy(q); c.s = s; c.tint = e > 0.5 ? B.tint : A.tint;
    }
    this.coins.instanceMatrix.needsUpdate = true; this.coins.instanceColor!.needsUpdate = true;

    // hero coin and plinth rise in with the shot
    const sh = this.shot, ps = this.prevShot;
    const heroK = sh.hero ? Math.min(1, pAll * 1.4) : ps?.hero ? Math.max(0, 1 - pAll * 2) : 0;
    if (this.hero) {
      this.hero.visible = heroK > 0.01;
      const hp = (sh.hero ?? ps?.hero)!;
      if (hp) { this.hero.position.copy(hp.p).add(new THREE.Vector3(0, (1 - heroK) * 6, 0)); this.hero.scale.setScalar(hp.s * Math.max(0.001, heroK)); }
      this.hero.quaternion.setFromEuler(new THREE.Euler(Math.PI / 2, this.opts.reduced ? 0.4 : this.time * 0.6 + 0.4, 0, 'YXZ'));
    }
    // the fleet: each machine flies on an arc between formations (scale dips mid-flight), fans always spinning
    if (this.bodies && this.fans) {
      const mB = new THREE.Matrix4(), mF = new THREE.Matrix4(), qu = new THREE.Quaternion(), pu = new THREE.Vector3(), sv2 = new THREE.Vector3(), rz = new THREE.Matrix4();
      if (!this.opts.reduced) this.fanAng -= dt * 16; rz.makeRotationZ(this.fanAng);
      const fT = new THREE.Matrix4().makeTranslation(this.fanOff.x, this.fanOff.y, this.fanOff.z).multiply(rz);
      for (let i = 0; i < UNITS; i++) {
        const A = this.uFrom[i], B = this.uTo[i];
        let e = Math.min(1, Math.max(0, (t - this.uOrder[i] * stag * D * 0.8) / D)); e = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
        pu.lerpVectors(A.p, B.p, e);
        const far = A.p.distanceTo(B.p);
        if (far > 0.5 && !this.opts.reduced && A.s > 0.01 && B.s > 0.01) pu.y += Math.sin(Math.PI * e) * Math.min(4, 0.6 + far * 0.35);
        let yaw = A.yaw + (B.yaw - A.yaw) * e; const sc = A.s + (B.s - A.s) * e;
        if (i === 0 && this.shot.heroUnit && !this.opts.reduced) { yaw += Math.sin(this.time * 0.25) * 0.4; pu.y += Math.sin(this.time * 0.8) * 0.08; }
        qu.setFromAxisAngle(UP, yaw);
        mB.compose(pu, qu, sv2.setScalar(Math.max(0.0001, sc))); this.bodies.setMatrixAt(i, mB);
        mF.multiplyMatrices(mB, fT); this.fans.setMatrixAt(i, mF);
        const c = this.uCur[i]; c.p.copy(pu); c.yaw = yaw; c.s = sc;
      }
      this.bodies.instanceMatrix.needsUpdate = true; this.fans.instanceMatrix.needsUpdate = true;
      // a violet light in front of the hero's fan
      const h = this.uCur[0]; const hk = this.shot.heroUnit ? Math.min(1, pAll * 1.3) : Math.max(0, (this.fanGlow.intensity / 3.5) - dt * 2);
      this.fanGlow.position.copy(this.fanOff).multiplyScalar(h.s).setZ((this.fanOff.z + 0.35) * h.s).applyAxisAngle(UP, h.yaw).add(h.p);
      this.fanGlow.intensity = 3.5 * hk;
    }
    for (const [name, pr] of this.props) {
      const want = sh.props?.find(x => x.name === name);
      pr.k += ((want ? 1 : 0) - pr.k) * Math.min(1, dt * (this.opts.reduced ? 20 : 2.5));
      pr.g.visible = pr.k > 0.01;
      const pose = want ?? (pr.g.userData.pose as PropPose | undefined); if (want) pr.g.userData.pose = want;
      if (pose) { const e = 1 - Math.pow(1 - pr.k, 3); pr.g.position.copy(pose.p).add(new THREE.Vector3(0, -(1 - e) * pose.s, 0)); pr.g.scale.setScalar(pose.s * Math.max(0.001, e)); pr.g.rotation.y = pose.yaw + (this.opts.reduced ? 0 : (1 - e) * 0.8); }
    }
    const plK = sh.plinth ? Math.min(1, pAll * 1.5) : ps?.plinth ? Math.max(0, 1 - pAll * 2) : 0;
    this.plinth.position.y = -0.5 + plK * 0.71; this.plinth.visible = plK > 0.01;
    this.glow.intensity = (sh.slots.some(s => s.tint === 2) ? 6 : 0) * pAll;
    if (this.sceneId === 'best' && sh.target) this.glow.position.copy(sh.target).add(new THREE.Vector3(0, 1.5, 0.8));
    else this.glow.position.set(0, 3, 2);
    if (this.coins && sh.spin && !this.opts.reduced) this.coins.rotation.y = this.sceneId === 'dna' ? this.time * 0.35 : Math.sin(this.time * 0.1) * 0.15; else if (this.coins) this.coins.rotation.y *= 0.95;

    // camera: glide between shots, then a slow orbit
    const ang = this.opts.reduced ? 0 : Math.sin(this.time * 0.12) * 0.12;
    const camT = sh.cam.clone().sub(sh.target).applyAxisAngle(UP, ang).add(sh.target);
    const k = this.opts.scrub != null ? 1 : Math.min(1, dt * 1.6);
    this.camPos.lerp(camT, k); this.camTgt.lerp(sh.target, k);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camTgt);
    // keep the subject in the upper part of the frame (text lives below)
    const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
    if (w / h < 1.2) this.camera.setViewOffset(w, h, 0, h * 0.2, w, h); else this.camera.setViewOffset(w, h, -w * 0.18, 0, w, h);
    this.camera.updateProjectionMatrix();
    this.composer.render();
  }

  private resize() {
    const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight);
    const dpr = this.opts.quality === 'low' ? 1 : Math.min(this.opts.quality === 'medium' ? 1.5 : 2, devicePixelRatio || 1);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(dpr); this.composer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.fov = w / h < 1 ? 38 : 30; this.camera.updateProjectionMatrix();
  }
  capture(w: number, h: number) {
    const pr = this.renderer.getPixelRatio(); this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(1); this.composer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.setViewOffset(w, h, 0, h * 0.2, w, h); this.camera.updateProjectionMatrix(); this.composer.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0);
    this.renderer.setPixelRatio(pr); this.resize(); return c;
  }
  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.composer.dispose(); this.renderer.dispose(); this.renderer.domElement.remove(); }
}

async function bytes(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) { const b64 = url.slice(url.indexOf(',') + 1); const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  return (await fetch(url)).arrayBuffer();
}
function cloneSlot(s: Slot): Slot { return { p: s.p.clone(), q: s.q.clone(), s: s.s, tint: s.tint }; }
function cloneUnit(u: Unit): Unit { return { p: u.p.clone(), yaw: u.yaw, s: u.s }; }
export { toDate };
