# EMCD Mining — motion handoff v2
Status: 19/20 generated clips; poster__next.mp4 pending (job ab567d5a-fe4c-4851-9a34-e44f055f11a2). User accepted v2 pilot approximately; no final art QA. Original generated sources: 1440x1440, 24 fps, silent. Reduced-resolution storyboard crops were used as generation references, not original high-resolution masters.
## Integration
Project: ~/Projects/recap-3d/work/emcd-design-tokens/campaigns/recap-2026
Existing code: src/creative/filmStage.ts; FILM_ORDER = genesis, journey, rewards, scale, consistency, best, efficiency, dna, poster, next.
Copy originals-24fps/*.mp4 into a NEW public/film-v2/ directory, preserve existing public/film assets. Configure the FilmStage base to film-v2/ explicitly. Do not silently overwrite current production files.
genesis_reveal.mp4 = initial appearance, ~3s, play once then genesis.mp4.
<scene>.mp4 = ~5s hold loop, repeat indefinitely until user or timer advances.
<from>__<to>.mp4 = ~5s forward transition, simultaneously reveals the next scene; when ended, start next loop at t=0. No extra reveal required on adjacent forward navigation.
Poster->Next is pending; use existing graceful fallback only until that clip is present.
For reverse: create actual reversed transition assets named <to>__<from>.mp4, or use existing short crossfade fallback. For nonadjacent personalized navigation use existing fallback; map fleet/network to best and onboarding to genesis as existing code. Do not play misleading adjacent transitions for skipped scenes. On interrupted playback cancel stale event handlers; do not let rapid taps double-advance. Keep current frame until next media can play. Existing FilmStage.show() currently skips first reveal, uses object-fit:cover and assumes all reverse files exist; update deliberately.
## Responsive
The square visual is separate from data/UI. Desktop modal: right-side dedicated art region, left copy; mobile web/app: art above copy. Preserve geometry via contain/controlled framing, dark matching background. Test actual modal size, 393x852, 412x915, 1440x900 and long localized text. Brand/logo from existing src/creative/logo.ts, never generated marks. Do not bake metrics or logos into videos.
## FPS and performance
Original 24 fps is model output, not UI animation rate. 60 fps derivatives are NOT included. If required, use motion-compensated interpolation, e.g. FFmpeg minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1 (compute-heavy, run off the user's Mac if possible); never merely duplicate frames. Validate warped metal edges, seams, endpoints, duration, fast seek, memory and file size before adopting. Keep originals as fallback. Export web/mobile H.264 yuv420p faststart, no audio; use reduced motion stills. Preload only current/next clip, not all 20. All artwork is a motion candidate, not final high-res production art.

