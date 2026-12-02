// EMCD brand 3D kit — procedural objects in the language of existing EMCD renders
// (Presentations DS): hard-lit black anodised metal with knurling / micro-perforation,
// brushed silver, a warm glow inside the ASIC, black coin stacks, a plinth with extruded
// numerals, pure black or white ground, no grain. Procedural stand-ins until the real
// 3D sources (Figma / C4D) are available.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import helvetiker from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { mulberry32 } from '../data/rng';

// Brand typeface (Roobert PRO glyphs, generated at build time from the licensed font; not committed).
const local = import.meta.glob('./fonts/*.local.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const brandFontData = Object.values(local)[0];
export const FONT_IS_BRAND = !!brandFontData;
const FONT = new Font((brandFontData ?? helvetiker) as any);

// ---------- procedural maps (normal maps from height fields)
function normalFromHeight(size: number, height: (x: number, y: number) => number, strength = 2) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; const img = g.createImageData(size, size);
  const h = (x: number, y: number) => height(((x % size) + size) % size, ((y % size) + size) % size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t;
}
let _maps: { knurl: THREE.Texture; dots: THREE.Texture; brushed: THREE.Texture; grooves: THREE.Texture } | null = null;
export function maps() {
  if (_maps) return _maps;
  const knurl = normalFromHeight(128, (x, y) => { const a = Math.abs(((x + y) % 16) - 8) / 8, b = Math.abs(((x - y + 256) % 16) - 8) / 8; return Math.min(a, b); }, 3);
  const dots = normalFromHeight(128, (x, y) => { const dx = (x % 16) - 8, dy = (y % 16) - 8; return Math.max(0, 1 - Math.hypot(dx, dy) / 3.2); }, 3);
  const r = mulberry32(5); const rows = Array.from({ length: 256 }, () => r());
  const brushed = normalFromHeight(256, (_x, y) => rows[y] * 0.6, 1.2);
  const grooves = normalFromHeight(128, (_x, y) => Math.abs(((y % 8) - 4)) / 4, 2);
  _maps = { knurl, dots, brushed, grooves };
  return _maps;
}

// ---------- materials
export function brandMaterials(light = false) {
  const m = maps();
  const black = new THREE.MeshPhysicalMaterial({ color: '#0e0e10', metalness: 0.85, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35, normalMap: m.dots, normalScale: new THREE.Vector2(0.6, 0.6) });
  black.normalMap!.repeat.set(6, 6);
  const knurl = new THREE.MeshPhysicalMaterial({ color: '#121214', metalness: 0.9, roughness: 0.32, clearcoat: 0.6, normalMap: m.knurl.clone(), normalScale: new THREE.Vector2(0.9, 0.9) });
  knurl.normalMap!.repeat.set(24, 1); knurl.normalMap!.needsUpdate = true;
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#d9d9de', metalness: 1, roughness: 0.14, clearcoat: 1, normalMap: m.brushed, normalScale: new THREE.Vector2(0.25, 0.25) });
  const satin = new THREE.MeshPhysicalMaterial({ color: '#1b1b1e', metalness: 0.7, roughness: 0.55, normalMap: m.grooves, normalScale: new THREE.Vector2(0.4, 0.4) });
  // dark grounds stay pure black like the brand renders (scene env would grey a reflective floor)
  const floor = new THREE.MeshStandardMaterial({ color: light ? '#efefef' : '#000000', metalness: 0, roughness: 1 });
  const glowAmber = new THREE.MeshStandardMaterial({ color: '#2a1300', emissive: new THREE.Color('#ff8a1e'), emissiveIntensity: 1.6, roughness: 0.4, transparent: true, opacity: 0.92 });
  const glowViolet = new THREE.MeshStandardMaterial({ color: '#1a0b33', emissive: new THREE.Color('#8f42ff'), emissiveIntensity: 1.8, roughness: 0.4 });
  return { black, knurl, chrome, satin, floor, glowAmber, glowViolet };
}
export type BrandMats = ReturnType<typeof brandMaterials>;

// ---------- objects
export function makeAsic(M: BrandMats, glow: THREE.Material, detail = 1) {
  const g = new THREE.Group(); g.name = 'asic';
  const W = 3.2, H = 3.4, D = 6;
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 3, 0.12), M.black); g.add(body);
  // side heatsink fins
  for (let i = 0; i < (detail >= 1 ? 14 : 0); i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, H * 0.8, D * 0.86), M.satin);
    fin.position.set(-W / 2 - 0.05 - (i % 2) * 0.0, 0, 0); fin.position.y = -H * 0.4 + (i / 13) * H * 0.8; fin.scale.y = 0.06; g.add(fin);
  }
  // front fan: shroud, glowing core, blades
  const front = new THREE.Group(); front.position.z = D / 2 + 0.02; g.add(front);
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.12, 12 * detail, 64 * detail), M.chrome); front.add(shroud);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.3, 64), glow); disc.position.z = -0.12; front.add(disc);
  const blades = new THREE.Group(); blades.name = 'blades'; front.add(blades);
  const bladeShape = new THREE.Shape(); bladeShape.moveTo(0.18, 0); bladeShape.quadraticCurveTo(0.9, 0.25, 1.2, 0.05); bladeShape.quadraticCurveTo(0.9, -0.22, 0.18, -0.12);
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.04, bevelEnabled: false });
  for (let i = 0; i < (detail >= 1 ? 7 : 0); i++) { const b = new THREE.Mesh(bladeGeo, M.black); b.rotation.z = (i / 7) * Math.PI * 2; b.rotation.y = 0.25; blades.add(b); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 32).rotateX(Math.PI / 2), M.chrome); front.add(hub);
  for (let i = 0; i < (detail >= 1 ? 4 : 1); i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.45 + i * 0.25, 0.012, 6, 64), M.chrome); r.position.z = 0.1; front.add(r); }
  // top PSU block + rear grille
  if (detail < 1) return g;
  const psu = new THREE.Mesh(new RoundedBoxGeometry(W * 0.55, 0.7, D * 0.55, 2, 0.06), M.satin); psu.position.set(W * 0.18, H / 2 + 0.35, -D * 0.18); g.add(psu);
  const port = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.02), M.chrome); port.position.set(-W * 0.25, H * 0.32, D / 2 + 0.01); g.add(port);
  return g;
}

