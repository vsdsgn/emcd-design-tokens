// Mining DNA — six procedural, data-driven, deterministic sculptures.
// Same data + same params → identical geometry (seeded). Visual quality is independent of wealth:
// inputs are the user's OWN normalized shape (monthly profile, regularity, growth), never absolute hashrate.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import type { ArchetypeId } from '../data/types';
import { mulberry32 } from '../data/rng';
import { makeText, brandMaterials } from './brandkit';

export interface SculptInput {
  archetype: ArchetypeId | 'journey';
  form?: 'sculpture' | 'medal';
  seed: number;
  months: number[];      // 12 normalized 0..1 (own monthly profile)
  regularity: number;    // 0..1
  growth: number;        // -1..n
  referrals: number;
  years: number;         // tenure
  activeShare: number;   // active days / period days
}

export interface Sculpture { group: THREE.Group; points: Float32Array; motion: (t: number, g: THREE.Group) => void; }

export const ARCHETYPE_MOTION: Record<string, string> = {
  pioneer: 'Rises: shards emerge upward from the seed, slow upward drift',
  architect: 'Assembles: slabs slide into place tier by tier, then a slow turntable',
  guardian: 'Holds: core breathes, orbits counter-rotate at constant speed',
  optimizer: 'Snaps: facets lock in with a precise stepped rotation',
  connector: 'Links: nodes light in sequence along edges, gentle tumble',
  veteran: 'Accrues: strata stack from the bottom, glacial rotation',
  journey: 'Neutral: soft ribbon with a slow turn',
  medal: 'Mint: the medallion swings to show its knurled edge, relief catches the rim light',
};

