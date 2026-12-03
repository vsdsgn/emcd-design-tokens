# ASIC Story → Cycles film (spec for the Mac)

**Approved reference (Stefan, 03.12):** the three Mac Cycles renders from e5c26b3, copied here as
`genesis.jpg` (hero ASIC with a ring of black coins orbiting it), `journey.jpg` (data-centre corridor of racks, violet fans,
mirror floor) and `scale.jpg` (a twisted tower of stacked ASICs). Same scene (`hero.blend` / Farm-light), same light, same materials.

The whole recap is **one continuous animation in that language**. The ASIC and its coins are the actors. Between slides they
**physically transform** into the next picture: no cuts, no flights to distant stations (L-057), and not coin-centric. Coins are accents.

## Slides and their pictures (default persona: 10 slides)
| # | id | picture (meaning) | morph into it from the previous slide |
|---|----|-------------------|----------------------------------------|
| 1 | genesis | Reference `genesis.jpg`: one hero ASIC, a ring of black coins orbiting it (your first machine) | — |
| 2 | journey | Reference `journey.jpg`: the data-centre corridor (your year of mining) | The ring opens and the coins fly out of frame. The hero ASIC slides back and multiplies: copies peel off left and right into racks, and the camera settles into the aisle |
| 3 | rewards | Corridor fans breathe out coins that stream down the aisle toward the camera and settle into a short row of stacks (one per month, height = accrual) | Fans light up one rack after another, then coins pour out |
| 4 | scale | Reference `scale.jpg`: the twisted tower (hashrate / fleet) | Machines pull out of the racks and fly up to stack into the twisting tower. The coin stacks sink away |
| 5 | consistency | The tower unfolds into a flat grid of machines seen from above at an angle: a calendar where each fan's glow = that day's activity (dark = missed) | The tower unstacks and units drop into grid cells |
| 6 | best | One machine (the record day) rises out of the grid under a hard spotlight, with full violet fan glow | The others dim and sink a little; the record unit lifts |
| 7 | efficiency | The same hero ASIC, close-up: the fan spins steadily and the violet light pulses evenly (uptime) | The camera pushes in on the record unit, and the rest fade into darkness |
| 8 | dna | Coins come back and orbit the ASIC as a double helix, rising around it (your mining DNA) | Coins fly in from the dark and wind into the helix |
| 9 | poster | Hero ASIC on a plinth, with a chrome EMCD card leaning in front of it (the share card; logo from `icons/symbols/logo/emcd.svg`) | The helix collapses into the card. The plinth rises under the ASIC |
| 10 | next | Stairs rising into darkness, with a new ASIC waiting on the top step under violet light (2027) | The plinth extends into stairs, and the camera tilts up |
(`fleet` → same picture as scale; `network` → as journey. Optional, render later.)

## Deliverables (player contract unchanged: `src/creative/filmStage.ts`)
- `public/film/<id>.mp4` is a seamless 3 s loop (72 frames). `<a>__<b>.mp4` is the morph (2–3 s); its last frame = the first frame of
  `<b>.mp4`. `<id>.jpg` is a still. `manifest.json` uses the same shape as before. 720×1280, 24 fps. Keep the lower ~45 % calm for text.
- Loops: periodic idle only (fans, small ring/helix orbit, slight camera breathing). Unwrap the phase across the seam (no
  motion-blur flash) and fix the encoder frame count (`-frames:v`).
- Must be **the same look as the reference jpgs**. Put the reference next to the new frame when checking.

## First deliverable — PREVIEW for Stefan, before any full render
`genesis` loop + `genesis__journey` morph, low spp, in `public/film-preview/`, plus one jpg with 4–5 frames of the morph next to
the reference `genesis.jpg` / `journey.jpg`. No full render until Stefan says OK.
