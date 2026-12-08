// Fullscreen story player — one persistent canvas + accessible DOM layer.
// User controls pacing (no financial data under a timer); autoplay only for the short intro.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CreativeEngine, type Quality } from '../creative/engine';
import { RenderStage } from '../creative/renderStage';
import { FilmStage } from '../creative/filmStage';
import { MotionStage } from '../motion/stage';
import { DIGITAL_SCENES, type SceneKey } from '../motion/types';
import { ARCHETYPES_V1 } from '../engine/archetypeV1';
import { CoinWorld } from '../creative/coinWorld';
import { CONCEPTS, type ConceptParams } from '../creative/concepts';
import type { Insight, SceneId } from '../engine/personalization';
import { ARCHETYPES } from '../engine/personalization';
import { SCENE_DEFS, track } from '../engine/narrative';
import { presetForScene, type StudioPreset } from '../studio/config';
import { SceneView } from './SceneView';
import { ShareSheet } from './Share';
import { Summary } from './Summary';
import { MARK_SVG } from '../creative/logo';
import { DS_ICON } from './dsIcons';
import { shareFields } from '../engine/share';
import { sceneContent } from '../engine/narrative';

export interface PlayerHandle { engine: CreativeEngine | null }
export interface PlayerProps {
  preset: StudioPreset; insight: Insight; mode: 'studio' | 'user';
  index?: number; onIndex?: (i: number) => void; scrub?: number | null; paused?: boolean; quality?: Quality;
  onExit?: (state: 'completed' | 'in_progress') => void; onEngine?: (e: CreativeEngine | null) => void; onLanding?: (posterUrl: string) => void;
  onPreset?: (p: StudioPreset) => void;
}

export function playableScenes(preset: StudioPreset, ins: Insight): SceneId[] {
  if (ins.lifecycle === 'never_mined' || ins.lifecycle === 'prior_only') return ins.stories;
  return preset.scenes.filter(s => s.enabled && ins.stories.includes(s.id)).map(s => s.id);
}

export function lookFor(preset: StudioPreset, id: SceneId) {
  const cid = presetForScene(preset, id === 'onboarding' ? 'genesis' : id);
  const concept = CONCEPTS[cid];
  const sc = preset.scenes.find(s => s.id === id);
  const params: ConceptParams = preset.params[cid];
  const merged = sc?.transition ? { ...params, motion: { ...params.motion, transition: sc.transition } } : params;
  return { concept, params: merged, sc };
}

