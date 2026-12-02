// Art directions. All share the Data/Personalization/Narrative engines and the SAME matter;
// they differ by metaphor, formations, materials, light, camera, typography and motion.
import type { ArchetypeId } from '../data/types';
import type { FormationId, CalendarLayout, Palette } from './formations';
import type { SceneId } from '../engine/personalization';

export type ConceptId = 'flow' | 'build' | 'dna' | 'signal';
export type MaterialId = 'anodised' | 'silver' | 'glass' | 'violet-glass' | 'ceramic';
export type Easing = 'standard' | 'out' | 'inOut' | 'expo' | 'back' | 'linear';
export type TransitionType = 'morph' | 'sweep' | 'burst' | 'fade' | 'cut';

export interface ThreeParams {
  sculptGeometry: 'auto' | ArchetypeId | 'journey';
  material: MaterialId; color: string; accentColor: string;
  roughness: number; metalness: number; transmission: number; emission: number;
  keyLight: number; rimLight: number; envLight: number; shadows: number;
  cameraAngle: number; cameraTilt: number; fov: number; distance: number;
  depth: number; scale: number; rotation: number; particleDensity: number;
  particles: number; modules: number; sculpture: number; // layer opacity 0..1
  moduleShape: 'box' | 'rounded' | 'cylinder';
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
  ...over,
});

export const CONCEPTS: Record<ConceptId, Concept> = {
  flow: {
    id: 'flow', letter: 'B', name: 'Every Hash Counts', emotion: 'Scale and continuity',
    metaphor: 'Mining as a continuous stream of computational energy',
    description: 'One luminous field of 8,760+ particles — a particle per hash-hour — that never stops moving. It flows into the year’s thread, settles into strata of rewards, rises as weekly towers, lays itself out as your calendar, and condenses into your sculpture.',
    ground: { bg: N[950], ink: '#ffffff', muted: 'rgba(255,255,255,.56)', light: false },
    palette: { levels: [N[700], V[800], V[600], V[400], V[200]], missing: N[500], outside: N[850], accent: BRAND.lime, highlight: '#ffffff', dust: V[700] },
    formations: story(),
    defaults: {
      three: { sculptGeometry: 'auto', material: 'violet-glass', color: V[300], accentColor: BRAND.lime, roughness: 0.15, metalness: 0.1, transmission: 0.85, emission: 0.25, keyLight: 1.2, rimLight: 2.2, envLight: 0.6, shadows: 0, cameraAngle: 0, cameraTilt: 0, fov: 38, distance: 1, depth: 1, scale: 1, rotation: 1, particleDensity: 24, particles: 1, modules: 0, sculpture: 0.45, moduleShape: 'box', calendarLayout: 'auto' },
      shader: { preset: 'flow', noise: 0.18, distortion: 0.35, flow: 0.6, speed: 0.5, turbulence: 0.35, glow: 0.9, frequency: 0.22, amplitude: 0.55, colorMap: 'violet', seed: 7, particleShape: 'glow', additive: true, particleSize: 1 },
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
      three: { sculptGeometry: 'auto', material: 'anodised', color: N[800], accentColor: V[500], roughness: 0.32, metalness: 0.9, transmission: 0, emission: 0, keyLight: 2.4, rimLight: 1.6, envLight: 0.9, shadows: 0.7, cameraAngle: 35, cameraTilt: 12, fov: 24, distance: 1, depth: 1.1, scale: 1, rotation: 0.6, particleDensity: 8, particles: 0.35, modules: 1, sculpture: 1, moduleShape: 'box', calendarLayout: 'auto' },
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
      three: { sculptGeometry: 'auto', material: 'silver', color: '#d8d8dc', accentColor: V[500], roughness: 0.22, metalness: 1, transmission: 0, emission: 0.05, keyLight: 2, rimLight: 3, envLight: 1, shadows: 0.4, cameraAngle: -20, cameraTilt: 4, fov: 30, distance: 1, depth: 0.8, scale: 1, rotation: 1, particleDensity: 16, particles: 0.9, modules: 0, sculpture: 1, moduleShape: 'cylinder', calendarLayout: 'auto' },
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
  signal: {
    id: 'signal', letter: 'D', name: 'Continuity Line', emotion: 'Control and calm',
    metaphor: 'PROPOSED: the year as one unbroken signal — continuity you control',
    description: 'Proposed additional direction (built on the same engine): the matter as a single precise signal line on deep violet, lime used once as the “live” marker. Quieter than B, more technical than C — fits a brand platform about continuity and control (platform documents not yet available — assumption).',
    proposed: true,
    ground: { bg: V[950], ink: '#ffffff', muted: 'rgba(255,255,255,.6)', light: false },
    palette: { levels: [V[900], V[700], V[500], V[300], '#ffffff'], missing: V[800], outside: V[900], accent: BRAND.lime, highlight: BRAND.lime, dust: V[700] },
    formations: story({ genesis: [{ f: 'seed', at: 0 }, { f: 'journey', at: 0.4 }], consistency: [{ f: 'journey', at: 0 }, { f: 'calendar', at: 2.6 }, { f: 'landscape', at: 5 }], dna: [{ f: 'fingerprint', at: 0 }] , poster: [{ f: 'fingerprint', at: 0 }] }),
    defaults: {
      three: { sculptGeometry: 'auto', material: 'ceramic', color: V[200], accentColor: BRAND.lime, roughness: 0.5, metalness: 0, transmission: 0, emission: 0.1, keyLight: 1.4, rimLight: 1, envLight: 0.5, shadows: 0, cameraAngle: 0, cameraTilt: -4, fov: 34, distance: 1, depth: 0.6, scale: 1, rotation: 0.4, particleDensity: 16, particles: 1, modules: 0, sculpture: 0, moduleShape: 'box', calendarLayout: 'auto' },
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

export const CONCEPT_LIST: ConceptId[] = ['flow', 'build', 'dna', 'signal'];
