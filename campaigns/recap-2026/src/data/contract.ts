// Data adapter — contract v0.3 (DATA_CONTRACT.md) → the shared derived model used by every concept.
// Source today: SYNTHETIC_FIXTURES.json (14 synthetic personas, 2026-01-01..2026-11-30 UTC).
// Production adapter (authenticated precomputed snapshot) is FUTURE work — not implemented here.
import raw from './fixtures.v03.json';
import type { AlgorithmSeries, DailyPoint, DataOverrides, DayState, PersonaFixture } from './types';
import { addDays, daysBetween, hashString, toDate, yearDays } from './rng';
import { longestRun, normalize, type AlgoDerived, type Derived } from './derive';

export type V3Status = 'active' | 'inactive' | 'not_started' | 'unknown';
export interface V3Daily { date: string; status: V3Status; hashrate: number | null }
export interface V3Series {
  id: string; coin: string; algorithm: string; unit: string; first_mined_at: string | null; coverage_start: string | null; coverage_end: string | null;
  daily: V3Daily[];
  workers: { distinct_observed: number; peak_in_day: number; new_observed: number; from: string; to: string; oldest_observed_at: string | null; models: unknown } | null;
  uptime: { observed_hash_weighted_pct: number; from: string; to: string; method: string } | null;
  share_quality: { reject_pct: number; accepted_shares: string; from: string; to: string } | null;
  metrics: Record<string, number | string | null>;
}
export interface V3Reward { coin: string; primary_series_id: string | null; merge: boolean; net_accrued_coin: string | null; net_accrued_usd_historical: string | null; pool_payout_coin: string | null; pool_payout_usd_historical: string | null; external_payout_coin: string | null; best_accrual_day: string | null; best_accrual_coin: string | null; best_accrual_usd_historical: string | null }
export interface V3Persona {
  key: string; label: string; first_mined_at: string | null; last_mined_at: string | null; history_known: boolean; analytics_segment: string | null;
  flags: { monitoring_connected: boolean | null; monitoring_eligible: boolean | null; referral_eligible: boolean | null; managed_account: boolean | null; expansion_eligible: boolean | null; percentile_approved: boolean; coinhold_approved: boolean };
  series: V3Series[]; rewards: V3Reward[];
  referrals: { lifetime_registered: number; registered_in_period: number; first_activated_in_period: number; active_in_period: number; historical_reward_usd: string; mean_hash_by_series: Array<{ series_id: string; unit: string; value: number }> } | null;
  prior_year: { year: number; verified: boolean; active_days: number; net_accrued_by_coin: Array<{ coin: string; amount: string }> } | null;
  expected: { lifecycle: string; account_active_days: number; account_longest_active_streak: number; account_inactive_days: number; account_unknown_days: number };
}
export interface V3Snapshot { schema_version: string; synthetic: boolean; period: { start: string; end: string; timezone: string }; personas: V3Persona[] }

export const SNAPSHOT = raw as unknown as V3Snapshot;
export const V3_PERSONAS = SNAPSHOT.personas;
export const v3ById = (key: string) => V3_PERSONAS.find(p => p.key === key) ?? V3_PERSONAS[0];

/** Decimal-string → number for DISPLAY only (money stays a decimal string in the contract). */
export const num = (s: string | null | undefined) => (s == null ? null : Number(s));
export const decimalsOf = (s: string | null | undefined, max = 8) => { if (!s) return 2; const f = s.split('.')[1] ?? ''; const sig = f.replace(/0+$/, '').length; return Math.min(max, Math.max(0, sig)); };

export interface SeriesMetrics {
  active_days: number; longest_active_streak: number; inactive_days: number; longest_inactive_streak: number; unknown_days: number;
  mean_active_hashrate: number | null; peak_daily_hashrate: number | null; peak_daily_date: string | null;
  first30_mean: number | null; last30_mean: number | null; growth_pct: number | null;
}

const run = (st: string[], s: string) => { let r = 0, b = 0; for (const x of st) { r = x === s ? r + 1 : 0; b = Math.max(b, r); } return b; };
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const r8 = (v: number) => Math.round(v * 1e8) / 1e8;