export function coinGeometry() {
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 48, 1);
  return g;
}

export function makeCoinStack(M: BrandMats, n: number, r = 1.2, h = 0.16, seed = 1) {
  const g = new THREE.Group(); const rand = mulberry32(seed);
  const geo = new THREE.CylinderGeometry(r, r, h * 0.92, 64);
  const mats = [M.knurl, M.chrome, M.black];
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(geo, mats[0]); c.position.set((rand() - 0.5) * 0.06, i * h, (rand() - 0.5) * 0.06); g.add(c); }
  // a silver ring on the top coin face (no gold, no crypto logos)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.02, 8, 64).rotateX(Math.PI / 2), mats[1]); ring.position.y = (n - 1) * h + h * 0.47; g.add(ring);
  return g;
}

export function makePlinth(M: BrandMats, w = 10, h = 3.2, d = 7) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.08), M.black);
  m.position.y = -h / 2; m.name = 'plinth';
  const mat = M.black.clone(); mat.normalMap = maps().dots.clone(); mat.normalMap.repeat.set(w * 1.6, h * 1.6); mat.normalMap.needsUpdate = true; m.material = mat;
  return m;
}

/** Extruded numerals / words. Brand font when available, helvetiker fallback (marked). */
export function makeText(text: string, M: BrandMats, size = 3, depth = 1.1, mat?: THREE.Material) {
  const geo = new TextGeometry(text, { font: FONT, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 3 });
  geo.computeBoundingBox(); const bb = geo.boundingBox!;
  geo.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -depth / 2);
  const mesh = new THREE.Mesh(geo, mat ?? M.black); mesh.name = 'text';
  return { mesh, width: bb.max.x - bb.min.x, height: bb.max.y - bb.min.y };
}

// ---------- backdrops (behind the matter, follow the camera target)
export type BackdropId = 'render' | 'none' | 'farm' | 'studio' | 'vault' | 'void';

export function makeBackdrop(id: BackdropId, M: BrandMats, light: boolean, glow: THREE.Material, detail = 1): THREE.Group {
  const g = new THREE.Group(); g.name = 'backdrop:' + id;
  if (id === 'none' || id === 'render') return g;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), M.floor); floor.position.y = -9; g.add(floor);
  if (id === 'farm') {
    // two receding rows of miners, fans glowing — the aisle of a mining hall
    const unit = makeAsic(M, glow, 0.5); unit.scale.setScalar(1.05);
    const rows = detail >= 1 ? 9 : 5;
    for (const side of [-1, 1]) for (let i = 0; i < rows; i++) for (let lvl = 0; lvl < 3; lvl++) {
      const u = unit.clone(true); u.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      u.position.set(side * 15, -7.2 + lvl * 3.8, -6 - i * 6.6); g.add(u);
    }
    // shelving rails
    for (const side of [-1, 1]) for (let lvl = 0; lvl < 4; lvl++) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, rows * 6.8), M.chrome); rail.position.set(side * 12.6, -9 + lvl * 3.8, -6 - (rows - 1) * 3.3); g.add(rail); }
  } else if (id === 'studio') {
    // seamless cyclorama + low plinth: product-shot studio
    const cyc = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 80, 64, 1, true, Math.PI * 0.75, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color: light ? '#f4f4f4' : '#000000', roughness: 1, side: THREE.BackSide }));
    cyc.position.set(0, 31, 10); g.add(cyc);
    const pl = makePlinth(M, 22, 2.4, 14); pl.position.y = -9 + 1.2 - 1.2; pl.position.z = 0; g.add(pl);
  } else if (id === 'vault') {
    // columns of black coin stacks fading into the dark
    for (let i = 0; i < 16; i++) {
      const s = makeCoinStack(M, 8 + ((i * 7) % 13), 1.3, 0.22, i + 3);
      const side = i % 2 ? 1 : -1; s.position.set(side * (16 + (i % 3) * 5), -9, -10 - Math.floor(i / 2) * 6); g.add(s);
    }
  }
  return g;
}
