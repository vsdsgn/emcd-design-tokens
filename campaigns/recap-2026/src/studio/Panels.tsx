import { useEffect, useRef, useState } from 'react';
import { CONCEPTS, CONCEPT_LIST, BRAND, type ConceptId, type ConceptParams } from '../creative/concepts';
import { ARCHETYPES, THRESHOLDS, type Insight, type SceneId } from '../engine/personalization';
import { SCENE_DEFS, analyticsLog, onTrack } from '../engine/narrative';
import { MOTION_SPEC } from '../engine/motion';
import { V3_PERSONAS } from '../data/contract';
import { fmtHash, fmtNum } from '../data/derive';
import { ARCHETYPE_MOTION } from '../creative/sculptures';
import { FONT_IS_BRAND } from '../creative/brandkit';
import { Color, Group, Select, Slider, Text, Toggle } from './controls';
import { builtinPresets, makePreset, validatePreset, type StudioPreset } from './config';
import type { DataOverrides } from '../data/types';

export interface PanelProps { preset: StudioPreset; update: (fn: (p: StudioPreset) => StudioPreset) => void; scene: SceneId; concept: ConceptId; insight: Insight }

const setParam = <K extends keyof ConceptParams>(p: PanelProps, group: K, patch: Partial<ConceptParams[K]>) =>
  p.update(x => ({ ...x, params: { ...x.params, [p.concept]: { ...x.params[p.concept], [group]: { ...x.params[p.concept][group], ...patch } } } }));

function EditingNote({ p }: { p: PanelProps }) {
  const c = CONCEPTS[p.concept];
  return <p className="editing">Editing <b>{c.letter} · {c.name}</b> — used by scene “{SCENE_DEFS[p.scene].title}”. <button className="link" onClick={() => p.update(x => ({ ...x, params: { ...x.params, [p.concept]: JSON.parse(JSON.stringify(c.defaults)) } }))}>Reset concept</button></p>;
}

export function StoryPanel(p: PanelProps & { onJump: (id: SceneId) => void }) {
  const sc = p.preset.scenes.find(s => s.id === p.scene);
  const setScene = (patch: Partial<NonNullable<typeof sc>>) => p.update(x => ({ ...x, scenes: x.scenes.map(s => (s.id === p.scene ? { ...s, ...patch } : s)) }));
  const def = SCENE_DEFS[p.scene];
  return (
    <div className="panel">
      <Group title="Base direction" note="Every scene uses the base concept unless overridden below — combine scenes from different concepts.">
        <Select label="Base concept" value={p.preset.base} options={CONCEPT_LIST.map(c => [c, `${CONCEPTS[c].letter} · ${CONCEPTS[c].name}`] as [ConceptId, string])} onChange={v => p.update(x => ({ ...x, base: v }))} />
      </Group>
      {sc && (
        <Group title={`Scene · ${def.title}`} note={`Emotion: ${def.emotion}. ${p.insight.stories.includes(p.scene) ? 'Available for this dataset.' : 'Skipped for this dataset (no reliable data).'}`}>
          {def.optional ? <Toggle label="Include scene (optional)" value={sc.enabled} onChange={v => setScene({ enabled: v })} /> : <p className="muted">Core scene — always shown when data allows.</p>}
          <Select label="Visual component (concept)" value={(sc.concept ?? 'base') as any} options={[['base', `Base (${CONCEPTS[p.preset.base].letter})`], ...CONCEPT_LIST.map(c => [c, `${CONCEPTS[c].letter} · ${CONCEPTS[c].name}`])] as any} onChange={(v: string) => setScene({ concept: v === 'base' ? null : (v as ConceptId) })} />
          <Select label="Transition into scene" value={(sc.transition ?? 'concept') as any} options={[['concept', 'Concept default'], 'auto', 'zoom', 'light', 'liquid', 'blinds', 'morph', 'sweep', 'burst', 'fade', 'cut'] as any} onChange={(v: string) => setScene({ transition: v === 'concept' ? null : (v as any) })} />
          <Text label="Headline override" value={sc.headline ?? ''} placeholder={def.headline} onChange={v => setScene({ headline: v || undefined })} />
          <Text label="Body override" value={sc.body ?? ''} placeholder={def.body ?? '(data-driven)'} onChange={v => setScene({ body: v || undefined })} multiline />
          <p className="muted">Formation sequence: {(CONCEPTS[p.concept].formations[p.scene] ?? []).map(f => `${f.f} @${f.at}s`).join(' → ')}</p>
        </Group>
      )}
      <Group title="Scene order" note="Drag in the timeline below, or use the arrows here.">
        <ol className="order">{p.preset.scenes.map((s, i) => (
          <li key={s.id} className={s.id === p.scene ? 'is-on' : ''}>
            <button className="link" onClick={() => p.onJump(s.id)}>{SCENE_DEFS[s.id].title}</button>
            <span className="order__btns">
              <button aria-label={`Move ${s.id} up`} disabled={i === 0} onClick={() => p.update(x => { const a = [...x.scenes]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return { ...x, scenes: a }; })}>↑</button>
              <button aria-label={`Move ${s.id} down`} disabled={i === p.preset.scenes.length - 1} onClick={() => p.update(x => { const a = [...x.scenes]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; return { ...x, scenes: a }; })}>↓</button>
            </span>
          </li>))}</ol>
      </Group>
    </div>
  );
}

