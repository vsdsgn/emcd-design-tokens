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
