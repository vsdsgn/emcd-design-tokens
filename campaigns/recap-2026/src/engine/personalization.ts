import type { ArchetypeId, BehavioralTag, DataOverrides, Eligibility, Lifecycle, MiningRecap } from '../data/types';
import { deriveAll, fmtHash, fmtNum, type Derived } from '../data/derive';
import { personaById } from '../data/fixtures';
import { daysBetween, fmtDate } from '../data/rng';

// Provisional thresholds — HYPOTHESES to be confirmed by EMCD analytics. See README §Personalization.
export const THRESHOLDS = {
  dormantDays: 30,          // confirmed current inactivity after historical activity
  newcomerDays: 90,         // first-ever activity within N days of period end
  architectGrowth: 0.25,    // last-30 vs first-30 active-day average
  guardianRegularity: 0.95, // active / known days
  guardianMinHistory: 180,
  guardianMaxCV: 0.12,
  optimizerRejectRate: 0.006, // only with an approved cohort methodology
  connectorReferrals: 5,
  veteranYears: 3,
  minKnownDaysForCalendar: 30,
  largeScaleTH: 5000,       // SHA-256 TH/s average
};

export const ARCHETYPES: Record<ArchetypeId, { name: string; meaning: string; line: string; metaphor: string }> = {
  pioneer: { name: 'The Pioneer', meaning: 'The beginning', line: 'You started something. The first marks are the ones that matter.', metaphor: 'Genesis — matter emerging from a single seed' },
  architect: { name: 'The Architect', meaning: 'Growth', line: 'You didn’t just mine. You built — module by module.', metaphor: 'Modular architecture rising in tiers' },
  guardian: { name: 'The Guardian', meaning: 'Stability', line: 'Day after day, your hashrate held the line.', metaphor: 'A steady core inside protective orbits' },
  optimizer: { name: 'The Optimizer', meaning: 'Efficiency', line: 'Precision over noise. Every share counted.', metaphor: 'Faceted crystal — exact geometry' },
  connector: { name: 'The Connector', meaning: 'Network', line: 'You brought others into mining. The network grew around you.', metaphor: 'Connected nodes' },
  veteran: { name: 'The Veteran', meaning: 'Experience', line: 'Years of hashes, layer upon layer.', metaphor: 'Accumulated strata' },
};
export const ARCHETYPE_ORDER: ArchetypeId[] = ['pioneer', 'connector', 'architect', 'optimizer', 'guardian', 'veteran']; // tie-break order

export const SCENES = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'dna', 'poster', 'next'] as const;
export type SceneId = typeof SCENES[number] | 'onboarding';

export interface Insight {
  recap: MiningRecap;
  d: Derived;
  lifecycle: Lifecycle;
  tags: BehavioralTag[];
  scores: Partial<Record<ArchetypeId, number>>;
  stories: SceneId[];
  best: { kind: string; title: string; value: string; unit: string; date: string | null; dayIndex: number | null; caption: string } | null;
  achievements: Array<{ id: string; label: string; value: string; unit: string; sensitive: boolean }>;
}

