import type { AlgorithmSeries, DailyPoint, DataOverrides, DayState, PersonaFixture } from './types';
import { addDays, daysBetween, hashString, mulberry32, smoothNoise, toDate, yearDays } from './rng';

export const YEAR = 2026;
export const DEFAULT_CUTOFF = '2026-11-30'; // today is 2026-12-02 → "Your 2026 so far", snapshot Dec 1
export const MOCK_RATES: Record<string, number> = { BTC: 94000, LTC: 96, DOGE: 0.21, KAS: 0.09 }; // MOCK, USD
export const MOCK_RATE_DATE = '2026-11-30';

export interface AlgoDerived {
  series: AlgorithmSeries;
  values: Float32Array;          // daily value (0 when unknown), aligned to yearDays
  states: DayState[];
  levels: Uint8Array;            // 0 = none, 1..4 = positive intensity
  norm: Float32Array;            // 0..1 normalized intensity (own p95)
  normMethod: 'p95' | 'max-fallback' | 'none';
  p95: number | null;
  activeDays: number;
  inactiveDays: number;
  missingDays: number;
  longestStreak: { length: number; from: string | null; to: string | null };
  peak: { value: number; date: string } | null;
  average: number | null;
  startAvg: number | null;       // first 30 active days
  endAvg: number | null;         // last 30 active days
  growth: number | null;         // endAvg / startAvg - 1
  monthly: Array<number | null>; // average over active days per month
  weekly: Array<number | null>;
  cv: number | null;             // coefficient of variation over active days
  trailingInactive: number;      // confirmed inactive days at period end
  trailingMissing: number;
  firstActive: string | null;
  pre?: Uint8Array;              // 1 = not_started (before this series' first mining)
  seriesId?: string;
  workers?: { distinct_observed: number; peak_in_day: number; new_observed: number; from: string; to: string; oldest_observed_at: string | null } | null;
  uptime?: { observed_hash_weighted_pct: number; from: string; to: string; method: string } | null;
  shareQuality?: { reject_pct: number; accepted_shares: string; from: string; to: string } | null;
}

export interface Derived {
  fixture: PersonaFixture;
  days: string[];                // all 365 calendar days
  periodStart: string;
  periodEnd: string;
  snapshotAt: string;
  isSimulation: boolean;
  periodDays: number;
  algos: AlgoDerived[];
  primary: number;               // selected algorithm index
  accountActiveDays: number | null;
  accountLongestStreak: number | null;
  rewards: Array<{ coin: string; amount: number; decimals: number; bestMonth: number; bestMonthAmount: number; daily: Float32Array; monthly: number[] }>;
  payouts: Array<{ coin: string; amount: number; count: number; decimals: number }>;
  bestDayRewards: { coin: string; date: string; amount: number } | null;
  fiat: { currency: string; amount: number; method: string; rate_date: string } | null;
  workersPeak: number | null;
  subaccounts: number | null;
  referrals: { activated: number; rewardBtc: number } | null;
  tenureDays: number | null;
  miningStartedAt: string | null;
  telemetryCompleteness: number; // over the period, primary algo
}

const DECIMALS: Record<string, number> = { BTC: 5, LTC: 3, DOGE: 0, KAS: 0 };

function interp(profile: Array<[number, number]>, x: number) {
  if (x <= profile[0][0]) return profile[0][1];
  for (let i = 1; i < profile.length; i++) {
    const [x1, y1] = profile[i];
    if (x <= x1) { const [x0, y0] = profile[i - 1]; return y0 + (y1 - y0) * ((x - x0) / Math.max(1e-6, x1 - x0)); }
  }
  return profile[profile.length - 1][1];
}

