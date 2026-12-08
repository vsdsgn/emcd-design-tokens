// Pure playback resolver: (manifest, archetype, from, to) → plan. No DOM, fully unit-tested (tests/motion.test.ts).
// Rules (Digital Motion addendum):
//  - an archetype folder overrides shared per scene; otherwise shared;
//  - reveal → loop on the first entry of a scene (once per session); re-entry and fallbacks crossfade into the loop;
//  - a transition is used ONLY if it starts on the master frame of the visible scene and ends on the master frame of the target loop;
//    an incoming transition replaces the reveal (it lands on the same master frame);
//  - never a morph between mismatched assets (other archetype, other scene, skipped scenes without an exact clip) → crossfade;
//  - rejected assets are never played; missing loop → still; missing still → plan still with null (UI shows the ground colour).
import type { MotionAsset, PlaybackPlan, SceneKey, ThemeManifest, Folder } from './types';
import type { ArchetypeV1Id } from '../engine/archetypeV1';

export interface ResolvedScene { folder: Folder | null; still: MotionAsset | null; reveal: MotionAsset | null; loop: MotionAsset | null }

const playable = (a: MotionAsset | undefined) => (a && a.qa !== 'rejected' ? a : null);

export function sceneAssets(m: ThemeManifest, scene: SceneKey, archetype: ArchetypeV1Id | null): ResolvedScene {
  const pick = (folder: Folder) => {
    const get = (kind: MotionAsset['kind']) => playable(m.assets.find(a => a.archetype === folder && a.scene === scene && a.kind === kind));
    return { still: get('still'), reveal: get('reveal'), loop: get('loop') };
  };
  if (archetype) { const own = pick(archetype); if (own.loop || own.still) return { folder: archetype, ...own }; }
  const sh = pick('shared');
  return { folder: sh.loop || sh.still ? 'shared' : null, ...sh };
}

export interface PlanContext { reduced: boolean; revealed: ReadonlySet<string>; interrupted?: boolean }

export function plan(m: ThemeManifest, archetype: ArchetypeV1Id | null, from: SceneKey | null, to: SceneKey, ctx: PlanContext): PlaybackPlan {
  const T = sceneAssets(m, to, archetype);
  if (ctx.reduced) return { kind: 'still', still: T.still, reason: 'reduced motion' };
  if (!T.loop) return { kind: 'still', still: T.still, reason: T.still ? 'no loop asset' : 'no asset for scene' };
  if (from && from !== to && !ctx.interrupted) {
    const F = sceneAssets(m, from, archetype);
    const startOn = F.loop?.end_frame ?? F.still?.end_frame;
    const t = playable(m.assets.find(a => a.kind === 'transition' && a.from === from && a.to === to && a.start_frame === startOn && a.end_frame === T.loop!.start_frame));
    if (t) return { kind: 'transition', transition: t, loop: T.loop, still: T.still, reason: `exact ${t.id}` };
    return { kind: 'crossfade', loop: T.loop, still: T.still, reason: `no exact transition ${from}→${to} for ${F.folder ?? '-'}→${T.folder}` };
  }
  if (!from && T.reveal && T.reveal.end_frame === T.loop.start_frame && !ctx.revealed.has(T.reveal.id)) return { kind: 'reveal', reveal: T.reveal, loop: T.loop, still: T.still, reason: 'first entry' };
  return { kind: 'crossfade', loop: T.loop, still: T.still, reason: ctx.interrupted ? 'interrupted' : from ? 'same scene' : 'entry (reveal already seen or absent)' };
}

/** The next scene the user will most likely see (forward in the story), for preloading one step ahead. */
export function likelyNext(stories: SceneKey[], current: SceneKey): SceneKey | null {
  const i = stories.indexOf(current); return i >= 0 && i + 1 < stories.length ? stories[i + 1] : null;
}

/** Files to warm for the next step: its transition (if exact) and its loop, nothing else. */
export function preloadFor(m: ThemeManifest, archetype: ArchetypeV1Id | null, current: SceneKey, next: SceneKey | null): string[] {
  if (!next) return [];
  const p = plan(m, archetype, current, next, { reduced: false, revealed: new Set() });
  if (p.kind === 'transition') return [p.transition.file, p.loop.file];
  if (p.kind === 'crossfade') return [p.loop.file];
  return [];
}
