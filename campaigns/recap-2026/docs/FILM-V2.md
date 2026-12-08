# Film v2: integration of the handoff-v2 video package (concept J)

Source: `film-src/handoff-v2/`, i.e. the originals (Kling, 1440×1440, 24 fps, silent), `CLAUDE-README.md` and `manifest.json`. The originals are not modified.
Status: motion candidate, not final production art. `poster__next` is not ready yet.

## What plays
| Moment | Clip | Behaviour |
|---|---|---|
| First open | `genesis_reveal.mp4` (3 s) | Plays once, then `genesis.mp4` from t=0 |
| On a slide | `<id>.mp4` (5 s loop) | Repeats until the user presses Next/Back, or the genesis timer (5.5 s) fires |
| Next, adjacent slide | `<a>__<b>.mp4` (5 s) | Camera move; its last frame = frame 0 of the next loop (seam ≥ 33 dB), so the loop starts with no cut |
| Back, adjacent slide | `<b>__<a>.mp4` | The same frames reversed |
| No morph (`poster__next`), jump through the progress bar, tap during a morph | — | Short crossfade of the loops. A wrong morph never plays |
| Reduced motion | `stills/<id>.jpg` | Static frame, no video |
| fleet / network / onboarding | — | Hold on best / best / genesis, as before |

- **Rapid taps:** one navigation per 300 ms (`Player.tsx`, `nav()`).
- **Stale handlers:** cancelled by a token in `FilmStage.show()`.
- **Frame changes:** the current frame stays on screen until the next clip actually plays (`canplay` / `playing`).
- **Preloading:** only the current clips plus the next morph and the next loop (`warm()`), not all 27.

## Files
- `public/film-v2/60/`: 60 fps encodes, 1080×1080, H.264 yuv420p, faststart, no audio, GOP 1 s. This is the main version.
- `public/film-v2/24/`: the originals at 1080 (same encode). Fallback for Save-Data, 2g/3g, fewer than 4 cores or less than 3 GB of memory, and decode errors.
- `public/film-v2/stills/`: frame 0 of each loop, jpg at 1080. Used as the poster frame and for reduced motion.
- `public/film-v2/manifest.json`: built by `python3 scripts/film-v2-manifest.py` from the files that are actually present. A clip is listed only when both encodes have it.
- The old film (`public/film/`) is untouched and is no longer used by the player.

When `poster__next.mp4` arrives:
1. Put it in `film-src/handoff-v2/originals-24fps/`.
2. Run the 60 fps pipeline (below) for it and the 24 encode plus its reverse.
3. Rerun `scripts/film-v2-manifest.py`. The player picks it up with no code change.

## 60 fps: how it was made
- **Model output is 24 fps.** Duplicating frames is not allowed, so the in-between frames were interpolated:
  - frames on the 24 fps grid are the original source frames (at 60/24 = 2.5, every second source frame lands exactly on an output frame);
  - calm motion (step PSNR ≥ 25 dB) uses FFmpeg `minterpolate` mci/aobmc/bidir/vsbmc;
  - fast motion (step < 25 dB: camera dives in the morphs) uses RIFE v4.6 (rife-ncnn-vulkan on lavapipe, CPU). On these steps, mci tears the metal edges into blocks.
- **Loops:** interpolated across the seam (clip plus its first frames), so the seam is smooth at 60 fps too. 302 frames = 5.03 s.
- **Morphs:** first and last frames are exactly the source frames. 301 frames = 5.0 s.
- **Checks:**
  - seams and endpoints (`seams.py`), visual review of the fastest frames;
  - duration and frame count via ffprobe;
  - playback in the browser via requestVideoFrameCallback;
  - fast seek: GOP 60.

## Layout
- **Art:** a square (`.film__art` in `styles.css`), never stretched.
- **Portrait** (mobile web, app): art on top, `min(124cqw, 60cqh)`, bottom edge fades into black; copy below.
- **Landscape ≥ 5/4** (desktop, desktop modal): art on the right, height of the frame; left edge fades out; copy on the left.
- **Data:** calendar, numbers and the logo are drawn by the UI on top; they are not baked into the video.

## E2E
```
npm run build && npx vite preview --port 4173 &
node tests/e2e/film-v2.e2e.cjs 60   # and 24
```
- **Viewports:** 393×852, 412×915, 1440×900, a 1040×680 desktop modal.
- **Scenarios:** reveal → loop, every forward morph, poster→next crossfade, Back (reverse morph), tap during a morph, jump, rapid taps, reduced motion, long Russian copy.
- **Performance:** presented fps, dropped frames, JS heap, 3 video elements, network on start.
- Screenshots go to `tests/e2e/out/` (git-ignored).

## Status 08.12
- 60 fps assembled: 922 in-between frames from RIFE, the rest from mci or the source frames. Seams: loops 37–44 dB, morph ends 33–41 dB.
- E2E 60 and 24: ALL PASSED. Playback in headless: mobile 55 fps (0 dropped), desktop morphs 50–56 fps.
  - On desktop, headless `droppedVideoFrames` contradicts the presented frame count (the software compositor).
  - Check on a real device (Mac Safari / iPhone / Android) before release.
- The player chrome is on EMCD DS 2.0:
  - tokens `build/css/ds.css` and `packages/styles/components.css`;
  - Next = Primary L, Back = Tertiary L, icons = Ghost;
  - scene actions are Secondary / Tertiary (one primary per screen);
  - type = DS fluid scale on the container.
- Not in the DS icon set yet: `pause` and `chevrons-right`. Drawn on the DS grid in `src/player/dsIcons.ts`; to be added to the set.
- Demo: `film-src/demo/*.mp4` (mobile 393, desktop 1440, desktop modal 1040×680), recorded by `tools/record-demo.cjs`.

## Composition 08.12 (after «с кнопками у тебя проблема», L-063)
- **A story** = a kicker (only genesis / onboarding / DNA) + one number + a headline + one line. No ⓘ and no stats row: the full numbers live in All results (Summary).
- **One action row:**
  - Back (hidden on the first story);
  - optional story action: Share (Secondary, poster), Show days (Tertiary, consistency), All results (Tertiary, last story);
  - Next (Primary). On the last story the CTA takes Next's place.
- **Sizes:** L in portrait (touch), M in landscape (Web / desktop modal). Header icons: Ghost M 40.
- **Icons:** from the DS set, `src/player/dsIcons.ts` is generated by `scripts/ds-icons.py`.
- **E2E checks:**
  - no legacy classes;
  - button heights by platform;
  - a single action row aligned with the copy column;
  - button text contrast ≥ 4.5.
- Demos have been re-recorded.
