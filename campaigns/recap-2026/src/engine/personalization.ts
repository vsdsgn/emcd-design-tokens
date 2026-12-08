// Personalization Engine — brief v3.0 §8–9. Lifecycle, tags, archetype, story selection and ONE CTA.
// All thresholds are transparent PROTOTYPE PROPOSALS (editable), not approved production rules.
import type { ArchetypeId, BehavioralTag, DataOverrides, Eligibility, Lifecycle, MiningRecap } from '../data/types';
import { fmtHash, fmtNum, type Derived } from '../data/derive';
import { deriveV3, SNAPSHOT, type V3Persona, type V3Status } from '../data/contract';
import { daysBetween, fmtDate } from '../data/rng';
import { archetypeInput, classifyV1, MODEL_V1, type ArchetypeV1Result } from './archetypeV1';

export const THRESHOLDS = {
  recentDays: 30,            // "recent" window at cut-off for active/dormant/unknown
  reactivationGap: 30,       // ≥ N consecutive confirmed-zero days before coming back
  newcomerDays: 90,          // first-ever mining within N days of cut-off
  connectorReferrals: 3,     // ≥ first activated referrals in period
  architectGrowthPct: 20,    // comparable positive growth, first vs last 30 calendar days
  guardianActivity: 0.9,     // share of active days in the known post-start interval
  guardianMinDays: 90,       // observed post-start days
  veteranYears: 2,           // since verified first mining
  optimizerEnabled: false,   // off: no validated efficiency metric
  maxOptionalScenes: 3,
};

export const ARCHETYPES: Record<ArchetypeId, { name: string; meaning: string; line: string; metaphor: string }> = {
  pioneer: { name: 'The Pioneer', meaning: 'The beginning', line: 'You started something. The first marks are the ones that matter.', metaphor: 'Genesis — matter emerging from a single seed' },
  architect: { name: 'The Architect', meaning: 'Growth', line: 'You didn’t just mine. You built — module by module.', metaphor: 'Modular architecture rising in tiers' },
  guardian: { name: 'The Guardian', meaning: 'Stability', line: 'Day after day, your hashrate held the line.', metaphor: 'A steady core inside protective orbits' },
  optimizer: { name: 'The Optimizer', meaning: 'Efficiency', line: 'Precision over noise.', metaphor: 'Faceted crystal — exact geometry' },
  connector: { name: 'The Connector', meaning: 'Network', line: 'You brought others into mining. The network grew around you.', metaphor: 'Connected nodes' },
  veteran: { name: 'The Veteran', meaning: 'Experience', line: 'Years of hashes, layer upon layer.', metaphor: 'Accumulated strata' },
};
export const ARCHETYPE_ORDER: ArchetypeId[] = ['pioneer', 'connector', 'architect', 'guardian', 'veteran', 'optimizer']; // precedence

export const SCENES = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'fleet', 'network', 'efficiency', 'dna', 'poster', 'next'] as const;
export type SceneId = typeof SCENES[number] | 'onboarding';
export const OPTIONAL_SCENES: SceneId[] = ['best', 'network', 'fleet', 'efficiency']; // priority order

export interface Insight {
  recap: MiningRecap; d: Derived & { v3: V3Persona; union: V3Status[] };
  lifecycle: Lifecycle; tags: BehavioralTag[]; scores: Partial<Record<ArchetypeId, number>>;
  stories: SceneId[];
  reasons: Record<string, string>; // why each scene / CTA / archetype was (not) selected — quality panel
  archetypeV1: ArchetypeV1Result;   // digital-v1: computed ONCE per recap from period facts
  best: { kind: string; title: string; value: string; unit: string; date: string | null; dayIndex: number | null; caption: string } | null;
  achievements: Array<{ id: string; label: string; value: string; unit: string; sensitive: boolean }>;
}

export function lifecycleOf(p: V3Persona, union: V3Status[]): { lifecycle: Lifecycle; why: string } {
  const T = THRESHOLDS, end = SNAPSHOT.period.end, start = SNAPSHOT.period.start;
  if (p.history_known && !p.first_mined_at) return { lifecycle: 'never_mined', why: 'no verified mining ever' };
  if (p.last_mined_at && p.last_mined_at < start) return { lifecycle: 'prior_only', why: `last mined ${p.last_mined_at}, nothing in the period` };
  const recent = union.slice(-T.recentDays);
  if (!recent.includes('active')) {
    if (recent.includes('unknown')) return { lifecycle: 'unknown', why: 'no confirmed activity and missing data in the last 30 days' };
    return { lifecycle: 'dormant', why: 'confirmed zero on every series for the last 30 days' };
  }
  // reactivated: a run of ≥ N confirmed-zero days after first activity, then active again recently
  let runZ = 0, gap = false, seenActive = !!p.first_mined_at && p.first_mined_at < start;
  for (const s of union) { if (s === 'active') { if (runZ >= T.reactivationGap && seenActive) gap = true; seenActive = true; runZ = 0; } else if (s === 'inactive') runZ++; else runZ = 0; }
  if (gap) return { lifecycle: 'reactivated', why: `returned after ≥ ${T.reactivationGap} confirmed zero days` };
  if (p.first_mined_at && daysBetween(p.first_mined_at, end) <= T.newcomerDays) return { lifecycle: 'new', why: `first mined ${p.first_mined_at}` };
  return { lifecycle: 'active', why: 'known activity in the last 30 days' };
}

