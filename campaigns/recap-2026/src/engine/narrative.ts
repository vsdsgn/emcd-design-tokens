// Narrative Engine — scene catalogue, copy templates and data-bound content.
// English copy (brief), structured for localization (all strings flow through `copy`).
import { ARCHETYPES, type Insight, type SceneId } from './personalization';
import { fmtHash, fmtNum } from '../data/derive';
import { fmtDate, monthName, toDate } from '../data/rng';

export interface SceneDef { id: SceneId; title: string; optional: boolean; emotion: string; headline: string; body?: string; autoplay: number | null }

export const SCENE_DEFS: Record<SceneId, SceneDef> = {
  genesis: { id: 'genesis', title: '01 Genesis', optional: false, emotion: 'Curiosity', headline: 'Every hash leaves a mark.', body: 'This is your 2026.', autoplay: 5.5 },
  onboarding: { id: 'onboarding', title: 'Your first chapter', optional: false, emotion: 'Curiosity', headline: 'Your mining story hasn’t started yet.', body: 'Every miner’s year begins with a single hash. Here is what yours could look like.', autoplay: null },
  journey: { id: 'journey', title: '02 Your journey', optional: true, emotion: 'Recognition', headline: 'Every great journey starts with a single hash.', autoplay: null },
  rewards: { id: 'rewards', title: '03 Your rewards', optional: true, emotion: 'Achievement', headline: 'Every hash added up.', autoplay: null },
  scale: { id: 'scale', title: '04 Your scale', optional: true, emotion: 'Pride', headline: 'Look what you’ve built.', autoplay: null },
  consistency: { id: 'consistency', title: '05 Your consistency', optional: true, emotion: 'Pride', headline: 'Progress is built one day at a time.', autoplay: null },
  best: { id: 'best', title: '06 Your best moment', optional: true, emotion: 'Achievement', headline: 'One day stood out.', autoplay: null },
  dna: { id: 'dna', title: '07 Mining DNA', optional: false, emotion: 'Identity', headline: 'Your Mining DNA', autoplay: null },
  poster: { id: 'poster', title: '08 Your year in one frame', optional: false, emotion: 'Sharing', headline: 'Your year in one frame.', autoplay: null },
  next: { id: 'next', title: '09 Next chapter', optional: false, emotion: 'Future', headline: '2026 was your story.', body: '2027 is yours to build.', autoplay: null },
};

export interface Stat { label: string; value: string; unit?: string; hint?: string; count?: number; decimals?: number }
export interface SceneContent { headline: string; body?: string; kicker?: string; hero?: Stat; stats: Stat[]; footnote?: string; empty?: string }