export function buildInsight(ov: DataOverrides): Insight {
  const fx = personaById(ov.personaId);
  const d = deriveAll(fx, ov);
  const a = d.algos[d.primary];
  const neverMined = !fx.started_at || !d.algos.length;

  // ---- lifecycle (priority: never → dormant(confirmed) → new → active; unknown when recent telemetry is missing)
  let lifecycle: Lifecycle;
  const firstEverDays = fx.started_at ? daysBetween(fx.started_at, d.periodEnd) : Infinity;
  if (neverMined) lifecycle = 'never_mined';
  else if (d.algos.every(x => x.trailingInactive >= THRESHOLDS.dormantDays)) lifecycle = 'dormant';
  else if (d.algos.every(x => x.trailingMissing >= 14 || x.trailingMissing + x.trailingInactive >= 30 && x.trailingMissing > 0)) lifecycle = 'unknown';
  else if (firstEverDays <= THRESHOLDS.newcomerDays) lifecycle = 'new';
  else lifecycle = 'active';

  // ---- tags
  const tags: BehavioralTag[] = [];
  const known = a ? a.activeDays + a.inactiveDays : 0;
  const regularity = known ? a!.activeDays / known : 0;
  if (a?.growth != null && a.growth >= THRESHOLDS.architectGrowth) tags.push('growing');
  if (a?.growth != null && a.growth <= -0.15) tags.push('declining');
  if (a && regularity >= THRESHOLDS.guardianRegularity && (a.cv ?? 1) <= THRESHOLDS.guardianMaxCV && known >= THRESHOLDS.guardianMinHistory) tags.push('stable');
  if (a && a.series.algorithm === 'SHA-256' && (a.average ?? 0) >= THRESHOLDS.largeScaleTH || fx.b2b) tags.push('large_scale');
  if (fx.efficiency?.cohort_confirmed && fx.efficiency.reject_rate <= THRESHOLDS.optimizerRejectRate) tags.push('optimizer');
  if ((d.referrals?.activated ?? 0) >= THRESHOLDS.connectorReferrals) tags.push('referral_driven');
  if (fx.started_at && firstEverDays >= THRESHOLDS.veteranYears * 365) tags.push('veteran');

  // ---- archetype: strength = how far beyond threshold (normalized); deterministic tie-break by ARCHETYPE_ORDER
  const scores: Partial<Record<ArchetypeId, number>> = {};
  const enoughData = d.telemetryCompleteness >= 0.5 && (a?.activeDays ?? 0) >= 14;
  if (!neverMined && lifecycle !== 'unknown') {
    if (firstEverDays <= THRESHOLDS.newcomerDays) scores.pioneer = 1 + (THRESHOLDS.newcomerDays - firstEverDays) / THRESHOLDS.newcomerDays;
    if (enoughData && tags.includes('growing') && firstEverDays > THRESHOLDS.newcomerDays * 2) scores.architect = a!.growth! / THRESHOLDS.architectGrowth;
    if (enoughData && tags.includes('stable')) scores.guardian = regularity / THRESHOLDS.guardianRegularity + (THRESHOLDS.guardianMaxCV - (a!.cv ?? 0)) * 2;
    if (tags.includes('optimizer')) scores.optimizer = THRESHOLDS.optimizerRejectRate / fx.efficiency!.reject_rate;
    if (tags.includes('referral_driven')) scores.connector = d.referrals!.activated / THRESHOLDS.connectorReferrals;
    if (tags.includes('veteran')) scores.veteran = firstEverDays / (THRESHOLDS.veteranYears * 365);
  }
  let archetype: MiningRecap['archetype'] = null;
  const ranked = ARCHETYPE_ORDER.filter(k => scores[k] != null).sort((x, y) => (scores[y]! - scores[x]!) || ARCHETYPE_ORDER.indexOf(x) - ARCHETYPE_ORDER.indexOf(y));
  if (ranked[0]) archetype = { id: ranked[0], evidence: evidenceFor(ranked[0], d, regularity) };
  if (ov.archetype_override === 'none') archetype = null;
  else if (ov.archetype_override && ov.archetype_override in ARCHETYPES) archetype = { id: ov.archetype_override, evidence: evidenceFor(ov.archetype_override, d, regularity), override: true };

  // ---- eligibility & stories
  const eligibility: Eligibility = neverMined ? 'never_mined' : d.telemetryCompleteness < 0.9 || lifecycle === 'unknown' ? 'partial' : 'eligible';
  const stories: SceneId[] = [];
  if (neverMined) stories.push('genesis', 'onboarding', 'next');
  else {
    stories.push('genesis');
    if (fx.started_at) stories.push('journey');
    if (d.rewards.length) stories.push('rewards');
    if (a && a.activeDays >= 7) stories.push('scale');
    if (a && a.activeDays + a.inactiveDays >= THRESHOLDS.minKnownDaysForCalendar) stories.push('consistency');
    stories.push('best', 'dna', 'poster', 'next');
  }

  const best = pickBest(d, archetype?.id ?? null, lifecycle);
  if (!best) { const i = stories.indexOf('best'); if (i >= 0) stories.splice(i, 1); }
  const cta = pickCta(lifecycle, tags, fx);
  const achievements = buildAchievements(d, regularity);

  const recap: MiningRecap = {
    recap_id: `rcp_${fx.id}_2026`, schema_version: '0.3-proposed', period_start: d.periodStart, period_end: d.periodEnd, snapshot_at: d.snapshotAt,
    timezone: 'UTC', is_simulation: d.isSimulation,
    data_coverage: Object.fromEntries(d.algos.map(x => [x.series.algorithm, { from: x.firstActive ?? d.periodStart, to: d.periodEnd, completeness: round2((x as any).__completeness ?? 0) }])),
    eligibility, lifecycle_segment: lifecycle, behavioral_tags: tags, mining_started_at: fx.started_at,
    active_days: d.accountActiveDays, longest_streak: d.accountLongestStreak,
    rewards_by_coin: d.rewards.map(r => ({ coin: r.coin, amount: r.amount.toFixed(r.decimals + 3) })),
    payouts_by_coin: d.payouts.map(p => ({ coin: p.coin, amount: p.amount.toFixed(p.decimals + 3), count: p.count })),
    best_month_by_coin: d.rewards.map(r => ({ coin: r.coin, month: `2026-${String(r.bestMonth + 1).padStart(2, '0')}`, amount: r.bestMonthAmount.toFixed(r.decimals + 3) })),
    fiat_estimate: d.fiat ? { ...d.fiat, amount: d.fiat.amount.toFixed(2) } : null,
    hashrate_by_algorithm: d.algos.map(x => x.series), peak_active_workers: d.workersPeak, subaccounts: d.subaccounts,
    personal_records: best ? [{ kind: best.kind, date: best.date, value: best.value, unit: best.unit, label: best.title }] : [],
    referral_summary: d.referrals ? { activated: d.referrals.activated, rewards_by_coin: [{ coin: 'BTC', amount: d.referrals.rewardBtc.toFixed(8) }] } : null,
    archetype, available_stories: stories, available_share_cards: neverMined ? [] : ['stories', 'feed', 'square'],
    primary_cta: cta, privacy_settings: { show_hashrate: false, show_financials: false, show_name: false, show_dates: false, show_archetype: true, show_referral_link: false },
  };
  return { recap, d, lifecycle, tags, scores, stories, best, achievements };
}

