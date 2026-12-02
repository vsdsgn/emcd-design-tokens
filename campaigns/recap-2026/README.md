# EMCD Mining — Year in Review 2026 · Creative Concept Studio

**Status: concept prototype.** All data is MOCK. This folder doesn't touch the production artifacts of the repo. The tokens in `tokens/` and the logos in `icons/` are only read.
The prototype stack (React + TypeScript + Three.js + custom GLSL) is **not** an approved production stack.

## Run

```bash
cd campaigns/recap-2026 && npm ci && npm run dev      # http://localhost:5173
npm test                                               # derived metrics, eligibility, archetypes
npm run bundle                                         # dist/artifact.html → published as a private claude.ai Artifact
```

- Routes:
  - `#` is the studio.
  - `#play` is user mode: the Mining Dashboard entry, then a fullscreen story.
  - `#landing` is the public landing preview.
- Fonts: Roobert PRO is licensed, so it is not committed. On publish it is copied from the EMCD Presentations artifact to `fonts/`. Locally the page falls back to Inter.

## What is inside

| Area | Where |
|---|---|
| Data Engine — fixtures → derived metrics (p95 normalization, streaks, growth, rewards ≠ payouts) | `src/data/` |
| Personalization Engine — lifecycle, tags, archetype scoring + tie-break, CTA, available stories | `src/engine/personalization.ts` |
| Narrative Engine — scene catalogue, copy, data binding; analytics event model (mock sink) | `src/engine/narrative.ts` |
| Motion Engine — easings (DS tokens + campaign), motion spec | `src/engine/motion.ts` |
| Share Engine — poster composition (PNG 1080×1920 / 1350 / 1080), privacy filter, mock revocable links | `src/engine/share.ts` |
| Creative Engine — persistent WebGL canvas, GPU particles, instanced day-modules, sculptures, background shaders, bloom, quality tiers | `src/creative/` |
| Concepts (A/B/C + proposed D) — palette, formations per scene, materials, camera, motion, moodboard | `src/creative/concepts.ts` |
| Story player, calendar (SVG), share sheet, private summary, dashboard entry, landing | `src/player/` |
| Studio editor — library, compare, device preview, timeline, Story/3D/Shader/Motion/Layout/Data/Presets/Docs | `src/studio/` |

## Concepts

All four concepts share one matter: 365 days × N particles, plus 365 day-modules and a sculpture. The matter morphs through the same formations:

> cloud → logo → journey → accumulate → structure → calendar → landscape → highlight → fingerprint → sculpture → horizon

The concepts differ in metaphor, formation timing, materials, light, camera, typography and motion.

- **B — Every Hash Counts** (built first)
  - Look: additive light particles, a flow-field shader and bloom.
  - Motion: burst transitions and a slow orbit.
- **A — Proof of Progress**
  - Look: 365 anodised-metal modules on white, with the DS hairline grid 21×37 at 5% and an isometric camera.
  - Motion: sweep fill by date, so the year builds from January to December.
- **C — Mining DNA**
  - Look: silver dust on black, a fingerprint whorl, then a physical-material sculpture, with editorial numerals.
- **D — Continuity Line** (*proposed*)
  - Look: a single signal on violet 950, with lime as the one live marker. Calm, technical.
  - Assumption: it was built around a brand platform whose documents were not available.

### Round 2: 3D in the EMCD render language

`src/creative/brandkit.ts` adds procedural stand-ins built from the existing EMCD renders. Their language is hard-lit black anodised metal with knurling or micro-perforation, chrome, a warm glow inside the ASIC, and pure black or white grounds. Objects:

- ASIC with fan
- black knurled coin stacks
- dotted plinth
- extruded numerals in Roobert PRO glyphs. They are generated at build time by `scripts/make-typeface.mjs` from the licensed font. The output is gitignored, and the build falls back to Helvetiker when it is missing.

**3D backdrops.** Every concept now has a backdrop that follows the camera, with fog:

- mining hall
- studio with cyclorama
- vault
- void

**Day modules change form by scene:**

- rewards: one knurled coin per day, in 12 monthly stacks
- scale: hashboard plates
- calendar: status LEDs

**New concepts:**

