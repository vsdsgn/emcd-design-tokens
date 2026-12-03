# Inside the Machine → Cycles film (spec for the Mac)

Approved by Stefan, 03.12. It replaces the ASIC Story table: his feedback was "everything built on coins and ASICs is strange; chips, numbers,
abstraction, digital vibe".

**Look:** keep the approved Mac Cycles language of e5c26b3 (`genesis.jpg`, `journey.jpg`, `scale.jpg` here). That means black,
a hard key, violet rim/emission, a mirror floor and the fan glow. The story starts at the ASIC, dives inside it into an abstract digital
world, and flies back out at the end. Coins are no longer the main material. The materials are now light traces, silicon, glass, and
glowing hex digits.

## Storyboard (10 slides, every transition is a morph: one form flows into the next, no cuts)
| # | id | picture (meaning) | morph into it |
|---|----|-------------------|---------------|
| 1 | genesis | The hero ASIC in darkness with a violet fan glow (as reference `genesis.jpg`, coin ring optional/subtle) | — |
| 2 | journey | Behind the fan: a **tunnel of glowing PCB traces**. Light pulses run along them, one pulse = one mined day (the digital corridor) | The camera flies into the fan, and the blades open into the tunnel |
| 3 | rewards | The pulses converge into a **silicon die**. Glass **blocks per month** grow out of it, with engraved glowing digits | The traces bend and converge into the die |
| 4 | scale | Pull back: the die is one of thousands on a **hashboard that reads as a night city**. Light columns: height = hashrate | The camera pulls up and the board extends to the horizon |
| 5 | consistency | The board folds into a **52×7 grid of micro-chips**, each lit by its day (activity calendar in 3D, dark = missed) | The city flattens and re-tiles into the grid |
| 6 | best | One cell erupts into a tall **crystal beam** (the record day) | One cell rises and the rest dim |
| 7 | efficiency | The beam spreads into a smooth **oscilloscope light wave** (uptime). Pauses appear as gaps | The beam bends down into the wave |
| 8 | dna | The wave twists into a **double helix of glowing hex characters** (0–9 a–f): the mining fingerprint | The wave winds up into the helix |
| 9 | poster | The helix condenses into a **chrome chip-card with the EMCD logo** (`icons/symbols/logo/emcd.svg`) | The characters stream into the card |
| 10 | next | Fly back out through the fan to the ASIC; beside it a **new empty slot lights violet** (2027) | The card is a reverse dive, out of the fan |

## Step 1 (now): 4 STYLE FRAMES only, no animation
`journey` (trace tunnel), `scale` (hashboard city), `consistency` (chip-grid calendar), `dna` (hex helix).
720×1280, decent spp, the lower ~45 % kept calm for text. Push them to `public/film-preview/style_<id>.jpg` plus one side-by-side `style_sheet.jpg`
(the 4 frames + reference `genesis.jpg` for look). Stefan approves the vibe before any morph or full render.

## Later (after OK)
Same player contract (`src/creative/filmStage.ts`): loops of 72 frames, morphs `<a>__<b>.mp4` whose last frame equals the next loop's first frame, stills,
and `manifest.json`. Unwrapped loop phase, fixed encoder frame count. Match each still against its reference before the full render.

## Round 2 of the style frames (Stefan, 03.12): "why are the renders and light flat?" (L-058)
The look of e5c26b3 (`journey.jpg`, `genesis.jpg`) is defined by these checks, all of which are required:
1. **Lit by lights, not only emission.** Forms are shaped by a key light, a violet rim, and a light source deep in the scene (the glow at the aisle end).
   Emission is an accent (fans, pulses), not the only light.
2. **Materials with highlights.** Chips = black anodised metal / ceramic with bevelled edges catching the rim light. Traces = copper/chrome with
   specular. Blocks = glass with refraction. Each surface shows a gradient from dark to light.
3. **A big object in the foreground.** Like the racks in `journey.jpg`, which fill the frame edges. Depth comes from perspective and repetition, not from
   tiny dots far away.
4. **Mirror floor** that reflects the forms (glossy, roughness ~0.1–0.2), plus a lit pool / glow on it.
5. **Full tonal range**, from pure black to light lavender/white on edges. No frame should be "dark grey cubes on black".
Plus composition fixes:
- **consistency:** a FLAT 52×7 grid of chips seen at a low angle (calendar), not a tower.
- **dna:** the helix bigger (fills ~70 % of frame height in the upper part), denser, with thicker 3D characters
  in chrome/violet glass.
- **scale:** a large chip block in the foreground, and light columns with volume (glass rods lit from inside, with reflections).
- **journey:** good direction. Make the traces 3D copper/chrome rails with highlights, and add a lit die at the vanishing point.
Deliver: the 4 frames again plus a sheet with the reference `journey.jpg` / `genesis.jpg` next to each, and a 1-line self-check of the 5 points per frame.

## THE reference (Stefan, 03.12, final): `ref-loops/`
Stefan's reference is **`ref-loops/genesis.mp4`, `journey.mp4`, `scale.mp4`** (`ref_sheet.jpg`), not the e5c26b3 jpgs.
In `genesis.mp4`, black coins orbit the ASIC in a ring, a big violet light pool washes the floor and the background, and depth of field is on.
They were rendered by `ref-loops/asic_scenes.py`. **Reuse its rig exactly** (world, coin material, key/rim/rim2/strip/top
area lights, fan point light, ring orbit, camera) as the base, at Mac quality (more spp, 720×1280).
- **genesis = `ref-loops/genesis.mp4` remade at Mac quality** (same composition: three-quarter ASIC, coin ring orbiting, violet pool).
  The current Mac genesis is "flat" (Stefan).
- `journey` approved = the round-2 trace tunnel (`public/film-preview/style_journey.jpg`).
- Round 3 of the stills: scale (big foreground chip, fill the lower half), consistency (calendar read: clearly lit active cells vs dark
  missed, not a runway), dna (bring back big 3D hex characters 0–9 a–f as the helix, brighter chrome, not a generic DNA molecule).
- PREVIEW: `genesis` loop (as the ref) + `genesis__journey` morph (dive through the fan into the tunnel), low spp, in `public/film-preview/`.

## Full render: additions from Stefan (03.12)
1. **Every slide stays alive until the next one starts.** Each loop must have clearly visible motion for its whole duration: fans,
   pulses running, light sweeping, a slow camera drift, particles. There must be no near-static loop. The player keeps the loop running under the morph start.
2. **Going back must be good.** For every morph `<a>__<b>.mp4`, also encode the **reverse** `<b>__<a>.mp4`. This is the same frames
   reversed (`ffmpeg -vf reverse` on the PNG sequence) with no re-render. Its last frame = frame 0 of loop `<a>`. The player plays it on Back.
   Add both directions to `manifest.json` `transitions`.
3. **Calendar (consistency) = a contribution graph** like the GitHub, Claude and ChatGPT activity heatmaps, made physical:
   - 53 columns (weeks) × 7 rows (Mon–Sun) of rounded-square chips with even gaps;
   - 5 intensity levels: dark chip (no activity), then 4 steps of violet glow up to near-white;
   - `outside` days (not in the year range): no chip, or a barely visible outline;
   - seen at a low three-quarter angle, so the grid reads instantly as "my activity year";
   - the data is in `calendar.json`: `states[365]` (active, inactive, outside) and `levels[365]` (0–4), for 2026 from Jan 1 (Thursday).
     Map inactive → level 0 (dark), active → its level.
4. Story order now includes efficiency: genesis, journey, rewards, scale, consistency, best, efficiency, dna, poster, next.