export function ThreeDPanel(p: PanelProps) {
  const t = p.preset.params[p.concept].three, s = (v: Partial<typeof t>) => setParam(p, 'three', v);
  const arch = p.insight.recap.archetype?.id;
  return (
    <div className="panel">
      <EditingNote p={p} />
      <Group title="3D backdrop (EMCD render style)" note={`Procedural stand-ins in the language of EMCD renders: black anodised metal, knurling, chrome, warm glow. Numerals: ${FONT_IS_BRAND ? 'Roobert PRO glyphs' : 'Helvetiker fallback (brand font not built in)'}.`}>
        <Select label="Backdrop" value={t.backdrop} options={[['digital', 'Digital v1: archetype video theme (manifest)'], ['film', 'One Scene: Blender film (loops + camera flights)'], ['world', 'Coin World: one live 3D scene (EMCD coin model)'], ['render', 'Render per scene (stills)'], ['farm', 'Mining hall — rows of ASICs'], ['studio', 'Studio — cyclorama + plinth'], ['vault', 'Vault — black coin stacks'], ['void', 'Void — black floor only'], ['none', 'None (shader field only)']]} onChange={v => s({ backdrop: v })} />
        <Slider label="Backdrop depth (fog distance)" value={t.backdropDepth} min={0.2} max={2.5} onChange={v => s({ backdropDepth: v })} />
        <Select label="Machine glow" value={t.glow} options={[['amber', 'Amber (ASIC render)'], ['violet', 'Violet 500'], ['lime', 'Lime (super-accent)']]} onChange={v => s({ glow: v })} />
      </Group>
      {t.backdrop === 'render' && (
        <Group title="Render stage" note="Animates the renders themselves: a camera move per shot, a specular glint over the metal; cuts are set in Motion → Transition (Auto = a designed cut per scene pair).">
          <Slider label="Camera move amount" value={t.rotation} min={0} max={2} onChange={v => s({ rotation: v })} />
          <Slider label="Specular glint" value={p.preset.params[p.concept].shader.glow} min={0} max={1.5} onChange={v => setParam(p, 'shader', { glow: v })} />
        </Group>
      )}
      <Group title="Layers" note="Opacity of each matter layer in this concept.">
        <Slider label="Particles" value={t.particles} min={0} max={1} onChange={v => s({ particles: v })} />
        <Slider label="Day modules" value={t.modules} min={0} max={1} onChange={v => s({ modules: v })} />
        <Slider label="Sculpture" value={t.sculpture} min={0} max={1} onChange={v => s({ sculpture: v })} />
        <Slider label="Particle density (per day)" value={t.particleDensity} min={4} max={48} step={4} onChange={v => s({ particleDensity: v })} hint="365 × N particles" />
      </Group>
      {t.sculpture > 0 && (
        <Group title="Sculpture · geometry & material" note={`Data-assigned: ${arch ? ARCHETYPES[arch].name : 'My Mining Journey'}. Motion: ${ARCHETYPE_MOTION[t.sculptForm === 'medal' ? 'medal' : t.sculptGeometry === 'auto' ? (arch ?? 'journey') : t.sculptGeometry]}`}>
          <Select label="Form" value={t.sculptForm} options={[['sculpture', 'Sculpture'], ['medal', 'Medallion (Mint)']]} onChange={v => s({ sculptForm: v })} />
          <Select label="Geometry" value={t.sculptGeometry} options={[['auto', 'Auto (from data)'], ...Object.keys(ARCHETYPES).map(k => [k, `${ARCHETYPES[k as keyof typeof ARCHETYPES].name} (preview)`]), ['journey', 'My Mining Journey (neutral)']] as any} onChange={v => s({ sculptGeometry: v as any })} />
          <Select label="Material" value={t.material} options={[['anodised', 'Anodised black metal'], ['silver', 'Brushed silver'], ['glass', 'Clear glass'], ['violet-glass', 'Violet glass'], ['ceramic', 'Matte ceramic']]} onChange={v => s({ material: v })} />
          <Color label="Base colour" value={t.color} onChange={v => s({ color: v })} swatches={[BRAND.N[800], '#d8d8dc', BRAND.V[300], BRAND.V[500], '#ffffff']} />
          <Color label="Accent colour" value={t.accentColor} onChange={v => s({ accentColor: v })} swatches={[BRAND.V[500], BRAND.lime, BRAND.V[300]]} />
          <Slider label="Roughness" value={t.roughness} min={0} max={1} onChange={v => s({ roughness: v })} />
          <Slider label="Metalness" value={t.metalness} min={0} max={1} onChange={v => s({ metalness: v })} />
          <Slider label="Transparency (transmission)" value={t.transmission} min={0} max={1} onChange={v => s({ transmission: v })} />
          <Slider label="Emission" value={t.emission} min={0} max={1.5} onChange={v => s({ emission: v })} />
          <Slider label="Rotation speed" value={t.rotation} min={0} max={3} onChange={v => s({ rotation: v })} />
        </Group>
      )}
      {t.modules > 0 && (
        <Group title="Day modules">
          <Select label="Module shape" value={t.moduleShape} options={[['auto', 'Auto by scene (coins · plates · LEDs)'], ['box', 'Box'], ['rounded', 'Rounded'], ['cylinder', 'Cylinder'], ['coin', 'Knurled coin'], ['plate', 'Hashboard plate'], ['led', 'Status LED']]} onChange={v => s({ moduleShape: v })} />
        </Group>
      )}
      <Group title="Calendar & landscape">
        <Select label="Calendar layout" value={t.calendarLayout} options={[['auto', 'Auto (by viewport)'], ['year', 'Horizontal year'], ['halves', 'Compact — two halves'], ['months', '12 months']]} onChange={v => s({ calendarLayout: v })} />
        <Slider label="Depth (extrusion)" value={t.depth} min={0.2} max={2.5} onChange={v => s({ depth: v })} />
        <Slider label="Object scale" value={t.scale} min={0.5} max={1.6} onChange={v => s({ scale: v })} />
      </Group>
      <Group title="Light & shadow">
        <Slider label="Key light (hard)" value={t.keyLight} min={0} max={5} onChange={v => s({ keyLight: v })} />
        <Slider label="Rim light (violet)" value={t.rimLight} min={0} max={5} onChange={v => s({ rimLight: v })} />
        <Slider label="Environment" value={t.envLight} min={0} max={2} onChange={v => s({ envLight: v })} />
        <Slider label="Contact shadow" value={t.shadows} min={0} max={1} onChange={v => s({ shadows: v })} />
      </Group>
      <Group title="Camera">
        <Slider label="Angle (orbit)" value={t.cameraAngle} min={-90} max={90} step={1} unit="°" onChange={v => s({ cameraAngle: v })} />
        <Slider label="Tilt" value={t.cameraTilt} min={-30} max={45} step={1} unit="°" onChange={v => s({ cameraTilt: v })} />
        <Slider label="Field of view" value={t.fov} min={14} max={70} step={1} unit="°" onChange={v => s({ fov: v })} />
        <Slider label="Distance" value={t.distance} min={0.6} max={1.8} onChange={v => s({ distance: v })} />
      </Group>
    </div>
  );
}

