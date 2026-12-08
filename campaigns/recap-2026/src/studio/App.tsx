import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildInsight, type SceneId } from '../engine/personalization';
import { SCENE_DEFS } from '../engine/narrative';
import { CONCEPTS, CONCEPT_LIST } from '../creative/concepts';
import type { CreativeEngine, Quality } from '../creative/engine';
import { Player, playableScenes, lookFor } from '../player/Player';
import { Dashboard, Landing, readEntryState, type EntryState } from '../player/Entry';
import { loadState, saveState, presetForScene, type StudioPreset } from './config';
import { DataPanel, DocsPanel, LayoutPanel, MotionPanel, PresetPanel, ShaderPanel, StoryPanel, ThreeDPanel } from './Panels';
import { MARK_SVG } from '../creative/logo';
import { setLocale, type Locale } from '../engine/narrative';

const DEVICES = { iphone: { w: 393, h: 852, label: 'iOS · 393×852' }, android: { w: 412, h: 915, label: 'Android · 412×915' }, desktop: { w: 1440, h: 900, label: 'Desktop · 1440×900' }, fit: { w: 0, h: 0, label: 'Actual viewport (fit)' } } as const;
type Device = keyof typeof DEVICES;
const TABS = ['Story', '3D', 'Shader', 'Motion', 'Layout', 'Data', 'Presets', 'Docs'] as const;
type Tab = typeof TABS[number];