export function sceneContent(id: SceneId, ins: Insight, override?: { headline?: string; body?: string }): SceneContent {
  const d = ins.d, a = d.algos[d.primary], def = SCENE_DEFS[id];
  const soFar = d.isSimulation ? 'Full-year SIMULATION' : `Your 2026 so far · data to ${fmtDate(d.periodEnd)}`;
  let c: SceneContent = { headline: def.headline, body: def.body, stats: [] };
  switch (id) {
    case 'genesis':
      c.kicker = ins.lifecycle === 'never_mined' ? 'EMCD Mining · 2026' : soFar;
      if (ins.lifecycle === 'never_mined') c.body = 'Your story begins here.';
      break;
    case 'onboarding':
      c.stats = [{ label: 'Step 1', value: 'Create a worker' }, { label: 'Step 2', value: 'Point your ASIC to EMCD' }, { label: 'Step 3', value: 'Watch your first hash land' }];
      c.footnote = 'No personal recap is shown — there is no mining history on this account.';
      break;
    case 'journey': {
      const since = d.miningStartedAt!;
      const newcomer = ins.lifecycle === 'new';
      c.kicker = newcomer ? 'Your first chapter' : `With EMCD since ${monthName(toDate(since).getUTCMonth())} ${toDate(since).getUTCFullYear()}`;
      c.hero = { label: 'Active days in 2026', value: String(d.accountActiveDays ?? '—'), count: d.accountActiveDays ?? undefined, unit: 'days' };
      c.body = newcomer ? `Your first hash landed on ${fmtDate(since)}. These are your first marks.` : `${(d.tenureDays! / 365).toFixed(1)} years of mining with EMCD. This year alone you were active on ${d.accountActiveDays} of ${d.periodDays} days.`;
      c.stats = [{ label: 'First hash', value: fmtDate(since) }, { label: 'Days with EMCD', value: fmtNum(d.tenureDays ?? 0) }];
      if (ins.lifecycle === 'dormant' && a) c.body = `You mined on ${d.accountActiveDays} days this year — your last confirmed activity was ${fmtDate(lastActive(ins) ?? d.periodEnd)}.`;
      break;
    }
    case 'rewards': {
      const r = d.rewards;
      c.kicker = 'Accrued rewards, by coin';
      c.hero = r[0] ? { label: `${r[0].coin} accrued in 2026`, value: fmtNum(r[0].amount, r[0].decimals), count: r[0].amount, decimals: r[0].decimals, unit: r[0].coin } : undefined;
      c.stats = [
        ...r.slice(1).map(x => ({ label: `${x.coin} accrued`, value: fmtNum(x.amount, x.decimals), unit: x.coin })),
        ...d.payouts.slice(0, 2).map(p => ({ label: `${p.coin} payouts`, value: String(p.count), unit: 'payouts', hint: `${fmtNum(p.amount, p.decimals)} ${p.coin} paid out` })),
        ...(r[0] ? [{ label: 'Best month', value: monthName(r[0].bestMonth), hint: `${fmtNum(r[0].bestMonthAmount, r[0].decimals)} ${r[0].coin}` }] : []),
      ];
      if (d.fiat) c.stats.push({ label: 'Approx. value', value: `$${fmtNum(d.fiat.amount)}`, hint: 'MOCK rate' });
      c.footnote = `Accruals, not net profit; payouts are counted separately. Coins are never summed.${d.fiat ? ` Fiat: ${d.fiat.method}, rate date ${fmtDate(d.fiat.rate_date)}.` : ''}`;
      break;
    }
    case 'scale': {
      if (!a) break;
      const avg = fmtHash(a.average, a.series.unit), peak = fmtHash(a.peak?.value ?? null, a.series.unit);
      c.kicker = `${a.series.algorithm} · ${a.series.coins.join(' + ')}`;
      const declining = (a.growth ?? 0) < -0.05;
      if (ins.lifecycle === 'dormant' || declining) c.headline = 'Look what you built.';
      c.hero = a.growth != null && a.growth > 0.05 && !declining
        ? { label: 'Hashrate growth, first vs last 30 active days', value: `+${Math.round(a.growth * 100)}`, count: Math.round(a.growth * 100), unit: '%' }
        : { label: `Average ${a.series.algorithm} hashrate`, value: avg.value, unit: avg.unit };
      c.stats = [
        { label: 'Average', value: avg.value, unit: avg.unit },
        { label: 'Peak day', value: peak.value, unit: peak.unit, hint: a.peak ? fmtDate(a.peak.date, false) : undefined },
        ...(a.startAvg && a.endAvg ? [{ label: 'Start → now', value: `${fmtHash(a.startAvg, a.series.unit).value} → ${fmtHash(a.endAvg, a.series.unit).value}`, unit: fmtHash(a.endAvg, a.series.unit).unit }] : []),
        ...(d.workersPeak ? [{ label: 'Peak active workers', value: fmtNum(d.workersPeak) }] : []),
      ];
      c.footnote = `Weekly towers = average daily ${a.series.algorithm} hashrate. Algorithms are never added together. Workers ≠ physical devices.${d.algos.length > 1 ? ' Switch algorithm in the summary.' : ''}`;
      break;
    }
    case 'consistency': {
      if (!a) break;
      c.kicker = `${a.series.algorithm} activity calendar`;
      c.hero = { label: 'Active days', value: String(a.activeDays), count: a.activeDays, unit: 'days' };
      c.stats = [{ label: 'Longest streak', value: String(a.longestStreak.length), unit: 'days' }, { label: 'Confirmed pauses', value: String(a.inactiveDays), unit: 'days' }];
      if (a.missingDays) c.stats.push({ label: 'No data', value: String(a.missingDays), unit: 'days', hint: 'not counted as active or paused' });
      c.footnote = `Colour & height = your own daily ${a.series.algorithm} hashrate vs your ${a.normMethod === 'p95' ? '95th-percentile day' : 'best day (fallback: few data points)'}. Not a comparison with other miners. Active days ≠ uptime.`;
      break;
    }
    case 'best': {
      const b = ins.best; if (!b) break;
      c.headline = b.title; c.kicker = 'Your best moment';
      c.hero = { label: b.kind === 'referrals' ? 'Miners joined' : b.kind === 'streak' ? 'Days in a row' : 'Daily hashrate', value: b.value, unit: b.unit };
      c.body = b.caption;
      break;
    }
    case 'dna': {
      const arch = ins.recap.archetype;
      if (!arch) {
        c.headline = 'My Mining Journey'; c.kicker = 'Your digital artifact';
        c.body = ins.lifecycle === 'unknown' ? 'Part of your telemetry is missing, so we don’t assign an archetype. Your sculpture is drawn from the data we can confirm.' : 'Your sculpture is drawn from your confirmed data.';
      } else {
        const A = ARCHETYPES[arch.id];
        c.kicker = arch.override ? 'Mining DNA · DESIGN OVERRIDE (not data-assigned)' : 'Your Mining DNA';
        c.headline = A.name; c.body = A.line;
        c.stats = arch.evidence.map(e => ({ label: 'Proof', value: e }));
      }
      break;
    }
    case 'poster': c.kicker = 'Your year in one frame'; break;
    case 'next':
      if (ins.lifecycle === 'never_mined') { c.headline = '2026 is almost over.'; c.body = '2027 is yours to build.'; }
      break;
  }
  if (override?.headline) c.headline = override.headline;
  if (override?.body) c.body = override.body;
  return c;
}

function lastActive(ins: Insight) {
  const a = ins.d.algos[ins.d.primary]; if (!a) return null;
  for (let i = a.states.length - 1; i >= 0; i--) if (a.states[i] === 'active') return ins.d.days[i];
  return null;
}

// ---- Analytics (MOCK sink). Never sends financial amounts or equipment IDs.
export type AnalyticsEvent = 'recap_eligible' | 'recap_impression' | 'recap_started' | 'recap_story_viewed' | 'recap_story_skipped' | 'recap_closed' | 'recap_completed' |
  'recap_share_previewed' | 'recap_share_initiated' | 'recap_link_copied' | 'recap_public_link_created' | 'recap_public_link_revoked' | 'recap_public_landing_viewed' |
  'recap_referral_clicked' | 'recap_signup' | 'recap_worker_activated' | 'recap_miner_reactivated' | 'recap_cta_clicked' | 'recap_cta_completed';
export const analyticsLog: Array<{ t: string; event: AnalyticsEvent; props: Record<string, string | number | boolean> }> = [];
const listeners = new Set<() => void>();
export function track(event: AnalyticsEvent, props: Record<string, string | number | boolean>) {
  analyticsLog.unshift({ t: new Date().toISOString().slice(11, 19), event, props }); if (analyticsLog.length > 80) analyticsLog.pop();
  listeners.forEach(l => l());
}
export const onTrack = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
