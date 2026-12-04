# Pipeline for generated film slides (adopted 03.12 by Stefan)

Applies to future recap and campaign films. The current Cycles film ("Inside the Machine") is being finished as it is.

## Why
A Cycles render takes 20–40 min per clip, plus re-renders after every edit. An image or video model produces a clip in minutes, and an edit is just another generation.

## Steps
1. **Visual language.** Use our approved Cycles renders as references: `public/film/genesis|journey|rewards.jpg` and `film-src/asic-story/ref-loops/`.
2. **Style frames per slide.** Nano Banana Pro / 2.1 (Weave), image-to-image with 2–4 references, 9:16, 2K.
   - Check against the 5 look points (L-058) and the 360 px recognisability test for hero objects (L-061).
   - Stefan approves the sheet.
3. **Slide loops.** Kling First & Last Frame, or Seedance 2.0 / 2.5. Use first frame = last frame = the style frame, and keep the motion small and continuous (camera drift, light pulses).
   - Check the loop seam (PSNR of last frame vs f0) and the QC described in step 6.
4. **Transitions.** The same models with first frame = frame A and last frame = frame B. The prompt describes the morph ("the camera dives into the fan, light becomes the tunnel").
   - Reverse transition = the same video run backwards (`ffmpeg -vf reverse`).
5. **Data on top of the video.** Calendar, numbers, logo and text are drawn by the UI (DOM / SVG) over the video, never generated.
   - The video stays the same for every user; the data is personal.
6. **QC (same scripts as Cycles).**
   - Frames without detail: edgedetect YAVG < 1.5 on 3+ frames.
   - Brightness jumps: |ΔYAVG| > 40.
   - Frozen frames: PSNR > 45 on 3+ frames.
   - Seams: ≥ 30 dB.
   - Visible motion for the whole loop.
7. **Encode** to the player contract `src/creative/filmStage.ts`: 720×1280, 24 fps, mp4 (H.264), plus `manifest.json`.

## Models in Weave (03.12, prices are approximate, in credits)
| Task | Model | ≈ credits per run |
|---|---|---|
| Style frame | Nano Banana Pro | 11 |
| Style frame (cheap draft) | Nano Banana 2.1 | 7 |
| Loop / transition (first + last frame) | Kling First & Last Frame (O1 Pro) | 55 |
| Same, higher quality | Seedance 2.0 | 127 |
| Same, top tier | Seedance 2.5 (draft 480p → 1080p) | 280 |
| Alternative | Veo 3.1 I2V (first + last, 9:16) | 90 |

Estimate for a 10-slide film (10 loops, 9 transitions, about 2 attempts each, ~40 style frames):
- Kling: ~2,500 credits;
- Seedance 2.0: ~5,300 credits.

Every run is approved separately, after its cost is shown.

## Higgsfield API (04.12)
- Key aidesign@ is saved as a network secret; auth works.
- The first run (Kling O3 first/last, genesis → journey, 5 s, pro) returned `403 not_enough_credits`. The API balance (cloud.higgsfield.ai) is separate from the web subscription.
- Fallback: web UI higgsfield.ai via Claude in Chrome on the Mac (needs the Mac online).

## Open
- Weave credit balance on the corporate account. Stefan checks it in Weave.
- Licence for commercial use of the generations (Kling / Seedance / Veo) for an external release. Check before launch.