function evidenceFor(id: ArchetypeId, d: Derived, regularity: number): string[] {
  const a = d.algos[d.primary];
  const ev: string[] = [];
  switch (id) {
    case 'pioneer': ev.push(`First hash on ${d.miningStartedAt ? fmtDate(d.miningStartedAt) : '—'}`); if (a) ev.push(`${a.activeDays} active days so far`); break;
    case 'architect': if (a?.growth != null) ev.push(`Hashrate grew ${Math.round(a.growth * 100)}% this year`); if (d.workersPeak) ev.push(`Peaked at ${d.workersPeak} active workers`); break;
    case 'guardian': ev.push(`${Math.round(regularity * 100)}% of known days active`); if (a) ev.push(`Longest streak: ${a.longestStreak.length} days`); break;
    case 'optimizer': ev.push(`Reject rate ${(d.fixture.efficiency?.reject_rate ?? 0) * 100}% (confirmed cohort method)`); break;
    case 'connector': ev.push(`${d.referrals?.activated ?? 0} miners joined through you`); break;
    case 'veteran': ev.push(`Mining with EMCD since ${d.miningStartedAt ? new Date(d.miningStartedAt).getUTCFullYear() : '—'}`); if (d.accountActiveDays) ev.push(`${d.accountActiveDays} active days in 2026`); break;
  }
  if (ev.length < 2 && a) ev.push(`${a.activeDays} active days in 2026`);
  return ev.slice(0, 3);
}

function pickBest(d: Derived, arch: ArchetypeId | null, life: Lifecycle): Insight['best'] {
  const a = d.algos[d.primary];
  if (!a || !a.peak) return null;
  const idx = d.days.indexOf(a.peak.date);
  const h = fmtHash(a.peak.value, a.series.unit);
  if (arch === 'connector' && d.referrals) return { kind: 'referrals', title: 'Your network moment', value: String(d.referrals.activated), unit: 'miners joined', date: null, dayIndex: null, caption: 'Every one of them now leaves their own mark.' };
  if (arch === 'guardian' || (arch === 'pioneer' && a.longestStreak.length >= 14)) return { kind: 'streak', title: 'Your longest run', value: String(a.longestStreak.length), unit: 'days in a row', date: a.longestStreak.to, dayIndex: a.longestStreak.to ? d.days.indexOf(a.longestStreak.to) : null, caption: `${a.longestStreak.from ? fmtDate(a.longestStreak.from, false) : ''} – ${a.longestStreak.to ? fmtDate(a.longestStreak.to, false) : ''}, without a confirmed pause.` };
  if (arch === 'architect' && d.workersPeak) return { kind: 'peak_hashrate', title: 'Your peak', value: h.value, unit: h.unit, date: a.peak.date, dayIndex: idx, caption: `${fmtDate(a.peak.date)} — the highest daily ${a.series.algorithm} hashrate you reached.` };
  return { kind: 'peak_hashrate', title: life === 'dormant' ? 'Your record this year' : 'Your peak', value: h.value, unit: h.unit, date: a.peak.date, dayIndex: idx, caption: `${fmtDate(a.peak.date)} — your highest daily ${a.series.algorithm} hashrate.` };
}

