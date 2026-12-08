// Archetypes v1: deterministic model, five profiles, gates, ties, data sufficiency (docs/DIGITAL-V1.md §Acceptance A1–A9).
// Cohort statistics below are SYNTHETIC test inputs (the backend does not provide them yet).
import { describe, expect, it } from 'vitest';
import { classifyV1, MODEL_V1, type ArchetypeInput, type CohortStats } from '../src/engine/archetypeV1';
import { buildInsight } from '../src/engine/personalization';
import { V3_PERSONAS } from '../src/data/contract';

type St = 'active' | 'inactive' | 'unknown' | 'not_started';
const days = (n: number, f: (i: number) => [St, number | null]) => Array.from({ length: n }, (_, i) => { const [status, hashrate] = f(i); return { status, hashrate }; });
const input = (daily: ReturnType<typeof days>, cohort: CohortStats | null = null, lifecycle: ArchetypeInput['lifecycle'] = 'active'): ArchetypeInput =>
  ({ lifecycle, series: { id: 's1', algorithm: 'SHA-256', daily, cohort } });
const cohort = (o: Partial<CohortStats>): CohortStats => ({ cohort_id: 'sha256:2026', algorithm: 'SHA-256', population: 5000, mean_hashrate_percentile: null, growth_percentile: null, efficiency: null, ...o });
const steady = days(300, () => ['active', 100]);
const noisy = (share: number) => days(300, i => (i % 10 < share * 10 ? ['active', 60 + ((i * 37) % 80)] : ['inactive', 0]));

describe('archetype-v1', () => {
  it('A1 not applicable without mining in the period', () => {
    const r = classifyV1({ lifecycle: 'never_mined', series: null });
    expect(r.primary).toBeNull(); expect(r.reason.code).toBe('NOT_APPLICABLE');
  });
  it('A2 explorer: short history is first steps', () => {
    const r = classifyV1(input(days(300, i => (i < 260 ? ['not_started', null] : ['active', 10])), null, 'new'));
    expect(r.primary).toBe('explorer'); expect(r.reason.code).toBe('EXPLORER_SHORT_HISTORY');
  });
  it('A3 explorer: missing data is NOT low activity', () => {
    const r = classifyV1(input(days(300, i => (i % 5 < 2 ? ['unknown', null] : ['active', 100]))));
    expect(r.reason.code).toBe('EXPLORER_INSUFFICIENT_DATA');
  });
  it('A4 explorer: enough data, low activity → low signal (distinct code)', () => {
    const r = classifyV1(input(noisy(0.4)));
    expect(r.primary).toBe('explorer'); expect(r.reason.code).toBe('EXPLORER_LOW_SIGNAL');
  });
  it('A5 keeper: steady and always on', () => {
    const r = classifyV1(input(steady));
    expect(r.primary).toBe('keeper'); expect(r.reason.code).toBe('KEEPER_CONSISTENCY'); expect(r.dims.consistency.value).toBeGreaterThanOrEqual(0.85);
  });
  it('A5b no keeper for a steep decline (stability means the hashrate held)', () => {
    const r = classifyV1(input(days(300, i => ['active', 100 - i * 0.18])));
    expect(r.primary).not.toBe('keeper');
  });
  it('A6 builder: sustained growth (absolute basis without a cohort, flagged experimental)', () => {
    const r = classifyV1(input(days(300, i => ['active', 50 + i * 0.5])));
    expect(r.primary).toBe('builder'); expect(r.reason.code).toBe('BUILDER_GROWTH_ABSOLUTE'); expect(r.dims.growth.basis).toBe('absolute');
    expect(r.secondary).toBeNull(); // +50 % is growth, not stability: no keeper trait
  });
  it('A6b builder with cohort basis uses the growth percentile', () => {
    const r = classifyV1(input(days(300, i => ['active', 50 + i * 0.5]), cohort({ growth_percentile: 0.95 })));
    expect(r.reason.code).toBe('BUILDER_GROWTH_COHORT');
  });
  it('A7 titan: top of the same-algorithm cohort by mean hashrate', () => {
    const r = classifyV1(input(steady, cohort({ mean_hashrate_percentile: 0.97 })));
    expect(r.primary).toBe('titan'); expect(r.reason.code).toBe('TITAN_SCALE_COHORT'); expect(r.secondary).toBe('keeper');
  });
  it('A7b no titan across algorithms, small cohorts or few active days', () => {
    expect(classifyV1(input(steady, { ...cohort({ mean_hashrate_percentile: 0.99 }), algorithm: 'Scrypt' })).primary).not.toBe('titan');
    expect(classifyV1(input(steady, cohort({ mean_hashrate_percentile: 0.99, population: 50 }))).primary).not.toBe('titan');
  });
  it('A8 optimizer only with an APPROVED comparable metric', () => {
    expect(classifyV1(input(steady, cohort({ efficiency: { metric: 'reject_rate', percentile: 0.95, approved: true } }))).primary).toBe('optimizer');
    const r = classifyV1(input(steady, cohort({ efficiency: { metric: 'revenue_per_hash', percentile: 0.99, approved: false } })));
    expect(r.primary).toBe('keeper'); expect(r.dims.efficiency.available).toBe(false);
  });
  it('A9 ties resolve by the fixed order, deterministically', () => {
    const M = { ...MODEL_V1, weights: { titan: 1, optimizer: 1, builder: 1, keeper: 1 }, strengthCap: 1 };
    const inp = input(steady, cohort({ mean_hashrate_percentile: 0.95, efficiency: { metric: 'reject_rate', percentile: 0.95, approved: true } }));
    const a = classifyV1(inp, M), b = classifyV1(inp, M);
    expect(a.primary).toBe('titan'); expect(a.reason.detail).toMatch(/tie/); expect(b).toEqual(a);
    expect(a.model).toBe(MODEL_V1.version);
  });
  it('A10 every fixture persona gets exactly one archetype per recap (or none when not applicable)', () => {
    for (const p of V3_PERSONAS) {
      const ins = buildInsight({ personaId: p.key } as any);
      expect(ins.recap.archetype_v1?.id ?? null).toBe(ins.archetypeV1.primary);
      if (['never_mined', 'prior_only'].includes(ins.lifecycle)) expect(ins.archetypeV1.primary).toBeNull();
      else expect(ins.archetypeV1.primary).not.toBeNull();
      // no cohort data in fixtures → titan / optimizer are unreachable, never guessed
      expect(['titan', 'optimizer']).not.toContain(ins.archetypeV1.primary);
    }
  });
  it('A11 QA override is marked and keeps the data verdict for review', () => {
    const ins = buildInsight({ personaId: 'stable', archetype_v1_override: 'titan' } as any);
    expect(ins.archetypeV1.primary).toBe('titan'); expect(ins.archetypeV1.reason.code).toBe('OVERRIDE'); expect(ins.recap.archetype_v1?.override).toBe(true);
  });
});
