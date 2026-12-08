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
  posterSlot?: React.ReactNode; renderMode?: boolean; flat?: boolean;
}

// Kicker only where it carries meaning: the data cut-off on the opening story, the archetype label on DNA.
const KICKER = new Set<SceneId>(['genesis', 'onboarding', 'dna']);

export function SceneView(p: SceneViewProps) {
  const c = sceneContent(p.id, p.insight, p.override);
  const flat = !!p.flat;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [p.k]);
  const L = p.layout;
  const cls = `scene scene--${p.id} place--${L.placement} align--${L.align} hier--${L.hierarchy}`;
  const a = p.insight.d.algos[p.insight.d.primary];
  return (
    <div className={cls} ref={ref} tabIndex={-1} aria-roledescription="story" aria-label={c.headline}>
      <div className="scene__copy" key={p.k}>
        {c.kicker && KICKER.has(p.id) && <p className="kicker enter" style={{ ['--i' as any]: 0 }}>{c.kicker}</p>}
        {p.id === 'genesis' ? (
          <h2 className="display enter" style={{ ['--i' as any]: 1 }}>{c.headline}<span className="display__sub">{c.body}</span></h2>
        ) : (
          <>
            {L.hierarchy === 'number' && c.hero && <div className="enter" style={{ ['--i' as any]: 1 }}><Hero s={c.hero} k={p.k} reduced={p.reduced} skip={p.skip} /></div>}
            {c.coins && (
              <ul className="coins enter" style={{ ['--i' as any]: 1 }} aria-label="Mined by coin">
                {c.coins.lines.map((x, i) => <li key={x.coin} className={i === 0 ? 'is-lead' : ''}><span className="num">{x.value}</span><small>{x.coin}</small></li>)}
                {c.coins.more > 0 && <li className="coins__more">+{c.coins.more} more</li>}
              </ul>
            )}
            <h2 className="headline enter" style={{ ['--i' as any]: 2 }}>{c.headline}</h2>
            {L.hierarchy === 'copy' && c.hero && <div className="enter" style={{ ['--i' as any]: 3 }}><Hero s={c.hero} k={p.k} reduced={p.reduced} skip={p.skip} /></div>}
            {c.body && <p className="body enter" style={{ ['--i' as any]: 3 }}>{c.body}</p>}
          </>
        )}
        {/* story = kicker (only where meaningful) · one number · headline · one line. Full stats live in All results (Summary). */}
        {p.id === 'consistency' && a && !p.renderMode && (
          <div className="scene__tools enter" style={{ ['--i' as any]: 5 }}>
            {!p.renderMode && <button className="chip" onClick={p.onToggle3d} aria-pressed={p.calendar3d}>{p.calendar3d ? '2D' : '3D'}</button>}
          </div>
        )}
        {/* actions (Share, All results, the CTA) live in the player's single action row: Player.tsx storyAction() */}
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