export function buildSculpture(inp: SculptInput, mat: THREE.Material, accent: THREE.Material, detail = 1): Sculpture {
  const r = mulberry32(inp.seed);
  const g = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, tf?: (o: THREE.Mesh) => void) => {
    const mesh = new THREE.Mesh(geo, m); tf?.(mesh); g.add(mesh);
    mesh.updateMatrix(); const c = geo.clone(); c.applyMatrix4(mesh.matrix); geos.push(stripToPos(c)); return mesh;
  };
  const M = inp.months.length ? inp.months : new Array(12).fill(0.5);
  let motion: Sculpture['motion'] = (t, grp) => { grp.rotation.y = t * 0.15; };

  if (inp.form === 'medal') {
    // Personal medallion: knurled rim, fingerprint relief from the own monthly profile, archetype emblem.
    const BM = brandMaterials(false);
    const R = 4.4, T = 0.7;
    add(new THREE.CylinderGeometry(R, R, T, 128, 1).rotateX(Math.PI / 2), BM.knurl);
    add(new THREE.CylinderGeometry(R * 0.93, R * 0.93, T + 0.04, 128, 1).rotateX(Math.PI / 2), mat);
    add(new THREE.TorusGeometry(R * 0.93, 0.07, 12, 160), mat, m => (m.position.z = T / 2 + 0.02));
    for (let k = 0; k < 9; k++) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 96; i++) {
        const t = i / 96, th = t * Math.PI * 2, m = t * 12, m0 = Math.floor(m) % 12, f = m - Math.floor(m);
        const v = M[m0] * (1 - f) + M[(m0 + 1) % 12] * f;
        const rr = 1.55 + k * 0.27 + v * 0.18 + Math.sin(th * (3 + (k % 3)) + inp.seed % 7) * 0.05 * (k + 1) * 0.3;
        pts.push(new THREE.Vector3(Math.cos(th) * rr, Math.sin(th) * rr, T / 2 + 0.03));
      }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 192, 0.035, 6, true), k === 5 ? accent : mat);
    }
    const z = T / 2 + 0.25;
    const em = (geo: THREE.BufferGeometry, tf?: (o: THREE.Mesh) => void) => add(geo, accent, o => { o.position.z = z; tf?.(o); });
    switch (inp.archetype) {
      case 'pioneer': em(new THREE.ConeGeometry(0.55, 1.4, 4), o => (o.rotation.y = Math.PI / 4)); break;
      case 'architect': [0, 1, 2].forEach(i => em(new THREE.BoxGeometry(1.3 - i * 0.3, 0.34, 0.4), o => (o.position.y = -0.4 + i * 0.4))); break;
      case 'guardian': em(new THREE.TorusGeometry(0.6, 0.16, 16, 64)); em(new THREE.SphereGeometry(0.3, 24, 16)); break;
      case 'optimizer': em(new THREE.OctahedronGeometry(0.75, 0)); break;
      case 'connector': [0, 1, 2, 3, 4].forEach(i => em(new THREE.SphereGeometry(0.17, 16, 12), o => o.position.set(Math.cos(i * 1.2566) * 0.7, Math.sin(i * 1.2566) * 0.7, z))); em(new THREE.SphereGeometry(0.28, 20, 14)); break;
      case 'veteran': [0, 1, 2, 3].forEach(i => em(new THREE.CylinderGeometry(0.8 - i * 0.08, 0.8 - i * 0.08, 0.12, 48).rotateX(Math.PI / 2), o => (o.position.z = z - 0.15 + i * 0.13))); break;
      default: em(new THREE.TorusKnotGeometry(0.45, 0.12, 96, 12));
    }
    const yr = makeText('2026', BM, 0.42, 0.12, mat); yr.mesh.position.set(0, -1.15, T / 2 + 0.05); g.add(yr.mesh); geos.push(stripToPos(yr.mesh.geometry.clone()));
    motion = (t, grp) => { grp.rotation.y = Math.sin(t * 0.45) * 0.75; grp.rotation.x = Math.sin(t * 0.3) * 0.08; };
  } else switch (inp.archetype) {
    case 'pioneer': {
      add(new THREE.SphereGeometry(1.3, 48 * detail, 32 * detail).scale(1, 1.25, 1), mat, m => m.position.set(0, -3.4, 0));
      const n = 14 + Math.round(inp.activeShare * 26);
      for (let i = 0; i < n; i++) {
        const t = i / n, th = i * 2.399 + r() * 0.3, rad = 0.4 + t * 3.2;
        const h = 0.8 + (1 - t) * 3.5 + r();
        const geo = new THREE.ConeGeometry(0.12 + (1 - t) * 0.18, h, 5).translate(0, h / 2, 0);
        add(geo, i % 6 === 0 ? accent : mat, m => { m.position.set(Math.cos(th) * rad * 0.5, -3 + t * 7.2, Math.sin(th) * rad * 0.5); m.rotation.set(Math.sin(th) * 0.5 * t, 0, Math.cos(th) * 0.5 * t); });
      }
      motion = (t, grp) => { grp.rotation.y = t * 0.2; grp.position.y = Math.sin(t * 0.6) * 0.15; };
      break;
    }
    case 'architect': {
      let y = -5.2;
      M.forEach((v, i) => {
        const w = 2.2 + v * 3.4, h = 0.55 + 0.25 * (i % 3 === 0 ? 1 : 0);
        add(new THREE.BoxGeometry(w, h, w * (0.55 + 0.3 * r())), i === M.indexOf(Math.max(...M)) ? accent : mat, m => { m.position.set((r() - 0.5) * 0.6, y + h / 2, 0); m.rotation.y = i * (0.12 + Math.max(0, inp.growth) * 0.1); });
        y += h + 0.12;
        if (i % 4 === 3) add(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8), mat, m => m.position.set(w * 0.35, y - 0.6, 0));
      });
      motion = (t, grp) => { grp.rotation.y = t * 0.12; };
      break;
    }
    case 'guardian': {
      add(new THREE.IcosahedronGeometry(2.4, 6 * detail), mat);
      const rings = 3;
      for (let i = 0; i < rings; i++) {
        add(new THREE.TorusGeometry(3.6 + i * 1.05, 0.07 + inp.regularity * 0.09, 12, 160 * detail), i === 1 ? accent : mat, m => { m.rotation.set(Math.PI / 2 + (i - 1) * 0.42, i * 0.7, 0); m.name = 'orbit' + i; });
      }
      motion = (t, grp) => { grp.children.forEach(c => { if (c.name.startsWith('orbit')) c.rotation.z = t * 0.25 * (c.name.endsWith('1') ? -1 : 1); }); grp.rotation.y = t * 0.08; const s = 1 + Math.sin(t * 1.2) * 0.012; grp.children[0]?.scale.setScalar(s); };
      break;
    }
    case 'optimizer': {
      const geo = new THREE.IcosahedronGeometry(3.4, 1);
      const p = geo.attributes.position as THREE.BufferAttribute;
      const map = new Map<string, number>();
      for (let i = 0; i < p.count; i++) {
        const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
        if (!map.has(key)) map.set(key, 0.8 + M[map.size % 12] * 0.35 + r() * 0.08);
        const k = map.get(key)!; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 1.15, p.getZ(i) * k);
      }
      geo.computeVertexNormals();
      add(geo, mat);
      add(new THREE.IcosahedronGeometry(1.6, 0), accent, m => m.rotation.set(0.4, 0.2, 0));
      motion = (t, grp) => { const step = Math.floor(t / 2.4), f = Math.min(1, (t % 2.4) / 0.6); const e = 1 - Math.pow(1 - f, 3); grp.rotation.y = (step + e) * (Math.PI / 5); };
      break;
    }
    case 'connector': {
      const n = Math.min(40, 8 + inp.referrals);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
        const R = 4 + (r() - 0.5) * 1.2;
        pts.push(new THREE.Vector3(Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R));
      }
      add(new THREE.SphereGeometry(1.1, 32, 24), accent);
      pts.forEach((p, i) => add(new THREE.SphereGeometry(0.22 + (i % 5 === 0 ? 0.14 : 0), 20, 14), mat, m => m.position.copy(p)));
      pts.forEach((p, i) => {
        const near = pts.map((q, j) => [j, p.distanceTo(q)] as [number, number]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, 2);
        [[-1, p.length()] as [number, number], ...near].forEach(([j]) => {
          const q = j < 0 ? new THREE.Vector3() : pts[j]; if (j >= 0 && j < i) return;
          const len = p.distanceTo(q); const geo = new THREE.CylinderGeometry(0.035, 0.035, len, 6).translate(0, len / 2, 0).rotateX(Math.PI / 2);
          add(geo, mat, m => { m.position.copy(q); m.lookAt(p); });
        });
      });
      motion = (t, grp) => { grp.rotation.y = t * 0.18; grp.rotation.x = Math.sin(t * 0.3) * 0.15; };
      break;
    }
    case 'veteran': {
      const layers = Math.min(30, Math.max(8, Math.round(inp.years * 6)));
      let y = -5;
      for (let i = 0; i < layers; i++) {
        const v = M[i % 12], h = 0.22 + v * 0.18, rad = 2.6 + v * 1.2 + Math.sin(i * 0.7) * 0.2;
        add(new THREE.CylinderGeometry(rad, rad * 1.02, h, 64 * detail, 1), i % 6 === 5 ? accent : mat, m => { m.position.y = y + h / 2; m.position.x = Math.sin(i * 0.5) * 0.12; });
        y += h + 0.04;
      }
      motion = (t, grp) => { grp.rotation.y = t * 0.06; };
      break;
    }
    default: { // neutral "My Mining Journey" ribbon
      const curve = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.9) * (2 + M[i] * 1.5), (i - 5.5) * 0.8, Math.sin(i * 0.9) * (2 + M[i] * 1.5))));
      add(new THREE.TubeGeometry(curve, 200, 0.35, 16, false), mat);
      motion = (t, grp) => { grp.rotation.y = t * 0.15; };
    }
  }
  // sample surface points for the particle "skin"
  const merged = mergeGeometries(geos, false) ?? new THREE.SphereGeometry(4);
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged)); (sampler as any).setRandomGenerator(mulberry32(inp.seed ^ 0x9e37)); sampler.build();
  const n = 6000, pts = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { sampler.sample(v); pts.set([v.x, v.y, v.z], i * 3); }
  merged.dispose(); geos.forEach(x => x.dispose());
  return { group: g, points: pts, motion };
}

function stripToPos(geo: THREE.BufferGeometry) {
  const g = new THREE.BufferGeometry();
  const ni = geo.index ? geo.toNonIndexed() : geo;
  g.setAttribute('position', ni.getAttribute('position'));
  return g;
}