export function ShaderPanel(p: PanelProps) {
  const t = p.preset.params[p.concept].shader, s = (v: Partial<typeof t>) => setParam(p, 'shader', v);
  return (
    <div className="panel">
      <EditingNote p={p} />
      <Group title="Background field shader">
        <Select label="Preset" value={t.preset} options={[['flow', 'Flow field (domain-warped fbm)'], ['void', 'Void + violet light spot'], ['grid', 'Hairline grid 21×37 (brand)'], ['aurora', 'Aurora curtains'], ['none', 'None (flat ground)']]} onChange={v => s({ preset: v })} />
        <Select label="Colour mapping" value={t.colorMap} options={[['violet', 'Violet / lime'], ['silver', 'Silver / violet'], ['lime', 'Lime / violet'], ['mono', 'Mono']]} onChange={v => s({ colorMap: v })} />
        <Slider label="Glow" value={t.glow} min={0} max={1.5} onChange={v => s({ glow: v })} hint="also drives bloom" />
        <Slider label="Distortion (domain warp)" value={t.distortion} min={0} max={1} onChange={v => s({ distortion: v })} />
        <Slider label="Frequency" value={t.frequency} min={0.05} max={1.5} onChange={v => s({ frequency: v })} />
        <Slider label="Amplitude" value={t.amplitude} min={0} max={1} onChange={v => s({ amplitude: v })} />
        <Slider label="Seed" value={t.seed} min={0} max={99} step={1} onChange={v => s({ seed: v })} />
      </Group>
      <Group title="Matter (particle) shader">
        <Select label="Particle shape" value={t.particleShape} options={[['glow', 'Soft glow'], ['square', 'Square cell'], ['ring', 'Ring']]} onChange={v => s({ particleShape: v })} />
        <Toggle label="Additive light (dark grounds)" value={t.additive} onChange={v => s({ additive: v })} />
        <Slider label="Particle size" value={t.particleSize} min={0.3} max={2.5} onChange={v => s({ particleSize: v })} />
        <Slider label="Noise" value={t.noise} min={0} max={1} onChange={v => s({ noise: v })} />
        <Slider label="Flow" value={t.flow} min={0} max={2} onChange={v => s({ flow: v })} />
        <Slider label="Speed" value={t.speed} min={0} max={2} onChange={v => s({ speed: v })} />
        <Slider label="Turbulence" value={t.turbulence} min={0} max={1} onChange={v => s({ turbulence: v })} />
      </Group>
    </div>
  );
}

