# Higgsfield task: style frames and a morph for the EMCD Year in Review 2026 recap

You work on Stefan's Mac with computer control. Higgsfield is already signed in as aidesign@emcd.io in Chrome. Spend only the subscription credits. Do not use the API, buy anything or change the plan.

## 0. Collect references (required)
1. **Our renders:** `~/Projects/recap-3d`. Look through the whole folder: `ref-loops/` (genesis, journey, scale), `film-preview/style_*.jpg`, `public/film/*.jpg`, previz. Pick 6–10 of the best by light and material: dark scene, violet rim light, mirror floor, ASIC with a glowing fan, tunnel of PCB traces. Copy them to `~/Desktop/recap-gen/refs/`.
2. **EMCD visual language:** the sites on the emcd.io domain (emcd.io and its subdomains and pages). Take screenshots of the hero blocks with 3D renders, illustrations and key visuals. Save 4–6 of them to `~/Desktop/recap-gen/refs/site_*.png`.
3. **Brand tokens:**
   - black #080808, primary purple #8000FF with "branded glow";
   - yellow #EBFF00 only as a small accent;
   - white #FFFFFF;
   - realistic studio light, glossy metal and glass.

For every generation, upload 2–4 refs: at least one from `recap-3d` and one from emcd.io.

## 1. Style frames: 9 images
Higgsfield → Image. Model: Nano Banana Pro (or Nano Banana), otherwise GPT Image. Aspect 9:16, maximum resolution.

Requirements for every frame:
- no text, digits or logos (the UI draws the data on top);
- the bottom ~45 % of the frame stays calm and dark, for text;
- light comes from light sources: a key light, a violet rim, a glow deep in the scene. Emission is only an accent;
- materials have highlights (anodised metal, chrome, copper, glass), with a big object in the foreground;
- glossy mirror floor with reflections;
- full tonal range, from pure black to light lavender on the edges;
- the hero object reads at 360 px wide;
- photoreal premium 3D product render, cinematic, shallow depth of field.

| file | scene |
|---|---|
| genesis_v2 | Hero ASIC miner in a three-quarter view in darkness; its fan glows violet. An even ring of black knurled coins orbits around it, with a violet light pool on the mirror floor. No softbox or light fixture visible in frame. |
| rewards_v1 | Glowing copper traces converge into a silicon die. Glass blocks grow out of it (one per month, 12 of them, different heights) with a glow engraved inside. |
| scale_v1 | A big chip in the foreground; a hashboard stretches to the horizon like a night city. Glass light columns of different heights, lit from inside. |
| consistency_v1 | A flat grid of rounded micro-chips, 53 columns × 7 rows, seen at a low angle. Like a contribution graph: dark chips plus 4 levels of violet glow up to near-white. |
| best_v1 | The same grid; one cell erupts into a tall crystal light beam, the rest are dimmed. |
| efficiency_v1 | The beam bends into a smooth oscilloscope light wave over a mirror floor, with a few small gaps in it. |
| dna_v1 | A double helix built from big 3D hex characters (0–9, a–f) in chrome and violet glass. It fills ~70 % of the frame height, in the upper part. Not a generic DNA molecule. |
| poster_v1 | A chrome chip card (bank-card format) in studio light; the logo area is left empty. |
| next_v1 | Outside view: the ASIC, and next to it an empty slot / bay lit violet (next year). |

One attempt per frame. Make a second only for an obvious defect: text in frame, broken geometry, or a flat frame without light.

## 2. Video: the genesis → journey morph
Higgsfield → Video. Use Kling with Start & End frame (O3 / 3.0 / 2.5 Turbo, whichever is available); otherwise Seedance with an end frame. Settings: 9:16, 5 s, sound off, maximum quality.

- Start frame: `genesis_v2` (if it came out well), otherwise the existing one: https://s3-alpha-sig.figma.com/img/de89/5ccf/a5d702381abf0434d823d29440eb8f1a.png?Expires=1797206400&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=qAjYTVKSWj8c7fhG2f3tcGfNUpPKiZX7Yq2ciyyAtJBojJ7Bu3~s7ZQTRIIAYL9UsIvrwTX99XfNm0jBUBvj3kz8FQwiG6~f4N1kjM5Rbj8Gsx5PeUAkx-OumqbbJc0M5-Vkng5YwrwkYZGyC2xyzfQdoSiJYFUtddl84e0z5V04WqiRb6u~XVn9WYAQc-J83D9D3kd7Pcq~df8AbWFuKuVpxB4BLvcLiJdhqcYtS9tSlcBLgmI-xdW9h3J1CPp5XpSHOY8tnKqYnfjN5~nlVDfjSqIKQQYpW4yMQGfyAfbPb20SjyGuKmKEJsLhAzY6UeBTikBIvrI4i2Vc0Mt8tg__
- End frame (journey): https://s3-alpha-sig.figma.com/img/8abc/fb1f/d52d9a540df5150d2a0ef2c95d0e8755.png?Expires=1797206400&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=JfzWvNvqysfB29myWn9OKA-lwZrYLIizghxWo8YhPd5YW46xO6PafVveUy0X83RE64I8dhhT-4O1YxrhxL5KwZXelpeQ3rnm23GXiFux5mpSqDEoUyB7imqEYl9wLFF5ZeyEXPp7xChJXBqUOMgNoHekHrjp0WykVvNAr4uvW0uQnLmI6yucCWlqTtAm0wCkuZmmfyuxqj5ci8xD-o5L6hAfSYugher5n7KDAVNEpFS25ZR~R0UG1uW-qTORgpfBp~An96pPNdTfC05wJCDy7-eoozAV1XkcyYakaaUSvtx-eUxeLgss~2Sa0XPaxMLwCFURapCnUjlh3DKedwWKdw__

Prompt:
```
One continuous smooth camera move, no cuts. The camera slowly pushes in toward the miner's glowing violet fan while the black coins keep orbiting around it; the fan blades spin, the camera flies straight through the chrome fan guard and the spinning blades, and emerges inside the machine into a long glowing circuit-board tunnel with violet light pulses streaming along copper traces toward a bright chip at the vanishing point. Photoreal premium 3D product film, consistent lighting and materials, steady accelerating dolly, cinematic. No text, no logos, no flash to white.
```
One run.

## 3. Hand-off
Save everything to `~/Desktop/recap-gen/`:
- `frames/<file>.png` (originals in full resolution);
- `video/genesis__journey_v1.mp4`;
- `refs/` (what you used);
- `report.md`: the model per frame, the cost in credits per run, the balance before and after, and which refs went into each frame.

Stefan will pass the folder to Claude for QC and assembly.
