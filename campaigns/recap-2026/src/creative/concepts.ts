// Art directions. All share the Data/Personalization/Narrative engines and the SAME matter;
// they differ by metaphor, formations, materials, light, camera, typography and motion.
import type { ArchetypeId } from '../data/types';
import type { FormationId, CalendarLayout, Palette } from './formations';
import type { SceneId } from '../engine/personalization';

export type ConceptId = 'digital' | 'film' | 'world' | 'cinematic' | 'flow' | 'build' | 'dna' | 'signal' | 'machine' | 'monument' | 'mint';
export type MaterialId = 'anodised' | 'silver' | 'glass' | 'violet-glass' | 'ceramic';
export type Easing = 'standard' | 'out' | 'inOut' | 'expo' | 'back' | 'linear';
export type TransitionType = 'morph' | 'sweep' | 'burst' | 'fade' | 'cut' | 'auto' | 'zoom' | 'light' | 'liquid' | 'blinds';

export interface ThreeParams {
  sculptGeometry: 'auto' | ArchetypeId | 'journey';
  sculptForm: 'sculpture' | 'medal';
  backdrop: 'digital' | 'film' | 'world' | 'render' | 'none' | 'farm' | 'studio' | 'vault' | 'void'; backdropDepth: number; glow: 'amber' | 'violet' | 'lime';
  material: MaterialId; color: string; accentColor: string;
  roughness: number; metalness: number; transmission: number; emission: number;
  keyLight: number; rimLight: number; envLight: number; shadows: number;
  cameraAngle: number; cameraTilt: number; fov: number; distance: number;
  depth: number; scale: number; rotation: number; particleDensity: number;
  particles: number; modules: number; sculpture: number; // layer opacity 0..1
  moduleShape: 'auto' | 'box' | 'rounded' | 'cylinder' | 'coin' | 'plate' | 'led';
  calendarLayout: CalendarLayout;
}
export interface ShaderParams {
  preset: 'void' | 'flow' | 'grid' | 'aurora' | 'none';
  noise: number; distortion: number; flow: number; speed: number; turbulence: number;
  glow: number; frequency: number; amplitude: number; colorMap: 'violet' | 'silver' | 'lime' | 'mono'; seed: number;
  particleShape: 'glow' | 'square' | 'ring'; additive: boolean; particleSize: number;
}
export interface MotionParams {
  speed: number; duration: number; delay: number; easing: Easing; stagger: number;
  transition: TransitionType; choreography: 'orbit' | 'dolly' | 'drift' | 'static'; reducedMotion: boolean; autoplay: boolean;
}
export interface LayoutParams {
  fontScale: number; weight: number; align: 'left' | 'center'; margin: number; spacing: number;
  placement: 'bottom' | 'top' | 'split'; hierarchy: 'number' | 'copy'; ground: 'concept' | 'dark' | 'light' | 'violet'; tracking: number;
}
export interface ConceptParams { three: ThreeParams; shader: ShaderParams; motion: MotionParams; layout: LayoutParams }

export interface Concept {
  id: ConceptId; letter: string; name: string; emotion: string; metaphor: string; description: string;
  ground: { bg: string; ink: string; muted: string; light: boolean };
  palette: Palette;
  formations: Partial<Record<SceneId, Array<{ f: FormationId; at: number }>>>;
  defaults: ConceptParams;
  moodboard: Array<{ ref: string; url: string; principle: string }>;
  proposed?: boolean;
}

const V = { 50: '#f9f4ff', 100: '#ecdbff', 200: '#d6b0ff', 300: '#c18afe', 400: '#ac65fb', 500: '#8f42ff', 600: '#7a38db', 700: '#642db4', 800: '#4e228e', 900: '#351664', 950: '#240e46' };
const N = { 50: '#fafafa', 100: '#f5f5f5', 150: '#ececec', 200: '#e0e0e0', 300: '#d0d0d0', 400: '#a3a3a3', 500: '#7a7a7a', 600: '#4d4d4d', 700: '#262626', 800: '#202020', 850: '#1a1a1a', 900: '#111111', 950: '#0a0a0a' };
export const BRAND = { V, N, lime: '#ebff00' };

const baseMotion: MotionParams = { speed: 1, duration: 2.2, delay: 0, easing: 'inOut', stagger: 0.45, transition: 'morph', choreography: 'orbit', reducedMotion: false, autoplay: true };
const baseLayout: LayoutParams = { fontScale: 1, weight: 500, align: 'left', margin: 24, spacing: 1, placement: 'bottom', hierarchy: 'number', ground: 'concept', tracking: -0.02 };