export function MotionPanel(p: PanelProps) {
  const t = p.preset.params[p.concept].motion, s = (v: Partial<typeof t>) => setParam(p, 'motion', v);
  return (
    <div className="panel">
      <EditingNote p={p} />
      <Group title="Transitions" note="Scrub, play/pause and replay live in the timeline under the preview.">
        <Select label="Transition type" value={t.transition} options={[['auto', 'Auto — designed cut per scene pair (renders)'], ['zoom', 'Fly-through zoom (renders)'], ['light', 'Light seam (renders)'], ['liquid', 'Liquid metal (renders)'], ['blinds', 'Flipping plates (renders)'], ['morph', 'Morph'], ['sweep', 'Sweep (by date)'], ['burst', 'Burst'], ['fade', 'Fade'], ['cut', 'Cut']]} onChange={v => s({ transition: v })} />
        <Select label="Easing" value={t.easing} options={[['standard', 'DS standard (0.2,0,0,1)'], ['out', 'DS out (0,0,.58,1)'], ['inOut', 'In-out cubic'], ['expo', 'Expo out'], ['back', 'Back out'], ['linear', 'Linear']]} onChange={v => s({ easing: v })} />
        <Slider label="Duration" value={t.duration} min={0.3} max={5} unit="s" onChange={v => s({ duration: v })} />
        <Slider label="Delay" value={t.delay} min={0} max={2} unit="s" onChange={v => s({ delay: v })} />
        <Slider label="Stagger" value={t.stagger} min={0} max={0.9} onChange={v => s({ stagger: v })} />
        <Slider label="Global speed" value={t.speed} min={0.25} max={2} onChange={v => s({ speed: v })} />
      </Group>
      <Group title="Camera choreography">
        <Select label="Choreography" value={t.choreography} options={[['orbit', 'Slow orbit'], ['dolly', 'Dolly-in'], ['drift', 'Handheld drift'], ['static', 'Static']]} onChange={v => s({ choreography: v })} />
      </Group>
      <Group title="Playback & accessibility">
        <Toggle label="Autoplay short reveals (intro only)" value={t.autoplay} onChange={v => s({ autoplay: v })} />
        <Toggle label="Reduced motion (preview)" value={t.reducedMotion} onChange={v => s({ reducedMotion: v })} hint="Also follows the OS setting" />
      </Group>
      <Group title="Motion spec">
        <div className="scroll"><table className="spec"><thead><tr><th>Effect</th><th>Trigger</th><th>Duration</th><th>Easing</th><th>Interrupt</th><th>Fallback</th></tr></thead>
          <tbody>{MOTION_SPEC.map(m => <tr key={m.effect}><td>{m.effect}</td><td>{m.trigger}</td><td>{m.duration}</td><td>{m.easing}</td><td>{m.interrupt}</td><td>{m.fallback}</td></tr>)}</tbody></table></div>
      </Group>
    </div>
  );
}

