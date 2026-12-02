// Entry point on a mock Mining Dashboard + deep links + public landing preview.
import { useState } from 'react';
import type { Insight } from '../engine/personalization';
import { MARK_SVG } from '../creative/logo';
import { fmtHash } from '../data/derive';
import { track } from '../engine/narrative';

export type EntryState = 'not_viewed' | 'in_progress' | 'completed' | 'dismissed' | 'unavailable' | 'expired';

export function readEntryState(recapId: string): EntryState {
  try { const p = JSON.parse(localStorage.getItem('emcd-recap-progress') ?? 'null'); if (p?.recap === recapId) return p.status; } catch { /* ignore */ }
  return 'not_viewed';
}

export function Dashboard({ insight, state, setState, onOpen }: { insight: Insight; state: EntryState; setState: (s: EntryState) => void; onOpen: (resume: boolean) => void }) {
  const a = insight.d.algos[insight.d.primary];
  const h = fmtHash(a?.endAvg ?? a?.average ?? null, a?.series.unit ?? 'TH/s');
  const [deep, setDeep] = useState<string | null>(null);
  return (
    <div className="dash">
      <header className="dash__top"><span className="dash__logo" dangerouslySetInnerHTML={{ __html: MARK_SVG }} /><b>Mining</b><span className="muted">Dashboard · MOCK</span></header>
      {state !== 'dismissed' && state !== 'unavailable' && state !== 'expired' && (
        <section className={`entry entry--${state}`} aria-label="Your 2026 mining recap">
          <div className="entry__art" aria-hidden="true">{Array.from({ length: 84 }, (_, i) => <i key={i} style={{ opacity: a ? 0.25 + (a.norm[(i * 4) % 365] ?? 0) * 0.75 : 0.2 }} />)}</div>
          <div className="entry__copy">
            <small>{state === 'completed' ? 'You watched your recap' : state === 'in_progress' ? 'Continue where you left off' : 'New · Year in review'}</small>
            <h2>{insight.lifecycle === 'never_mined' ? 'Your mining story starts here' : 'Every hash leaves a mark. See your 2026.'}</h2>
            <div className="entry__btns">
              <button className="btn btn--primary" onClick={() => { track('recap_impression', { entry_point: 'dashboard' }); onOpen(state === 'in_progress'); }}>{state === 'completed' ? 'Watch again' : state === 'in_progress' ? 'Resume' : 'Open my 2026'}</button>
              {state !== 'completed' && <button className="btn btn--ghost" onClick={() => setState('dismissed')}>Not now</button>}
            </div>
          </div>
        </section>
      )}
      {state === 'dismissed' && <button className="entry-compact" onClick={() => onOpen(false)}>Your 2026 recap is ready — open</button>}
      {state === 'unavailable' && <p className="entry-note">Your recap isn’t available yet — we’re still confirming this year’s data.</p>}
      {state === 'expired' && <p className="entry-note">The 2026 recap campaign has ended. Your results stay in Reports.</p>}
      <div className="dash__cards">
        <div className="card"><small>Current hashrate</small><b>{h.value} <span>{h.unit}</span></b></div>
        <div className="card"><small>Active workers</small><b>{insight.d.workersPeak ?? 0}</b></div>
        <div className="card"><small>Coin</small><b>{a?.series.coins.join(' + ') ?? '—'}</b></div>
      </div>
      <div className="dash__deeplinks">
        <small>Simulate entry:</small>
        <button className="chip" onClick={() => { setDeep('push'); onOpen(false); }}>Push notification</button>
        <button className="chip" onClick={() => { setDeep('email'); onOpen(false); }}>Email deep link</button>
        <select aria-label="Entry state" value={state} onChange={e => setState(e.target.value as EntryState)}>
          {['not_viewed', 'in_progress', 'completed', 'dismissed', 'unavailable', 'expired'].map(s => <option key={s}>{s}</option>)}
        </select>
        {deep && <span className="muted">Opened via {deep} (after auth, web — no app install required)</span>}
      </div>
    </div>
  );
}

export function Landing({ poster, onBack }: { poster: string | null; onBack: () => void }) {
  const [state, setState] = useState<'valid' | 'expired' | 'revoked' | 'region'>('valid');
  const [acct, setAcct] = useState<'new' | 'existing'>('new');
  const [app, setApp] = useState(false);
  const [step, setStep] = useState(0);
  return (
    <div className="landing">
      <div className="landing__bar"><span dangerouslySetInnerHTML={{ __html: MARK_SVG }} /><b>EMCD</b><span className="tag">PUBLIC LANDING · MOCK</span><button className="link" onClick={onBack}>← Back to studio</button></div>
      <div className="landing__sim">
        <label>Link <select value={state} onChange={e => setState(e.target.value as any)}><option value="valid">valid</option><option value="expired">expired</option><option value="revoked">revoked</option><option value="region">unsupported region</option></select></label>
        <label>Visitor <select value={acct} onChange={e => setAcct(e.target.value as any)}><option value="new">new to EMCD</option><option value="existing">existing EMCD user</option></select></label>
        <label><input type="checkbox" checked={app} onChange={e => setApp(e.target.checked)} /> App installed</label>
      </div>
      {state === 'valid' ? (
        <main className="landing__main">
          <div className="landing__poster">{poster ? <img src={poster} alt="Shared mining recap poster (public, privacy-safe)" /> : <div className="ph">Render a poster in Share → Export first.</div>}</div>
          <div className="landing__copy">
            <h1>Every hash leaves a mark.</h1>
            <p>A miner shared their 2026 with EMCD. Exact hashrate, earnings and dates stay private.</p>
            {acct === 'existing' ? (
              <><button className="btn btn--primary btn--wide" onClick={() => track('recap_public_landing_viewed', { visitor: 'existing' })}>Discover your own mining year</button><p className="muted">{app ? 'Opens in the EMCD app.' : 'Opens on the web after sign-in — no install needed.'}</p></>
            ) : (
              <>
                <ol className="landing__steps">
                  {['Learn about EMCD Mining', 'Create an account', 'Connect your equipment'].map((t, i) => <li key={t} className={i <= step ? 'is-on' : ''}><b>{i + 1}</b>{t}</li>)}
                </ol>
                <button className="btn btn--primary btn--wide" onClick={() => { setStep(s => Math.min(2, s + 1)); track(step === 0 ? 'recap_referral_clicked' : step === 1 ? 'recap_signup' : 'recap_worker_activated', { source: 'public_landing' }); }}>{['Start mining with EMCD', 'Create account (MOCK)', 'Connect a worker (MOCK)'][step]}</button>
                <p className="muted">Referral attribution is designed in but not confirmed with EMCD. Pool fee and terms: see emcd.io — no offers are invented here.</p>
              </>
            )}
          </div>
        </main>
      ) : (
        <main className="landing__main landing__main--state"><h1>{state === 'region' ? 'EMCD Mining isn’t available in your region.' : `This recap link has ${state === 'expired' ? 'expired' : 'been turned off by its owner'}.`}</h1><p>{state === 'region' ? 'You can still read about EMCD.' : 'Miners can revoke their links at any time.'}</p><a className="btn" href="#" onClick={e => e.preventDefault()}>Learn about EMCD</a></main>
      )}
    </div>
  );
}
