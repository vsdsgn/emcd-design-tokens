// Share Experience: Select poster → Customize → Privacy preview → Export / Share / Copy link.
import { useEffect, useMemo, useState } from 'react';
import type { Insight } from '../engine/personalization';
import type { CreativeEngine } from '../creative/engine';
import type { ShareSettings, StudioPreset } from '../studio/config';
import { CONCEPTS } from '../creative/concepts';
import { createLink, drawPoster, FORMATS, listLinks, NEVER_PUBLIC, revokeLink, shareFields, type PublicLink } from '../engine/share';
import { track } from '../engine/narrative';
import { lookFor, renderFor } from './Player';

export const FONT = '"Roobert PRO", Inter, system-ui, sans-serif';
const STEPS = ['Poster', 'Customize', 'Privacy', 'Export'] as const;

export function ShareSheet({ preset, insight, engine, stage, onClose, onLanding, onPreset }: { preset: StudioPreset; insight: Insight; engine: CreativeEngine | null; stage?: import('../creative/renderStage').RenderStage | null; onClose: () => void; onLanding?: (url: string) => void; onPreset?: (p: StudioPreset) => void }) {
  const [s, setS] = useState<ShareSettings>(preset.share);
  const [step, setStep] = useState(0);
  const [img, setImg] = useState<string | null>(null);
  const [link, setLink] = useState<PublicLink | null>(null);
  const [links, setLinks] = useState(listLinks());
  const [note, setNote] = useState('');
  const set = (p: Partial<ShareSettings>) => setS(x => ({ ...x, ...p }));
  const look = lookFor(preset, 'poster');
  const fields = useMemo(() => shareFields(insight, s), [insight, s]);
  useEffect(() => { onPreset?.({ ...preset, share: s }); }, [s]);

  const render = async () => {
    const F = FORMATS[s.format];
    let visual: HTMLCanvasElement | null = null;
    try { if (engine && s.composition !== 'calendar') visual = engine.capture(Math.round(F.w / 2), Math.round(F.h / 2)); } catch { visual = null; }
    if (stage && ['render', 'film', 'world'].includes(look.params.three.backdrop) && s.composition !== 'calendar') { try { visual = stage.capture(Math.round(F.w / 2), Math.round(F.h / 2)); } catch { /* keep */ } }
    else if (visual && look.params.three.backdrop === 'render') {
      // composite: hero render underneath, the live matter screen-blended on top (same as on screen)
      const img = new Image(); img.src = renderFor(s.composition === 'fingerprint' ? 'dna' : 'poster');
      try { await img.decode(); const c = document.createElement('canvas'); c.width = visual.width; c.height = visual.height; const g = c.getContext('2d')!;
        const sc = Math.max(c.width / img.width, c.height / img.height); g.drawImage(img, (c.width - img.width * sc) / 2, 0, img.width * sc, img.height * sc);
        g.globalCompositeOperation = 'screen'; g.drawImage(visual, 0, 0); visual = c; } catch { /* keep canvas only */ }
    }
    const cv = drawPoster(insight, s, CONCEPTS[look.concept.id], visual, FONT);
    setImg(cv.toDataURL('image/png'));
  };
  useEffect(() => { if (step === 3) render(); }, [step]);

  const copy = async () => {
    const l = link ?? createLink(s.format); setLink(l); setLinks(listLinks());
    track('recap_public_link_created', { format: s.format });
    try { await navigator.clipboard.writeText(l.url); setNote('Link copied (MOCK URL — no real public page exists).'); track('recap_link_copied', { format: s.format }); }
    catch { setNote('Clipboard blocked here — select the link text to copy it.'); }
  };
  const ach = insight.achievements;

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Share your recap">
      <div className="sheet__panel">
        <header className="sheet__head">
          <ol className="steps">{STEPS.map((t, i) => <li key={t}><button className={i === step ? 'is-on' : ''} onClick={() => setStep(i)} aria-current={i === step}>{i + 1}. {t}</button></li>)}</ol>
          <button className="icon" onClick={onClose} aria-label="Close share">✕</button>
        </header>
        {step === 0 && (
          <section className="sheet__body">
            <h3>Choose your poster</h3>
            <div className="opts">{(Object.keys(FORMATS) as Array<keyof typeof FORMATS>).map(f => <button key={f} className={`opt ${s.format === f ? 'is-on' : ''}`} onClick={() => set({ format: f })}><i className={`ratio ratio--${f}`} />{FORMATS[f].label}<small>{FORMATS[f].w}×{FORMATS[f].h} PNG</small></button>)}</div>
            <h4>Composition</h4>
            <div className="seg-ctl">{(['sculpture', 'fingerprint', 'calendar'] as const).map(c => <button key={c} aria-pressed={s.composition === c} onClick={() => set({ composition: c })}>{c === 'sculpture' ? 'DNA sculpture' : c === 'fingerprint' ? 'Mining fingerprint' : 'Calendar'}</button>)}</div>
            <h4>Version</h4>
            <div className="seg-ctl"><button aria-pressed={s.variant === 'public'} onClick={() => set({ variant: 'public' })}>Public (privacy-safe)</button><button aria-pressed={s.variant === 'private'} onClick={() => set({ variant: 'private' })}>Private (details, for me)</button></div>
            <p className="muted">MP4 export is deferred until its value is validated (brief §12); PNG is produced here.</p>
          </section>
        )}
        {step === 1 && (
          <section className="sheet__body">
            <h3>Customize</h3>
            <h4>Background</h4>
            <div className="seg-ctl">{(['concept', 'dark', 'light', 'violet'] as const).map(b => <button key={b} aria-pressed={s.background === b} onClick={() => set({ background: b })}>{b}</button>)}</div>
            <h4>Achievements (up to 4)</h4>
            <div className="checks">{ach.map(a => (
              <label key={a.id}><input type="checkbox" checked={s.achievements.includes(a.id)} onChange={e => set({ achievements: e.target.checked ? [...s.achievements, a.id].slice(-4) : s.achievements.filter(x => x !== a.id) })} />
                {a.label} <b>{a.value}{a.unit === '%' ? '%' : ' ' + a.unit}</b>{a.sensitive && <em> sensitive</em>}</label>))}</div>
            <label className="toggle"><input type="checkbox" checked={s.showArchetype} onChange={e => set({ showArchetype: e.target.checked })} /> Show archetype (you can hide it, not replace it)</label>
            <label className="toggle"><input type="checkbox" checked={s.showReferral} onChange={e => set({ showReferral: e.target.checked })} /> Add my referral code (attribution unconfirmed — MOCK)</label>
          </section>
        )}
        {step === 2 && (
          <section className="sheet__body">
            <h3>Privacy preview</h3>
            <p className="muted">Hidden by default in the public version. Turn on only what you want people to see.</p>
            <label className="toggle"><input type="checkbox" checked={s.showHashrate} disabled={s.variant === 'private'} onChange={e => set({ showHashrate: e.target.checked })} /> Absolute hashrate & workers</label>
            <label className="toggle"><input type="checkbox" checked={s.showFinancials} disabled={s.variant === 'private'} onChange={e => set({ showFinancials: e.target.checked })} /> Rewards (coin amounts)</label>
            <label className="toggle"><input type="checkbox" checked={s.showDates} disabled={s.variant === 'private'} onChange={e => set({ showDates: e.target.checked })} /> Exact period dates</label>
            <div className="privacy">
              <div><h4>On the image</h4><ul>{fields.archetype && <li>Archetype: {fields.archetype}</li>}{fields.achievements.map(a => <li key={a.id}>{a.label}: {a.value}{a.unit === '%' ? '%' : ' ' + a.unit}</li>)}<li>Period: {fields.dates}</li><li>Calendar: {fields.calendar === 'abstract' ? 'abstract monthly bands (days not recoverable)' : 'daily (private only)'}</li>{fields.referral && <li>{fields.referral}</li>}</ul></div>
              <div><h4>Never published</h4><ul>{['Your name', ...NEVER_PUBLIC].map(x => <li key={x}>{x}</li>)}</ul></div>
            </div>
          </section>
        )}
        {step === 3 && (
          <section className="sheet__body sheet__export">
            <div className="export__img">{img ? <img src={img} alt={`Poster, ${FORMATS[s.format].label}, ${s.variant} version`} /> : <p>Rendering…</p>}</div>
            <div className="export__actions">
              <a className="btn btn--primary" href={img ?? '#'} download={`emcd-mining-2026-${s.format}.png`} onClick={() => track('recap_share_initiated', { format: s.format, composition: s.composition, variant: s.variant })}>Save PNG</a>
              <button className="btn" onClick={copy}>Copy public link</button>
              <button className="btn" onClick={() => { render(); }}>Re-render</button>
              {onLanding && img && <button className="btn" onClick={() => onLanding(img)}>Preview public landing</button>}
              <p className="muted">If saving is blocked in this preview, right-click or long-press the image. The image has no clickable link — share the link separately. “Share sheet opened” is not counted as a publication.</p>
              {link && <p className="linkbox"><code>{link.url}</code><span className="tag">MOCK</span></p>}
              {note && <p role="status">{note}</p>}
              {links.length > 0 && (
                <details><summary>Manage public links ({links.filter(l => !l.revoked).length} active)</summary>
                  <ul className="links">{links.map(l => <li key={l.token}><code>…{l.token.slice(-6)}</code> {l.format} {l.revoked ? <em>revoked</em> : <button className="link" onClick={() => { revokeLink(l.token); setLinks(listLinks()); track('recap_public_link_revoked', {}); }}>Revoke</button>}</li>)}</ul>
                </details>
              )}
            </div>
          </section>
        )}
        <footer className="sheet__foot">
          <button className="btn" onClick={() => (step ? setStep(step - 1) : onClose())}>{step ? 'Back' : 'Cancel'}</button>
          {step < 3 && <button className="btn btn--primary" onClick={() => setStep(step + 1)}>Continue</button>}
        </footer>
      </div>
    </div>
  );
}