export function buildInsight(ov: DataOverrides): Insight {
  const d = deriveV3(ov.personaId, ov);
  const p = d.v3, T = THRESHOLDS;
  const { lifecycle, why } = lifecycleOf(p, d.union);
  const reasons: Record<string, string> = { lifecycle: why };
  const a = d.algos[d.primary];
  const btc = d.algos.find(x => x.series.coins[0] === 'BTC') ?? a;
  const growthPct = a?.growth != null ? a.growth * 100 : null;
  const postStart = a ? a.activeDays + a.inactiveDays : 0;
  const activity = postStart ? (a!.activeDays / postStart) : 0;
  const years = p.first_mined_at ? daysBetween(p.first_mined_at, SNAPSHOT.period.end) / 365 : 0;
  const refs = p.referrals?.first_activated_in_period ?? 0;

  const tags: BehavioralTag[] = [];
  if (growthPct != null && growthPct >= T.architectGrowthPct) tags.push('growing');
  if (growthPct != null && growthPct <= -15) tags.push('declining');
  if (postStart >= T.guardianMinDays && activity >= T.guardianActivity && (growthPct == null || Math.abs(growthPct) < 10)) tags.push('stable');
  if (p.flags.managed_account || p.analytics_segment === 'vip' || p.analytics_segment === 'big') tags.push('large_scale');
  if (refs >= T.connectorReferrals) tags.push('referral_driven');
  if (years >= T.veteranYears) tags.push('veteran');
  if (p.series.length > 1) (tags as string[]).push('multi_coin');

  // archetype — evidence-based; neutral for dormant / prior-only / unknown / never
  const scores: Partial<Record<ArchetypeId, number>> = {};
  let archetype: MiningRecap['archetype'] = null;
  const neutral = ['dormant', 'prior_only', 'unknown', 'never_mined'].includes(lifecycle);
  if (!neutral) {
    if (lifecycle === 'new') scores.pioneer = 1;
    if (refs >= T.connectorReferrals) scores.connector = refs / T.connectorReferrals;
    if (growthPct != null && growthPct >= T.architectGrowthPct) scores.architect = growthPct / T.architectGrowthPct;
    if (postStart >= T.guardianMinDays && activity >= T.guardianActivity) scores.guardian = activity / T.guardianActivity;
    if (years >= T.veteranYears) scores.veteran = years / T.veteranYears;
    const pick = ARCHETYPE_ORDER.find(k => scores[k] != null && (k !== 'optimizer' || T.optimizerEnabled));
    if (pick) archetype = { id: pick, evidence: evidenceFor(pick, d, { growthPct, activity, postStart, years, refs }) };
  }
  reasons.archetype = archetype ? `${archetype.id}: first match in precedence ${ARCHETYPE_ORDER.join(' › ')}` : neutral ? `neutral for ${lifecycle}` : 'no rule matched → My Mining Journey';
  if (ov.archetype_override === 'none') archetype = null;
  else if (ov.archetype_override && ov.archetype_override in ARCHETYPES) archetype = { id: ov.archetype_override, evidence: evidenceFor(ov.archetype_override, d, { growthPct, activity, postStart, years, refs }), override: true };

  // Archetypes v1 (digital-v1): one classification per recap; a QA override replaces the id but keeps the evidence for review
  let archetypeV1 = classifyV1(archetypeInput(p, lifecycle));
  reasons.archetype_v1 = `${archetypeV1.primary ?? 'none'} · ${archetypeV1.reason.code} · ${archetypeV1.reason.detail}`;
  if (ov.archetype_v1_override) archetypeV1 = { ...archetypeV1, primary: ov.archetype_v1_override, secondary: null, reason: { code: 'OVERRIDE', detail: `QA override (data says ${archetypeV1.primary ?? 'none'})` }, override: true };

  // story: mandatory core + at most N optional chapters with real data
  let stories: SceneId[];
  if (lifecycle === 'never_mined') stories = ['genesis', 'onboarding', 'next'];
  else if (lifecycle === 'prior_only') stories = ['genesis', 'journey', 'next'];
  else {
    stories = ['genesis', 'journey'];
    if (d.rewards.length) stories.push('rewards'); else reasons.rewards = 'skipped: rewards unknown (never shown as zero)';
    if (a && a.activeDays > 0) stories.push('scale');
    if (a && a.activeDays + a.inactiveDays + a.missingDays >= 30) stories.push('consistency');
    const opt: SceneId[] = [];
    if (a?.peak) opt.push('best'); else reasons.best = 'skipped: no verified daily peak';
    if (p.referrals && (p.referrals.first_activated_in_period > 0 || p.referrals.active_in_period > 0)) opt.push('network'); else reasons.network = 'skipped: no referral facts';
    const w = a?.workers; if (w && w.peak_in_day >= 3) opt.push('fleet'); else reasons.fleet = 'skipped: fleet too small or no worker coverage';
    if (a && a.inactiveDays > 0 && lifecycle !== 'dormant') opt.push('efficiency'); else reasons.efficiency = 'skipped: no pauses to explain';
    const chosen = opt.slice(0, T.maxOptionalScenes); opt.slice(T.maxOptionalScenes).forEach(o => (reasons[o] = `skipped: max ${T.maxOptionalScenes} optional chapters`));
    stories.push(...chosen, 'dna', 'poster', 'next');
  }

  const cta = pickCta(lifecycle, tags, p, growthPct, a?.inactiveDays ?? 0);
  reasons.cta = cta ? `${cta.type}: ${cta.metric}` : 'none';
  const eligibility: Eligibility = lifecycle === 'never_mined' ? 'never_mined' : lifecycle === 'unknown' || (d as any).unknownRewards ? 'partial' : 'eligible';
  const best = pickBest(d, lifecycle);
  const achievements = buildAchievements(d, activity, growthPct);
  void btc;

  const recap: MiningRecap = {
    recap_id: `rcp_${p.key}_2026`, schema_version: SNAPSHOT.schema_version, period_start: SNAPSHOT.period.start, period_end: SNAPSHOT.period.end, snapshot_at: d.snapshotAt,
    timezone: 'UTC', is_simulation: false,
    data_coverage: Object.fromEntries(p.series.map(s => [s.id, { from: s.coverage_start ?? '', to: s.coverage_end ?? '', completeness: 1 - (s.daily.filter(x => x.status === 'unknown').length / s.daily.length) }])),
    eligibility, lifecycle_segment: lifecycle, behavioral_tags: tags, mining_started_at: p.first_mined_at,
    active_days: d.accountActiveDays, longest_streak: d.accountLongestStreak,
    rewards_by_coin: p.rewards.map(r => ({ coin: r.coin, amount: r.net_accrued_coin ?? 'unknown' })),
    payouts_by_coin: p.rewards.map(r => ({ coin: r.coin, amount: r.pool_payout_coin ?? 'unknown', count: 0 })),
    best_month_by_coin: [], fiat_estimate: d.fiat ? { currency: 'USD', amount: d.fiat.amount.toFixed(2), method: d.fiat.method, rate_date: d.fiat.rate_date } : null,
    hashrate_by_algorithm: d.algos.map(x => x.series), peak_active_workers: d.workersPeak, subaccounts: null,
    personal_records: best ? [{ kind: best.kind, date: best.date, value: best.value, unit: best.unit, label: best.title }] : [],
    referral_summary: p.referrals ? { activated: p.referrals.first_activated_in_period, rewards_by_coin: [] } : null,
    archetype, archetype_v1: { id: archetypeV1.primary, secondary: archetypeV1.secondary, model: MODEL_V1.version, reason_code: archetypeV1.reason.code, override: archetypeV1.override },
    available_stories: stories, available_share_cards: lifecycle === 'never_mined' ? [] : ['stories', 'feed', 'square'],
    primary_cta: cta, privacy_settings: { show_hashrate: false, show_financials: false, show_name: false, show_dates: false, show_archetype: true, show_referral_link: false },
  };
  return { recap, d, lifecycle, tags, scores, stories, reasons, best, achievements, archetypeV1 };
}

