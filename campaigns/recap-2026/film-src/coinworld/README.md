# Coin World → Cycles film (spec for the Mac)

Goal: the **same choreography as concept I «Coin World»** (`src/creative/coinWorld.ts`), rendered in Cycles at Mac quality.
One set of objects — 1460 EMCD coins + 40 ASICs + props — physically flies, flips and restacks from formation to formation.
No stations, no camera flights between distant places: the objects come to the camera (L-057).

Player contract is unchanged (`src/creative/filmStage.ts`): `public/film/<id>.mp4` seamless loop + `<a>__<b>.mp4` morph whose
last frame = first frame of the next loop; `<id>.jpg` still; `manifest.json`. 720×1280, 24 fps, lower ~45 % calm for text.

## Story (default persona, 10 slides)
`genesis → journey → rewards → scale → consistency → best → efficiency → dna → poster → next`
(`fleet`, `network` are optional and not in this persona; they are exported too.)

## choreo.json (exported from the live scene, same persona data)
- `shots[]` — one per scene id: `coins[1460] = [px,py,pz, qx,qy,qz,qw, scale, tint]`, `units[40] = [px,py,pz, yaw, scale] | null`,
  `props[] {name,p,s,yaw}` (glbs in `src/assets/models/props/`), `hero {p,s} | null` (big coin on the plinth), `plinth 0|1`,
  `cam`, `target`, `spin`, `heroUnit`.
- `hiddenCoins` — where unused coins wait (above, scale 0: they fall in from the sky). A slot with scale 0 is invisible.
- `hiddenUnits`; `units: null` in a shot means **every machine sinks into the floor where it stands**: `y = -asicHeight*s - 0.2`, `s *= 0.7`.
- `order[1460]`, `unitOrder[40]` — per-object stagger in [0,1). `tints` — 0 black satin · 1 chrome · 2 violet emissive-ish · 3 dim.
- Units of measure: coin diameter = 1, thickness `coinThickness`; ASIC longest side = 1 at scale 1, base on y=0, front (fan) = +Z at yaw 0,
  fan pivot at `fanOffset`, spins about local Z at −16 rad/s.
- **Axes:** three.js is Y-up. To Blender (Z-up): `(x, y, z) → (x, −z, y)`; rotations: pre-multiply by +90° about X.
  Coin with identity quaternion lies flat (axis +Y three = +Z Blender).

## Morph math (copy exactly — this is what Stefan approved)
Per morph `D = 2.4 s`, `stag = 0.55`, total `D*(1+stag) = 3.72 s` ≈ **90 frames**. Time `t` from 0.
Coins, for each i:
```
e = clamp((t - order[i]*stag*D) / D, 0, 1);  e = easeInOutCubic(e)
p = lerp(A.p, B.p, e);  if |A.p-B.p|² > 0.01:  p.y += sin(π e) * (1.5 + order[i]*2.5)      # arc
q = slerp(A.q, B.q, e); if moving: q = q * axisAngle(X, sin(π e) * π * (1 + floor(order[i]*2)))   # flip
s = lerp(A.s, B.s, e);  colour = lerp(tint[A], tint[B], e)
```
Units, for each i: same with `unitOrder[i]*stag*D*0.8`; arc `+= sin(π e)*min(4, 0.6 + dist*0.35)` when dist > 0.5 and both scales > 0.01;
yaw and scale lerp.
Hero coin: rises from +6 in y while scaling in, `k = min(1, pAll*1.4)` (`pAll = t/3.72`); spins about its axis 0.6 rad/s, stands on edge.
Plinth: `y = -0.5 + k*0.71`, `k = min(1, pAll*1.5)`; leaving shots reverse at 2× speed. Props: rise from `-s` below with scale, ease-out cubic,
extra yaw `0.8*(1-e)`. A violet point light (6) appears when a shot has violet coins (best: above the record column).
Camera: smoothstep from shot A `cam/target` to shot B over the morph (realtime used an exponential follow; smoothstep is the film equivalent).
Framing: portrait fov 38°, subject in the upper part (realtime shifts the view down by 20 % of height).

## Loops (3 s = 72 frames, seamless)
Settled formation of the shot + periodic idle only, every period dividing 72 frames, **phase unwrapped across the seam** (no motion-blur
flash — fan-seam lesson): fans spin, hero ASIC sways (yaw ±0.4·sin, y ±0.08), hero coin turns, `spin` shots rotate the coin field
(dna: helix turns), camera a small periodic sway around `cam`. Encoder frame count fixed (`-frames:v`).

## Look
Mac Cycles look already approved: black ground with soft mirror, hard key top-left, violet rim, violet fan glow, chrome / black satin coins
(`coin_hi.stl`), Farm-light ASIC.

## First deliverable — PREVIEW for Stefan before any full render
`genesis` loop + `genesis__journey` morph, low spp, side by side with the realtime reference frames in `ref/`.