- **E — Machine Room.** The year streams out of the ASIC fan, in an aisle of miners.
- **F — Monument.** One data point per scene, cast as an extruded numeral on a black plinth. Based on the brand's "14%" render.
- **G — Mint.** Rewards settle as coin stacks in a vault. The DNA becomes a silver medallion: knurled rim, fingerprint relief from the user's monthly profile, archetype emblem. No gold and no NFT.

**Bloom.** Its threshold is high when a backdrop is on. Only particles and glow bloom; the metal stays black, as in the renders.

### Round 3 — renders (H — Cinematic)
The procedural brand objects didn't reach brand quality (see `docs/LESSONS.md` L-054). The `.blend` sources live on the corporate Google Drive (Asics, Farm, coin stacks, spotlight, Awards…).
- **Blender** (`bpy` 4.2) runs in this environment. What's missing is a way to get the files here: they are 100–500 MB, and the Drive connector returns file content into the conversation context, which can't hold files that size. Direct Drive download is blocked here. Next step: a Remote Control folder on a computer that has Drive for desktop.
- Meanwhile there are 9 hero renders, one per scene. They were generated with gpt-image in Figma (file "Recap 2026 — 3D backgrounds (gpt-image)"), with prompts written from the EMCD render language. They live in `public/renders/*.jpg`.
- **Round 3b (Cinematic):** nothing is laid over the renders any more. `src/creative/renderStage.ts` animates the renders themselves:
  - each shot has its own camera move: push, dolly, pan, tilt, drift or orbit;
  - a specular glint travels over the metal;
  - every cut is a designed transition, chosen per scene pair (`CUTS`): fly-through zoom into the focal point, light seam, liquid metal, or flipping plates;
  - an interrupted cut continues from whichever shot is on screen;
  - reduced motion → a 0.35 s fade with no camera move.
  - In the studio: Motion → Transition (Auto / per type), 3D → Render stage (camera move amount, glint).
- **Built-in preset versioning:** `DEFAULTS_VERSION` in `config.ts`. When it changes, saved copies of the built-in presets are dropped so they pick up the new defaults; custom presets are kept.
- `backdrop: 'render'` puts the scene render under the WebGL canvas. The canvas is screen-blended, so the particles add light on top of the render. The render slowly pushes in and cross-fades between scenes; the motion turns off under reduced motion. On wide screens the render is contained on the right.
- Share PNG: the render and the live matter are composited the same way.

Scenes can mix concepts. In Story, set the visual component per scene, or use the "Mix" preset.

## Data contract (proposed — not an existing API)

`MiningRecap` is defined in `src/data/types.ts`. It matches brief §15 and adds:

- `is_simulation`
- `best_month_by_coin`
- `fiat_estimate.method / rate_date`
- `subaccounts`

Rules:

- Unknown is `null`, never `0`.
- Amounts are decimal strings.
- Daily state is one of `active | inactive | missing | outside`.
- `outside` covers days after the cut-off and days before the account's history begins.

The Data tab shows the full JSON for the current dataset. The preferred source is a precomputed snapshot, not live queries.

## Rules implemented (and tested in `tests/derive.test.ts`)

**Calendar intensity**
- Uses the user's **own** p95 of positive days when there are at least 20 such days. Otherwise it falls back to the user's max, and the fallback is labelled. The value is clamped to 0–1 and mapped to 4 levels.
- It is not a cross-user comparison.

**Calendar states**
- Missing ≠ 0. Missing days break streaks and are never counted as active or as paused.
- The four states differ by shape as well as colour: filled square, small square, hatched outline, dot.

**Algorithms and coins**
- Hashrates of different algorithms are never added together.
- An account-level active day means *any* algorithm was confirmed active that day.
- Coins are never summed.

**Rewards**
- Accruals are not net profit.
- Payouts are counted separately: the current month is partly still on balance.
- The fiat value carries its method and its rate date (mock rate).

**Lifecycle**, in priority order:
1. never mined
2. dormant: confirmed inactivity of at least 30 days. Missing telemetry is never treated as dormant.
3. unknown: recent telemetry is missing
4. new: first activity within the last 90 days
5. active

**Archetype**
- Strength is how far the user is past the threshold. Ties break in a fixed order.
- With insufficient or unknown data the result is the neutral "My Mining Journey".
- An override is labelled "DESIGN OVERRIDE" in the UI and on the poster.

