// Data contract — PROPOSED, not an existing EMCD API. See README §Data contract.
// Unknown = null, never 0. Financial amounts are decimal strings.

export type DayState = 'active' | 'inactive' | 'missing' | 'outside';
export type Lifecycle = 'active' | 'new' | 'dormant' | 'reactivated' | 'prior_only' | 'never_mined' | 'unknown';
export type Eligibility = 'eligible' | 'partial' | 'never_mined' | 'unavailable';
export type ArchetypeId = 'pioneer' | 'architect' | 'guardian' | 'optimizer' | 'connector' | 'veteran';
export type BehavioralTag = 'growing' | 'stable' | 'large_scale' | 'optimizer' | 'referral_driven' | 'veteran' | 'declining';

export interface DailyPoint { date: string; value: number | null; state: DayState }

export interface AlgorithmSeries {
  algorithm: string;          // e.g. SHA-256
  unit: string;               // display unit for this algorithm (TH/s, GH/s…)
  coins: string[];            // coins mined on this algorithm
  average: number | null;
  peak: number | null;
  daily: DailyPoint[];
}

export interface MiningRecap {
  recap_id: string;
  schema_version: string;
  period_start: string;
  period_end: string;
  snapshot_at: string;
  timezone: string;
  is_simulation: boolean;
  data_coverage: Record<string, { from: string; to: string; completeness: number }>;
  eligibility: Eligibility;
  lifecycle_segment: Lifecycle;
  behavioral_tags: BehavioralTag[];
  mining_started_at: string | null;
  active_days: number | null;
  longest_streak: number | null;
  rewards_by_coin: Array<{ coin: string; amount: string }>;
  payouts_by_coin: Array<{ coin: string; amount: string; count: number }>;
  best_month_by_coin: Array<{ coin: string; month: string; amount: string }>;
  fiat_estimate: { currency: string; amount: string; method: string; rate_date: string } | null;
  hashrate_by_algorithm: AlgorithmSeries[];
  peak_active_workers: number | null;
  subaccounts: number | null;
  personal_records: Array<{ kind: string; date: string | null; value: string; unit: string; label: string }>;
  referral_summary: { activated: number | null; rewards_by_coin: Array<{ coin: string; amount: string }> } | null;
  archetype: { id: ArchetypeId; evidence: string[]; override?: boolean } | null;
  /** Archetypes v1 (digital-v1): assigned once per recap. `secondary` is a stored trait only (no extra media). */
  archetype_v1: { id: 'explorer' | 'builder' | 'keeper' | 'optimizer' | 'titan' | null; secondary: string | null; model: string; reason_code: string; override?: boolean } | null;
  available_stories: string[];
  available_share_cards: string[];
  primary_cta: { type: string; label: string; destination: string; metric: string } | null;
  privacy_settings: Record<string, boolean>;
}

/** Persona source fixture: raw inputs from which everything else is DERIVED (no hand-written totals). */
export interface PersonaFixture {
  id: string;
  name: string;               // persona label (studio only, never on public share)
  note: string;
  seed: number;
  started_at: string | null;  // first ever mining activity
  algorithms: Array<{
    algorithm: string; unit: string; coins: Array<{ coin: string; share: number; target_total?: number; yield_per_unit_day?: number }>;
    // piecewise linear hashrate profile: [day-of-period fraction 0..1, value]
    profile: Array<[number, number]>;
    noise: number;             // relative daily noise
    // per-day state rules
    gaps?: Array<[string, string, DayState]>; // inclusive ranges with forced state
    off_rate?: number;         // probability of a confirmed inactive day
    off_count?: number;        // exact number of extra confirmed-inactive days (deterministic pick)
  }>;
  payouts_per_month: number;
  workers: { base: number; peak: number };
  subaccounts: number;
  referrals: { activated: number; reward_btc?: number } | null;
  efficiency: { reject_rate: number; cohort_confirmed: boolean } | null;
  b2b: boolean;
  products: { monitoring_connected: boolean; monitoring_available: boolean; referral_available: boolean; calculator_available: boolean; region_supported: boolean };
  rewards_without_telemetry?: boolean;
}

export interface DataOverrides {
  personaId: string;
  period_end?: string;        // cut-off date (YYYY-MM-DD)
  full_year_simulation?: boolean;
  hashrate_scale?: number;    // multiplies profile
  growth?: number;            // extra end/start ratio
  missing_from?: string | null; missing_to?: string | null;
  off_rate?: number;
  referrals?: number;
  archetype_override?: ArchetypeId | 'none' | null; // DESIGN/TEST OVERRIDE ONLY
  archetype_v1_override?: 'explorer' | 'builder' | 'keeper' | 'optimizer' | 'titan' | null; // QA preview of digital-v1 themes ONLY, never production
  algorithm_index?: number;
}
