// Studio presets: story + per-concept params + data overrides + share settings.
// Local persistence (this browser only) + JSON export/import with validation.
import { CONCEPTS, CONCEPT_LIST, type ConceptId, type ConceptParams, type TransitionType } from '../creative/concepts';
import type { DataOverrides } from '../data/types';
import type { SceneId } from '../engine/personalization';

export interface SceneConfig { id: SceneId; enabled: boolean; concept: ConceptId | null; headline?: string; body?: string; transition?: TransitionType | null }
export interface ShareSettings {
  format: 'stories' | 'feed' | 'square'; composition: 'sculpture' | 'fingerprint' | 'calendar'; background: 'concept' | 'dark' | 'light' | 'violet';
  achievements: string[]; showArchetype: boolean; showReferral: boolean; showHashrate: boolean; showFinancials: boolean; showDates: boolean; variant: 'public' | 'private';
}
export interface StudioPreset {
  version: 1; id: string; name: string; base: ConceptId; builtin?: boolean;
  scenes: SceneConfig[]; params: Record<ConceptId, ConceptParams>; data: DataOverrides; share: ShareSettings;
}

export const ALL_SCENES: SceneId[] = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'fleet', 'network', 'efficiency', 'dna', 'poster', 'next'];

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
export const defaultParams = (): Record<ConceptId, ConceptParams> => Object.fromEntries(CONCEPT_LIST.map(c => [c, clone(CONCEPTS[c].defaults)])) as any;
export const defaultShare = (): ShareSettings => ({ format: 'stories', composition: 'sculpture', background: 'concept', achievements: ['active_days', 'streak', 'growth', 'regularity'], showArchetype: true, showReferral: false, showHashrate: false, showFinancials: false, showDates: false, variant: 'public' });

export function makePreset(base: ConceptId, name?: string, extra: Partial<StudioPreset> = {}): StudioPreset {
  return { version: 1, id: `${base}-${Math.random().toString(36).slice(2, 8)}`, name: name ?? `${CONCEPTS[base].letter} — ${CONCEPTS[base].name}`, base,
    scenes: ALL_SCENES.map(id => ({ id, enabled: true, concept: null })), params: defaultParams(), data: { personaId: 'growing' }, share: defaultShare(), ...extra };
}

export function builtinPresets(): StudioPreset[] {
  const list = (['digital', 'film', 'world', 'cinematic', 'flow', 'build', 'dna', 'machine', 'monument', 'mint', 'signal'] as ConceptId[]).map(c => ({ ...makePreset(c), id: `builtin-${c}`, builtin: true }));
  const mix = makePreset('flow', 'Mix — B intro · A scale · C DNA', { id: 'builtin-mix', builtin: true });
  mix.scenes = mix.scenes.map(s => ({ ...s, concept: s.id === 'scale' || s.id === 'consistency' ? 'build' : s.id === 'dna' || s.id === 'poster' ? 'dna' : null }));
  return [...list, mix];
}

const KEY = 'emcd-recap-studio-v1';
// bump when built-in concept defaults change: saved copies of built-ins are then dropped (custom presets are kept)
const DEFAULTS_VERSION = 8; // 8: digital-v1 added as the first built-in
export function loadState(): { presets: StudioPreset[]; activeId: string } {
  const builtins = builtinPresets();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      const user = (s.presets as unknown[]).map(p => validatePreset(p).preset).filter(Boolean) as StudioPreset[];
      const saved = new Map(user.map(p => [p.id, p]));
      const keepBuiltins = s.ver === DEFAULTS_VERSION;
      const merged = [...builtins.map(b => (keepBuiltins && saved.get(b.id)) || b), ...user.filter(p => !p.id.startsWith('builtin-'))];
      return { presets: merged, activeId: merged.some(p => p.id === s.activeId) ? s.activeId : builtins[0].id };
    }
  } catch { /* storage unavailable → defaults */ }
  return { presets: builtins, activeId: builtins[0].id };
}
export function saveState(presets: StudioPreset[], activeId: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ ver: DEFAULTS_VERSION, presets, activeId })); return true; } catch { return false; }
}

