# Digital v1: archetype video theme (dev handoff)

Status 08.12:
- **Technical layer:** ready.
- **Media:** placeholders, explicitly labelled (the PLACEHOLDER MEDIA badge plus the text on every frame).
- **Archetype model:** experimental (`archetype-v1.0.0`). Thresholds and weights are not production truth until checked on real statistics.

Decisions:
- **Visual source of truth:** the digital storyboard. The metal concept and procedural WebGL are not used in this version.
- **Main rendering:** pre-made video.
- **Separate code layer:** UI, metrics, localisation, logo and interaction.
- **Existing video version:** film v2 (concept J, `docs/FILM-V2.md`) is kept and still works (E2E green).
- **Media production:** done separately in ChatGPT / Higgsfield; files are swapped in with no code changes.

## 1. Architecture

```
fixtures / backend snapshot ─► data/contract.ts ─► engine/personalization.ts ──► Insight (+ archetypeV1, once per recap)
                                                      └─ engine/archetypeV1.ts (pure, versioned model)
Player.tsx (UI layer: copy, metrics, logo, buttons, localisation)
  ├─ SceneView.tsx (story copy; DNA headline = archetype name)
  └─ motion/stage.ts MotionStage (DOM, 2 decoders) ◄─ motion/resolve.ts plan() (pure) ◄─ themes/digital-v1/manifest.json ◄─ media files
```

| Module | Responsibility | Tests |
|---|---|---|
| `src/engine/archetypeV1.ts` | Archetype model: dimensions, gates, weights, tie-break, reason code. No DOM | `tests/archetype.test.ts` |
| `src/motion/types.ts` | Asset and manifest contract (`MotionAsset`, `ThemeManifest`, `PlaybackPlan`) | — |
| `src/motion/resolve.ts` | Pure resolver: archetype folder or shared, reveal / transition / crossfade / still, preload | `tests/motion.test.ts` |
| `src/motion/stage.ts` | Player: 2 `<video>` + still, cancellation token, timeouts, visibility, reduced motion | `tests/e2e/digital-v1.e2e.cjs` |
| `src/player/Player.tsx` | Picks the stage by `backdrop: 'digital'`; passes the story and archetype; DNA copy from `ARCHETYPES_V1` | E2E |
| `scripts/digital-v1-manifest.py` | Asset intake: rebuilds the manifest from files, validates, keeps QA statuses | runs in the placeholder generator |
| `scripts/digital-v1-placeholders.py` | Placeholders in the final structure (do not run once real media exists) | — |

Theme in the studio: concept **K: Digital v1** (`builtin-digital`, first in the list). Film J stays available.

QA links (prototype only): `?preset=builtin-digital&archetype=<id>&persona=<key>#play`.

## 2. Archetypes v1

Archetypes:
- **Explorer:** first steps;
- **Builder:** growth;
- **Keeper:** regularity;
- **Optimizer:** proven optimisation;
- **Titan:** scale.

How assignment works:
- One archetype per recap: `buildInsight` calls `classifyV1` once. Slides and the share card read the stored result.
- Secondary: stored as a trait only (`recap.archetype_v1.secondary`). No separate media for pairs.

### Dimensions (primary series only; cohorts within the same algorithm)
| Dimension | Formula | Source | When unavailable |
|---|---|---|---|
| Scale | Percentile of mean active hashrate in the algorithm cohort | backend `cohort.mean_hashrate_percentile` | No cohort, algorithm mismatch, cohort < 200, active days < 14 |
| Growth | Sustained hashrate: first vs last 30 known days (a window with an unknown day cannot be computed, contract §2); a cohort percentile if one exists | daily + backend `cohort.growth_percentile` | Windows not comparable / zero base |
| Consistency | 0.7 × active share of observed days + 0.3 × stability (1 − CV of active-day hashrate) | daily (`self`) | — |
| Efficiency | Percentile of an approved comparable optimisation metric only | backend `cohort.efficiency {metric, percentile, approved}` | No approved metric. Revenue per hash is not efficiency |

### Gates and weights (`MODEL_V1`, experimental)
| Archetype | Gate | Weight |
|---|---|---|
| Titan | scale ≥ 0.90 | 1.00 |
| Optimizer | efficiency ≥ 0.80 (approved only) | 0.95 |
| Builder | growth ≥ 20 % (absolute) or percentile ≥ 0.75 (cohort) | 0.90 |
| Keeper | consistency ≥ 0.85 and abs(growth) < 25 % | 0.85 |

How the winner is chosen:
- **Score:** weight × strength, where strength = value / gate, capped at 1.5. This makes traits on different scales comparable.
- **Tie:** a gap ≤ 0.02 is resolved by the order Titan › Optimizer › Builder › Keeper.