function useHashRoute() {
  const [h, setH] = useState(() => location.hash.replace('#', ''));
  useEffect(() => { const f = () => setH(location.hash.replace('#', '')); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return [h, (v: string) => { location.hash = v; setH(v); }] as const;
}

export function App() {
  // QA deep links (prototype only): ?preset=builtin-film|builtin-digital… · ?archetype=explorer|builder|keeper|optimizer|titan · ?persona=<fixture key>
  const init = useMemo(() => {
    const st = loadState(); const q = new URLSearchParams(location.search);
    const pid = q.get('preset'); const arch = q.get('archetype'); const persona = q.get('persona');
    const activeId = pid && st.presets.some(p => p.id === pid) ? pid : st.activeId;
    const presets = arch || persona ? st.presets.map(p => (p.id === activeId ? { ...p, data: { ...p.data, ...(persona ? { personaId: persona } : {}), ...(arch ? { archetype_v1_override: arch as any } : {}) } } : p)) : st.presets;
    return { presets, activeId };
  }, []);
  const [presets, setPresets] = useState<StudioPreset[]>(init.presets);
  const [activeId, setActiveId] = useState(init.activeId);
  const [compareId, setCompareId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('Story');
  const [device, setDevice] = useState<Device>('iphone');
  const [quality, setQuality] = useState<Quality>('auto');
  const [index, setIndex] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [saved, setSaved] = useState('');
  const [route, setRoute] = useHashRoute();
  const [landingPoster, setLandingPoster] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const [locale, setLoc] = useState<Locale>('en');
  setLocale(locale);
  const engRef = useRef<CreativeEngine | null>(null);

  const preset = presets.find(p => p.id === activeId) ?? presets[0];
  const update = useCallback((fn: (p: StudioPreset) => StudioPreset) => setPresets(ps => ps.map(p => (p.id === preset.id ? fn(p) : p))), [preset.id]);
  const insight = useMemo(() => buildInsight(preset.data), [JSON.stringify(preset.data)]);
  const scenes = useMemo(() => playableScenes(preset, insight), [preset, insight]);
  const sceneId: SceneId = scenes[Math.min(index, scenes.length - 1)] ?? 'genesis';
  const conceptId = presetForScene(preset, sceneId === 'onboarding' ? 'genesis' : sceneId);
  const comparePreset = presets.find(p => p.id === compareId) ?? null;
  const compareInsight = useMemo(() => comparePreset ? buildInsight(comparePreset.data) : null, [comparePreset && JSON.stringify(comparePreset.data)]);

  useEffect(() => { const t = setInterval(() => setFps(engRef.current?.stats.fps ?? 0), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (index > scenes.length - 1) setIndex(Math.max(0, scenes.length - 1)); }, [scenes.length]);
  // autosave (local, this browser only)
  useEffect(() => { const t = setTimeout(() => saveState(presets, activeId), 600); return () => clearTimeout(t); }, [presets, activeId]);
  const save = () => setSaved(saveState(presets, activeId) ? `Saved locally · ${new Date().toLocaleTimeString()}` : 'Storage unavailable here — use Export JSON');

  // ----- user mode (fullscreen, no editor)
  const [entry, setEntry] = useState<EntryState>(() => readEntryState(insight.recap.recap_id));
  const [userPlaying, setUserPlaying] = useState(false);
  const [userIndex, setUserIndex] = useState(0);
  if (route === 'play') {
    return (
      <div className="usermode">
        {userPlaying ? (
          <Player preset={preset} insight={insight} mode="user" index={userIndex} onIndex={setUserIndex} quality={quality}
            onExit={st => { setUserPlaying(false); setEntry(st); }} onLanding={img => { setLandingPoster(img); setRoute('landing'); }} />
        ) : (
          <div className="usermode__dash">
            <Dashboard insight={insight} state={entry} setState={setEntry} onOpen={resume => { if (!resume) setUserIndex(0); else { try { setUserIndex(JSON.parse(localStorage.getItem('emcd-recap-progress') ?? '{}').index ?? 0); } catch { setUserIndex(0); } } setUserPlaying(true); }} />
            <button className="link usermode__back" onClick={() => setRoute('')}>← Back to studio</button>
          </div>
        )}
      </div>
    );
  }
  if (route === 'landing') return <Landing poster={landingPoster} onBack={() => setRoute('')} />;

  const panelProps = { preset, update, scene: sceneId, concept: conceptId, insight };
  const lastPhase = (() => { const ph = lookFor(preset, sceneId).concept.formations[sceneId] ?? [{ at: 0 }]; return ph[ph.length - 1].at + lookFor(preset, sceneId).params.motion.duration + 2; })();

  return (
    <div className="studio">
      <header className="bar">
        <span className="bar__logo" dangerouslySetInnerHTML={{ __html: MARK_SVG }} />
        <div className="bar__title"><b>Mining 2026 · Creative Concept Studio</b><small>Prototype · mock data · web simulation</small></div>
        <div className="bar__ctl">
          <label className="sr" htmlFor="dev">Viewport</label>
          <select id="dev" value={device} onChange={e => setDevice(e.target.value as Device)}>{(Object.keys(DEVICES) as Device[]).map(d => <option key={d} value={d}>{DEVICES[d].label}</option>)}</select>
          <label className="sr" htmlFor="q">Quality</label>
          <select id="q" value={quality} onChange={e => setQuality(e.target.value as Quality)}><option value="auto">Quality: auto (adaptive DPR)</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low (no bloom)</option></select>
          <label className="sr" htmlFor="loc">Language</label>
          <select id="loc" value={locale} onChange={e => setLoc(e.target.value as Locale)}><option value="en">EN</option><option value="ru">RU</option></select>
          <button className={`btn ${compareId ? 'is-on' : ''}`} onClick={() => setCompareId(compareId ? null : presets.find(p => p.id !== activeId)!.id)} aria-pressed={!!compareId}>Compare</button>
          <button className="btn btn--primary" onClick={() => { setUserIndex(0); setRoute('play'); }}>User mode ▶</button>
          <span className="fps" aria-label="Frames per second">{fps} fps</span>
        </div>
      </header>

      <aside className="lib" aria-label="Concept library">
        <h2>Concepts</h2>
        <ul>{presets.map(p => {
          const c = CONCEPTS[p.base];
          const mixed = new Set(p.scenes.map(s => s.concept ?? p.base)).size > 1;
          return (
            <li key={p.id}>
              <button className={`libcard ${p.id === activeId ? 'is-on' : ''}`} onClick={() => setActiveId(p.id)} style={{ ['--c' as any]: c.ground.bg, ['--a' as any]: c.palette.accent, ['--i' as any]: c.ground.ink }}>
                <span className="libcard__sw" aria-hidden="true"><b>{mixed ? 'Mix' : c.letter}</b>{c.palette.levels.slice(1).map((x, i) => <i key={i} style={{ background: x }} />)}</span>
                <span className="libcard__txt"><b>{p.name}</b><small>{mixed ? 'Combined scenes' : c.emotion}{c.proposed ? ' · proposed' : ''}{p.builtin ? '' : ' · custom'}</small></span>
              </button>
            </li>
          );
        })}</ul>
        {compareId && (
          <div className="lib__cmp"><label htmlFor="cmp">Compare with</label>
            <select id="cmp" value={compareId} onChange={e => setCompareId(e.target.value)}>{presets.filter(p => p.id !== activeId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        )}
        <p className="lib__note">{CONCEPTS[preset.base].description}</p>
      </aside>

      <main className={`stage ${compareId ? 'stage--cmp' : ''}`} aria-label="Preview">
        <Frame device={device} label={preset.name}>
          <Player key={preset.id + locale} preset={preset} insight={insight} mode="studio" index={index} onIndex={setIndex} scrub={scrub} paused={paused} quality={quality}
            onEngine={e => (engRef.current = e)} onLanding={img => { setLandingPoster(img); setRoute('landing'); }} onPreset={p => update(() => p)} />
        </Frame>
        {comparePreset && compareInsight && (
          <Frame device={device} label={comparePreset.name}>
            <Player key={'cmp-' + comparePreset.id} preset={comparePreset} insight={compareInsight} mode="studio" index={index} onIndex={setIndex} scrub={scrub} paused={paused} quality={quality === 'auto' ? 'medium' : quality} />
          </Frame>
        )}
      </main>

      <section className="timeline" aria-label="Scene timeline">
        <div className="timeline__ctl">
          <button className="icon" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play' : 'Pause'}>{paused ? '▶' : '❚❚'}</button>
          <button className="icon" onClick={() => { setIndex(0); setScrub(null); }} aria-label="Replay from start">↺</button>
          <label className="scrub"><span>Scrub {SCENE_DEFS[sceneId].title}</span>
            <input type="range" min={0} max={lastPhase} step={0.01} value={scrub ?? Math.min(lastPhase, engRef.current?.sceneTime ?? 0)} onChange={e => setScrub(Number(e.target.value))} aria-label="Scene time" /></label>
          {scrub != null && <button className="chip" onClick={() => setScrub(null)}>Live</button>}
        </div>
        <ol className="tl" onDragOver={e => e.preventDefault()}>
          {preset.scenes.map((s, i) => {
            const avail = insight.stories.includes(s.id) && s.enabled;
            const pi = scenes.indexOf(s.id);
            const cid = s.concept ?? preset.base;
            return (
              <li key={s.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain', String(i))}
                onDrop={e => { const from = Number(e.dataTransfer.getData('text/plain')); if (Number.isNaN(from)) return; update(x => { const a = [...x.scenes]; const [m] = a.splice(from, 1); a.splice(i, 0, m); return { ...x, scenes: a }; }); }}
                className={`tl__item ${pi === index && avail ? 'is-on' : ''} ${avail ? '' : 'is-off'}`}>
                <button onClick={() => { if (pi >= 0) { setIndex(pi); setScrub(null); } }} title={avail ? 'Jump to scene' : 'Not shown for this dataset / disabled'}>
                  <i className="tl__c" style={{ background: CONCEPTS[cid].palette.levels[3], color: CONCEPTS[cid].ground.light ? '#000' : '#fff' }}>{CONCEPTS[cid].letter}</i>
                  <span>{SCENE_DEFS[s.id].title}</span>
                </button>
                {SCENE_DEFS[s.id].optional && <input type="checkbox" checked={s.enabled} aria-label={`Include ${s.id}`} onChange={e => update(x => ({ ...x, scenes: x.scenes.map(y => (y.id === s.id ? { ...y, enabled: e.target.checked } : y)) }))} />}
              </li>
            );
          })}
        </ol>
      </section>

      <aside className="insp" aria-label="Inspector">
        <div className="tabs" role="tablist">{TABS.map(t => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        <div className="insp__body" role="tabpanel">
          {tab === 'Story' && <StoryPanel {...panelProps} onJump={id => { const i = scenes.indexOf(id); if (i >= 0) setIndex(i); }} />}
          {tab === '3D' && <ThreeDPanel {...panelProps} />}
          {tab === 'Shader' && <ShaderPanel {...panelProps} />}
          {tab === 'Motion' && <MotionPanel {...panelProps} />}
          {tab === 'Layout' && <LayoutPanel {...panelProps} />}
          {tab === 'Data' && <DataPanel {...panelProps} />}
          {tab === 'Presets' && <PresetPanel presets={presets} activeId={activeId} setActive={setActiveId} setPresets={setPresets} save={save} saved={saved} />}
          {tab === 'Docs' && <DocsPanel concept={conceptId} />}
        </div>
      </aside>
    </div>
  );
}

function Frame({ device, label, children }: { device: Device; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 400, h: 700 });
  useEffect(() => { const el = ref.current!; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, []);
  const D = DEVICES[device];
  const w = D.w || box.w, h = D.h || box.h;
  const s = D.w ? Math.min(1, (box.w - 8) / w, (box.h - 30) / h) : 1;
  return (
    <div className="frame" ref={ref}>
      <div className="frame__label">{label} · {D.w ? `${D.w}×${D.h} @${Math.round(s * 100)}%` : `${Math.round(box.w)}×${Math.round(box.h - 30)}`}</div>
      <div className="frame__box" style={{ width: w * s, height: (D.w ? h : h - 30) * s }}>
        <div className={`frame__dev frame__dev--${device}`} style={{ width: w, height: D.w ? h : h - 30, transform: `scale(${s})` }}>{children}</div>
      </div>
    </div>
  );
}
export { CONCEPT_LIST };
