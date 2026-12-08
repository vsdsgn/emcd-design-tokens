// Playback resolver for theme digital-v1 against the real (placeholder) manifest (docs/DIGITAL-V1.md §Acceptance P1–P10).
import { describe, expect, it } from 'vitest';
import manifest from '../public/themes/digital-v1/manifest.json';
import { plan, preloadFor, sceneAssets } from '../src/motion/resolve';
import type { ThemeManifest } from '../src/motion/types';
import { ARCHETYPE_V1_IDS } from '../src/engine/archetypeV1';

const M = manifest as unknown as ThemeManifest;
const ctx = { reduced: false, revealed: new Set<string>() };

describe('digital-v1 manifest', () => {
  it('M1 final structure: shared + 5 archetype folders, each scene has still + loop, transitions name their frames', () => {
    for (const f of ['shared', ...ARCHETYPE_V1_IDS]) expect(M.assets.some(a => a.archetype === f)).toBe(true);
    for (const a of M.assets) {
      expect(a.audio).toBe(false); expect(a.width).toBe(a.height);
      if (a.kind !== 'still') { expect(a.codec).toBe('h264'); expect(a.faststart).toBe(true); expect(a.fps).toBe(60); }
      if (a.kind === 'transition') { expect(a.from && a.to).toBeTruthy(); expect(a.file).toBe(`${a.archetype}/${a.from}__${a.to}.mp4`); }
      if (a.kind === 'loop') expect(a.start_frame).toBe(a.end_frame);
    }
    expect(M.placeholder).toBe(true); // visible badge until real media
  });
});

describe('resolver', () => {
  it('P1 first entry: reveal → loop, ending on the same master frame', () => {
    const p = plan(M, 'keeper', null, 'genesis', ctx);
    expect(p.kind).toBe('reveal'); if (p.kind === 'reveal') expect(p.reveal.end_frame).toBe(p.loop.start_frame);
  });
  it('P2 re-entry after the reveal was seen: crossfade, no second reveal', () => {
    const first = plan(M, 'keeper', null, 'genesis', ctx); if (first.kind !== 'reveal') throw new Error();
    expect(plan(M, 'keeper', null, 'genesis', { reduced: false, revealed: new Set([first.reveal.id]) }).kind).toBe('crossfade');
  });
  it('P3 forward and backward use exact transitions only', () => {
    const f = plan(M, 'builder', 'genesis', 'journey', ctx), b = plan(M, 'builder', 'journey', 'genesis', ctx);
    expect(f.kind).toBe('transition'); expect(b.kind).toBe('transition');
    if (f.kind === 'transition') expect(f.transition.file).toBe('shared/genesis__journey.mp4');
    if (b.kind === 'transition') expect(b.transition.file).toBe('shared/journey__genesis.mp4');
  });
  it('P4 an incoming transition replaces the reveal of an archetype scene (lands on its master frame)', () => {
    for (const a of ARCHETYPE_V1_IDS) {
      const p = plan(M, a, 'efficiency', 'dna', ctx);
      expect(p.kind).toBe('transition');
      if (p.kind === 'transition') { expect(p.transition.archetype).toBe(a); expect(p.transition.end_frame).toBe(`${a}/dna@master`); expect(p.transition.end_frame).toBe(p.loop.start_frame); }
    }
  });
  it('P5 never morph between assets of different archetypes', () => {
    for (const a of ARCHETYPE_V1_IDS) for (const [x, y] of [['efficiency', 'dna'], ['dna', 'poster'], ['poster', 'next']] as const) {
      const p = plan(M, a, x, y, ctx); if (p.kind === 'transition') expect([a, 'shared']).toContain(p.transition.archetype);
      if (p.kind === 'transition') expect(p.transition.file.startsWith(`${a}/`) || !p.transition.end_frame.startsWith(a)).toBe(true);
    }
    // a neutral recap (no archetype) never uses an archetype folder
    const n = plan(M, null, 'efficiency', 'dna', ctx); if (n.kind === 'transition') expect(n.transition.archetype).toBe('shared');
  });
  it('P6 skipped optional scenes: no exact clip → controlled crossfade', () => {
    const p = plan(M, 'keeper', 'consistency', 'efficiency', ctx);
    expect(p.kind).toBe('crossfade'); expect(p.reason).toMatch(/no exact transition/);
  });
  it('P7 interrupted transition (rapid switching) crossfades, never chains morphs', () => {
    expect(plan(M, 'keeper', 'genesis', 'journey', { ...ctx, interrupted: true }).kind).toBe('crossfade');
  });
  it('P8 reduced motion: still only', () => {
    const p = plan(M, 'titan', 'efficiency', 'dna', { ...ctx, reduced: true });
    expect(p.kind).toBe('still'); if (p.kind === 'still') expect(p.still?.file).toBe('titan/dna.webp');
  });
  it('P9 missing or rejected assets degrade: loop missing → still; rejected transition → crossfade', () => {
    const noLoop: ThemeManifest = { ...M, assets: M.assets.filter(a => !(a.scene === 'best' && a.kind === 'loop')) };
    expect(plan(noLoop, 'keeper', 'consistency', 'best', ctx).kind).toBe('still');
    const rejected: ThemeManifest = { ...M, assets: M.assets.map(a => (a.file === 'shared/genesis__journey.mp4' ? { ...a, qa: 'rejected' as const } : a)) };
    expect(plan(rejected, 'keeper', 'genesis', 'journey', ctx).kind).toBe('crossfade');
    const empty: ThemeManifest = { ...M, assets: [] };
    const p = plan(empty, 'keeper', null, 'genesis', ctx); expect(p.kind).toBe('still'); if (p.kind === 'still') expect(p.still).toBeNull();
  });
  it('P10 archetype folders override shared per scene; shared covers the rest', () => {
    expect(sceneAssets(M, 'dna', 'titan').folder).toBe('titan');
    expect(sceneAssets(M, 'journey', 'titan').folder).toBe('shared');
    expect(sceneAssets(M, 'dna', null).folder).toBe('shared');
  });
  it('P11 preload: only the next likely step (its transition + loop), never the library', () => {
    expect(preloadFor(M, 'keeper', 'genesis', 'journey')).toEqual(['shared/genesis__journey.mp4', 'shared/journey.loop.mp4']);
    expect(preloadFor(M, 'keeper', 'next', null)).toEqual([]);
  });
});