### Data sufficiency and reason codes
| Code | When |
|---|---|
| `NOT_APPLICABLE` | never_mined / prior_only: no archetype, neutral media (shared) |
| `EXPLORER_INSUFFICIENT_DATA` | > 30 % unknown days: **missing data, not low activity** |
| `EXPLORER_SHORT_HISTORY` | < 60 known days |
| `EXPLORER_LOW_SIGNAL` | Enough data, but no trait passed its gate (low or mixed activity) |
| `TITAN_SCALE_COHORT` · `OPTIMIZER_EFFICIENCY_COHORT` · `BUILDER_GROWTH_COHORT` · `BUILDER_GROWTH_ABSOLUTE` · `KEEPER_CONSISTENCY` | Archetype assigned by its trait |
| `OVERRIDE` | QA preview (studio / `?archetype=`), never production |

Every result carries `model`, `status`, `scores`, `dims` (value, basis, raw, why), `observed_days`, `unknown_days` and `reason.detail`. This is enough to explain the choice in the analytics panel.

### Synthetic fixtures (v0.3)
| Persona | Lifecycle | Archetype | Code |
|---|---|---|---|
| growing, large | active | Builder | BUILDER_GROWTH_ABSOLUTE |
| stable, referrer, multi, partial, missing | active / unknown | Keeper | KEEPER_CONSISTENCY |
| new | new | Explorer | EXPLORER_SHORT_HISTORY |
| dormant, returning, zero_baseline, decline | dormant / reactivated / active | Explorer | EXPLORER_LOW_SIGNAL |
| prior_only, never | — | none | NOT_APPLICABLE |

The fixtures have no cohort data. **Titan and Optimizer cannot be reached** from them, and this is correct: the metrics are not invented. These two archetypes are checked with synthetic cohort inputs in the unit tests and with the QA override.

## 3. Asset contract (`public/themes/digital-v1/`)
```
shared/  explorer/  builder/  keeper/  optimizer/  titan/
  <scene>.webp          static fallback (reduced motion, errors, poster frame)
  <scene>.reveal.mp4    appearance (optional; first entry only)
  <scene>.loop.mp4      seamless cycle
  <from>__<to>.mp4      transition between specific compositions (separate files for forward and back)
manifest.json
```
- **Scenes:** `genesis journey rewards scale consistency best fleet network efficiency dna poster next` (onboarding → genesis).
- **Override rule:** an archetype folder overrides shared per scene. Shared covers everything else and the neutral recap.
- **Which scenes differ per archetype** is decided by the storyboard, purely by which files are present. The placeholders override dna / poster / next.
- **Master frames:** `<folder>/<scene>@master`.
  - A loop starts and ends on it, and a reveal ends on it.
  - A transition goes from the master of the source scene to the master of the target scene.
  - The manifest stores `start_frame` and `end_frame`. A clip is played only when they match exactly.
- **Manifest fields of an asset:** `id, theme, archetype, scene, kind, from, to, file, start_frame, end_frame, duration_s, fps, width, height, codec, container, audio, faststart, bytes, sha, qa, qa_notes, fallback_24`.
- **QA statuses:** `placeholder → pending → approved | rejected`. Rejected assets are never played. While at least one placeholder remains, the manifest has `placeholder: true` and the UI shows the badge.

### Intake of real media
1. Put files under the same names: `titan/dna.loop.mp4` and so on.
   - Format: H.264 yuv420p, silent, faststart, square.
   - 60 fps after quality interpolation and QA. Keep the 24 fps original next to it and record it in `fallback_24`.
2. Run `python3 scripts/digital-v1-manifest.py --strict`. It probes the files, validates them, sets replaced files to `pending` and prints errors (codec, audio, faststart, fps, square, missing ends of a transition).
3. QA checks:
   - seams: loop f0 = last frame, reveal end = loop f0, transition ends = loop masters (≥ 33 dB);
   - visual check of the fastest frames.

   Then: `python3 scripts/digital-v1-manifest.py --approve titan/dna.loop …`.
4. Run `npm run build`, then the E2E, then publish.

Code does not change: business logic, UI and playback read only the manifest.

## 4. Playback
- **First entry:** reveal → loop. The reveal is shown once per asset per session (sessionStorage). Re-entry crossfades.
- **Next / Back to an adjacent scene:** an exact transition (same master frames) → the loop from t=0. The incoming transition replaces the reveal.
- **No exact transition** (skipped optional scenes, jump via the progress bar, missing file): a controlled crossfade into the loop. There is never a morph between assets of different archetypes or scenes.
- **Tap during a transition or a change of direction:** crossfade (no chained morphs). One navigation per 300 ms.
- **Weak network:** if the transition is not playing within 1.5 s → crossfade. If the loop is not ready → the transition's last frame (the master) is held.
- **Loop error:** the `.webp` still. No still: the ground colour.
- **Stopping:**
  - Pause stops every video;
  - a hidden tab or pagehide stops decoding, and it resumes when the tab is visible again;
  - dispose releases the src.
- **Reduced motion:** stills only.