export function LayoutPanel(p: PanelProps) {
  const t = p.preset.params[p.concept].layout, s = (v: Partial<typeof t>) => setParam(p, 'layout', v);
  return (
    <div className="panel">
      <EditingNote p={p} />
      <Group title="Typography" note="Roobert PRO (brand, licensed) when available; Inter fallback.">
        <Slider label="Font size" value={t.fontScale} min={0.7} max={1.5} onChange={v => s({ fontScale: v })} />
        <Slider label="Weight" value={t.weight} min={300} max={700} step={100} onChange={v => s({ weight: v })} />
        <Slider label="Tracking" value={t.tracking} min={-0.06} max={0.02} step={0.005} unit="em" onChange={v => s({ tracking: v })} />
      </Group>
      <Group title="Composition">
        <Select label="Text placement" value={t.placement} options={[['bottom', 'Bottom'], ['top', 'Top'], ['split', 'Split (number top, copy bottom)']]} onChange={v => s({ placement: v })} />
        <Select label="Hierarchy" value={t.hierarchy} options={[['number', 'Number first'], ['copy', 'Copy first']]} onChange={v => s({ hierarchy: v })} />
        <Select label="Alignment" value={t.align} options={['left', 'center']} onChange={v => s({ align: v })} />
        <Slider label="Margins" value={t.margin} min={12} max={56} step={2} unit="px" onChange={v => s({ margin: v })} />
        <Slider label="Spacing" value={t.spacing} min={0.6} max={1.6} onChange={v => s({ spacing: v })} />
      </Group>
      <Group title="Ground (brand palette)">
        <Select label="Background" value={t.ground} options={[['concept', 'Concept default'], ['dark', 'Neutral 950'], ['light', 'Light #f2f2f2'], ['violet', 'Violet 950']]} onChange={v => s({ ground: v })} />
      </Group>
    </div>
  );
}