export function percentile(sorted: number[], p: number) {
  if (!sorted.length) return 0;
  const idx = (sorted.length - 1) * p, lo = Math.floor(idx), hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function longestRun(states: DayState[], days: string[]) {
  let best = 0, bestEnd = -1, cur = 0;
  states.forEach((s, i) => {
    if (s === 'active') { cur++; if (cur > best) { best = cur; bestEnd = i; } } else cur = 0; // missing/unknown breaks a streak
  });
  return best ? { length: best, from: days[bestEnd - best + 1], to: days[bestEnd] } : { length: 0, from: null, to: null };
}

/** Intensity levels against the user's OWN history (not a cross-user comparison). */
export function normalize(values: Float32Array, states: DayState[], minObs = 20) {
  const pos = [] as number[];
  states.forEach((s, i) => { if (s === 'active' && values[i] > 0) pos.push(values[i]); });
  pos.sort((a, b) => a - b);
  const method: AlgoDerived['normMethod'] = pos.length >= minObs ? 'p95' : pos.length ? 'max-fallback' : 'none';
  const ref = method === 'p95' ? percentile(pos, 0.95) : method === 'max-fallback' ? pos[pos.length - 1] : 0;
  const norm = new Float32Array(values.length), levels = new Uint8Array(values.length);
  states.forEach((s, i) => {
    if (s !== 'active' || !ref) return;
    const n = Math.min(1, Math.max(0, values[i] / ref));
    norm[i] = n; levels[i] = n > 0.75 ? 4 : n > 0.5 ? 3 : n > 0.25 ? 2 : 1;
  });
  return { norm, levels, method, p95: ref || null };
}

export function deriveAll(fx: PersonaFixture, ov: DataOverrides): Derived {
  const days = yearDays(YEAR);
  const isSimulation = !!ov.full_year_simulation;
  const periodStart = `${YEAR}-01-01`;
  const periodEnd = isSimulation ? `${YEAR}-12-31` : (ov.period_end ?? DEFAULT_CUTOFF);
  const snapshotAt = addDays(periodEnd, 1) + 'T06:00:00Z';
  const endIdx = days.indexOf(periodEnd);
  const periodDays = endIdx + 1;
  const scale = ov.hashrate_scale ?? 1, growth = ov.growth ?? 1;

  const algos: AlgoDerived[] = fx.algorithms.map((a, ai) => {
    const rand = mulberry32(fx.seed * 31 + ai);
    const noise = smoothNoise(rand, days.length, 3);
    const jitter = mulberry32(fx.seed * 97 + ai);
    const states: DayState[] = days.map((_, i) => (i > endIdx ? 'outside' : 'active'));
    const values = new Float32Array(days.length);
    const underlying = new Float32Array(days.length); // real hashrate incl. days whose telemetry is missing
    days.forEach((d, i) => {
      const x = i / (days.length - 1);
      const g = 1 + (growth - 1) * x;
      const v = Math.max(0, interp(a.profile, x) * scale * g * (1 + noise[i] * a.noise * 2 + (jitter() - 0.5) * a.noise));
      underlying[i] = v;
    });
    (a.gaps ?? []).forEach(([from, to, st]) => {
      days.forEach((d, i) => { if (d >= from && d <= to && i <= endIdx) states[i] = st; });
    });
    if (ov.missing_from && ov.missing_to) days.forEach((d, i) => { if (d >= ov.missing_from! && d <= ov.missing_to! && i <= endIdx) states[i] = 'missing'; });
    // deterministic extra inactive days
    const count = ov.off_rate != null ? Math.round(ov.off_rate * periodDays) : (a.off_count ?? 0);
    const pick = mulberry32(fx.seed * 7 + ai * 13);
    const candidates = days.map((_, i) => i).filter(i => i <= endIdx && states[i] === 'active');
    for (let k = 0; k < count && candidates.length; k++) {
      const j = Math.floor(pick() * candidates.length); states[candidates[j]] = 'inactive'; candidates.splice(j, 1);
    }
    days.forEach((_, i) => { if (states[i] === 'active' && underlying[i] <= 0) states[i] = 'outside'; });
    days.forEach((_, i) => { values[i] = states[i] === 'active' ? underlying[i] : 0; });

    const { norm, levels, method, p95 } = normalize(values, states);
    const act = values.filter((_, i) => states[i] === 'active') as unknown as Float32Array;
    const actArr = Array.from(act);
    const activeIdx = states.map((s, i) => (s === 'active' ? i : -1)).filter(i => i >= 0);
    const avg = actArr.length ? actArr.reduce((s, v) => s + v, 0) / actArr.length : null;
    let peak: AlgoDerived['peak'] = null;
    activeIdx.forEach(i => { if (!peak || values[i] > peak.value) peak = { value: values[i], date: days[i] }; });
    const take = (idx: number[]) => idx.length ? idx.reduce((s, i) => s + values[i], 0) / idx.length : null;
    const startAvg = activeIdx.length >= 40 ? take(activeIdx.slice(0, 30)) : null;
    const endAvg = activeIdx.length >= 40 ? take(activeIdx.slice(-30)) : null;
    const monthly = Array.from({ length: 12 }, (_, m) => take(activeIdx.filter(i => toDate(days[i]).getUTCMonth() === m)));
    const weekly = Array.from({ length: 53 }, (_, w) => take(activeIdx.filter(i => Math.floor(i / 7) === w)));
    const sd = avg && actArr.length > 1 ? Math.sqrt(actArr.reduce((s, v) => s + (v - avg) ** 2, 0) / (actArr.length - 1)) : null;
    let trailingInactive = 0, trailingMissing = 0;
    for (let i = endIdx; i >= 0; i--) { if (states[i] === 'inactive') trailingInactive++; else break; }
    for (let i = endIdx; i >= 0; i--) { if (states[i] === 'missing') trailingMissing++; else break; }
    const known = states.slice(0, periodDays).filter(s => s === 'active' || s === 'inactive').length;
    const relevant = states.slice(0, periodDays).filter(s => s !== 'outside').length;

    const daily: DailyPoint[] = days.map((d, i) => ({ date: d, value: states[i] === 'active' ? round(values[i]) : states[i] === 'inactive' ? 0 : null, state: states[i] }));
    const series: AlgorithmSeries = { algorithm: a.algorithm, unit: a.unit, coins: a.coins.map(c => c.coin), average: avg, peak: peak ? (peak as any).value : null, daily };
    return {
      series, values, states, levels, norm, normMethod: method, p95,
      activeDays: activeIdx.length, inactiveDays: states.filter(s => s === 'inactive').length, missingDays: states.filter(s => s === 'missing').length,
      longestStreak: longestRun(states, days), peak, average: avg, startAvg, endAvg,
      growth: startAvg && endAvg ? endAvg / startAvg - 1 : null, monthly, weekly,
      cv: avg && sd != null ? sd / avg : null, trailingInactive, trailingMissing,
      firstActive: activeIdx.length ? days[activeIdx[0]] : null,
      __underlying: underlying, __completeness: relevant ? known / relevant : 0,
    } as AlgoDerived & { __underlying: Float32Array; __completeness: number };
  });

  // Rewards: accrual from underlying hashrate (ledger is known even where telemetry is missing).
  const rewardMap = new Map<string, { daily: Float32Array; total: number }>();
  fx.algorithms.forEach((a, ai) => {
    const al = algos[ai] as any;
    a.coins.forEach(c => {
      const daily = new Float32Array(days.length);
      days.forEach((_, i) => {
        const s = al.states[i];
        const earning = s === 'active' || (s === 'missing' && fx.rewards_without_telemetry && i <= endIdx);
        if (earning) daily[i] = al.__underlying[i] * (c.yield_per_unit_day ?? 1);
      });
      let total = daily.reduce((s, v) => s + v, 0);
      if (c.target_total && total > 0 && !ov.hashrate_scale && !ov.growth && !isSimulation && !ov.period_end && ov.off_rate == null && !ov.missing_from) {
        const k = c.target_total / total; daily.forEach((v, i) => (daily[i] = v * k)); total = c.target_total;
      } else if (c.target_total && total > 0) {
        // keep the persona's yield calibration when data is edited
        const base = baseYield(fx, ai, c.coin); daily.forEach((v, i) => (daily[i] = v * base)); total = daily.reduce((s, v) => s + v, 0);
      }
      const prev = rewardMap.get(c.coin);
      if (prev) { prev.daily.forEach((v, i) => (prev.daily[i] = v + daily[i])); prev.total += total; } else rewardMap.set(c.coin, { daily, total });
    });
  });
  const rewards = [...rewardMap.entries()].map(([coin, r]) => {
    const monthly = Array.from({ length: 12 }, () => 0);
    r.daily.forEach((v, i) => (monthly[toDate(days[i]).getUTCMonth()] += v));
    const bestMonth = monthly.indexOf(Math.max(...monthly));
    return { coin, amount: r.total, decimals: DECIMALS[coin] ?? 4, bestMonth, bestMonthAmount: monthly[bestMonth], daily: r.daily, monthly };
  }).filter(r => r.amount > 0);
  // Payouts ≠ accruals: the last part of the period is still on balance.
  const payouts = rewards.map(r => {
    const monthsWith = r.monthly.filter(v => v > 0).length;
    const pending = r.monthly[toDate(periodEnd).getUTCMonth()] * 0.45;
    return { coin: r.coin, amount: Math.max(0, r.amount - pending), count: monthsWith * fx.payouts_per_month, decimals: r.decimals };
  });
  let bestDayRewards: Derived['bestDayRewards'] = null;
  if (rewards[0]) {
    const r = rewards[0]; let bi = -1;
    r.daily.forEach((v, i) => { if (algos[0]?.states[i] === 'active' && (bi < 0 || v > r.daily[bi])) bi = i; });
    if (bi >= 0) bestDayRewards = { coin: r.coin, date: days[bi], amount: r.daily[bi] };
  }
  const fiatAmount = rewards.reduce((s, r) => s + r.amount * (MOCK_RATES[r.coin] ?? 0), 0);
  const fiat = rewards.length ? { currency: 'USD', amount: fiatAmount, method: 'Sum of accruals × mock rate at cut-off (MOCK — production: daily close rate on accrual date)', rate_date: MOCK_RATE_DATE } : null;

  // Account-level active day = any algorithm confirmed active that day (hashrates are NOT summed).
  let accountActiveDays: number | null = null, accountLongestStreak: number | null = null;
  if (algos.length) {
    const union: DayState[] = days.map((_, i) => algos.some(a => a.states[i] === 'active') ? 'active' : algos.every(a => a.states[i] === 'outside') ? 'outside' : algos.some(a => a.states[i] === 'missing') ? 'missing' : 'inactive');
    accountActiveDays = union.filter(s => s === 'active').length;
    accountLongestStreak = longestRun(union, days).length;
  }
  const primary = Math.min(Math.max(0, ov.algorithm_index ?? 0), Math.max(0, algos.length - 1));
  const refs = fx.referrals ? { activated: ov.referrals ?? fx.referrals.activated, rewardBtc: (fx.referrals.reward_btc ?? 0) * ((ov.referrals ?? fx.referrals.activated) / Math.max(1, fx.referrals.activated)) } : (ov.referrals ? { activated: ov.referrals, rewardBtc: ov.referrals * 0.00016 } : null);

  return {
    fixture: fx, days, periodStart, periodEnd, snapshotAt, isSimulation, periodDays, algos, primary,
    accountActiveDays, accountLongestStreak, rewards, payouts, bestDayRewards, fiat: fiat && fiat.amount > 0 ? fiat : null,
    workersPeak: fx.algorithms.length ? fx.workers.peak : null, subaccounts: fx.algorithms.length ? fx.subaccounts : null,
    referrals: refs, tenureDays: fx.started_at ? daysBetween(fx.started_at, periodEnd) : null, miningStartedAt: fx.started_at,
    telemetryCompleteness: algos[primary] ? (algos[primary] as any).__completeness : 0,
  };
}

const yieldCache = new Map<string, number>();
function baseYield(fx: PersonaFixture, ai: number, coin: string) {
  const key = `${fx.id}:${ai}:${coin}`;
  if (!yieldCache.has(key)) {
    const d = deriveAll(fx, { personaId: fx.id });
    const r = d.rewards.find(r => r.coin === coin)!;
    const under = (d.algos[ai] as any).__underlying as Float32Array;
    const raw = under.reduce((s, v, i) => s + (d.algos[ai].states[i] === 'active' ? v : 0), 0);
    yieldCache.set(key, raw ? r.amount / raw : 1);
  }
  return yieldCache.get(key)!;
}

const round = (v: number) => Math.round(v * 100) / 100;

/** Privacy-safe fingerprint input: 12 monthly aggregates (normalized) + a stable seed. No dates. */
export function publicFingerprint(d: Derived) {
  const a = d.algos[d.primary];
  if (!a) return { months: new Array(12).fill(0), seed: hashString(d.fixture.id) };
  const max = Math.max(1e-6, ...a.monthly.map(v => v ?? 0));
  // quantize to 8 steps so exact operational levels can't be read back
  return { months: a.monthly.map(v => Math.round(((v ?? 0) / max) * 8) / 8), seed: hashString(d.fixture.id + ':' + a.series.algorithm) };
}

export function fmtNum(v: number, digits = 0) {
  return v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Display hashrate in a sensible unit of the SAME algorithm (TH/s → PH/s). */
export function fmtHash(v: number | null, unit: string) {
  if (v == null) return { value: '—', unit };
  if (unit === 'TH/s' && v >= 1000) return { value: fmtNum(v / 1000, 2), unit: 'PH/s' };
  if (unit === 'GH/s' && v >= 1000) return { value: fmtNum(v / 1000, 2), unit: 'TH/s' };
  return { value: fmtNum(v, v < 100 ? 1 : 0), unit };
}