**CTA**
- One per user, ordered by lifecycle, then B2B, then behaviour, then product availability.
- Never offered: a product the user already has, or invented terms.

**Report cut-off**
- Today is 2026-12-02, so the default report reads "Your 2026 so far · data to Nov 30" (snapshot Dec 1).
- A full-year run is available as a marked **simulation**.

**Personas** (all 9)

| Persona | Archetype | Primary CTA |
|---|---|---|
| Growing | Architect | Connect more workers |
| Stable | Guardian | Insights / Monitoring |
| Industrial | Optimizer | B2B |
| Dormant | Veteran | Resume mining |
| Beginner | Pioneer | Next step |
| Referral | Connector | Grow network |
| Multi-coin | Veteran | Invite a miner (3 algorithms, 4 coins) |
| Missing | none (unknown → My Mining Journey) | Reports |
| Never mined | none (onboarding story) | Start |

Growing in detail: 142 → 210 TH/s first-vs-last 30 active days (+47%), 300 active days, 0.04286 BTC.

## Privacy (share)

- **Hidden by default in the public version:** absolute hashrate and workers, financials, name, exact dates.
- **Never published:** email, account ID, worker and subaccount names, wallet addresses, farm location, live telemetry, Watcher Link.
- **Public calendar:** 12 quantized monthly bands only, from `publicFingerprint`. Days cannot be recovered from it.
- **Public links:** an unguessable 16-byte token, revocable. They are **mock**, stored only in this browser. The image itself has no clickable link.

## Motion spec

Covers trigger, duration, easing, camera, material, interrupt behaviour and fallback. It is in `src/engine/motion.ts` (`MOTION_SPEC`) and in the Motion tab.

- **Interrupts:** the current blend is snapshotted on the CPU, and the next morph starts from where the matter actually is.
- **Scrubbing:** deterministic per scene time.
- **Reduced motion** (OS setting or toggle): a 0.35 s fade, no noise, a static camera, no count-up.
- **No WebGL:** the story keeps working from the DOM alone.

## Performance

- **Adaptive DPR:** in auto mode, sustained frames over 26 ms step the DPR down.
- **Quality tiers:** low (DPR 1, no bloom, low-poly sculpture), medium (DPR 1.5), high (DPR 2).
- **Particle density:** an editor control, 365 × 4…48.
- **Context loss:** falls back to static mode.
- **Not yet done:** profiling on real mid-range Android hardware.

## Assumptions & backend dependencies (TBD with EMCD)

- **Real inputs:**
  - daily hashrate per algorithm
  - worker history
  - accrual and payout ledger per coin
  - referral activations
  - Monitoring availability per user
  - region
  - B2B flag
- **Timezone and coverage rules** across subaccounts.
- **Calculation choices:**
  - rounding
  - deduplication
  - rate source for fiat (daily close on the accrual date is recommended)
- **Archetype and lifecycle thresholds:** all of them; they are hypotheses.
- **Optimizer:** needs an approved cohort method for reject rate.
- **Public link service:** token, revoke, expiry, OG image.
- **Referral attribution and deep links (push/email):** not confirmed.
- **Analytics:** schema plus a randomized holdout per user or account, stratified by starting hashrate, algorithm and lifecycle. Primary metric: Incremental Retained Hashrate at D30/D90 per algorithm.
- **Brand materials not available:**
  - brandbook
  - "Continuity & Control" platform
  - 3D source files and campaign key visuals (Figma file keys were not accessible)
- Materials, lighting and the D direction are therefore **temporary** until brand review.

## Production recommendations

1. **P0** — keep it cheap and robust:
   - a precomputed recap snapshot
   - DOM/native story with the flat calendar
   - a static share PNG rendered server-side from the same `drawPoster` rules
   - one CTA, analytics and the holdout
2. **3D** — ship it as a progressive enhancement behind capability checks:
   - one persistent canvas, deterministic formations, the quality tiers above
   - native (iOS/Android): pre-rendered video loops per archetype, or Rive/Lottie for the 2D layers
   - real-time 3D only on capable devices
3. **Determinism** — make the sculpture seed and inputs (monthly profile, regularity, growth, referrals, tenure) part of the snapshot, so web, app and server images match.
4. **Equal treatment** — test visual parity across personas: the sculpture must not look "richer" for larger miners. The inputs are already normalized to the user's own data.