/** Validate untrusted JSON: known keys only, numbers clamped, enums checked, defaults filled. */
export function validatePreset(input: unknown): { preset: StudioPreset | null; errors: string[] } {
  const errors: string[] = [];
  if (!input || typeof input !== 'object') return { preset: null, errors: ['Not a JSON object'] };
  const o = input as any;
  if (o.version !== 1) errors.push('version must be 1 (converted)');
  const base: ConceptId = CONCEPT_LIST.includes(o.base) ? o.base : (errors.push(`unknown base concept “${String(o.base)}” → flow`), 'flow');
  const p = makePreset(base, typeof o.name === 'string' ? o.name.slice(0, 80) : 'Imported preset');
  if (typeof o.id === 'string' && /^[\w-]{1,60}$/.test(o.id)) p.id = o.id;
  if (Array.isArray(o.scenes)) {
    const seen = new Set<string>();
    const sc = o.scenes.filter((s: any) => s && ALL_SCENES.includes(s.id) && !seen.has(s.id) && seen.add(s.id)).map((s: any) => ({
      id: s.id, enabled: s.enabled !== false, concept: CONCEPT_LIST.includes(s.concept) ? s.concept : null,
      headline: typeof s.headline === 'string' ? s.headline.slice(0, 140) : undefined, body: typeof s.body === 'string' ? s.body.slice(0, 280) : undefined,
      transition: ['morph', 'sweep', 'burst', 'fade', 'cut', 'auto', 'zoom', 'light', 'liquid', 'blinds'].includes(s.transition) ? s.transition : null,
    }));
    ALL_SCENES.forEach(id => { if (!seen.has(id)) { sc.push({ id, enabled: true, concept: null }); errors.push(`scene ${id} missing → added`); } });
    p.scenes = sc;
  }
  if (o.params && typeof o.params === 'object') {
    CONCEPT_LIST.forEach(c => { if (o.params[c]) p.params[c] = mergeKnown(p.params[c], o.params[c], `params.${c}`, errors) as ConceptParams; });
  }
  if (o.data && typeof o.data === 'object') p.data = mergeKnown({ ...p.data }, o.data, 'data', errors, true) as DataOverrides;
  if (o.share && typeof o.share === 'object') p.share = mergeKnown(p.share, o.share, 'share', errors) as ShareSettings;
  return { preset: p, errors };
}

function mergeKnown(def: any, inp: any, path: string, errors: string[], loose = false): any {
  const out: any = Array.isArray(def) ? [...def] : { ...def };
  for (const k of Object.keys(inp)) {
    const dv = def[k], iv = inp[k];
    if (!(k in def) && !loose) { errors.push(`${path}.${k} ignored (unknown)`); continue; }
    if (dv === undefined && loose) { if (['string', 'number', 'boolean'].includes(typeof iv) || iv === null) out[k] = iv; continue; }
    if (typeof dv === 'number') { const n = Number(iv); if (Number.isFinite(n)) out[k] = Math.max(-1000, Math.min(100000, n)); else errors.push(`${path}.${k} not a number`); }
    else if (typeof dv === 'boolean') out[k] = !!iv;
    else if (typeof dv === 'string') { if (typeof iv === 'string' && iv.length < 120) out[k] = iv; else errors.push(`${path}.${k} invalid`); }
    else if (Array.isArray(dv)) { if (Array.isArray(iv)) out[k] = iv.filter((x: unknown) => typeof x === 'string').slice(0, 12); }
    else if (dv && typeof dv === 'object' && iv && typeof iv === 'object') out[k] = mergeKnown(dv, iv, `${path}.${k}`, errors);
  }
  return out;
}

export function presetForScene(p: StudioPreset, id: SceneId): ConceptId {
  return p.scenes.find(s => s.id === id)?.concept ?? p.base;
}
