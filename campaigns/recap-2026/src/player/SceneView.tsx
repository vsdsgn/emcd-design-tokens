import { useEffect, useRef, useState } from 'react';
import type { Insight, SceneId } from '../engine/personalization';
import { sceneContent, type Stat } from '../engine/narrative';
import type { Concept, LayoutParams } from '../creative/concepts';
import { Calendar } from './Calendar';
import { fmtNum } from '../data/derive';

export function useCountUp(target: number | undefined, decimals: number, key: string, reduced: boolean, skip: boolean) {
  const [v, setV] = useState(target ?? 0);
  useEffect(() => {
    if (target == null) return;
    if (reduced || skip) { setV(target); return; }
    let raf = 0; const t0 = performance.now(), D = 1200;
    const tick = (t: number) => { const p = Math.min(1, Math.max(0, (t - t0) / D)); const e = 1 - Math.pow(1 - p, 3); setV(target * e); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [target, key, reduced, skip]);
  return target == null ? '' : fmtNum(v, decimals);
}

function Hero({ s, k, reduced, skip }: { s: Stat; k: string; reduced: boolean; skip: boolean }) {
  const counted = useCountUp(s.count, s.decimals ?? 0, k, reduced, skip);
  return (
    <div className="hero" style={{ ['--len' as any]: Math.max(3, s.value.length + (s.unit ? s.unit.length * 0.28 : 0)) }}>
      <div className="hero__num"><span className="num">{s.count != null ? (s.value.startsWith('+') ? '+' : '') + counted : s.value}</span>{s.unit && <span className="hero__unit">{s.unit}</span>}</div>
      <div className="hero__label">{s.label}</div>
    </div>
  );
}

export interface SceneViewProps {
  id: SceneId; insight: Insight; concept: Concept; layout: LayoutParams; reduced: boolean; skip: boolean;
  override?: { headline?: string; body?: string }; k: string;
  calendar3d?: boolean; onToggle3d?: () => void; onShare?: () => void; onSummary?: () => void; onReplay?: () => void; onDone?: () => void; onCta?: () => void;
  posterSlot?: React.ReactNode; renderMode?: boolean;
}

export function SceneView(p: SceneViewProps) {
  const c = sceneContent(p.id, p.insight, p.override);
  const [flat, setFlat] = useState(false);
  const [info, setInfo] = useState(false);
  useEffect(() => setInfo(false), [p.k]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [p.k]);
  const L = p.layout;
  const cls = `scene scene--${p.id} place--${L.placement} align--${L.align} hier--${L.hierarchy}`;
  const a = p.insight.d.algos[p.insight.d.primary];
  const cta = p.insight.recap.primary_cta;
  return (
    <div className={cls} ref={ref} tabIndex={-1} aria-roledescription="story" aria-label={c.headline}>
      <div className="scene__copy" key={p.k}>
        {(c.kicker || c.info) && (
          <p className="kicker enter" style={{ ['--i' as any]: 0 }}>
            {c.kicker}
            {c.info && <button className="info" aria-expanded={info} aria-label="How this is calculated" onClick={() => setInfo(v => !v)}>i</button>}
          </p>
        )}
        {info && c.info && <p className="infobox" role="note">{c.info}</p>}
        {p.id === 'genesis' ? (
          <h2 className="display enter" style={{ ['--i' as any]: 1 }}>{c.headline}<span className="display__sub">{c.body}</span></h2>
        ) : (
          <>
            {L.hierarchy === 'number' && c.hero && <div className="enter" style={{ ['--i' as any]: 1 }}><Hero s={c.hero} k={p.k} reduced={p.reduced} skip={p.skip} /></div>}
            {c.coins && (
              <ul className="coins enter" style={{ ['--i' as any]: 1 }} aria-label="Mined by coin">
                {c.coins.lines.map((x, i) => <li key={x.coin} className={i === 0 ? 'is-lead' : ''}><span className="num">{x.value}</span><small>{x.coin}</small></li>)}
                {c.coins.more > 0 && <li className="coins__more"><button className="link" onClick={p.onSummary}>+{c.coins.more} more</button></li>}
              </ul>
            )}
            <h2 className="headline enter" style={{ ['--i' as any]: 2 }}>{c.headline}</h2>
            {L.hierarchy === 'copy' && c.hero && <div className="enter" style={{ ['--i' as any]: 3 }}><Hero s={c.hero} k={p.k} reduced={p.reduced} skip={p.skip} /></div>}
            {c.body && <p className="body enter" style={{ ['--i' as any]: 3 }}>{c.body}</p>}
          </>
        )}
        {c.stats.length > 0 && p.id !== 'dna' && (
          <dl className="stats enter" style={{ ['--i' as any]: 4 }}>
            {c.stats.slice(0, 2).map((s, i) => <div key={i} className="stat"><dt>{s.label}</dt><dd><span className="num">{s.value}</span>{s.unit && <small> {s.unit}</small>}</dd></div>)}
          </dl>
        )}
        {p.id === 'dna' && c.stats.length > 0 && (
          <ul className="proofs enter" style={{ ['--i' as any]: 4 }}>{c.stats.map((s, i) => <li key={i}>{s.value}</li>)}</ul>
        )}
        {p.id === 'consistency' && a && (
          <div className="scene__tools enter" style={{ ['--i' as any]: 5 }}>
            {!p.renderMode && <button className="chip" onClick={p.onToggle3d} aria-pressed={p.calendar3d}>{p.calendar3d ? '2D' : '3D'}</button>}
            <button className="chip" onClick={() => setFlat(f => !f)} aria-expanded={flat}>{flat ? 'Hide' : 'Show'} days</button>
          </div>
        )}
        {p.id === 'dna' && <div className="scene__tools enter" style={{ ['--i' as any]: 5 }}><button className="emcd-btn emcd-btn--secondary emcd-btn--l" onClick={p.onShare}>{p.insight.recap.archetype ? 'Share my Mining DNA' : 'Share my mining journey'}</button></div>}
        {p.id === 'poster' && (
          <div className="scene__tools enter" style={{ ['--i' as any]: 3 }}>
            <button className="emcd-btn emcd-btn--secondary emcd-btn--l" onClick={p.onShare}>Share my recap</button>
            <button className="emcd-btn emcd-btn--tertiary emcd-btn--l" onClick={p.onSummary}>Private summary</button>
          </div>
        )}
        {(p.id === 'next' || p.id === 'onboarding') && (
          <div className="next enter" style={{ ['--i' as any]: 4 }}>
            {cta && <button className="emcd-btn emcd-btn--primary emcd-btn--l" onClick={p.onCta} title={cta.destination}>{cta.label}</button>}
            {p.id === 'next' && (
              <div className="next__row">
                {p.insight.lifecycle !== 'never_mined' && <button className="emcd-btn emcd-btn--text" onClick={p.onShare}>Share</button>}
                {p.insight.lifecycle !== 'never_mined' && <button className="emcd-btn emcd-btn--text" onClick={p.onSummary}>All results</button>}
                <button className="emcd-btn emcd-btn--text" onClick={p.onReplay}>Replay</button>
                <button className="emcd-btn emcd-btn--text" onClick={p.onDone}>Done</button>
              </div>
            )}
          </div>
        )}
      </div>
      {p.id === 'consistency' && flat && a && (
        <div className="flatcal" role="dialog" aria-label="Readable activity calendar">
          <Calendar insight={p.insight} algo={p.insight.d.primary} variant="halves" palette={p.concept.palette} inspect />
        </div>
      )}
      {p.id === 'poster' && p.posterSlot}
    </div>
  );
}