/** Contract §2 derived facts — recomputed from daily, never taken on trust from the fixture. */
export function seriesMetrics(daily: V3Daily[]): SeriesMetrics {
  const st = daily.map(d => d.status);
  const active = daily.filter(d => d.status === 'active');
  const valid = daily.filter(d => d.status !== 'not_started');
  let m1: number | null = null, m2: number | null = null;
  if (valid.length >= 60) {
    const a = valid.slice(0, 30), b = valid.slice(-30);
    // growth windows include confirmed zeros; any unknown in a window → not computable
    if (a.every(d => d.hashrate != null)) m1 = r8(mean(a.map(d => d.hashrate!)));
    if (b.every(d => d.hashrate != null)) m2 = r8(mean(b.map(d => d.hashrate!)));
  }
  let peak: V3Daily | null = null; for (const d of active) if (!peak || d.hashrate! > peak.hashrate!) peak = d; // earliest tie wins
  return {
    active_days: active.length, longest_active_streak: run(st, 'active'), inactive_days: st.filter(s => s === 'inactive').length,
    longest_inactive_streak: run(st, 'inactive'), unknown_days: st.filter(s => s === 'unknown').length,
    mean_active_hashrate: active.length ? r8(mean(active.map(d => d.hashrate!))) : null,
    peak_daily_hashrate: peak?.hashrate ?? null, peak_daily_date: peak?.date ?? null,
    first30_mean: m1, last30_mean: m2, growth_pct: m1 != null && m1 > 0 && m2 != null ? Math.round((m2 / m1 - 1) * 1e6) / 1e4 : null,
  };
}

/** Account-level union across independent series (never summed): active > unknown > inactive > not_started. */
export function unionStates(p: V3Persona): V3Status[] {
  const n = (Date.parse(SNAPSHOT.period.end) - Date.parse(SNAPSHOT.period.start)) / 864e5 + 1;
  if (!p.series.length) return new Array(n).fill(p.first_mined_at ? 'inactive' : 'not_started');
  return Array.from({ length: n }, (_, i) => {
    const s = p.series.map(x => x.daily[i].status);
    if (s.includes('active')) return 'active';
    if (s.includes('unknown')) return 'unknown';
    if (s.includes('inactive')) return 'inactive';
    return 'not_started';
  });
}

/** Apply studio data-editor overrides to RAW daily inputs (derived facts are then recomputed). */
function applyOverrides(p: V3Persona, ov: DataOverrides): V3Persona {
  const scale = ov.hashrate_scale ?? 1;
  const miss = ov.missing_from && ov.missing_to ? [ov.missing_from, ov.missing_to] as const : null;
  if (scale === 1 && !miss && ov.referrals == null) return p;
  return {
    ...p,
    referrals: p.referrals && ov.referrals != null ? { ...p.referrals, first_activated_in_period: ov.referrals, active_in_period: Math.max(ov.referrals, p.referrals.active_in_period) } : p.referrals,
    series: p.series.map(s => ({ ...s, daily: s.daily.map(d => {
      if (miss && d.date >= miss[0] && d.date <= miss[1] && d.status !== 'not_started') return { ...d, status: 'unknown' as V3Status, hashrate: null };
      return d.hashrate != null ? { ...d, hashrate: d.hashrate * scale } : d;
    }) })),
  };
}

const MOCK_SEED_COINS: Record<string, number> = {};