export function DataPanel(p: PanelProps) {
  const d = p.preset.data, ins = p.insight;
  const s = (v: Partial<DataOverrides>) => p.update(x => ({ ...x, data: { ...x.data, ...v } }));
  const a = ins.d.algos[ins.d.primary];
  return (
    <div className="panel">
      <Group title="Dataset" note="All values are MOCK. Totals, streaks, peaks, archetype and CTA are recomputed from the fixture — edits change geometry, not just text.">
        <Select label="Synthetic persona (contract v0.3)" value={d.personaId} options={V3_PERSONAS.map(x => [x.key, `${x.label}`] as [string, string])} onChange={v => p.update(x => ({ ...x, data: { personaId: v } }))} />
        <p className="muted">Segment {V3_PERSONAS.find(x => x.key === d.personaId)?.analytics_segment ?? '—'} · expected lifecycle {V3_PERSONAS.find(x => x.key === d.personaId)?.expected.lifecycle} · data to 30 Nov 2026 (UTC)</p>
        {ins.d.algos.length > 1 && <Select label="Algorithm / coin" value={String(d.algorithm_index ?? 0)} options={ins.d.algos.map((x, i) => [String(i), `${x.series.algorithm} · ${x.series.coins.join('+')}`] as [string, string])} onChange={v => s({ algorithm_index: Number(v) })} />}
      </Group>
      <Group title="Period" note="Fixed by the snapshot: 2026-01-01 – 2026-11-30 UTC (334 days); 31 later days are shown as outside the period, never as zero.">{null}</Group>
      {ins.lifecycle !== 'never_mined' && (
        <Group title="Activity (affects calendar, landscape, sculpture)">
          <Slider label="Hashrate scale" value={d.hashrate_scale ?? 1} min={0.2} max={5} onChange={v => s({ hashrate_scale: v })} hint="Visual quality must not depend on wealth — check the sculpture stays equal" />
          <Slider label="Referrals activated" value={d.referrals ?? ins.d.referrals?.activated ?? 0} min={0} max={40} step={1} onChange={v => s({ referrals: v })} />
          <Text label="Missing telemetry from" value={d.missing_from ?? ''} placeholder="2026-05-01" onChange={v => s({ missing_from: v || null })} />
          <Text label="Missing telemetry to" value={d.missing_to ?? ''} placeholder="2026-05-20" onChange={v => s({ missing_to: v || null })} />
        </Group>
      )}
      <Group title="Archetype" note="Assigned from data. Override is a DESIGN/TEST tool and is labelled in the UI and poster.">
        <Select label="Design / test override" value={(d.archetype_override ?? '') as any} options={[['', 'None — data-assigned'], ['none', 'Force neutral “My Mining Journey”'], ...Object.keys(ARCHETYPES).map(k => [k, ARCHETYPES[k as keyof typeof ARCHETYPES].name])] as any} onChange={(v: string) => s({ archetype_override: (v || null) as any })} />
        <Select label="Digital v1 archetype — QA preview only" value={(d.archetype_v1_override ?? '') as any} options={[['', 'None — data-assigned (archetype-v1 model)'], ['explorer', 'Explorer'], ['builder', 'Builder'], ['keeper', 'Keeper'], ['optimizer', 'Optimizer'], ['titan', 'Titan']] as any} onChange={(v: string) => s({ archetype_v1_override: (v || null) as any })} />
        <dl className="kv kv--sm">
          <div><dt>Lifecycle</dt><dd>{ins.lifecycle}</dd></div>
          <div><dt>Tags</dt><dd>{ins.tags.join(', ') || '—'}</dd></div>
          <div><dt>Archetype scores</dt><dd>{Object.entries(ins.scores).map(([k, v]) => `${k} ${v!.toFixed(2)}`).join(' · ') || '—'}</dd></div>
          <div><dt>Primary CTA</dt><dd>{ins.recap.primary_cta?.label} → {ins.recap.primary_cta?.destination}</dd></div>
          <div><dt>Scenes</dt><dd>{ins.stories.join(' → ')}</dd></div>
          {a && <div><dt>{a.series.algorithm}</dt><dd>{a.activeDays} active · {a.inactiveDays} paused · {a.missingDays} missing · streak {a.longestStreak.length} · avg {fmtHash(a.average, a.series.unit).value} {fmtHash(a.average, a.series.unit).unit}</dd></div>}
          {ins.d.rewards.map(r => <div key={r.coin}><dt>{r.coin}</dt><dd>{fmtNum(r.amount, r.decimals)}</dd></div>)}
        </dl>
      </Group>
      <Group title="Thresholds (provisional hypotheses)"><pre className="code">{JSON.stringify(THRESHOLDS, null, 1)}</pre></Group>
      <details className="grp"><summary>MiningRecap contract (JSON for this dataset)</summary><pre className="code">{JSON.stringify({ ...ins.recap, hashrate_by_algorithm: ins.recap.hashrate_by_algorithm.map(h => ({ ...h, daily: `[${h.daily.length} days…]` })) }, null, 1)}</pre></details>
    </div>
  );
}

