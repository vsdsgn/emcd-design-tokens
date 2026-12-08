// Archetypes v1 (Digital Motion addendum): Explorer · Builder · Keeper · Optimizer · Titan.
// One archetype per recap, assigned once from period facts (never re-scored per slide).
// Deterministic: versioned weights + gates, minimum observations, fixed tie-break, explainable reason code.
// STATUS: EXPERIMENTAL. Gates and weights are proposals until validated on real statistics (docs/DIGITAL-V1.md §Archetypes).
// No invented metrics: a dimension without its source data is `available: false`, never guessed.
import type { V3Persona, V3Status } from '../data/contract';
import { seriesMetrics } from '../data/contract';
import type { Lifecycle } from '../data/types';

export const ARCHETYPE_V1_IDS = ['explorer', 'builder', 'keeper', 'optimizer', 'titan'] as const;
export type ArchetypeV1Id = typeof ARCHETYPE_V1_IDS[number];
export type DimensionId = 'scale' | 'growth' | 'consistency' | 'efficiency';

export const ARCHETYPES_V1: Record<ArchetypeV1Id, { name: string; meaning: string; line: string }> = {
  explorer: { name: 'Explorer', meaning: 'First steps', line: 'Every miner starts somewhere. You started.' },
  builder: { name: 'Builder', meaning: 'Growth', line: 'Your hashrate grew. You built it up.' },
  keeper: { name: 'Keeper', meaning: 'Consistency', line: 'Day after day, you kept it running.' },
  optimizer: { name: 'Optimizer', meaning: 'Optimization', line: 'Fewer losses, cleaner work. Precision paid off.' },
  titan: { name: 'Titan', meaning: 'Scale', line: 'Serious compute. You mine at scale.' },
};

/** Cohort statistics are computed by the BACKEND per algorithm (and period); the client never invents them. Missing → dimension unavailable. */
export interface CohortStats {
  cohort_id: string;               // e.g. "sha256:2026:active≥30d"
  algorithm: string;               // must equal the series algorithm
  population: number;              // users in the cohort
  mean_hashrate_percentile: number | null;   // 0..1 rank of the user's mean active hashrate inside the cohort
  growth_percentile: number | null;          // 0..1 rank of sustained growth inside the cohort (same windows)
  efficiency: { metric: string; percentile: number; approved: boolean } | null; // only an APPROVED comparable optimization metric
}

export interface ArchetypeModel {
  version: string; status: 'experimental' | 'approved';
  minObservedDays: number;         // known post-start days (active + inactive) needed for any trait
  minActiveDaysForScale: number;
  minCohortPopulation: number;
  maxUnknownShare: number;         // more unknown days than this → insufficient data
  growthWindowDays: number;        // first vs last N known days (contract §2)
  gates: { titanScalePct: number; optimizerEffPct: number; builderGrowthPct: number; builderGrowthPercentile: number; keeperScore: number; keeperMaxAbsGrowthPct: number };
  consistencyMix: { activeShare: number; stability: number };
  weights: Record<Exclude<ArchetypeV1Id, 'explorer'>, number>;
  strengthCap: number;            // a trait far above its gate cannot dwarf the others
  tieEpsilon: number;
  tieBreak: Array<Exclude<ArchetypeV1Id, 'explorer'>>; // earlier wins a tie
}

export const MODEL_V1: ArchetypeModel = {
  version: 'archetype-v1.0.0', status: 'experimental',
  minObservedDays: 60, minActiveDaysForScale: 14, minCohortPopulation: 200, maxUnknownShare: 0.3, growthWindowDays: 30,
  gates: { titanScalePct: 0.9, optimizerEffPct: 0.8, builderGrowthPct: 20, builderGrowthPercentile: 0.75, keeperScore: 0.85, keeperMaxAbsGrowthPct: 25 },
  consistencyMix: { activeShare: 0.7, stability: 0.3 },
  weights: { titan: 1.0, optimizer: 0.95, builder: 0.9, keeper: 0.85 },
  strengthCap: 1.5,
  tieEpsilon: 0.02,
  tieBreak: ['titan', 'optimizer', 'builder', 'keeper'],
};

export type ReasonCode =
  | 'TITAN_SCALE_COHORT' | 'OPTIMIZER_EFFICIENCY_COHORT' | 'BUILDER_GROWTH_COHORT' | 'BUILDER_GROWTH_ABSOLUTE' | 'KEEPER_CONSISTENCY'
  | 'EXPLORER_SHORT_HISTORY'      // little observed time: first steps
  | 'EXPLORER_INSUFFICIENT_DATA'  // data is missing (unknown days): NOT low activity
  | 'EXPLORER_LOW_SIGNAL'         // enough data, no trait passed its gate: low / mixed activity
  | 'NOT_APPLICABLE'              // no mining in the period (never mined / prior only)
  | 'OVERRIDE';                   // design / QA override, never in production