/** Build the shared Derived model from a contract persona. */
export function deriveV3(key: string, ov: DataOverrides): Derived & { v3: V3Persona; union: V3Status[]; metrics: SeriesMetrics[] } {
  const p = applyOverrides(v3ById(key), ov);
  const days = yearDays(2026);
  const periodStart = SNAPSHOT.period.start, periodEnd = SNAPSHOT.period.end;
  const endIdx = days.indexOf(periodEnd), periodDays = endIdx + 1;
  const metrics = p.series.map(s => seriesMetrics(s.daily));

  const algos: AlgoDerived[] = p.series.map((s, si) => {
    const m = metrics[si];
    const states: DayState[] = days.map((_, i) => {
      if (i > endIdx) return 'outside';
      const st = s.daily[i].status; return st === 'active' ? 'active' : st === 'inactive' ? 'inactive' : st === 'unknown' ? 'missing' : 'outside';
    });
    const pre = new Uint8Array(days.length); days.forEach((_, i) => { if (i <= endIdx && s.daily[i].status === 'not_started') pre[i] = 1; });
    const values = new Float32Array(days.length); days.forEach((_, i) => { if (states[i] === 'active') values[i] = s.daily[i].hashrate ?? 0; });
    const pos = Array.from(values).filter((v, i) => states[i] === 'active' && v > 0);
    const { norm, levels, method, p95 } = normalize(values, states, 10);
    const activeIdx = states.map((x, i) => (x === 'active' ? i : -1)).filter(i => i >= 0);
    const avgOf = (idx: number[]) => (idx.length ? idx.reduce((a, i) => a + values[i], 0) / idx.length : null);
    const monthly = Array.from({ length: 12 }, (_, mm) => avgOf(activeIdx.filter(i => toDate(days[i]).getUTCMonth() === mm)));
    const weekly = Array.from({ length: 53 }, (_, w) => avgOf(activeIdx.filter(i => Math.floor(i / 7) === w)));
    const sd = pos.length > 1 && m.mean_active_hashrate ? Math.sqrt(pos.reduce((a, v) => a + (v - m.mean_active_hashrate!) ** 2, 0) / (pos.length - 1)) : null;
    let trailingInactive = 0, trailingMissing = 0;
    for (let i = endIdx; i >= 0 && states[i] === 'inactive'; i--) trailingInactive++;
    for (let i = endIdx; i >= 0 && states[i] === 'missing'; i--) trailingMissing++;
    const daily: DailyPoint[] = days.map((d, i) => ({ date: d, value: states[i] === 'active' ? values[i] : states[i] === 'inactive' ? 0 : null, state: states[i] }));
    const series: AlgorithmSeries = { algorithm: s.algorithm, unit: s.unit, coins: [s.coin, ...p.rewards.filter(r => r.merge && r.primary_series_id === s.id).map(r => r.coin)], average: m.mean_active_hashrate, peak: m.peak_daily_hashrate, daily };
    const known = m.active_days + m.inactive_days; const relevant = known + m.unknown_days;
    return {
      series, values, states, levels, norm, normMethod: method, p95,
      activeDays: m.active_days, inactiveDays: m.inactive_days, missingDays: m.unknown_days,
      longestStreak: longestRun(states, days), peak: m.peak_daily_date ? { value: m.peak_daily_hashrate!, date: m.peak_daily_date } : null,
      average: m.mean_active_hashrate, startAvg: m.first30_mean, endAvg: m.last30_mean, growth: m.growth_pct != null ? m.growth_pct / 100 : null,
      monthly, weekly, cv: sd != null && m.mean_active_hashrate ? sd / m.mean_active_hashrate : null, trailingInactive, trailingMissing,
      firstActive: activeIdx.length ? days[activeIdx[0]] : null,
      pre, seriesId: s.id, workers: s.workers, uptime: s.uptime, shareQuality: s.share_quality,
      __underlying: values, __completeness: relevant ? known / relevant : 0,
    } as AlgoDerived;
  });

  // Rewards: net accrued per coin (decimal strings in the contract). Monthly split is a VISUAL proportion
  // following the parent series' daily hashrate (the contract does not carry daily rewards).
  const rewards = p.rewards.filter(r => r.net_accrued_coin != null).map(r => {
    const amount = num(r.net_accrued_coin)!; const dec = decimalsOf(r.net_accrued_coin, 8);
    const parent = algos.find(a => (a as any).seriesId === r.primary_series_id) ?? algos[0];
    const w = parent ? Array.from(parent.values) : new Array(days.length).fill(0);
    const tot = w.reduce((s, v) => s + v, 0) || 1;
    const daily = new Float32Array(days.length).map((_, i) => (w[i] / tot) * amount);
    const monthlyR = Array.from({ length: 12 }, () => 0); daily.forEach((v, i) => (monthlyR[toDate(days[i]).getUTCMonth()] += v));
    const bestMonth = monthlyR.indexOf(Math.max(...monthlyR));
    return { coin: r.coin, amount, decimals: Math.min(dec, r.coin === 'BTC' ? 5 : 3), bestMonth, bestMonthAmount: monthlyR[bestMonth], daily, monthly: monthlyR, usd: num(r.net_accrued_usd_historical), merge: r.merge, parent: r.primary_series_id, raw: r };
  });
  const payouts = p.rewards.filter(r => r.pool_payout_coin != null).map(r => ({ coin: r.coin, amount: num(r.pool_payout_coin)!, count: 0, decimals: Math.min(decimalsOf(r.pool_payout_coin), 5) }));
  const usdTotal = p.rewards.reduce((s, r) => s + (num(r.net_accrued_usd_historical) ?? 0), 0);
  const unknownRewards = p.rewards.some(r => r.net_accrued_coin == null);
  const best0 = p.rewards.find(r => !r.merge && r.best_accrual_day);

  const union = unionStates(p);
  const unionDay: DayState[] = days.map((_, i) => (i > endIdx ? 'outside' : union[i] === 'active' ? 'active' : union[i] === 'unknown' ? 'missing' : union[i] === 'inactive' ? 'inactive' : 'outside'));
  const peakWorkers = Math.max(0, ...p.series.map(s => s.workers?.peak_in_day ?? 0));
  const primary = Math.min(Math.max(0, ov.algorithm_index ?? 0), Math.max(0, algos.length - 1));

  // compatibility shim for the creative engines (seed, id, flags) — no invented business values
  const fixture: PersonaFixture = {
    id: p.key, name: p.label, note: `${p.label} · synthetic v0.3 · segment ${p.analytics_segment ?? '—'}`, seed: hashString(p.key) % 100000,
    started_at: p.first_mined_at, algorithms: [], payouts_per_month: 0, workers: { base: 0, peak: peakWorkers }, subaccounts: 1,
    referrals: p.referrals && p.referrals.first_activated_in_period ? { activated: p.referrals.first_activated_in_period } : null,
    efficiency: null, b2b: !!p.flags.managed_account,
    products: { monitoring_connected: !!p.flags.monitoring_connected, monitoring_available: !!p.flags.monitoring_eligible, referral_available: !!p.flags.referral_eligible, calculator_available: !!p.flags.expansion_eligible, region_supported: true },
    rewards_without_telemetry: false,
  };
  void MOCK_SEED_COINS;
  return {
    fixture, days, periodStart, periodEnd, snapshotAt: addDays(periodEnd, 1) + 'T06:00:00Z', isSimulation: false, periodDays, algos, primary,
    accountActiveDays: p.series.length || p.first_mined_at ? union.filter(s => s === 'active').length : null,
    accountLongestStreak: p.series.length ? longestRun(unionDay, days).length : null,
    rewards: rewards as any, payouts,
    bestDayRewards: best0 ? { coin: best0.coin, date: best0.best_accrual_day!, amount: num(best0.best_accrual_coin) ?? 0 } : null,
    fiat: usdTotal > 0 ? { currency: 'USD', amount: usdTotal, method: 'Historical USD: Σ daily net accrual × daily close (contract §3). Not profit.', rate_date: periodEnd } : null,
    workersPeak: peakWorkers || null, subaccounts: null,
    referrals: p.referrals && (p.referrals.first_activated_in_period || p.referrals.active_in_period) ? { activated: p.referrals.first_activated_in_period, rewardBtc: 0 } : null,
    tenureDays: p.first_mined_at ? daysBetween(p.first_mined_at, periodEnd) : null, miningStartedAt: p.first_mined_at,
    telemetryCompleteness: algos[primary] ? (algos[primary] as any).__completeness : 0,
    v3: p, union, metrics, unknownRewards,
  } as any;
}
