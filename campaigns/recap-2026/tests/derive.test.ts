import { describe, it, expect } from 'vitest';
import { buildInsight } from '../src/engine/personalization';
import { V3_PERSONAS, seriesMetrics, unionStates, SNAPSHOT } from '../src/data/contract';
import { normalize, longestRun } from '../src/data/derive';

const ins = (id: string, o = {}) => buildInsight({ personaId: id, ...o });
const LC: Record<string, string> = { dormant_2026: 'dormant' };

describe('contract v0.3 fixtures', () => {
  it('snapshot: synthetic, UTC, 334 days per series', () => {
    expect(SNAPSHOT.synthetic).toBe(true);
    expect(SNAPSHOT.period).toEqual({ start: '2026-01-01', end: '2026-11-30', timezone: 'UTC' });
    V3_PERSONAS.forEach(p => p.series.forEach(s => {
      expect(s.daily.length).toBe(334);
      s.daily.forEach(d => {
        if (d.status === 'active') expect(d.hashrate).toBeGreaterThan(0);
        else if (d.status === 'inactive') expect(d.hashrate).toBe(0);
        else expect(d.hashrate).toBeNull(); // missing / not started are never zero
      });
    }));
  });

  it('recomputed series metrics match the fixture metrics', () => {
    V3_PERSONAS.forEach(p => p.series.forEach(s => {
      const m = seriesMetrics(s.daily), f = s.metrics as any;
      for (const k of ['active_days', 'longest_active_streak', 'inactive_days', 'longest_inactive_streak', 'unknown_days', 'peak_daily_date'] as const) expect([p.key, k, m[k]]).toEqual([p.key, k, f[k]]);
      for (const k of ['mean_active_hashrate', 'first30_mean', 'last30_mean', 'growth_pct'] as const) {
        if (f[k] == null) expect([p.key, k, m[k]]).toEqual([p.key, k, null]);
        else expect(Math.abs((m[k] as number) - f[k])).toBeLessThan(1e-3);
      }
    }));
  });

  it('account facts and lifecycle match `expected` for all 14 personas', () => {
    for (const p of V3_PERSONAS) {
      const u = unionStates(p), e = p.expected;
      expect([p.key, u.filter(s => s === 'active').length]).toEqual([p.key, e.account_active_days]);
      expect([p.key, u.filter(s => s === 'unknown').length]).toEqual([p.key, e.account_unknown_days]);
      if (p.series.length) expect([p.key, u.filter(s => s === 'inactive').length]).toEqual([p.key, e.account_inactive_days]);
      expect([p.key, ins(p.key).lifecycle]).toEqual([p.key, LC[e.lifecycle] ?? e.lifecycle]);
      if (p.series.length) expect([p.key, ins(p.key).d.accountLongestStreak]).toEqual([p.key, e.account_longest_active_streak]);
    }
  });

  it('growth edge cases: zero baseline and new → null; dormant last window → −100%', () => {
    const g = (k: string) => seriesMetrics(V3_PERSONAS.find(p => p.key === k)!.series[0].daily).growth_pct;
    expect(g('zero_baseline')).toBeNull();
    expect(g('new')).toBeNull();
    expect(g('dormant')).toBe(-100);
  });

  it('story selection, CTA and archetype rules', () => {
    expect(ins('never').stories).toEqual(['genesis', 'onboarding', 'next']);
    expect(ins('never').recap.primary_cta?.type).toBe('first_worker');
    expect(ins('prior_only').stories).toEqual(['genesis', 'journey', 'next']);
    expect(ins('prior_only').recap.primary_cta?.type).toBe('resume');
    expect(ins('dormant').recap.primary_cta?.type).toBe('resume');
    expect(ins('dormant').recap.archetype).toBeNull();
    expect(ins('missing').recap.archetype).toBeNull();
    expect(ins('missing').stories).not.toContain('rewards'); // unknown rewards are skipped, not zero
    expect(ins('missing').recap.primary_cta?.type).toBe('reports');
    expect(ins('new').recap.archetype?.id).toBe('pioneer');
    expect(ins('referrer').recap.archetype?.id).toBe('connector');
    expect(ins('growing').recap.archetype?.id).toBe('architect');
    expect(ins('large').recap.primary_cta?.type).toBe('manager');
    expect(ins('stable').recap.primary_cta?.type).not.toBe('monitoring'); // already connected
    for (const p of V3_PERSONAS) {
      const i = ins(p.key);
      const optional = i.stories.filter(s => ['best', 'fleet', 'network', 'efficiency'].includes(s));
      expect(optional.length).toBeLessThanOrEqual(3);
      expect(i.recap.archetype?.id).not.toBe('optimizer');
    }
  });

  it('multi-coin: independent series, merge coins attached to parents, never summed', () => {
    const i = ins('multi');
    expect(i.d.algos.map(a => a.series.unit)).toEqual(['PH/s', 'GH/s', 'TH/s']);
    expect(i.d.algos[0].series.coins).toEqual(['BTC', 'FB']);
    expect(i.d.algos[1].series.coins).toEqual(['LTC', 'DOGE', 'PEP', 'DINGO']);
    expect(i.d.rewards.map(r => r.coin)).toHaveLength(8);
  });

  it('determinism and override flag', () => {
    expect(JSON.stringify(ins('referrer').recap)).toBe(JSON.stringify(ins('referrer').recap));
    expect(ins('growing', { archetype_override: 'veteran' }).recap.archetype).toMatchObject({ id: 'veteran', override: true });
  });

  it('normalization: p95 with ≥10 positives, max fallback otherwise; unknown breaks streaks', () => {
    expect(normalize(new Float32Array([1, 2, 3]), ['active', 'active', 'missing'] as any, 10).method).toBe('max-fallback');
    expect(longestRun(['active', 'missing', 'active', 'active'] as any, ['a', 'b', 'c', 'd']).length).toBe(2);
  });
});