function pickCta(life: Lifecycle, tags: BehavioralTag[], fx: ReturnType<typeof personaById>): MiningRecap['primary_cta'] {
  const p = fx.products;
  if (!p.region_supported) return { type: 'reports', label: 'View all results', destination: 'Dashboard / Reports', metric: 'Retained hashrate' };
  if (life === 'never_mined') return { type: 'start', label: 'Start your mining journey', destination: 'Demo ASIC / first worker onboarding', metric: 'Activation' };
  if (life === 'dormant') return { type: 'resume', label: 'Resume mining', destination: 'Reconnection guide', metric: 'Reactivated hashrate' };
  if (life === 'unknown') return { type: 'reports', label: 'View all results', destination: 'Dashboard / Reports', metric: 'Retained hashrate' };
  if (life === 'new') return { type: 'next_step', label: 'Take the next step', destination: 'Onboarding / setup', metric: 'Activation & retention' };
  if (tags.includes('large_scale') || fx.b2b) return { type: 'b2b', label: 'Discuss your mining plans', destination: 'Existing B2B channel (personal manager)', metric: 'B2B retention & expansion' };
  if (tags.includes('referral_driven') && p.referral_available) return { type: 'referral_grow', label: 'Grow your mining network', destination: 'Referral Program', metric: 'New active miners' };
  if (tags.includes('growing') && p.calculator_available) return { type: 'expand', label: 'Connect more workers', destination: 'Calculator / connection guide', metric: 'Expanded hashrate' };
  if (tags.includes('stable') && p.monitoring_available && !p.monitoring_connected) return { type: 'insights', label: 'Explore your mining insights', destination: 'Reports / Monitoring', metric: 'Retained hashrate' };
  if (p.referral_available) return { type: 'referral', label: 'Invite a miner', destination: 'Referral Program', metric: 'Referred active hashrate' };
  return { type: 'reports', label: 'View all results', destination: 'Dashboard / Reports', metric: 'Retained hashrate' };
}

function buildAchievements(d: Derived, regularity: number): Insight['achievements'] {
  const a = d.algos[d.primary];
  const out: Insight['achievements'] = [];
  if (d.accountActiveDays != null) out.push({ id: 'active_days', label: 'Active days', value: String(d.accountActiveDays), unit: 'days', sensitive: false });
  if (d.accountLongestStreak) out.push({ id: 'streak', label: 'Longest streak', value: String(d.accountLongestStreak), unit: 'days', sensitive: false });
  if (a?.growth != null && a.growth > 0.05) out.push({ id: 'growth', label: 'Hashrate growth', value: `+${Math.round(a.growth * 100)}`, unit: '%', sensitive: false });
  if (a && known(a) >= 60) out.push({ id: 'regularity', label: 'Regularity', value: String(Math.round(regularity * 100)), unit: '%', sensitive: false });
  if (a?.peak) { const h = fmtHash(a.peak.value, a.series.unit); out.push({ id: 'peak', label: `Peak ${a.series.algorithm}`, value: h.value, unit: h.unit, sensitive: true }); }
  d.rewards.forEach(r => out.push({ id: `rewards_${r.coin}`, label: `${r.coin} accrued`, value: fmtNum(r.amount, r.decimals), unit: r.coin, sensitive: true }));
  if (d.workersPeak) out.push({ id: 'workers', label: 'Peak active workers', value: fmtNum(d.workersPeak), unit: 'workers', sensitive: true });
  if (d.referrals?.activated) out.push({ id: 'referrals', label: 'Miners referred', value: String(d.referrals.activated), unit: 'miners', sensitive: false });
  if (d.tenureDays != null && d.tenureDays > 365) out.push({ id: 'tenure', label: 'With EMCD', value: (d.tenureDays / 365).toFixed(1), unit: 'years', sensitive: false });
  return out;
}
const known = (a: { activeDays: number; inactiveDays: number }) => a.activeDays + a.inactiveDays;
const round2 = (v: number) => Math.round(v * 100) / 100;