export interface DimensionScore { id: DimensionId; available: boolean; value: number | null; basis: 'cohort' | 'self' | 'absolute' | 'none'; raw: Record<string, number | string | null>; why: string }
export interface ArchetypeV1Result {
  model: string; status: ArchetypeModel['status'];
  primary: ArchetypeV1Id | null; secondary: ArchetypeV1Id | null;
  reason: { code: ReasonCode; detail: string };
  scores: Partial<Record<ArchetypeV1Id, number>>;
  dims: Record<DimensionId, DimensionScore>;
  series_id: string | null; observed_days: number; unknown_days: number;
  override?: boolean;
}

export interface ArchetypeInput {
  lifecycle: Lifecycle;
  series: { id: string; algorithm: string; daily: Array<{ status: V3Status; hashrate: number | null }>; cohort?: CohortStats | null } | null; // primary series
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const none = (id: DimensionId, why: string): DimensionScore => ({ id, available: false, value: null, basis: 'none', raw: {}, why });

export function classifyV1(inp: ArchetypeInput, M: ArchetypeModel = MODEL_V1): ArchetypeV1Result {
  const dims: Record<DimensionId, DimensionScore> = { scale: none('scale', 'not evaluated'), growth: none('growth', 'not evaluated'), consistency: none('consistency', 'not evaluated'), efficiency: none('efficiency', 'not evaluated') };
  const out = (primary: ArchetypeV1Id | null, code: ReasonCode, detail: string, extra: Partial<ArchetypeV1Result> = {}): ArchetypeV1Result =>
    ({ model: M.version, status: M.status, primary, secondary: null, reason: { code, detail }, scores: {}, dims, series_id: inp.series?.id ?? null, observed_days: 0, unknown_days: 0, ...extra });

  if (inp.lifecycle === 'never_mined' || inp.lifecycle === 'prior_only' || !inp.series) return out(null, 'NOT_APPLICABLE', `no mining in the period (${inp.lifecycle})`);
  const s = inp.series; const daily = s.daily.filter(d => d.status !== 'not_started');
  const known = daily.filter(d => d.status === 'active' || d.status === 'inactive');
  const unknown = daily.length - known.length; const observed = known.length;
  const base = { observed_days: observed, unknown_days: unknown };
  if (!daily.length || unknown / daily.length > M.maxUnknownShare) return out('explorer', 'EXPLORER_INSUFFICIENT_DATA', `${unknown} of ${daily.length} post-start days have no data (> ${M.maxUnknownShare * 100}%)`, base);
  if (observed < M.minObservedDays) return out('explorer', 'EXPLORER_SHORT_HISTORY', `${observed} known days < ${M.minObservedDays}`, base);

  const m = seriesMetrics(s.daily.map((d, i) => ({ date: String(i), status: d.status, hashrate: d.hashrate })));
  const c = s.cohort && s.cohort.algorithm === s.algorithm && s.cohort.population >= M.minCohortPopulation ? s.cohort : null;
  const cohortWhy = !s.cohort ? 'no cohort statistics (backend)' : s.cohort.algorithm !== s.algorithm ? 'cohort algorithm mismatch' : `cohort too small (${s.cohort.population} < ${M.minCohortPopulation})`;

  // Scale: mean active hashrate relative to the same-algorithm cohort (never across algorithms or units)
  if (m.active_days < M.minActiveDaysForScale) dims.scale = none('scale', `${m.active_days} active days < ${M.minActiveDaysForScale}`);
  else if (c?.mean_hashrate_percentile != null) dims.scale = { id: 'scale', available: true, value: clamp01(c.mean_hashrate_percentile), basis: 'cohort', raw: { mean_active_hashrate: m.mean_active_hashrate, percentile: c.mean_hashrate_percentile, cohort: c.cohort_id }, why: 'cohort percentile of mean active hashrate' };
  else dims.scale = none('scale', cohortWhy);

  // Growth: sustained hashrate, first vs last 30 known days (windows with unknown days → not computable)
  if (m.growth_pct == null) dims.growth = none('growth', 'growth windows not comparable (short, unknown days or zero baseline)');
  else if (c?.growth_percentile != null) dims.growth = { id: 'growth', available: true, value: clamp01(c.growth_percentile), basis: 'cohort', raw: { growth_pct: m.growth_pct, percentile: c.growth_percentile }, why: 'cohort percentile of growth' };
  else dims.growth = { id: 'growth', available: true, value: r4(clamp01(m.growth_pct / 100)), basis: 'absolute', raw: { growth_pct: m.growth_pct }, why: 'absolute growth (no cohort): experimental' };

  // Consistency: active share of the observed period + hashrate stability (1 − coefficient of variation on active days)
  const act = s.daily.filter(d => d.status === 'active' && d.hashrate != null).map(d => d.hashrate!);
  const mean = act.reduce((a, b) => a + b, 0) / (act.length || 1);
  const sd = Math.sqrt(act.reduce((a, b) => a + (b - mean) ** 2, 0) / (act.length || 1));
  const share = m.active_days / observed; const stability = mean > 0 ? clamp01(1 - sd / mean) : 0;
  dims.consistency = { id: 'consistency', available: true, value: r4(M.consistencyMix.activeShare * share + M.consistencyMix.stability * stability), basis: 'self', raw: { active_share: r4(share), stability: r4(stability), observed_days: observed }, why: 'active share of the observed period and hashrate stability' };

  // Efficiency: ONLY an approved comparable optimization metric from the backend; revenue per hash is not efficiency
  if (c?.efficiency?.approved) dims.efficiency = { id: 'efficiency', available: true, value: clamp01(c.efficiency.percentile), basis: 'cohort', raw: { metric: c.efficiency.metric, percentile: c.efficiency.percentile }, why: `cohort percentile of ${c.efficiency.metric}` };
  else dims.efficiency = none('efficiency', s.cohort?.efficiency ? 'efficiency metric not approved' : 'no approved efficiency metric (backend)');

  // Gates → strength (how far above its own gate, capped) × versioned weight → tie-break.
  // Strength makes traits on different scales comparable without inventing a common unit.
  const scores: Partial<Record<ArchetypeV1Id, number>> = {}; const G = M.gates;
  const strength = (v: number, gate: number) => Math.min(M.strengthCap, v / gate);
  if (dims.scale.available && dims.scale.value! >= G.titanScalePct) scores.titan = r4(M.weights.titan * strength(dims.scale.value!, G.titanScalePct));
  if (dims.efficiency.available && dims.efficiency.value! >= G.optimizerEffPct) scores.optimizer = r4(M.weights.optimizer * strength(dims.efficiency.value!, G.optimizerEffPct));
  if (dims.growth.available) {
    const st = dims.growth.basis === 'cohort' ? (dims.growth.value! >= G.builderGrowthPercentile ? strength(dims.growth.value!, G.builderGrowthPercentile) : 0)
      : (m.growth_pct! >= G.builderGrowthPct ? strength(m.growth_pct!, G.builderGrowthPct) : 0);
    if (st > 0) scores.builder = r4(M.weights.builder * st);
  }
  // a halving or doubling hashrate is not "stable", however many days are active
  if (dims.consistency.value! >= G.keeperScore && (m.growth_pct == null || Math.abs(m.growth_pct) < G.keeperMaxAbsGrowthPct)) scores.keeper = r4(M.weights.keeper * strength(dims.consistency.value!, G.keeperScore));
  const ranked = (Object.keys(scores) as Array<Exclude<ArchetypeV1Id, 'explorer'>>).sort((a, b) => {
    const d = scores[b]! - scores[a]!; return Math.abs(d) <= M.tieEpsilon ? M.tieBreak.indexOf(a) - M.tieBreak.indexOf(b) : d;
  });
  if (!ranked.length) return out('explorer', 'EXPLORER_LOW_SIGNAL', 'enough data, but no trait passed its gate', { ...base, scores });
  const p = ranked[0];
  const code: ReasonCode = p === 'titan' ? 'TITAN_SCALE_COHORT' : p === 'optimizer' ? 'OPTIMIZER_EFFICIENCY_COHORT' : p === 'keeper' ? 'KEEPER_CONSISTENCY' : dims.growth.basis === 'cohort' ? 'BUILDER_GROWTH_COHORT' : 'BUILDER_GROWTH_ABSOLUTE';
  const tie = ranked[1] && Math.abs(scores[ranked[0]]! - scores[ranked[1]]!) <= M.tieEpsilon ? `; tie with ${ranked[1]} broken by order ${M.tieBreak.join('›')}` : '';
  return { model: M.version, status: M.status, primary: p, secondary: ranked[1] ?? null, reason: { code, detail: `${dims[p === 'titan' ? 'scale' : p === 'optimizer' ? 'efficiency' : p === 'builder' ? 'growth' : 'consistency'].why}: score ${scores[p]}${tie}` }, scores, dims, series_id: s.id, ...base };
}

/** Adapter: contract v0.3 persona → model input (primary series = most active days; cohort comes from the backend field `cohort`). */
export function archetypeInput(p: V3Persona, lifecycle: Lifecycle): ArchetypeInput {
  if (!p.series.length) return { lifecycle, series: null };
  const ranked = [...p.series].sort((a, b) => b.daily.filter(d => d.status === 'active').length - a.daily.filter(d => d.status === 'active').length);
  const s = ranked[0];
  return { lifecycle, series: { id: s.id, algorithm: s.algorithm, daily: s.daily, cohort: (s as any).cohort ?? null } };
}