function evidenceFor(id: ArchetypeId, d: Derived, e: { growthPct: number | null; activity: number; postStart: number; years: number; refs: number }): string[] {
  const a = d.algos[d.primary];
  switch (id) {
    case 'pioneer': return [`First mined on ${d.miningStartedAt ? fmtDate(d.miningStartedAt) : '—'}`, a ? `${a.activeDays} active days so far` : ''].filter(Boolean);
    case 'architect': return [`Hashrate up ${Math.round(e.growthPct ?? 0)}% (first vs last 30 days)`];
    case 'guardian': return [`Active on ${Math.round(e.activity * 100)}% of ${e.postStart} days`, a ? `Longest run: ${a.longestStreak.length} days` : ''].filter(Boolean);
    case 'connector': return [`${e.refs} miners started mining through you`];
    case 'veteran': return [`Mining with EMCD since ${d.miningStartedAt ? new Date(d.miningStartedAt).getUTCFullYear() : '—'}`];
    default: return [];
  }
}

function pickBest(d: Derived, life: Lifecycle): Insight['best'] {
  const a = d.algos[d.primary];
  if (!a?.peak) return null;
  const h = fmtHash(a.peak.value, a.series.unit);
  return { kind: 'peak_daily_hashrate', title: 'Your biggest day.', value: h.value, unit: h.unit, date: a.peak.date, dayIndex: d.days.indexOf(a.peak.date), caption: `${fmtDate(a.peak.date)} — highest daily average ${a.series.algorithm} hashrate (a daily maximum, not an intraday peak).` };
}