const story = (over: Concept['formations'] = {}): Concept['formations'] => ({
  genesis: [{ f: 'cloud', at: 0 }, { f: 'logo', at: 0.2 }],
  onboarding: [{ f: 'seed', at: 0 }],
  journey: [{ f: 'journey', at: 0 }],
  rewards: [{ f: 'accumulate', at: 0 }],
  scale: [{ f: 'structure', at: 0 }],
  consistency: [{ f: 'calendar', at: 0 }, { f: 'landscape', at: 4.2 }],
  best: [{ f: 'highlight', at: 0 }],
  dna: [{ f: 'fingerprint', at: 0 }, { f: 'sculpture', at: 2.8 }],
  poster: [{ f: 'sculpture', at: 0 }],
  next: [{ f: 'horizon', at: 0 }],
  fleet: [{ f: 'structure', at: 0 }],
  network: [{ f: 'fingerprint', at: 0 }],
  efficiency: [{ f: 'calendar', at: 0 }],
  ...over,
});

export const CONCEPTS: Record<ConceptId, Concept> = {
  digital: {
    id: 'digital', letter: 'K', name: 'Digital v1', emotion: 'Your year, your archetype',
    metaphor: 'Digital storyboard (source of truth): pre-rendered video per archetype; UI, metrics, localisation and logo are a separate code layer',
    description: 'Theme digital-v1: reveal → loop → transition → loop, five archetype folders (Explorer, Builder, Keeper, Optimizer, Titan) over a shared set. Media are produced in ChatGPT / Higgsfield and dropped in by manifest; until then labelled placeholders play.',
    ground: { bg: '#000000', ink: '#ffffff', muted: 'rgba(255,255,255,.6)', light: false },
    palette: { levels: ['#262626', '#4e228e', '#7a38db', '#ac65fb', '#ecdbff'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ffffff', dust: '#351664' },
    formations: story(),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'digital', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#d9d9de', accentColor: '#8f42ff', roughness: 0.2, metalness: 1, transmission: 0, emission: 0, keyLight: 2, rimLight: 2, envLight: 0.8, shadows: 0, cameraAngle: 0, cameraTilt: 0, fov: 36, distance: 1, depth: 1, scale: 1, rotation: 1, particleDensity: 8, particles: 0, modules: 0, sculpture: 0, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'none', noise: 0, distortion: 0, flow: 0, speed: 0.4, turbulence: 0, glow: 0.5, frequency: 0.25, amplitude: 0.3, colorMap: 'violet', seed: 1, particleShape: 'glow', additive: true, particleSize: 0.75 },
      motion: { ...baseMotion, transition: 'auto', choreography: 'orbit', easing: 'inOut', stagger: 0.55, duration: 2.4 },
      layout: { ...baseLayout, weight: 500 },
    },
    moodboard: [{ ref: 'Digital storyboard (Stefan, 12.2026)', url: '', principle: 'Source of truth for the visuals; the metal concept and procedural WebGL are not used.' }],
  },
  film: {
    id: 'film', letter: 'J', name: 'One Scene', emotion: 'Your year as one journey',
    metaphor: 'NEW: the whole recap is one continuous Blender scene; every slide is a place in it and the camera flies between them',
    description: 'One Cycles-rendered space built on Stefan’s Mac from the team .blend sources and props: the hero ASIC, the farm aisle, the wallet catching coins, the miner tower with the chrome bull, a calendar field of coin stacks, the TOP1 trophy under a spotlight, the heart lock with the violet fingerprint (Mining DNA), the share card, stairs into 2027. Each slide is a seamless loop of its place; Next plays the camera flight to the next place, so the story never cuts. The user’s numbers sit in the calm lower part of the frame.',
    ground: { bg: '#000000', ink: '#ffffff', muted: 'rgba(255,255,255,.6)', light: false },
    palette: { levels: ['#262626', '#4e228e', '#7a38db', '#ac65fb', '#ecdbff'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ffffff', dust: '#351664' },
    formations: story(),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'film', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#d9d9de', accentColor: '#8f42ff', roughness: 0.2, metalness: 1, transmission: 0, emission: 0, keyLight: 2, rimLight: 2, envLight: 0.8, shadows: 0, cameraAngle: 0, cameraTilt: 0, fov: 36, distance: 1, depth: 1, scale: 1, rotation: 1, particleDensity: 8, particles: 0, modules: 0, sculpture: 0, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'none', noise: 0, distortion: 0, flow: 0, speed: 0.4, turbulence: 0, glow: 0.5, frequency: 0.25, amplitude: 0.3, colorMap: 'violet', seed: 1, particleShape: 'glow', additive: true, particleSize: 0.75 },
      motion: { ...baseMotion, transition: 'auto', choreography: 'orbit', easing: 'inOut', stagger: 0.55, duration: 2.4 },
      layout: { ...baseLayout, weight: 500 },
    },
    moodboard: [
      { ref: 'EMCD Mac renders (genesis, journey, scale)', url: 'https://claude.ai/artifact/LxJ68ELQnJbFZAwZ8oAHWJ', principle: 'The quality bar: Cycles, black ground, hard key, violet rim and fan glow.' },
      { ref: 'Lusion / Active Theory', url: 'https://lusion.co/', principle: 'One continuous world: the camera travels, the space never cuts.' },
    ],
  },
  world: {
    id: 'world', letter: 'I', name: 'Coin World', emotion: 'Every hash, made physical',
    metaphor: 'NEW: one live 3D scene; the year is ~1,500 real EMCD coins that fly and restack into each insight',
    description: 'A single realtime scene built from the team EMCD coin model (Coin.stl from the 3D library). The same coins form every beat from the user data: a ring around the hero coin, the year as a spiral path, monthly reward stacks, a skyline of weeks, the calendar as a city, the record column lit in violet, a DNA helix, the hero coin on a plinth, and stairs into 2027. Between beats they fly, flip and restack. Hard key light, violet rim, mirror-black floor.',
    ground: { bg: '#000000', ink: '#ffffff', muted: 'rgba(255,255,255,.6)', light: false },
    palette: { levels: ['#262626', '#4e228e', '#7a38db', '#ac65fb', '#ecdbff'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ffffff', dust: '#351664' },
    formations: story(),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'world', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#d9d9de', accentColor: '#8f42ff', roughness: 0.2, metalness: 1, transmission: 0, emission: 0, keyLight: 2, rimLight: 2, envLight: 0.8, shadows: 0, cameraAngle: 0, cameraTilt: 0, fov: 36, distance: 1, depth: 1, scale: 1, rotation: 1, particleDensity: 8, particles: 0, modules: 0, sculpture: 0, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'none', noise: 0, distortion: 0, flow: 0, speed: 0.4, turbulence: 0, glow: 0.5, frequency: 0.25, amplitude: 0.3, colorMap: 'violet', seed: 1, particleShape: 'glow', additive: true, particleSize: 0.75 },
      motion: { ...baseMotion, transition: 'auto', choreography: 'orbit', easing: 'inOut', stagger: 0.55, duration: 2.4 },
      layout: { ...baseLayout, weight: 500 },
    },
    moodboard: [
      { ref: 'EMCD coin (3D library, Coin.stl)', url: 'https://claude.ai/artifact/K1sgM5Pj81gsZtHMAP2vNY', principle: 'The real brand object, not a stand-in. One coin per day (x4 slots) carries the data.' },
      { ref: 'Team Blender renders (coin stacks, skyline, DNA, stairs)', url: 'https://claude.ai/artifact/LxJ68ELQnJbFZAwZ8oAHWJ', principle: 'The stills define the formations; the realtime scene moves between them.' },
      { ref: 'Lusion / Active Theory', url: 'https://lusion.co/', principle: 'One continuous world: the camera glides, objects re-arrange instead of cutting.' },
    ],
  },
  cinematic: {
    id: 'cinematic', letter: 'H', name: 'Cinematic', emotion: 'Premium recognition',
    metaphor: 'NEW: every scene is a hero render in the EMCD 3D language; your data moves through it as light',
    description: 'A full-bleed render per scene, in the brand’s own render language: the ASIC with a violet fan glow, the aisle of miners, black knurled coin stacks, a twisted tower of miners, a skyline of days, one violet pillar for the record day, the DNA sculpture, a medallion, stairs to 2027. Nothing is laid over the renders: they move by themselves (each shot has its own camera move and a specular glint over the metal), and every cut is a designed transition: a fly-through into the focal point, a light seam, liquid metal, or flipping plates. Genesis, Journey and Scale are Cycles renders of the team’s ASIC (from Farm-light.blend) with real motion: spinning fans, an orbiting ring of coins, a glide down the aisle. The other shots are Blender coin renders and gpt-image stand-ins.',
    ground: { bg: '#000000', ink: '#ffffff', muted: 'rgba(255,255,255,.6)', light: false },
    palette: { levels: ['#262626', '#4e228e', '#7a38db', '#ac65fb', '#ecdbff'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ffffff', dust: '#351664' },
    formations: story(),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'render', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#d9d9de', accentColor: '#8f42ff', roughness: 0.2, metalness: 1, transmission: 0, emission: 0, keyLight: 2, rimLight: 2, envLight: 0.8, shadows: 0, cameraAngle: 0, cameraTilt: 0, fov: 36, distance: 1, depth: 1, scale: 1, rotation: 1, particleDensity: 8, particles: 0, modules: 0, sculpture: 0, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'none', noise: 0.12, distortion: 0, flow: 0.6, speed: 0.4, turbulence: 0.2, glow: 0.5, frequency: 0.25, amplitude: 0.3, colorMap: 'violet', seed: 1, particleShape: 'glow', additive: true, particleSize: 0.75 },
      motion: { ...baseMotion, transition: 'auto', choreography: 'static', easing: 'standard', stagger: 0.4, duration: 1.6 },
      layout: { ...baseLayout, weight: 500 },
    },
    moodboard: [
      { ref: 'EMCD renders (Presentations DS)', url: 'https://claude.ai/artifact/K1sgM5Pj81gsZtHMAP2vNY', principle: 'Black anodised metal, chrome, hard key light, violet rim, warm light inside the ASIC, black ground: the prompts were written from these.' },
      { ref: 'Apple / Microsoft product films', url: 'https://www.microsoft.design/', principle: 'One hero image per beat, slow push-in, typography in the clean lower part of the frame.' },
      { ref: 'Spotify Wrapped', url: 'https://newsroom.spotify.com/', principle: 'A distinct, poster-like look for each story beat.' },
    ],
  },
  flow: {
    id: 'flow', letter: 'B', name: 'Every Hash Counts', emotion: 'Scale and continuity',
    metaphor: 'Mining as a continuous stream of computational energy',
    description: 'One luminous field of 8,760+ particles — a particle per hash-hour — that never stops moving. It flows into the year’s thread, settles into strata of rewards, rises as weekly towers, lays itself out as your calendar, and condenses into your sculpture.',
    ground: { bg: N[950], ink: '#ffffff', muted: 'rgba(255,255,255,.56)', light: false },
    palette: { levels: [N[700], V[800], V[600], V[400], V[200]], missing: N[500], outside: N[850], accent: BRAND.lime, highlight: '#ffffff', dust: V[700] },
    formations: story(),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'farm', backdropDepth: 1, glow: 'violet', material: 'violet-glass', color: V[300], accentColor: BRAND.lime, roughness: 0.15, metalness: 0.1, transmission: 0.85, emission: 0.25, keyLight: 1.2, rimLight: 2.2, envLight: 0.6, shadows: 0, cameraAngle: 0, cameraTilt: 0, fov: 38, distance: 1, depth: 1, scale: 1, rotation: 1, particleDensity: 24, particles: 1, modules: 0, sculpture: 0.45, moduleShape: 'box', calendarLayout: 'auto' },
      shader: { preset: 'void', noise: 0.18, distortion: 0.35, flow: 0.6, speed: 0.5, turbulence: 0.35, glow: 0.8, frequency: 0.22, amplitude: 0.55, colorMap: 'violet', seed: 7, particleShape: 'glow', additive: true, particleSize: 1 },
      motion: { ...baseMotion, transition: 'burst', choreography: 'orbit' },
      layout: { ...baseLayout, weight: 400 },
    },
    moodboard: [
      { ref: 'FutureDeluxe — generative simulations', url: 'https://futuredeluxe.com/', principle: 'Simulation as the hero: one system with physical behaviour, not illustrations. → a single particle field carries every scene.' },
      { ref: 'Refik Anadol — data sculptures', url: 'https://refikanadol.com/', principle: 'Data as pigment that flows and settles. → particles are literally the user’s days; density and light encode activity.' },
      { ref: 'Lusion — real-time interactive 3D', url: 'https://lusion.co/', principle: 'Real-time, responsive, continuous camera. → persistent canvas, no cuts between scenes, burst transitions.' },
      { ref: 'Active Theory — immersive spaces', url: 'https://activetheory.net/', principle: 'Depth through fog and light fields. → flow-field background shader, violet ambient light spot (DS Expressive).' },
      { ref: 'GitHub Contributions', url: 'https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile', principle: 'Calendar semantics stay readable: the flat grid is shown before any 3D move.' },
    ],
  },
  build: {
    id: 'build', letter: 'A', name: 'Proof of Progress', emotion: 'Pride in what you built',
    metaphor: 'Mining as construction: every day is a module',
    description: '365 machined modules — one per day — in black anodised metal on a white field with the brand hairline grid. They assemble into the thread of the year, stack into reward strata, rise as weekly towers and extrude your calendar into a skyline. Isometric camera, hard key light, violet rim.',
    ground: { bg: '#f2f2f2', ink: N[950], muted: 'rgba(10,10,10,.6)', light: true },
    palette: { levels: [N[300], N[500], N[600], N[700], V[500]], missing: N[400], outside: N[200], accent: V[500], highlight: V[500], dust: N[400] },
    formations: story({ genesis: [{ f: 'cloud', at: 0 }, { f: 'logo', at: 0.2 }], dna: [{ f: 'landscape', at: 0 }, { f: 'sculpture', at: 2.2 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'studio', backdropDepth: 1, glow: 'violet', material: 'anodised', color: N[800], accentColor: V[500], roughness: 0.32, metalness: 0.9, transmission: 0, emission: 0, keyLight: 2.4, rimLight: 1.6, envLight: 0.9, shadows: 0.7, cameraAngle: 35, cameraTilt: 12, fov: 24, distance: 1, depth: 1.1, scale: 1, rotation: 0.6, particleDensity: 8, particles: 0.35, modules: 1, sculpture: 1, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'grid', noise: 0.02, distortion: 0, flow: 0, speed: 0.2, turbulence: 0, glow: 0, frequency: 1, amplitude: 0.05, colorMap: 'mono', seed: 3, particleShape: 'square', additive: false, particleSize: 0.7 },
      motion: { ...baseMotion, transition: 'sweep', choreography: 'dolly', easing: 'expo', stagger: 0.6, duration: 2.6 },
      layout: { ...baseLayout, weight: 600, tracking: -0.03 },
    },
    moodboard: [
      { ref: 'ManvsMachine — compositional storytelling', url: 'https://manvsmachine.co.uk/', principle: 'Strict compositions, objects as typography’s partner. → isometric frames, numbers locked to a Swiss grid.' },
      { ref: 'Tendril — material and light', url: 'https://tendril.ca/', principle: 'Materials sell the idea. → anodised black metal + brushed silver from EMCD renders, single hard key, violet rim.' },
      { ref: 'GitHub Skyline', url: 'https://skyline.github.com/', principle: 'Calendar → architecture. → the consistency scene extrudes into a skyline you can own.' },
      { ref: 'Microsoft Design — premium tech 3D', url: 'https://www.microsoft.design/', principle: 'Clean white fields, soft contact shadows. → white ground + DS hairline grid (21×37, 5%).' },
      { ref: 'EMCD deck renders (Presentations DS)', url: 'https://claude.ai/artifact/K1sgM5Pj81gsZtHMAP2vNY', principle: 'Hard-lit black anodised metal and brushed silver, no grain — the brand’s existing 3D language.' },
    ],
  },
  dna: {
    id: 'dna', letter: 'C', name: 'Mining DNA', emotion: 'Individuality and recognition',
    metaphor: 'Mining as a personal digital identity',
    description: 'An editorial, collectible direction. Silver dust maps the year, then condenses into a fingerprint whorl and finally into a sculpture — one of six archetypes, generated from your own data. Magazine-scale numerals, portrait framing, studio light.',
    ground: { bg: N[950], ink: '#ffffff', muted: 'rgba(255,255,255,.56)', light: false },
    palette: { levels: [N[700], N[500], N[400], N[200], '#ffffff'], missing: N[600], outside: N[850], accent: V[400], highlight: V[300], dust: N[600] },
    formations: story({ genesis: [{ f: 'seed', at: 0 }, { f: 'fingerprint', at: 0.6 }], dna: [{ f: 'fingerprint', at: 0 }, { f: 'sculpture', at: 2.0 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'studio', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#d8d8dc', accentColor: V[500], roughness: 0.22, metalness: 1, transmission: 0, emission: 0.05, keyLight: 2, rimLight: 3, envLight: 1, shadows: 0.4, cameraAngle: -20, cameraTilt: 4, fov: 30, distance: 1, depth: 0.8, scale: 1, rotation: 1, particleDensity: 16, particles: 0.9, modules: 0, sculpture: 1, moduleShape: 'cylinder', calendarLayout: 'auto' },
      shader: { preset: 'void', noise: 0.06, distortion: 0.1, flow: 0.15, speed: 0.3, turbulence: 0.1, glow: 0.35, frequency: 0.5, amplitude: 0.25, colorMap: 'silver', seed: 11, particleShape: 'square', additive: false, particleSize: 0.8 },
      motion: { ...baseMotion, transition: 'morph', choreography: 'drift', easing: 'standard', stagger: 0.3, duration: 2.4 },
      layout: { ...baseLayout, weight: 300, fontScale: 1.15, hierarchy: 'number', tracking: -0.04 },
    },
    moodboard: [
      { ref: 'Onformative — data-driven generative art', url: 'https://onformative.com/', principle: 'Rule-based form: identical data → identical object. → seeded procedural sculptures per archetype.' },
      { ref: 'Duolingo Year in Review', url: 'https://blog.duolingo.com/', principle: 'Archetypes give identity, backed by facts. → each DNA shows 1–3 real proofs; override is labelled.' },
      { ref: 'Spotify Wrapped', url: 'https://newsroom.spotify.com/', principle: 'Editorial pacing, giant type, shareable end frame. → magazine numerals and a poster worth keeping.' },
      { ref: 'Apple product films', url: 'https://www.apple.com/', principle: 'Hero object on black, studio rim light, slow turntable. → silver sculpture, violet rim, controlled reveal.' },
      { ref: 'Strava Year in Sport', url: 'https://www.strava.com/', principle: 'Personal records framed as moments. → best-moment scene isolates one day inside the structure.' },
    ],
  },
  machine: {
    id: 'machine', letter: 'E', name: 'Machine Room', emotion: 'Ownership of real infrastructure',
    metaphor: 'NEW: the year as the output of your machine — hashes leave the fan and become rewards, calendar, DNA',
    description: 'Built from EMCD’s own render language: a hard-lit black ASIC with a warm glow behind the fan, in an aisle of miners. The year streams out of the fan, lands as black coin stacks (one coin per day), racks up as hashboard plates, and lights a wall of 365 status LEDs.',
    ground: { bg: '#050505', ink: '#ffffff', muted: 'rgba(255,255,255,.56)', light: false },
    palette: { levels: ['#262626', '#4a2a00', '#8a4a00', '#d26d10', '#ff9b3d'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ffffff', dust: '#3a2a1a' },
    formations: story({ genesis: [{ f: 'cloud', at: 0 }, { f: 'machine', at: 0.3 }], journey: [{ f: 'machine', at: 0 }, { f: 'journey', at: 3.2 }], dna: [{ f: 'machine', at: 0 }, { f: 'sculpture', at: 2.4 }], next: [{ f: 'machine', at: 0 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'farm', backdropDepth: 1, glow: 'amber', material: 'anodised', color: '#1a1a1c', accentColor: '#ff8a1e', roughness: 0.34, metalness: 0.9, transmission: 0, emission: 0, keyLight: 2.6, rimLight: 2.4, envLight: 0.8, shadows: 0.6, cameraAngle: 18, cameraTilt: 4, fov: 28, distance: 1, depth: 0.9, scale: 1, rotation: 0.5, particleDensity: 16, particles: 0.85, modules: 1, sculpture: 1, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'void', noise: 0.06, distortion: 0, flow: 0.5, speed: 0.6, turbulence: 0.1, glow: 0.55, frequency: 0.4, amplitude: 0.2, colorMap: 'mono', seed: 4, particleShape: 'glow', additive: true, particleSize: 0.8 },
      motion: { ...baseMotion, transition: 'sweep', choreography: 'dolly', easing: 'standard', stagger: 0.55, duration: 2.4 },
      layout: { ...baseLayout, weight: 500 },
    },
    moodboard: [
      { ref: 'EMCD renders — ASIC with amber fan glow', url: 'https://claude.ai/artifact/K1sgM5Pj81gsZtHMAP2vNY', principle: 'Our own object language: black anodised metal, chrome, warm light inside the machine.' },
      { ref: 'ManvsMachine — product as protagonist', url: 'https://manvsmachine.co.uk/', principle: 'One hero object, the camera serves it; data emerges from the object, not around it.' },
      { ref: 'Microsoft Design — hardware films', url: 'https://www.microsoft.design/', principle: 'Engineered details (fins, shroud, ports) carry credibility for an infrastructure audience.' },
      { ref: 'Data-centre aisles (photo reference)', url: 'https://www.shadertoy.com/', principle: 'Receding rows in fog give scale without numbers — “you are part of something big”.' },
    ],
  },
  monument: {
    id: 'monument', letter: 'F', name: 'Monument', emotion: 'Pride, made physical',
    metaphor: 'NEW: each insight is cast in metal — one number per scene on a black plinth',
    description: 'The “14%” render made personal. Every scene shows one data point as an extruded Roobert numeral standing on a micro-perforated black plinth, in a seamless studio. Slow turntable, hard key light, violet rim. The calendar rises from the plinth top; the DNA takes the numeral’s place.',
    ground: { bg: '#070707', ink: '#ffffff', muted: 'rgba(255,255,255,.56)', light: false },
    palette: { levels: ['#262626', '#4d4d4d', '#7a7a7a', '#d0d0d0', '#ffffff'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ac65fb', dust: '#4d4d4d' },
    formations: story({ genesis: [{ f: 'cloud', at: 0 }, { f: 'pedestal', at: 0.3 }], journey: [{ f: 'pedestal', at: 0 }], rewards: [{ f: 'pedestal', at: 0 }, { f: 'accumulate', at: 4 }], scale: [{ f: 'pedestal', at: 0 }, { f: 'structure', at: 4 }], consistency: [{ f: 'pedestal', at: 0 }, { f: 'landscape', at: 3.6 }], best: [{ f: 'pedestal', at: 0 }], dna: [{ f: 'pedestal', at: 0 }, { f: 'sculpture', at: 2 }], next: [{ f: 'pedestal', at: 0 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'studio', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#d9d9de', accentColor: '#8f42ff', roughness: 0.18, metalness: 1, transmission: 0, emission: 0, keyLight: 3, rimLight: 3.2, envLight: 0.8, shadows: 0.7, cameraAngle: -14, cameraTilt: 2, fov: 26, distance: 1, depth: 0.8, scale: 1, rotation: 0.6, particleDensity: 8, particles: 0.5, modules: 1, sculpture: 1, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'void', noise: 0.02, distortion: 0, flow: 0.1, speed: 0.2, turbulence: 0, glow: 0.3, frequency: 0.3, amplitude: 0.1, colorMap: 'silver', seed: 9, particleShape: 'square', additive: false, particleSize: 0.7 },
      motion: { ...baseMotion, transition: 'morph', choreography: 'orbit', easing: 'expo', stagger: 0.3, duration: 2.2 },
      layout: { ...baseLayout, weight: 500, hierarchy: 'copy', tracking: -0.03 },
    },
    moodboard: [
      { ref: 'EMCD “14%” plinth render', url: 'https://claude.ai/artifact/K1sgM5Pj81gsZtHMAP2vNY', principle: 'Extruded numerals on a perforated black plinth — the brand already speaks this way.' },
      { ref: 'Apple keynote stat moments', url: 'https://www.apple.com/', principle: 'One number, full stage, nothing else competes.' },
      { ref: 'Tendril — material honesty', url: 'https://tendril.ca/', principle: 'Light reveals material: chrome bevel, anodised face, contact shadow.' },
    ],
  },
  mint: {
    id: 'mint', letter: 'G', name: 'Mint', emotion: 'Recognition you can keep',
    metaphor: 'NEW: every hash mints your year — it ends as a personal medallion',
    description: 'Collectible, but not a crypto coin and no gold: rewards settle as black knurled coin stacks in a dark vault; your DNA is struck as a silver medallion — rim knurling, fingerprint relief from your own monthly profile, archetype emblem, “2026”. No NFT mechanics.',
    ground: { bg: '#060606', ink: '#ffffff', muted: 'rgba(255,255,255,.56)', light: false },
    palette: { levels: ['#262626', '#4e228e', '#7a38db', '#c18afe', '#f9f4ff'], missing: '#4d4d4d', outside: '#1a1a1a', accent: '#8f42ff', highlight: '#ffffff', dust: '#351664' },
    formations: story({ genesis: [{ f: 'cloud', at: 0 }, { f: 'accumulate', at: 0.3 }], poster: [{ f: 'sculpture', at: 0 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'medal', backdrop: 'vault', backdropDepth: 1, glow: 'violet', material: 'silver', color: '#dcdce2', accentColor: '#8f42ff', roughness: 0.16, metalness: 1, transmission: 0, emission: 0.05, keyLight: 2.6, rimLight: 3.4, envLight: 1, shadows: 0.5, cameraAngle: 10, cameraTilt: 2, fov: 28, distance: 1, depth: 0.8, scale: 1, rotation: 1, particleDensity: 12, particles: 0.7, modules: 1, sculpture: 1, moduleShape: 'auto', calendarLayout: 'auto' },
      shader: { preset: 'void', noise: 0.04, distortion: 0, flow: 0.2, speed: 0.3, turbulence: 0.05, glow: 0.45, frequency: 0.3, amplitude: 0.15, colorMap: 'violet', seed: 12, particleShape: 'glow', additive: true, particleSize: 0.7 },
      motion: { ...baseMotion, transition: 'morph', choreography: 'drift', easing: 'standard', stagger: 0.35, duration: 2.4 },
      layout: { ...baseLayout, weight: 400, fontScale: 1.05 },
    },
    moodboard: [
      { ref: 'EMCD coin-stack renders', url: 'https://claude.ai/artifact/K1sgM5Pj81gsZtHMAP2vNY', principle: 'Black knurled stacks and silver %-coins — the brand’s neutral money language (no gold).' },
      { ref: 'Commemorative medals / mint marks', url: 'https://onformative.com/', principle: 'Relief generated from data reads as earned, not decorative.' },
      { ref: 'Duolingo / Strava badges', url: 'https://blog.duolingo.com/', principle: 'A keepable object at the end of the story drives sharing.' },
    ],
  },
  signal: {
    id: 'signal', letter: 'D', name: 'Continuity Line', emotion: 'Control and calm',
    metaphor: 'PROPOSED: the year as one unbroken signal — continuity you control',
    description: 'Proposed additional direction (built on the same engine): the matter as a single precise signal line on deep violet, lime used once as the “live” marker. Quieter than B, more technical than C — fits a brand platform about continuity and control (platform documents not yet available — assumption).',
    proposed: true,
    ground: { bg: V[950], ink: '#ffffff', muted: 'rgba(255,255,255,.6)', light: false },
    palette: { levels: [V[900], V[700], V[500], V[300], '#ffffff'], missing: V[800], outside: V[900], accent: BRAND.lime, highlight: BRAND.lime, dust: V[700] },
    formations: story({ genesis: [{ f: 'seed', at: 0 }, { f: 'journey', at: 0.4 }], consistency: [{ f: 'journey', at: 0 }, { f: 'calendar', at: 2.6 }, { f: 'landscape', at: 5 }], dna: [{ f: 'fingerprint', at: 0 }] , poster: [{ f: 'fingerprint', at: 0 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', sculptForm: 'sculpture', backdrop: 'void', backdropDepth: 1, glow: 'lime', material: 'ceramic', color: V[200], accentColor: BRAND.lime, roughness: 0.5, metalness: 0, transmission: 0, emission: 0.1, keyLight: 1.4, rimLight: 1, envLight: 0.5, shadows: 0, cameraAngle: 0, cameraTilt: -4, fov: 34, distance: 1, depth: 0.6, scale: 1, rotation: 0.4, particleDensity: 16, particles: 1, modules: 0, sculpture: 0, moduleShape: 'box', calendarLayout: 'auto' },
      shader: { preset: 'aurora', noise: 0.03, distortion: 0.15, flow: 0.25, speed: 0.25, turbulence: 0.15, glow: 0.5, frequency: 0.35, amplitude: 0.4, colorMap: 'violet', seed: 21, particleShape: 'glow', additive: true, particleSize: 0.8 },
      motion: { ...baseMotion, transition: 'sweep', choreography: 'static', easing: 'out', stagger: 0.8, duration: 2.8 },
      layout: { ...baseLayout, align: 'center', weight: 500, placement: 'top' },
    },
    moodboard: [
      { ref: 'Oscilloscope / signal graphics', url: 'https://www.shadertoy.com/', principle: 'One continuous line reads as “always on”. → the journey thread becomes the main character.' },
      { ref: 'Rive — state-driven motion', url: 'https://rive.app/', principle: 'Calm, interruptible state machines. → sweep transitions, static camera, nothing decorative.' },
    ],
  },
};

export const CONCEPT_LIST: ConceptId[] = ['digital', 'film', 'world', 'cinematic', 'flow', 'build', 'dna', 'machine', 'monument', 'mint', 'signal'];