## 5. Performance
- **Media:** no audio; H.264 MP4 faststart; GOP 1 s; 60 fps (placeholders are already 60).
- **Decoders:** at most 2 `<video>` (E2E: max 2).
- **Loading:** only what is on screen, plus the next likely step (its transition and loop, `preloadFor`), as a low-priority HTTP fetch, not a decoder.
- **Art zone:** shared and square; desktop / modal on the right, mobile on top (`.film__art`, `.motion`).
- **Weight:** placeholders ≈ 8 MB for 112 files (in production the size is set by the real media).

## 6. Acceptance criteria and test scenarios
Automated:
- `npx vitest run`: 34 unit tests.
  - Model A1–A11: five profiles, no-data vs low-activity, keeper with a falling hashrate, cohort / algorithm / small cohort, efficiency only when approved, ties, determinism, one archetype per recap for all fixtures, override.
  - Resolver M1, P1–P11: structure, reveal, re-entry, forward / back, incoming transition instead of reveal, no foreign archetypes, skips, interruption, reduced motion, missing / rejected, folder override, preload.
- `node tests/e2e/digital-v1.e2e.cjs` (after `npm run build && npx vite preview --port 4173`):
  - all five archetypes: reveal, own folder on DNA, no other archetype's media, ≤ 2 decoders, archetype name in the copy;
  - data-assigned (growing → Builder) and the never-mined user (shared only);
  - Back with a reverse transition, change of direction, rapid taps, non-adjacent jump;
  - pause, hidden tab, re-entry;
  - 404 on a transition, a slow transition (timeout), 404 on a loop → still;
  - reduced motion;
  - layout on mobile / desktop / modal with long Russian copy.
- `node tests/e2e/film-v2.e2e.cjs 60`: regression of film v2 (green).

Manual, before release (cannot be done in the container):
- [ ] iOS Safari 16+ / 17+ (iPhone): autoplay muted inline, loop seams, transition → loop with no flash, background / foreground.
- [ ] Android Chrome (mid-range): 60 fps decode at 1080, heat / battery on a 2-minute run.
- [ ] iOS WKWebView and Android WebView in the EMCD app:
  - `playsinline`, autoplay policy (`mediaPlaybackRequiresUserAction`);
  - Range requests from the CDN;
  - pause when the WebView is minimised.
- [ ] Weak network (3G throttling): crossfade fallbacks, no hangs, the first frame comes from `.webp`.
- [ ] Long localisations (de, ru, tr): copy is not cut off, buttons ≤ 280 px.
- [ ] Real media: seams ≥ 33 dB, ends of each transition = masters, QA `approved` for everything before release.

## 7. Backend dependencies and missing data
| What | Why | Status |
|---|---|---|
| Cohort statistics per algorithm and period: `cohort_id`, `population`, `mean_hashrate_percentile`, `growth_percentile` | Titan (scale) and Builder (cohort basis) | **Missing**. Fixtures have `percentile_approved: false` |
| Approved comparable efficiency metric (reject rate? hash-weighted uptime? energy telemetry?) + percentile | Optimizer | **Missing**. Uptime / reject rate exist in the contract but are not approved as "optimisation"; revenue per hash does not prove efficiency |
| Cohort definition (minimum active days, the same algorithm, regions?) and minimum size | Normalisation | Needs product and analytics agreement |
| Server-side archetype computation with a model version (`archetype_v1 {id, secondary, model, reason_code}`) in the recap snapshot | One archetype across all surfaces (recap, share, app), reproducible | Recommended. The client model is a reference implementation |
| Daily data completeness (`unknown` vs confirmed zero) | Telling no data apart from low activity | Present in contract v0.3 |
| Primary series for multi-algorithm users | Comparability (cohort per algorithm) | Prototype: the series with the most active days. Needs agreement |
| Media CDN: Range requests, `Cache-Control: immutable` + versioned paths, CORS for `fetch` preloading | Fast start, preloading | Needed for production |
| Analytics events `recap_archetype_assigned {model, id, reason_code, secondary}`, `recap_motion_fallback {reason}` | Validating thresholds, playback QA | Not implemented (track() exists) |
| Localisation of archetype names and lines | UI layer | EN only in `ARCHETYPES_V1` |

## 8. Open questions
1. **Storyboard → scenes.** Which scenes differ per archetype (the placeholders assume dna / poster / next), and which transitions are planned (including transitions over skips).
2. **Users with `EXPLORER_LOW_SIGNAL`** (dormant, returning, declining): is Explorer right for them, or do they need a neutral variant?
3. **Threshold validation on real statistics:**
   - Titan 0.9;
   - Builder +20 % / 0.75;
   - Keeper 0.85, and abs(growth) below 25 %;
   - Optimizer 0.8;
   - minimum of 60 known days.

   Validation plan: archetype distribution by cohort, the share of Explorer (target ≤ 25 %), stability of the assignment between snapshots.
4. **Approved Optimizer metric:** until it exists, Optimizer is shown only in QA preview.
