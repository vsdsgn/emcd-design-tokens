// Narrative Engine — scene catalogue, localizable copy (EN default, RU second locale), data binding.
// Brief v3.0 §6: one idea per scene, all numbers from data, honest copy for decline / dormant / unknown.
import { ARCHETYPES, type Insight, type SceneId } from './personalization';
import { fmtHash } from '../data/derive';
import { toDate } from '../data/rng';

export type Locale = 'en' | 'ru';
let LOCALE: Locale = 'en';
export const setLocale = (l: Locale) => { LOCALE = l; };
export const getLocale = () => LOCALE;

const DICT = {
  en: {
    t_genesis: 'Every hash leaves a mark.', b_genesis: 'Your 2026 so far.', k_genesis: 'EMCD Mining · data to {end}',
    t_genesis_prior: 'Your next chapter starts here.', b_genesis_prior: 'You didn’t mine with EMCD in 2026 — here is your 2025.',
    t_genesis_never: 'Welcome to EMCD Mining.', b_genesis_never: 'Your mining story hasn’t started yet.',
    t_onboarding: 'Start your mining journey.', b_onboarding: 'Connect a worker and your first hash lands in minutes.',
    t_journey: 'Your mining journey', k_journey: '{years} with EMCD', b_journey: 'First mined on {date}.', l_active_days: 'active days in 2026',
    t_journey_prior: 'Your 2025 on EMCD', l_active_days_prior: 'active days in 2025 (verified)',
    t_rewards: 'Every hash added up.', l_earned: 'earned in 2026 (net)', k_coins: '{n} coins', l_best_day: 'Best day',
    t_scale: 'Look what you’ve built.', t_scale_down: 'Your mining journey changed this year.', l_growth: 'hashrate, first vs last 30 days', l_avg: 'average daily hashrate', l_peak: 'Peak day', l_from_to: 'From → to',
    t_consistency: 'Progress is built one day at a time.', l_streak: 'Longest streak', u_days: 'days',
    t_best: 'Your biggest day.', l_best: 'daily average',
    t_fleet: 'Your fleet in numbers.', l_peak_workers: 'peak workers in one day', l_new_workers: 'New workers',
    t_network: 'You helped grow the network.', l_first_act: 'miners started mining through you', l_active_refs: 'Active this year',
    t_efficiency: 'See where your operation changed.', l_paused: 'days without hashrate on EMCD', l_uptime: 'Observed uptime',
    t_dna_neutral: 'My Mining Journey', k_dna: 'Your Mining DNA', k_dna_override: 'Mining DNA · design override', b_dna_neutral: 'Drawn from the data we can confirm.',
    k_poster: 'Your year in one frame',
    t_next: 'Your next chapter is yours to build.', t_next_dormant: 'Ready for a new chapter?',
    i_genesis: 'Report period {start} – {end}, UTC. Synthetic data (prototype).',
    i_journey: 'First observed mining on EMCD, not the sign-up date. An active day = positive hashrate on at least one series.',
    i_rewards: 'Net accruals, not profit; payouts and accruals are separate flows. Coins are never added together. Historical USD ≈ ${usd} (Σ daily accrual × daily close).',
    i_rewards_unknown: 'Rewards for this account are unknown — not shown as zero.',
    i_scale: '{algo} only — different algorithms are never added together. Growth compares the first and last 30 calendar days (confirmed zeros count; unknown days make it not computable).',
    i_consistency: 'Squares are days. Brightness and height compare a day with your own typical day ({method}) — never with other miners. {pauses} days without hashrate on EMCD{unknown}.',
    i_best: '{caption}',
    i_fleet: 'Workers are observed worker identities, not physical ASICs. Coverage {from} – {to}.',
    i_network: '“Started mining” counts referrals first activated this period; “active” counts any referral with hashrate this year. Not added together.',
    i_efficiency: 'Days without hashrate on EMCD — we can’t see whether equipment was off or mining elsewhere. Uptime is hash-weighted over observed worker-days, {from} – {to}.',
    i_dna: 'Assigned from your data by transparent prototype rules (not production thresholds). You can hide it on the poster.',
  },
  ru: {
    t_genesis: 'Каждый хеш оставляет след.', b_genesis: 'Ваш 2026 — на сегодня.', k_genesis: 'EMCD Mining · данные до {end}',
    t_genesis_prior: 'Новая глава начинается здесь.', b_genesis_prior: 'В 2026 вы не майнили с EMCD — вот ваш 2025.',
    t_genesis_never: 'Добро пожаловать в EMCD Mining.', b_genesis_never: 'Ваша история майнинга ещё не началась.',
    t_onboarding: 'Начните свой путь в майнинге.', b_onboarding: 'Подключите воркер — первый хеш придёт через пару минут.',
    t_journey: 'Ваш путь в майнинге', k_journey: '{years} с EMCD', b_journey: 'Первый майнинг: {date}.', l_active_days: 'активных дней в 2026',
    t_journey_prior: 'Ваш 2025 на EMCD', l_active_days_prior: 'активных дней в 2025 (подтверждено)',
    t_rewards: 'Каждый хеш сложился в результат.', l_earned: 'начислено в 2026 (нетто)', k_coins: 'Монет: {n}', l_best_day: 'Лучший день',
    t_scale: 'Посмотрите, что вы построили.', t_scale_down: 'В этом году ваш майнинг изменился.', l_growth: 'хешрейт, первые и последние 30 дней', l_avg: 'средний дневной хешрейт', l_peak: 'Пиковый день', l_from_to: 'Было → стало',
    t_consistency: 'Прогресс строится день за днём.', l_streak: 'Самая длинная серия', u_days: 'дн.',
    t_best: 'Ваш лучший день.', l_best: 'среднее за день',
    t_fleet: 'Ваш парк в цифрах.', l_peak_workers: 'максимум воркеров за день', l_new_workers: 'Новые воркеры',
    t_network: 'Вы помогли сети вырасти.', l_first_act: 'майнеров начали майнить по вашей ссылке', l_active_refs: 'Активны в этом году',
    t_efficiency: 'Где менялась ваша работа.', l_paused: 'дней без хешрейта на EMCD', l_uptime: 'Наблюдаемый аптайм',
    t_dna_neutral: 'Мой путь в майнинге', k_dna: 'Ваша Mining DNA', k_dna_override: 'Mining DNA · дизайн-оверрайд', b_dna_neutral: 'Собрано из данных, которые мы можем подтвердить.',
    k_poster: 'Ваш год в одном кадре',
    t_next: 'Следующую главу пишете вы.', t_next_dormant: 'Готовы к новой главе?',
    i_genesis: 'Отчётный период {start} – {end}, UTC. Синтетические данные (прототип).',
    i_journey: 'Первый наблюдаемый майнинг на EMCD, а не дата регистрации. Активный день — положительный хешрейт хотя бы по одной серии.',
    i_rewards: 'Нетто-начисления, а не прибыль; начисления и выплаты — разные потоки. Монеты между собой не складываются. Исторически ≈ ${usd} (Σ дневных начислений × курс закрытия дня).',
    i_rewards_unknown: 'Начисления по аккаунту неизвестны — нулём не показываем.',
    i_scale: 'Только {algo} — разные алгоритмы не складываются. Рост: первые и последние 30 календарных дней (нули учитываются, неизвестные дни делают рост невычислимым).',
    i_consistency: 'Квадраты — дни. Яркость и высота сравнивают день с вашим же типичным днём ({method}), не с другими майнерами. Дней без хешрейта на EMCD: {pauses}{unknown}.',
    i_best: '{caption}',
    i_fleet: 'Воркеры — наблюдаемые идентификаторы, а не физические ASIC. Покрытие {from} – {to}.',
    i_network: '«Начали майнить» — рефералы, впервые активированные в периоде; «активны» — любые с хешрейтом в этом году. Не суммируются.',
    i_efficiency: 'Дни без хешрейта на EMCD — мы не знаем, было ли оборудование выключено или майнило в другом пуле. Аптайм взвешен по хешрейту на наблюдаемых воркер-днях, {from} – {to}.',
    i_dna: 'Назначено по вашим данным прозрачными правилами прототипа (не production-пороги). Его можно скрыть на постере.',
  },
} as const;
type Key = keyof typeof DICT.en;
export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const s = (DICT[LOCALE] as Record<string, string>)[key] ?? DICT.en[key];
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}
const LOC = () => (LOCALE === 'ru' ? 'ru-RU' : 'en-US');
export const fmtN = (v: number, dp = 0) => v.toLocaleString(LOC(), { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const fmtD = (iso: string, year = true) => toDate(iso).toLocaleDateString(LOC(), { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
const years = (days: number) => { const y = days / 365; if (LOCALE === 'ru') return y >= 1 ? `${y < 2 ? y.toFixed(1).replace('.', ',') : Math.floor(y)} ${y >= 2 && y < 5 ? 'года' : 'лет'}`.replace('1,', '1,') : `${Math.max(1, Math.round(days / 30))} мес.`; return y >= 1 ? `${y < 2 ? y.toFixed(1) : Math.floor(y)} years` : `${Math.max(1, Math.round(days / 30))} months`; };

export interface SceneDef { id: SceneId; title: string; optional: boolean; emotion: string; headline: string; body?: string; autoplay: number | null }
export const SCENE_DEFS: Record<SceneId, SceneDef> = {
  genesis: { id: 'genesis', title: '01 Genesis', optional: false, emotion: 'Curiosity', headline: DICT.en.t_genesis, body: DICT.en.b_genesis, autoplay: 5.5 },
  onboarding: { id: 'onboarding', title: 'Welcome', optional: false, emotion: 'Curiosity', headline: DICT.en.t_onboarding, autoplay: null },
  journey: { id: 'journey', title: '02 Journey', optional: false, emotion: 'Recognition', headline: DICT.en.t_journey, autoplay: null },
  rewards: { id: 'rewards', title: '03 Rewards', optional: false, emotion: 'Achievement', headline: DICT.en.t_rewards, autoplay: null },
  scale: { id: 'scale', title: '04 Scale', optional: false, emotion: 'Pride', headline: DICT.en.t_scale, autoplay: null },
  consistency: { id: 'consistency', title: '05 Consistency', optional: false, emotion: 'Pride', headline: DICT.en.t_consistency, autoplay: null },
  best: { id: 'best', title: '06 Best moment', optional: true, emotion: 'Achievement', headline: DICT.en.t_best, autoplay: null },
  fleet: { id: 'fleet', title: '07 Fleet', optional: true, emotion: 'Pride', headline: DICT.en.t_fleet, autoplay: null },
  network: { id: 'network', title: '08 Network', optional: true, emotion: 'Recognition', headline: DICT.en.t_network, autoplay: null },
  efficiency: { id: 'efficiency', title: '09 Efficiency', optional: true, emotion: 'Control', headline: DICT.en.t_efficiency, autoplay: null },
  dna: { id: 'dna', title: '10 Identity', optional: false, emotion: 'Identity', headline: 'Mining DNA', autoplay: null },
  poster: { id: 'poster', title: '11 Proof', optional: false, emotion: 'Sharing', headline: 'Your year in one frame.', autoplay: null },
  next: { id: 'next', title: '12 Next chapter', optional: false, emotion: 'Future', headline: DICT.en.t_next, autoplay: null },
};

export interface Stat { label: string; value: string; unit?: string; hint?: string; count?: number; decimals?: number }
export interface CoinLine { coin: string; value: string }
export interface SceneContent { headline: string; body?: string; kicker?: string; hero?: Stat; stats: Stat[]; coins?: { lines: CoinLine[]; more: number }; info?: string; footnote?: string; empty?: string }

export function sceneContent(id: SceneId, ins: Insight, override?: { headline?: string; body?: string }): SceneContent {
  const d = ins.d, a = d.algos[d.primary], p = d.v3;
  const c: SceneContent = { headline: '', stats: [] };
  const life = ins.lifecycle;
  switch (id) {
    case 'genesis':
      if (life === 'prior_only') { c.headline = t('t_genesis_prior'); c.body = t('b_genesis_prior'); }
      else if (life === 'never_mined') { c.headline = t('t_genesis_never'); c.body = t('b_genesis_never'); }
      else { c.headline = t('t_genesis'); c.body = t('b_genesis'); }
      c.kicker = t('k_genesis', { end: fmtD(d.periodEnd) });
      c.info = t('i_genesis', { start: fmtD(d.periodStart), end: fmtD(d.periodEnd) });
      break;
    case 'onboarding':
      c.headline = t('t_onboarding'); c.body = t('b_onboarding');
      break;
    case 'journey': {
      if (life === 'prior_only' && p.prior_year) {
        c.headline = t('t_journey_prior'); c.kicker = `${p.prior_year.year}`;
        c.hero = { label: t('l_active_days_prior'), value: String(p.prior_year.active_days), count: p.prior_year.active_days };
        c.stats = p.prior_year.net_accrued_by_coin.slice(0, 2).map(x => ({ label: x.coin, value: x.amount }));
        break;
      }
      c.headline = t('t_journey');
      c.kicker = d.tenureDays != null ? t('k_journey', { years: years(d.tenureDays) }) : undefined;
      c.hero = { label: t('l_active_days'), value: String(d.accountActiveDays ?? '—'), count: d.accountActiveDays ?? undefined };
      c.body = d.miningStartedAt ? t('b_journey', { date: fmtD(d.miningStartedAt) }) : undefined;
      c.info = t('i_journey');
      break;
    }
    case 'rewards': {
      const r = [...(d.rewards as any[])].sort((x, y) => (y.usd ?? 0) - (x.usd ?? 0));
      c.headline = t('t_rewards');
      if (r.length === 1) c.hero = { label: t('l_earned'), value: fmtN(r[0].amount, r[0].decimals), count: r[0].amount, decimals: r[0].decimals, unit: r[0].coin };
      else if (r.length > 1) { c.coins = { lines: r.slice(0, 3).map(x => ({ coin: x.coin, value: fmtN(x.amount, x.decimals) })), more: Math.max(0, r.length - 3) }; c.kicker = t('k_coins', { n: r.length }); }
      if (d.bestDayRewards) c.stats = [{ label: t('l_best_day'), value: fmtD(d.bestDayRewards.date, false) }];
      c.info = (d as any).unknownRewards ? t('i_rewards_unknown') : t('i_rewards', { usd: d.fiat ? fmtN(d.fiat.amount) : '—' });
      break;
    }
    case 'scale': {
      if (!a) break;
      const avg = fmtHash(a.average, a.series.unit), peak = fmtHash(a.peak?.value ?? null, a.series.unit);
      const g = a.growth != null ? a.growth * 100 : null;
      c.headline = g != null && g <= -5 ? t('t_scale_down') : t('t_scale');
      c.kicker = d.algos.length > 1 ? `${a.series.algorithm} · ${a.series.coins[0]} · 1/${d.algos.length}` : `${a.series.algorithm} · ${a.series.coins[0]}`;
      c.hero = g != null && Math.abs(g) >= 5
        ? { label: t('l_growth'), value: `${g > 0 ? '+' : '−'}${Math.abs(Math.round(g))}`, count: Math.abs(Math.round(g)), unit: '%' }
        : { label: t('l_avg'), value: avg.value, unit: avg.unit };
      c.stats = a.startAvg != null && a.endAvg != null && g != null
        ? [{ label: t('l_from_to'), value: `${fmtHash(a.startAvg, a.series.unit).value} → ${fmtHash(a.endAvg, a.series.unit).value}`, unit: fmtHash(a.endAvg, a.series.unit).unit }]
        : [{ label: t('l_peak'), value: peak.value, unit: peak.unit }];
      c.info = t('i_scale', { algo: a.series.algorithm });
      break;
    }
    case 'consistency': {
      if (!a) break;
      c.headline = t('t_consistency');
      c.hero = { label: t('l_active_days'), value: String(d.accountActiveDays ?? a.activeDays), count: d.accountActiveDays ?? a.activeDays };
      c.stats = [{ label: t('l_streak'), value: String(d.accountLongestStreak ?? a.longestStreak.length), unit: t('u_days') }];
      c.info = t('i_consistency', { method: a.normMethod === 'p95' ? 'p95' : 'max', pauses: a.inactiveDays, unknown: a.missingDays ? ` · unknown: ${a.missingDays}` : '' });
      break;
    }
    case 'best': {
      const b = ins.best; if (!b) break;
      c.headline = t('t_best'); c.hero = { label: t('l_best'), value: b.value, unit: b.unit };
      c.body = b.date ? fmtD(b.date) : undefined; c.info = t('i_best', { caption: b.caption });
      break;
    }
    case 'fleet': {
      const w = a?.workers; if (!w) break;
      c.headline = t('t_fleet'); c.hero = { label: t('l_peak_workers'), value: fmtN(w.peak_in_day), count: w.peak_in_day };
      if (w.new_observed) c.stats = [{ label: t('l_new_workers'), value: fmtN(w.new_observed) }];
      c.info = t('i_fleet', { from: fmtD(w.from, false), to: fmtD(w.to, false) });
      break;
    }
    case 'network': {
      const r = p.referrals; if (!r) break;
      c.headline = t('t_network'); c.hero = { label: t('l_first_act'), value: String(r.first_activated_in_period), count: r.first_activated_in_period };
      c.stats = [{ label: t('l_active_refs'), value: String(r.active_in_period) }];
      c.info = t('i_network');
      break;
    }
    case 'efficiency': {
      if (!a) break;
      c.headline = t('t_efficiency'); c.hero = { label: t('l_paused'), value: String(a.inactiveDays), count: a.inactiveDays };
      if (a.uptime) c.stats = [{ label: t('l_uptime'), value: a.uptime.observed_hash_weighted_pct.toFixed(1), unit: '%' }];
      c.info = t('i_efficiency', { from: a.uptime ? fmtD(a.uptime.from, false) : '—', to: a.uptime ? fmtD(a.uptime.to, false) : '—' });
      break;
    }
    case 'dna': {
      const arch = ins.recap.archetype;
      if (!arch) { c.headline = t('t_dna_neutral'); c.kicker = t('k_dna'); c.body = t('b_dna_neutral'); }
      else { const A = ARCHETYPES[arch.id]; c.kicker = arch.override ? t('k_dna_override') : t('k_dna'); c.headline = A.name; c.body = A.line; c.stats = arch.evidence.slice(0, 2).map(e => ({ label: 'Proof', value: e })); }
      c.info = t('i_dna') + ' ' + (ins.reasons.archetype ?? '');
      break;
    }
    case 'poster': c.headline = t('k_poster'); c.kicker = t('k_poster'); break;
    case 'next':
      c.headline = life === 'dormant' || life === 'prior_only' ? t('t_next_dormant') : t('t_next');
      break;
  }
  if (override?.headline) c.headline = override.headline;
  if (override?.body) c.body = override.body;
  return c;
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