/** brief §9 priority: dormant/prior-only → new → reactivated → managed large → Monitoring need → expansion → referral → reports. */
function pickCta(life: Lifecycle, tags: BehavioralTag[], p: V3Persona, growthPct: number | null, pauses: number): MiningRecap['primary_cta'] {
  const f = p.flags;
  if (life === 'never_mined') return { type: 'first_worker', label: 'Connect your first worker', destination: 'Onboarding (MOCK)', metric: 'Activation' };
  if (life === 'dormant' || life === 'prior_only') return { type: 'resume', label: 'Resume mining', destination: 'Reconnect guide (MOCK)', metric: 'Reactivated hashrate' };
  if (life === 'unknown') return { type: 'reports', label: 'View mining reports', destination: 'Dashboard / reports (MOCK)', metric: 'Retention' };
  if (life === 'new') return { type: 'keep_building', label: 'Keep building', destination: 'Setup help (MOCK)', metric: 'Early retention' };
  if (life === 'reactivated') return { type: 'reports', label: 'View your mining reports', destination: 'Dashboard / reports (MOCK)', metric: 'Retention' };
  if (f.managed_account) return { type: 'manager', label: 'Discuss your mining plans', destination: 'Approved account-manager channel (MOCK)', metric: 'Retention / expansion' };
  const efficiencySignal = pauses > 0 || (growthPct != null && growthPct < 0);
  if (f.monitoring_connected === false && f.monitoring_eligible && efficiencySignal) return { type: 'monitoring', label: 'Explore Monitoring', destination: 'Monitoring entry (MOCK)', metric: 'Adoption' };
  if (tags.includes('growing') && f.expansion_eligible) return { type: 'expand', label: 'Connect more workers', destination: 'Calculator / connect guide (MOCK)', metric: 'Incremental hashrate' };
  if (f.referral_eligible && (p.referrals?.first_activated_in_period ?? 0) > 0) return { type: 'referral', label: 'Invite a miner', destination: 'Existing referral program (MOCK)', metric: 'Referred active hashrate' };
  return { type: 'insights', label: 'Explore your mining insights', destination: 'Reports / dashboard (MOCK)', metric: 'Retention' };
}

function buildAchievements(d: Derived, activity: number, growthPct: number | null): Insight['achievements'] {
  const a = d.algos[d.primary]; const out: Insight['achievements'] = [];
  if (d.accountActiveDays != null) out.push({ id: 'active_days', label: 'Active days', value: String(d.accountActiveDays), unit: 'days', sensitive: false });
  if (d.accountLongestStreak) out.push({ id: 'streak', label: 'Longest streak', value: String(d.accountLongestStreak), unit: 'days', sensitive: false });
  if (growthPct != null && growthPct > 5) out.push({ id: 'growth', label: 'Hashrate growth', value: `+${Math.round(growthPct)}`, unit: '%', sensitive: false });
  if (a && a.activeDays + a.inactiveDays >= 60) out.push({ id: 'regularity', label: 'Active share of days', value: String(Math.round(activity * 100)), unit: '%', sensitive: false });
  if (a?.peak) { const h = fmtHash(a.peak.value, a.series.unit); out.push({ id: 'peak', label: `Peak daily ${a.series.algorithm}`, value: h.value, unit: h.unit, sensitive: true }); }
  d.rewards.forEach(r => out.push({ id: `rewards_${r.coin}`, label: `${r.coin} earned (net)`, value: fmtNum(r.amount, r.decimals), unit: r.coin, sensitive: true }));
  if (d.workersPeak) out.push({ id: 'workers', label: 'Peak workers in a day', value: fmtNum(d.workersPeak), unit: 'workers', sensitive: true });
  if (d.referrals?.activated) out.push({ id: 'referrals', label: 'Miners activated through you', value: String(d.referrals.activated), unit: 'miners', sensitive: false });
  if (d.tenureDays != null && d.tenureDays > 365) out.push({ id: 'tenure', label: 'Mining with EMCD', value: (d.tenureDays / 365).toFixed(1), unit: 'years', sensitive: false });
  return out;
}