export function Player(props: PlayerProps) {
  const { preset, insight } = props;
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const eng = useRef<CreativeEngine | null>(null);
  const stageHost = useRef<HTMLDivElement>(null);
  const stage = useRef<RenderStage | null>(null);
  const film = useRef<FilmStage | null>(null);
  const motion = useRef<MotionStage | null>(null);
  const world = useRef<CoinWorld | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const scenes = useMemo(() => playableScenes(preset, insight), [preset, insight]);
  const [own, setOwn] = useState(0);
  const index = Math.min(props.index ?? own, scenes.length - 1);
  const setIndex = useCallback((i: number) => { const n = Math.max(0, Math.min(scenes.length - 1, i)); props.onIndex ? props.onIndex(n) : setOwn(n); }, [scenes.length, props.onIndex]);
  const id = scenes[index] ?? 'genesis';
  const look = lookFor(preset, id);
  const [paused, setPaused] = useState(false);
  const [skip, setSkip] = useState(0);
  const [cal3d, setCal3d] = useState<boolean | null>(null);
  const [share, setShare] = useState(false);
  const [summary, setSummary] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [flat, setFlat] = useState(false);
  const reduced = look.params.motion.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isPaused = props.paused ?? paused;

  // engine lifecycle
  useEffect(() => {
    let e: CreativeEngine | null = null;
    try {
      const c = document.createElement('canvas');
      if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('WebGL unavailable');
      e = new CreativeEngine(host.current!, props.quality ?? 'auto');
      e.onFallback = r => setFallback(r);
      eng.current = e; props.onEngine?.(e); (window as any).__recapEngine = e;
    } catch (err) { setFallback(String((err as Error).message || err)); }
    return () => { e?.dispose(); eng.current = null; props.onEngine?.(null); };
  }, []);
  useEffect(() => { eng.current?.setQuality(props.quality ?? 'auto'); }, [props.quality]);

  // data → engine
  useEffect(() => { eng.current?.setInsight(insight); eng.current && (eng.current as any).sceneId !== null && eng.current.show(id, phasesFor(), { instant: true }); }, [insight]);
  // look → engine (live, no rebuild)
  useEffect(() => { eng.current?.setLook({ concept: look.concept, params: look.params }); });
  // safe area: copy occupies the bottom / top part of the frame
  useEffect(() => {
    const L = look.params.layout;
    const s = id === 'poster' ? { top: 0.16, bottom: 0.38 } : id === 'next' || id === 'onboarding' ? { top: 0, bottom: 0.42 } : L.placement === 'top' ? { top: 0.4, bottom: 0.04 } : L.placement === 'split' ? { top: 0.16, bottom: 0.3 } : { top: 0.06, bottom: 0.44 };
    eng.current?.setSafeArea(s.top, s.bottom);
  });

  function phasesFor() {
    let ph = look.concept.formations[id] ?? [{ f: 'cloud' as const, at: 0 }];
    if (id === 'consistency' && cal3d !== null) ph = [{ f: cal3d ? 'landscape' : 'calendar', at: 0 }];
    if (id === 'poster' && preset.share.composition === 'fingerprint') ph = [{ f: 'fingerprint', at: 0 }];
    if (id === 'poster' && preset.share.composition === 'calendar') ph = [{ f: 'landscape', at: 0 }];
    return ph;
  }
  // scene change → engine
  useEffect(() => {
    const e = eng.current; if (!e) return;
    e.setPublicMode(id === 'poster' && preset.share.variant === 'public');
    e.setHeroText(heroTextFor(id, insight));
    e.show(id, phasesFor());
    track('recap_story_viewed', { story_id: id, index, recap_id: insight.recap.recap_id, user_segment: insight.lifecycle, archetype: insight.recap.archetype?.id ?? 'none', platform: 'web-prototype' });
  }, [id, index, cal3d, insight.recap.recap_id, preset.share.composition, preset.share.variant, look.concept.id]);
  useEffect(() => { setCal3d(null); setSkip(0); setFlat(false); }, [id]);
  useEffect(() => { eng.current?.setPaused(isPaused); }, [isPaused]);
  useEffect(() => { eng.current?.scrub(props.scrub ?? null); }, [props.scrub]);
  useEffect(() => { if (props.mode === 'user') { track('recap_started', { recap_id: insight.recap.recap_id, entry_point: 'dashboard' }); } }, []);

  // autoplay short reveals only (genesis)
  useEffect(() => {
    const def = SCENE_DEFS[id];
    if (!def.autoplay || !look.params.motion.autoplay || isPaused || props.scrub != null || share || summary) return;
    const t = setTimeout(() => setIndex(index + 1), (def.autoplay * 1000) / look.params.motion.speed);
    return () => clearTimeout(t);
  }, [id, index, isPaused, props.scrub, share, summary, look.params.motion.autoplay, look.params.motion.speed]);

  // persist progress (user mode)
  useEffect(() => {
    if (props.mode !== 'user') return;
    try { localStorage.setItem('emcd-recap-progress', JSON.stringify({ recap: insight.recap.recap_id, index, status: index >= scenes.length - 1 ? 'completed' : 'in_progress' })); } catch { /* ignore */ }
    if (index >= scenes.length - 1) track('recap_completed', { recap_id: insight.recap.recap_id, stories: scenes.length });
  }, [index]);

  // one navigation per 300 ms: rapid taps (or swipe + synthetic click) must not double-advance
  const lastNav = useRef(0);
  const nav = (d: number) => { const t = performance.now(); if (t - lastNav.current < 300) return; lastNav.current = t; setIndex(index + d); };
  const next = () => { if (index < scenes.length - 1) nav(1); };
  const prev = () => { if (index > 0) nav(-1); };
  const skipAnim = () => {
    const ph = phasesFor(); const end = ph[ph.length - 1].at + look.params.motion.duration + 0.5;
    if (eng.current) (eng.current as any).t = Math.max(eng.current.sceneTime, end);
    setSkip(s => s + 1); track('recap_story_skipped', { story_id: id, index });
  };
  // one action row (docs/LESSONS.md#l-063): Back · the story's own action · Next (the CTA replaces Next on the last story)
  const last = index === scenes.length - 1; const cta = insight.recap.primary_cta;
  const onCta = () => { track('recap_cta_clicked', { cta_type: cta?.type ?? 'none', user_segment: insight.lifecycle }); setToast(`MOCK destination → ${cta?.destination}`); };
  const action: { label: string; type: 'secondary' | 'tertiary'; on: () => void; expanded?: boolean } | null =
    id === 'poster' ? { label: 'Share my recap', type: 'secondary', on: () => { setShare(true); track('recap_share_previewed', { story_id: id }); } }
    : id === 'consistency' && insight.d.algos[insight.d.primary] ? { label: flat ? 'Hide days' : 'Show days', type: 'tertiary', on: () => setFlat(f => !f), expanded: flat }
    : last && insight.lifecycle !== 'never_mined' ? { label: 'All results', type: 'tertiary', on: () => setSummary(true) }
    : null;
  const exit = () => { track('recap_closed', { story_id: id, index }); props.onExit?.(index >= scenes.length - 1 ? 'completed' : 'in_progress'); };
  const onKey = (e: React.KeyboardEvent) => {
    if (share || summary) return;
    if (e.key === 'ArrowRight') { next(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { prev(); e.preventDefault(); }
    else if (e.key === ' ') { setPaused(p => !p); e.preventDefault(); } else if (e.key === 'Escape') exit();
  };
  // swipe (complements buttons)
  const touch = useRef<{ x: number; y: number } | null>(null);

  const L = look.params.layout, G = look.concept.ground;
  const ground = L.ground === 'concept' ? G : L.ground === 'light' ? { bg: '#f2f2f2', ink: '#0a0a0a', muted: 'rgba(10,10,10,.6)', light: true } : L.ground === 'violet' ? { bg: '#240e46', ink: '#fff', muted: 'rgba(255,255,255,.6)', light: false } : { bg: '#0a0a0a', ink: '#fff', muted: 'rgba(255,255,255,.56)', light: false };
  const style = {
    ['--bg' as any]: ground.bg, ['--ink' as any]: ground.ink, ['--muted' as any]: ground.muted, ['--accent' as any]: look.concept.palette.accent,
    ['--fs' as any]: L.fontScale, ['--fw' as any]: L.weight, ['--m' as any]: `${L.margin}px`, ['--sp' as any]: L.spacing, ['--tr' as any]: `${L.tracking}em`,
    ['--dur' as any]: reduced ? '0ms' : '640ms',
  };
  const fields = shareFields(insight, preset.share);
  const worldMode = look.params.three.backdrop === 'world';
  const filmMode = look.params.three.backdrop === 'film';
  const digitalMode = look.params.three.backdrop === 'digital';
  const videoMode = filmMode || digitalMode; // pre-rendered video: no per-scene animation to skip
  const renderMode = look.params.three.backdrop === 'render' || worldMode || videoMode;
  // Render stage (H — Cinematic): animated hero renders + designed cuts, its own WebGL context
  useEffect(() => {
    if (worldMode && !world.current && stageHost.current) { try { if (stage.current) { stage.current.dispose(); stage.current = null; } world.current = new CoinWorld(stageHost.current); world.current.setInsight(insight); world.current.show(id, true); (window as any).__world = world.current; } catch (e) { console.error('[Player] CoinWorld failed', e); world.current = null; } }
    if (!worldMode && world.current) { world.current.dispose(); world.current = null; }
    if (digitalMode && !motion.current && stageHost.current) { motion.current = new MotionStage(stageHost.current); motion.current.setContext(scenes.map(sceneKey), insight.archetypeV1.primary); motion.current.show(sceneKey(id)); }
    if (!digitalMode && motion.current) { motion.current.dispose(); motion.current = null; }
    if (filmMode && !film.current && stageHost.current) { film.current = new FilmStage(stageHost.current, renderFor); film.current.show(id, { instant: true }); }
    if (!filmMode && film.current) { film.current.dispose(); film.current = null; }
    if (renderMode && !worldMode && !videoMode && !stage.current && stageHost.current) { try { stage.current = new RenderStage(stageHost.current, renderFor); stage.current.show(id, { instant: true }); } catch { stage.current = null; } }
    if ((!renderMode || videoMode) && stage.current) { stage.current.dispose(); stage.current = null; }
    eng.current?.setActive(!(renderMode && look.params.three.particles <= 0.01));
  }, [renderMode, worldMode, filmMode, digitalMode, look.params.three.particles]);
  // the archetype is assigned once per recap; folders follow it (QA override included)
  useEffect(() => { motion.current?.setContext(scenes.map(sceneKey), insight.archetypeV1.primary); }, [insight, scenes]);
  useEffect(() => () => { motion.current?.dispose(); motion.current = null; film.current?.dispose(); film.current = null; stage.current?.dispose(); stage.current = null; world.current?.dispose(); world.current = null; }, []);
  useEffect(() => { world.current?.setInsight(insight); }, [insight]);
  useEffect(() => { motion.current?.show(sceneKey(id)); film.current?.show(id); world.current?.show(id); const t = look.params.motion.transition; stage.current?.show(id, { transition: (['zoom', 'light', 'liquid', 'blinds', 'fade', 'cut'].includes(t) ? t : 'auto') as any }); }, [id]);
  useEffect(() => { if (world.current) Object.assign(world.current.opts, { duration: look.params.motion.duration, speed: look.params.motion.speed, reduced, paused: isPaused, scrub: props.scrub ?? null });
    if (film.current) { film.current.setReduced(reduced); film.current.setPaused(isPaused); }
    if (motion.current) { motion.current.setReduced(reduced); motion.current.setPaused(isPaused); }
    if (stage.current) Object.assign(stage.current.opts, { duration: look.params.motion.duration, speed: look.params.motion.speed, glint: look.params.shader.glow, reduced, paused: isPaused, scrub: props.scrub ?? null, moveAmount: look.params.three.rotation }); });

  return (
    <div data-brand="emcd" data-theme={ground.light ? 'light' : 'dark'} className={`player ds ${ground.light ? 'is-light' : 'is-dark'} concept--${look.concept.id} ${reduced ? 'is-reduced' : ''}`} style={style} ref={root} tabIndex={0} onKeyDown={onKey}
      onTouchStart={e => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={e => { const t0 = touch.current; if (!t0) return; const dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next() : prev()); touch.current = null; }}
      aria-label="EMCD Mining 2026 recap">
      <div className="player__stage" ref={stageHost} hidden={!renderMode} />
      <div className={`player__canvas ${renderMode ? 'is-screen' : ''}`} ref={host} />
      {fallback && <div className="player__fallback" role="status"><span>Static mode — {fallback}</span></div>}
      <div className="player__progress" role="progressbar" aria-valuemin={1} aria-valuemax={scenes.length} aria-valuenow={index + 1} aria-label={`Story ${index + 1} of ${scenes.length}`}>
        {scenes.map((s, i) => <button key={s + i} className={`seg ${i < index ? 'is-done' : i === index ? 'is-on' : ''}`} onClick={() => setIndex(i)} aria-label={`Go to ${SCENE_DEFS[s].title}`}><i /></button>)}
      </div>
      <div className="player__top">
        <span className="player__mark" dangerouslySetInnerHTML={{ __html: MARK_SVG }} />
        <span className="player__title">{insight.d.isSimulation ? 'Mining 2026 · simulation' : 'Mining 2026'}</span>
        <button className="emcd-btn emcd-btn--ghost emcd-icon-btn" onClick={() => setPaused(p => !p)} aria-label={isPaused ? 'Play' : 'Pause'} dangerouslySetInnerHTML={{ __html: isPaused ? DS_ICON.play : DS_ICON.pause }} />
        {!videoMode && <button className="emcd-btn emcd-btn--ghost emcd-icon-btn" onClick={skipAnim} aria-label="Skip animation" dangerouslySetInnerHTML={{ __html: DS_ICON.skipForward }} />}
        {props.mode === 'user' && <button className="emcd-btn emcd-btn--ghost emcd-icon-btn" onClick={exit} aria-label="Close and save progress" dangerouslySetInnerHTML={{ __html: DS_ICON.close }} />}
      </div>
      <button className="tap tap--prev" onClick={prev} aria-label="Previous story" disabled={index === 0} />
      <button className="tap tap--next" onClick={next} aria-label="Next story" disabled={index === scenes.length - 1} />
      <SceneView id={id} k={`${id}-${index}-${insight.recap.recap_id}`} insight={insight} concept={look.concept} layout={L} reduced={reduced} skip={skip > 0}
        override={digitalMode && id === 'dna' && insight.archetypeV1.primary ? { headline: ARCHETYPES_V1[insight.archetypeV1.primary].name, body: ARCHETYPES_V1[insight.archetypeV1.primary].line } : look.sc ? { headline: look.sc.headline, body: look.sc.body } : undefined}
        calendar3d={cal3d ?? false} onToggle3d={() => setCal3d(v => !(v ?? (eng.current?.sceneTime ?? 0) > 4.2))}
        onShare={() => { setShare(true); track('recap_share_previewed', { story_id: id }); }} onSummary={() => setSummary(true)}
        onReplay={() => setIndex(0)} onDone={exit}
        onCta={onCta} flat={flat}
        posterSlot={<PosterFrame insight={insight} fields={fields} />} renderMode={renderMode} />
      <nav className="player__nav" aria-label="Story navigation">
        <button className="navbtn navbtn--back emcd-btn emcd-btn--tertiary emcd-btn--l" onClick={prev} hidden={index === 0} aria-label="Back">
          <span className="navbtn__icon" dangerouslySetInnerHTML={{ __html: DS_ICON.chevronLeft }} /><span className="navbtn__label">Back</span>
        </button>
        {action && <button className={`navbtn navbtn--action emcd-btn emcd-btn--${action.type} emcd-btn--l`} onClick={action.on} aria-expanded={action.expanded}>{action.label}</button>}
        {last && cta
          ? <button className="navbtn navbtn--cta emcd-btn emcd-btn--primary emcd-btn--l" onClick={onCta} title={cta.destination}>{cta.label}</button>
          : <button className="navbtn navbtn--next emcd-btn emcd-btn--primary emcd-btn--l" onClick={next} hidden={last}><span>Next</span><span className="navbtn__icon" dangerouslySetInnerHTML={{ __html: DS_ICON.arrowRight }} /></button>}
      </nav>
      {share && <ShareSheet preset={preset} insight={insight} engine={eng.current} stage={(motion.current ?? film.current ?? world.current ?? stage.current) as any} onClose={() => setShare(false)} onLanding={props.onLanding} onPreset={props.onPreset} />}
      {summary && <Summary insight={insight} preset={preset} onClose={() => setSummary(false)} />}
      {toast && <div className="toast" role="status" onAnimationEnd={() => setToast(null)}>{toast}</div>}
    </div>
  );
}

function PosterFrame({ insight, fields }: { insight: Insight; fields: ReturnType<typeof shareFields> }) {
  return (
    <div className="poster" aria-label="Personal poster preview">
      <div className="poster__head"><span>EMCD</span><span>{fields.dates === '2026' ? 'Mining · 2026' : fields.dates}</span></div>
      <div className="poster__year" aria-hidden="true">2026</div>
      <div className="poster__foot">
        {fields.archetype && <div className="poster__arch"><small>Mining DNA</small><b>{fields.archetype}</b>{insight.recap.archetype?.override && <em>Design override</em>}</div>}
        <dl className="poster__ach">{fields.achievements.slice(0, 4).map(a => <div key={a.id}><dd><span className="num">{a.value}</span><small>{a.unit === '%' ? '%' : ' ' + a.unit}</small></dd><dt>{a.label}</dt></div>)}</dl>
        <p className="poster__tag">Every hash leaves a mark.</p>
      </div>
    </div>
  );
}
export { ARCHETYPES };

/** Narrative scene → digital storyboard scene (onboarding opens on genesis). */
export const sceneKey = (id: SceneId): SceneKey => (id === 'onboarding' ? 'genesis' : (DIGITAL_SCENES as readonly string[]).includes(id) ? (id as SceneKey) : 'genesis');

/** The single number a Monument scene casts in metal (brand glyph subset only). */
export function heroTextFor(id: SceneId, ins: Insight): string {
  if (id === 'genesis' || id === 'onboarding' || id === 'poster' || id === 'dna') return '2026';
  if (id === 'next') return '2027';
  const h = sceneContent(id, ins).hero;
  if (!h) return '2026';
  const v = h.value + (h.unit === '%' ? '%' : '');
  return v.replace(/[^0-9%+\-.,]/g, '').slice(0, 9) || '2026';
}

/** Per-scene hero renders (gpt-image, EMCD render language) — stand-ins for Blender renders of the team's .blend sources. */
export const RENDERS: Record<string, string> = { genesis: 'genesis', onboarding: 'genesis', journey: 'journey', rewards: 'rewards', scale: 'scale', consistency: 'consistency', best: 'best', dna: 'dna', poster: 'poster', next: 'next', fleet: 'scale', network: 'dna', efficiency: 'consistency' };
export const renderFor = (id: string) => `renders/${RENDERS[id] ?? 'genesis'}.jpg`;

