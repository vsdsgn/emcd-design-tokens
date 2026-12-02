import { describe, it, expect } from 'vitest';
import { buildInsight } from '../src/engine/personalization';
import { PERSONAS } from '../src/data/fixtures';
import { normalize, longestRun } from '../src/data/derive';

const ins = (id: string, o = {}) => buildInsight({ personaId: id, ...o });

describe('personas — derived metrics are internally consistent', () => {
  it('Growing: ~142 → ~209 TH/s, 300 active days, 0.04286 BTC, Architect', () => {
    const i = ins('growing'); const a = i.d.algos[0];
    expect(a.activeDays).toBe(300);
    expect(Math.abs(a.startAvg! - 142)).toBeLessThan(4);
    expect(Math.abs(a.endAvg! - 209)).toBeLessThan(4);
    expect(i.d.rewards[0].amount).toBeCloseTo(0.04286, 5);
    expect(i.recap.archetype?.id).toBe('architect');
    expect(i.recap.primary_cta?.type).toBe('expand');
  });
  it('archetypes and lifecycles per persona', () => {
    const want: Record<string, [string | null, string]> = {
      growing: ['architect', 'active'], stable: ['guardian', 'active'], industrial: ['optimizer', 'active'], dormant: ['veteran', 'dormant'],
      beginner: ['pioneer', 'new'], referral: ['connector', 'active'], multicoin: ['veteran', 'active'], missing: [null, 'unknown'], never: [null, 'never_mined'],
    };
    for (const p of PERSONAS) {
      const i = ins(p.id);
      expect([p.id, i.recap.archetype?.id ?? null, i.lifecycle]).toEqual([p.id, ...want[p.id]]);
    }
  });
  it('missing is never zero and never active', () => {
    const i = ins('missing'); const a = i.d.algos[0];
    a.series.daily.forEach(p => { if (p.state === 'missing') expect(p.value).toBeNull(); });
    expect(i.recap.eligibility).toBe('partial');
  });
  it('days after cut-off are outside the period', () => {
    const i = ins('stable'); const a = i.d.algos[0];
    expect(a.states[i.d.days.indexOf('2026-12-15')]).toBe('outside');
    expect(i.d.periodEnd).toBe('2026-11-30');
  });
  it('multi-coin keeps algorithms separate (no summed hashrate)', () => {
    const i = ins('multicoin');
    expect(i.recap.hashrate_by_algorithm.map(h => h.unit)).toEqual(['TH/s', 'GH/s', 'TH/s']);
    expect(i.recap.rewards_by_coin.map(r => r.coin).sort()).toEqual(['BTC', 'DOGE', 'KAS', 'LTC']);
  });
  it('determinism', () => {
    expect(JSON.stringify(ins('referral').recap)).toBe(JSON.stringify(ins('referral').recap));
  });
  it('never mined gets onboarding, not a fake recap', () => {
    const i = ins('never'); expect(i.stories).toEqual(['genesis', 'onboarding', 'next']); expect(i.recap.active_days).toBeNull();
  });
  it('override is flagged', () => {
    expect(ins('growing', { archetype_override: 'veteran' }).recap.archetype).toMatchObject({ id: 'veteran', override: true });
  });
  it('normalize uses p95 with ≥20 positive days and fallback otherwise', () => {
    const v = new Float32Array([1, 2, 3]); const s = ['active', 'active', 'missing'] as any;
    expect(normalize(v, s).method).toBe('max-fallback');
    expect(longestRun(['active', 'missing', 'active', 'active'] as any, ['a', 'b', 'c', 'd']).length).toBe(2);
  });
});
