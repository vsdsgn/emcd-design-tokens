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
export interface CoinLine { coin: string; value: string }
/**
 * One idea per scene: a hero number, a short headline, at most 2 small facts.
 * Methodology and caveats go to `info` (shown behind an ⓘ), never inline.
 */
export interface SceneContent { headline: string; body?: string; kicker?: string; hero?: Stat; stats: Stat[]; coins?: { lines: CoinLine[]; more: number }; info?: string; footnote?: string; empty?: string }

const yrs = (days: number) => { const y = days / 365; return y >= 1 ? `${y < 2 ? y.toFixed(1) : Math.floor(y)} years` : `${Math.max(1, Math.round(days / 30))} months`; };
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MOCK_USD: Record<string, number> = { BTC: 94000, LTC: 96, DOGE: 0.21, KAS: 0.09 };

export function sceneContent(id: SceneId, ins: Insight, override?: { headline?: string; body?: string }): SceneContent {
  const d = ins.d, a = d.algos[d.primary], def = SCENE_DEFS[id];
  const subs = (d.subaccounts ?? 1) > 1 ? `${d.subaccounts} subaccounts` : null;
  const algos = d.algos.length;
  const c: SceneContent = { headline: def.headline, body: def.body, stats: [] };
  switch (id) {
    case 'genesis':
      c.kicker = d.isSimulation ? 'Mining 2026 · simulation' : 'Your 2026 so far';
      if (ins.lifecycle === 'never_mined') c.body = 'Your story begins here.';
      c.info = d.isSimulation ? 'Full-year simulation with mock data.' : `Data up to ${fmtDate(d.periodEnd)}. Figures are illustrative (prototype).`;
      break;
    case 'onboarding':
      c.stats = [{ label: 'Step 1', value: 'Add a worker' }, { label: 'Step 2', value: 'Point your ASIC to EMCD' }];
      c.info = 'No mining history on this account, so there is no personal recap.';
      break;
    case 'journey': {
      const since = d.miningStartedAt!;
      c.kicker = ins.lifecycle === 'new' ? 'Your first chapter' : `${yrs(d.tenureDays ?? 0)} with EMCD`;
      c.hero = { label: 'active days in 2026', value: String(d.accountActiveDays ?? '—'), count: d.accountActiveDays ?? undefined };
      c.body = ins.lifecycle === 'new' ? `First hash on ${fmtDate(since, false)}.` : `Since ${MONTH_FULL[toDate(since).getUTCMonth()]} ${toDate(since).getUTCFullYear()}${subs ? `, across ${subs}` : ''}.`;
      if (ins.lifecycle === 'dormant') c.body = `Last active ${fmtDate(lastActive(ins) ?? d.periodEnd, false)}.`;
      c.info = `Active day = at least one algorithm confirmed hashing that day.${subs ? ` All ${subs} combined.` : ''} Days without data are not counted.`;
      break;
    }
    case 'rewards': {
      const usd = (coin: string, amt: number) => amt * (MOCK_USD[coin] ?? 0);
      const r = [...d.rewards].sort((x, y) => usd(y.coin, y.amount) - usd(x.coin, x.amount));
      if (r.length === 1) c.hero = { label: 'mined in 2026', value: fmtNum(r[0].amount, r[0].decimals), count: r[0].amount, decimals: r[0].decimals, unit: r[0].coin };
      else if (r.length > 1) { c.coins = { lines: r.slice(0, 3).map(x => ({ coin: x.coin, value: fmtNum(x.amount, x.decimals) })), more: Math.max(0, r.length - 3) }; c.kicker = `${r.length} coins mined`; }
      if (r[0] && r.length === 1) c.stats = [{ label: 'Best month', value: MONTH_FULL[r[0].bestMonth] }];
      c.info = `Accrued rewards, not net profit. Payouts are counted separately${d.payouts[0] ? ` (${d.payouts[0].count} ${d.payouts[0].coin} payouts)` : ''}. Coins are never added together.${d.fiat ? ` Approx. $${fmtNum(d.fiat.amount)} at a MOCK rate on ${fmtDate(d.fiat.rate_date)}.` : ''}`;
      break;
    }
    case 'scale': {
      if (!a) break;
      const avg = fmtHash(a.average, a.series.unit), peak = fmtHash(a.peak?.value ?? null, a.series.unit);
      const growing = a.growth != null && a.growth > 0.05;
      if (ins.lifecycle === 'dormant' || (a.growth ?? 0) < -0.05) c.headline = 'Look what you built.';
      c.kicker = algos > 1 ? `${a.series.algorithm} · 1 of ${algos} algorithms` : a.series.coins.join(' + ');
      c.hero = growing ? { label: 'hashrate growth', value: `+${Math.round(a.growth! * 100)}`, count: Math.round(a.growth! * 100), unit: '%' } : { label: 'average hashrate', value: avg.value, unit: avg.unit };
      c.stats = growing && a.startAvg && a.endAvg
        ? [{ label: 'From → to', value: `${fmtHash(a.startAvg, a.series.unit).value} → ${fmtHash(a.endAvg, a.series.unit).value}`, unit: fmtHash(a.endAvg, a.series.unit).unit }]
        : [{ label: 'Peak', value: peak.value, unit: peak.unit }];
      if (subs) c.stats.push({ label: 'Across', value: subs });
      else if (d.workersPeak) c.stats.push({ label: 'Peak workers', value: fmtNum(d.workersPeak) });
      c.info = `${a.series.algorithm} only: different algorithms are never added together${algos > 1 ? ' (switch algorithm in “View all results”)' : ''}. Growth compares your first and last 30 active days. Peak ${peak.value} ${peak.unit}${a.peak ? ` on ${fmtDate(a.peak.date, false)}` : ''}. Workers are not physical devices.`;
      break;
    }
    case 'consistency': {
      if (!a) break;
      c.hero = { label: 'active days', value: String(a.activeDays), count: a.activeDays };
      c.stats = [{ label: 'Longest streak', value: String(a.longestStreak.length), unit: 'days' }];
      c.info = `Each square is a day of ${a.series.algorithm}. Brightness and height compare the day with your own typical day (${a.normMethod === 'p95' ? '95th percentile' : 'best day'}), not with other miners. ${a.inactiveDays} confirmed pauses${a.missingDays ? `, ${a.missingDays} days without data (not counted)` : ''}. Active days are not uptime.`;
      break;
    }
    case 'best': {
      const b = ins.best; if (!b) break;
      c.headline = b.title; c.kicker = 'Your best moment';
      c.hero = { label: b.kind === 'referrals' ? 'miners joined' : b.kind === 'streak' ? 'days in a row' : 'in one day', value: b.value, unit: b.kind === 'referrals' || b.kind === 'streak' ? undefined : b.unit };
      c.body = b.date ? fmtDate(b.date) : undefined;
      c.info = b.caption;
      break;
    }
    case 'dna': {
      const arch = ins.recap.archetype;
      if (!arch) {
        c.headline = 'My Mining Journey'; c.kicker = 'Your digital artifact';
        c.body = 'Drawn from the data we can confirm.';
        c.info = ins.lifecycle === 'unknown' ? 'Part of the telemetry is missing, so no archetype is assigned.' : 'Not enough history for an archetype yet.';
      } else {
        const A = ARCHETYPES[arch.id];
        c.kicker = arch.override ? 'Mining DNA · design override' : 'Your Mining DNA';
        c.headline = A.name; c.body = A.line;
        c.stats = arch.evidence.slice(0, 2).map(e => ({ label: 'Proof', value: e }));
        c.info = 'Assigned from your data by provisional rules (to be confirmed by EMCD analytics).';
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