export function PresetPanel({ presets, activeId, setActive, setPresets, save, saved }: { presets: StudioPreset[]; activeId: string; setActive: (id: string) => void; setPresets: (f: (p: StudioPreset[]) => StudioPreset[]) => void; save: () => void; saved: string }) {
  const active = presets.find(x => x.id === activeId)!;
  const [json, setJson] = useState('');
  const [msg, setMsg] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const doImport = (text: string) => {
    try { const { preset, errors } = validatePreset(JSON.parse(text)); if (!preset) { setMsg(errors); return; }
      preset.id = `import-${Math.random().toString(36).slice(2, 7)}`; preset.builtin = false; setPresets(ps => [...ps, preset]); setActive(preset.id); setMsg(['Imported ✓', ...errors]); }
    catch (e) { setMsg([`Invalid JSON: ${(e as Error).message}`]); }
  };
  const exportText = JSON.stringify({ ...active, builtin: undefined }, null, 1);
  return (
    <div className="panel">
      <Group title="Active preset">
        <Text label="Name" value={active.name} onChange={v => setPresets(ps => ps.map(x => (x.id === activeId ? { ...x, name: v } : x)))} />
        <div className="btnrow">
          <button className="btn btn--primary" onClick={save}>Save</button>
          <button className="btn" onClick={() => { const c = { ...JSON.parse(JSON.stringify(active)), id: `copy-${Math.random().toString(36).slice(2, 7)}`, name: active.name + ' copy', builtin: false }; setPresets(ps => [...ps, c]); setActive(c.id); }}>Duplicate</button>
          <button className="btn" onClick={() => { const fresh = active.builtin ? builtinPresets().find(b => b.id === active.id)! : { ...makePreset(active.base, active.name), id: active.id }; setPresets(ps => ps.map(x => (x.id === activeId ? fresh : x))); }}>Reset</button>
          {!active.builtin && <button className="btn" onClick={() => { setPresets(ps => ps.filter(x => x.id !== activeId)); setActive(presets[0].id); }}>Delete</button>}
        </div>
        <p className="muted" role="status">{saved}</p>
      </Group>
      <Group title="Export JSON">
        <textarea className="code" rows={6} readOnly value={exportText} aria-label="Preset JSON" />
        <div className="btnrow">
          <a className="btn" href={`data:application/json;charset=utf-8,${encodeURIComponent(exportText)}`} download={`${active.name.replace(/\W+/g, '-')}.json`}>Download .json</a>
          <button className="btn" onClick={() => navigator.clipboard?.writeText(exportText).then(() => setMsg(['Copied ✓']), () => setMsg(['Clipboard blocked — select the text']))}>Copy</button>
        </div>
      </Group>
      <Group title="Import JSON" note="Validated: unknown keys ignored, numbers clamped, enums checked, missing scenes added.">
        <textarea className="code" rows={4} value={json} onChange={e => setJson(e.target.value)} placeholder="Paste preset JSON" aria-label="Paste preset JSON" />
        <div className="btnrow"><button className="btn" onClick={() => doImport(json)}>Import pasted</button><button className="btn" onClick={() => fileRef.current?.click()}>Import file…</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => e.target.files?.[0]?.text().then(doImport)} /></div>
        {msg.length > 0 && <ul className="msgs">{msg.map((m, i) => <li key={i}>{m}</li>)}</ul>}
      </Group>
    </div>
  );
}

export function DocsPanel({ concept }: { concept: ConceptId }) {
  const [, force] = useState(0);
  useEffect(() => { const off = onTrack(() => force(x => x + 1)); return () => { off(); }; }, []);
  const c = CONCEPTS[concept];
  return (
    <div className="panel">
      <Group title={`Moodboard · ${c.letter} ${c.name}`} note={c.metaphor}>
        <p>{c.description}</p>
        <ul className="mood">{c.moodboard.map(m => <li key={m.ref}><a href={m.url} target="_blank" rel="noreferrer">{m.ref}</a><span>{m.principle}</span></li>)}</ul>
        <p className="muted">References are starting points; compositions are not copied. Links not verified from this environment.</p>
      </Group>
      <Group title="Brand sources used">
        <ul className="plain">
          <li>DS 2.0 tokens (repo): violet ramp, neutrals, lime super-accent, Expressive light spot, hairline grid 21×37 @5%, motion easings.</li>
          <li>EMCD mark + wordmark SVG (repo icons/symbols/logo).</li>
          <li>Presentations DS (claude.ai): renders — hard-lit black anodised metal, brushed silver, violet rim; no grain.</li>
          <li><b>Not available:</b> brandbook, “Continuity & Control” platform, 3D source files, campaign key visuals (Figma file keys not accessible). Material/lighting choices are TEMPORARY until reviewed.</li>
        </ul>
      </Group>
      <Group title="Analytics events (MOCK sink, live)" note="No financial amounts or equipment IDs are sent. Opening the share sheet ≠ publishing.">
        <ul className="log">{analyticsLog.slice(0, 30).map((e, i) => <li key={i}><code>{e.t}</code> <b>{e.event}</b> <span>{Object.entries(e.props).map(([k, v]) => `${k}=${v}`).join(' ')}</span></li>)}</ul>
      </Group>
    </div>
  );
}
