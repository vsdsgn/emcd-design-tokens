import type { PersonaFixture } from './types';

// MOCK personas. All numbers illustrative. Only raw inputs live here —
// totals, streaks, peaks, records and archetypes are DERIVED in derive.ts.
// Yields (coin per unit·day) are illustrative constants, not network data.
const BTC_YIELD = 8.1e-7;   // BTC per TH/s per day (illustrative, 2026)
const LTC_YIELD = 3.9e-4;   // LTC per GH/s per day (illustrative)
const DOGE_YIELD = 2.6;     // DOGE per GH/s per day (merged, illustrative)
const KAS_YIELD = 11.5;     // KAS per TH/s per day (illustrative)

const P = { monitoring_connected: false, monitoring_available: true, referral_available: true, calculator_available: true, region_supported: true };

export const PERSONAS: PersonaFixture[] = [
  {
    id: 'growing', name: 'Growing Miner', note: 'BTC · 142 → 209 TH/s (~+47%) · 300 active days · 0.04286 BTC', seed: 11,
    started_at: '2024-05-14',
    algorithms: [{ algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, target_total: 0.04286 }],
      profile: [[0, 146.5], [0.16, 148], [0.32, 163], [0.5, 178], [0.62, 194], [0.75, 214], [0.83, 222], [0.92, 226], [1, 227]], noise: 0.035,
      gaps: [['2026-04-07', '2026-04-15', 'inactive']], off_count: 25 }],
    payouts_per_month: 2, workers: { base: 9, peak: 14 }, subaccounts: 1, referrals: { activated: 1, reward_btc: 0.00011 },
    efficiency: { reject_rate: 0.011, cohort_confirmed: false }, b2b: false, products: { ...P },
  },
  {
    id: 'stable', name: 'Stable Miner', note: 'BTC · ~96 TH/s steady · 99% regularity · Monitoring available', seed: 23,
    started_at: '2024-06-18',
    algorithms: [{ algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, yield_per_unit_day: BTC_YIELD }],
      profile: [[0, 96], [0.5, 97], [1, 95.5]], noise: 0.018, off_count: 3 }],
    payouts_per_month: 4, workers: { base: 6, peak: 7 }, subaccounts: 1, referrals: null,
    efficiency: { reject_rate: 0.009, cohort_confirmed: false }, b2b: false, products: { ...P },
  },
  {
    id: 'industrial', name: 'Industrial Miner', note: 'BTC · 14–19 PH/s · 4 subaccounts · confirmed efficiency · B2B', seed: 37,
    started_at: '2022-08-20',
    algorithms: [{ algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, yield_per_unit_day: BTC_YIELD }],
      profile: [[0, 14200], [0.25, 15100], [0.45, 17800], [0.7, 18400], [1, 18900]], noise: 0.025, off_count: 1,
      gaps: [['2026-06-21', '2026-06-22', 'missing']] }],
    payouts_per_month: 30, workers: { base: 980, peak: 1240 }, subaccounts: 4, referrals: null,
    efficiency: { reject_rate: 0.0042, cohort_confirmed: true }, b2b: true, products: { ...P, monitoring_connected: true },
  },
  {
    id: 'dormant', name: 'Dormant Miner', note: 'LTC+DOGE · active Jan–Aug 13 · confirmed inactive since', seed: 41,
    started_at: '2021-11-03',
    algorithms: [{ algorithm: 'Scrypt', unit: 'GH/s', coins: [{ coin: 'LTC', share: 1, yield_per_unit_day: LTC_YIELD }, { coin: 'DOGE', share: 1, yield_per_unit_day: DOGE_YIELD }],
      profile: [[0, 18.2], [0.3, 21.5], [0.55, 20.4], [0.62, 19.8], [1, 19.8]], noise: 0.04, off_count: 6,
      gaps: [['2026-08-14', '2026-12-31', 'inactive']] }],
    payouts_per_month: 3, workers: { base: 12, peak: 16 }, subaccounts: 1, referrals: null,
    efficiency: null, b2b: false, products: { ...P },
  },
  {
    id: 'beginner', name: 'Beginner', note: 'BTC · first worker Oct 2 · 1 → 3 workers', seed: 53,
    started_at: '2026-10-02',
    algorithms: [{ algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, yield_per_unit_day: BTC_YIELD }],
      profile: [[0, 0], [0.75, 0], [0.751, 198], [0.83, 205], [0.86, 402], [0.9, 598], [1, 602]], noise: 0.03, off_count: 2,
      gaps: [['2026-01-01', '2026-10-01', 'outside']] }],
    payouts_per_month: 1, workers: { base: 1, peak: 3 }, subaccounts: 1, referrals: null,
    efficiency: null, b2b: false, products: { ...P },
  },
  {
    id: 'referral', name: 'Referral Leader', note: 'BTC · ~62 TH/s · 23 activated referrals', seed: 67,
    started_at: '2023-09-10',
    algorithms: [{ algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, yield_per_unit_day: BTC_YIELD }],
      profile: [[0, 58], [0.5, 63], [1, 66]], noise: 0.05, off_count: 21 }],
    payouts_per_month: 2, workers: { base: 4, peak: 5 }, subaccounts: 1, referrals: { activated: 23, reward_btc: 0.00382 },
    efficiency: null, b2b: false, products: { ...P },
  },
  {
    id: 'multicoin', name: 'Multi-coin Miner', note: 'SHA-256 (BTC) + Scrypt (LTC+DOGE) + kHeavyHash (KAS)', seed: 79,
    started_at: '2022-03-28',
    algorithms: [
      { algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, yield_per_unit_day: BTC_YIELD }], profile: [[0, 118], [0.6, 124], [1, 131]], noise: 0.03, off_count: 9 },
      { algorithm: 'Scrypt', unit: 'GH/s', coins: [{ coin: 'LTC', share: 1, yield_per_unit_day: LTC_YIELD }, { coin: 'DOGE', share: 1, yield_per_unit_day: DOGE_YIELD }], profile: [[0, 9.5], [0.4, 9.8], [0.41, 14.2], [1, 14.6]], noise: 0.04, off_count: 14 },
      { algorithm: 'kHeavyHash', unit: 'TH/s', coins: [{ coin: 'KAS', share: 1, yield_per_unit_day: KAS_YIELD }], profile: [[0, 0], [0.24, 0], [0.25, 21], [1, 24]], noise: 0.05, off_count: 11, gaps: [['2026-01-01', '2026-03-31', 'outside']] },
    ],
    payouts_per_month: 6, workers: { base: 22, peak: 31 }, subaccounts: 2, referrals: { activated: 2, reward_btc: 0.00021 },
    efficiency: null, b2b: false, products: { ...P, monitoring_connected: true },
  },
  {
    id: 'missing', name: 'Missing Data', note: 'Rewards known · telemetry only Feb–Jun · recent days missing', seed: 83,
    started_at: '2024-01-15',
    algorithms: [{ algorithm: 'SHA-256', unit: 'TH/s', coins: [{ coin: 'BTC', share: 1, yield_per_unit_day: BTC_YIELD }],
      profile: [[0, 44], [1, 47]], noise: 0.04, off_count: 4,
      gaps: [['2026-01-01', '2026-01-31', 'missing'], ['2026-07-01', '2026-12-31', 'missing']] }],
    payouts_per_month: 2, workers: { base: 3, peak: 3 }, subaccounts: 1, referrals: null,
    efficiency: null, b2b: false, products: { ...P }, rewards_without_telemetry: true,
  },
  {
    id: 'never', name: 'Never Mined', note: 'Account exists, no mining history → onboarding story', seed: 97,
    started_at: null, algorithms: [], payouts_per_month: 0, workers: { base: 0, peak: 0 }, subaccounts: 0, referrals: null,
    efficiency: null, b2b: false, products: { ...P },
  },
];

export const personaById = (id: string) => PERSONAS.find(p => p.id === id) ?? PERSONAS[0];
