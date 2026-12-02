// Private summary: every available metric, coin/algorithm switch, calendar variants with day inspector.
import { useMemo, useState } from 'react';
import { buildInsight, type Insight } from '../engine/personalization';
import type { StudioPreset } from '../studio/config';
import { Calendar, type CalVariant } from './Calendar';
import { CONCEPTS } from '../creative/concepts';
import { fmtHash, fmtNum } from '../data/derive';
import { fmtDate, monthName } from '../data/rng';
import { listLinks, revokeLink } from '../engine/share';

export function Summary({ insight, preset, onClose }: { insight: Insight; preset: StudioPreset; onClose: () => void }) {
  const [algo, setAlgo] = useState(insight.d.primary);
  const [variant, setVariant] = useState<CalVariant>('halves');
  const [links, setLinks] = useState(listLinks());
  const ins = useMemo(() => algo === insight.d.primary ? insight : buildInsight({ ...preset.data, algorithm_index: algo }), [algo, insight]);
  const d = ins.d, a = d.algos[algo];
  const pal = CONCEPTS[preset.base].palette;
  const h = (v: number | null) => { const x = fmtHash(v, a?.series.unit ?? ''); return `${x.value} ${x.unit}`; };
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Private summary">
      <div className="sheet__panel sheet__panel--tall">
        <header className="sheet__head"><h3>Your 2026 — private summary</h3><button className="icon" onClick={onClose} aria-label="Close summary">✕</button></header>
        <div className="sheet__body summary">
          <p className="muted">{d.isSimulation ? 'Full-year SIMULATION.' : `Data to ${fmtDate(d.periodEnd)} · snapshot ${d.snapshotAt.slice(0, 10)} · ${d.periodDays} days.`} Visible only to you. Mock data.</p>
          {d.algos.length > 1 && (
            <div className="seg-ctl" role="group" aria-label="Algorithm">{d.algos.map((x, i) => <button key={i} aria-pressed={algo === i} onClick={() => setAlgo(i)}>{x.series.algorithm} · {x.series.coins.join('+')}</button>)}</div>
          )}
          <dl className="kv">
            <div><dt>Lifecycle</dt><dd>{ins.lifecycle}{ins.tags.length ? ` · ${ins.tags.join(', ')}` : ''}</dd></div>
            <div><dt>Mining since</dt><dd>{d.miningStartedAt ? fmtDate(d.miningStartedAt) : '—'}</dd></div>
            <div><dt>Active days (any algorithm)</dt><dd>{d.accountActiveDays ?? '—'}</dd></div>
            <div><dt>Longest streak</dt><dd>{d.accountLongestStreak ?? '—'} days</dd></div>
            {a && <><div><dt>{a.series.algorithm} average</dt><dd>{h(a.average)}</dd></div>
              <div><dt>{a.series.algorithm} peak</dt><dd>{h(a.peak?.value ?? null)} {a.peak && `· ${fmtDate(a.peak.date, false)}`}</dd></div>
              <div><dt>First vs last 30 active days</dt><dd>{a.startAvg ? `${h(a.startAvg)} → ${h(a.endAvg)} (${a.growth! >= 0 ? '+' : ''}${Math.round(a.growth! * 100)}%)` : 'Not enough history'}</dd></div>
              <div><dt>Telemetry coverage</dt><dd>{Math.round(((ins.recap.data_coverage[a.series.algorithm]?.completeness) ?? 0) * 100)}% · {a.missingDays} days without data</dd></div>
              <div><dt>Normalization</dt><dd>{a.normMethod === 'p95' ? `own p95 = ${h(a.p95)}` : 'fallback: own max (few points)'}</dd></div></>}
            {d.rewards.map(r => <div key={r.coin}><dt>{r.coin} accrued</dt><dd>{fmtNum(r.amount, r.decimals)} {r.coin} · best month {monthName(r.bestMonth)}</dd></div>)}
            {d.payouts.map(p => <div key={p.coin}><dt>{p.coin} paid out</dt><dd>{fmtNum(p.amount, p.decimals)} {p.coin} in {p.count} payouts</dd></div>)}
            {d.fiat && <div><dt>Approx. USD (MOCK)</dt><dd>${fmtNum(d.fiat.amount)} · {d.fiat.method}</dd></div>}
            <div><dt>Peak active workers</dt><dd>{d.workersPeak ?? '—'}{d.subaccounts && d.subaccounts > 1 ? ` · ${d.subaccounts} subaccounts (names never shared)` : ''}</dd></div>
            {d.referrals && <div><dt>Referrals activated</dt><dd>{d.referrals.activated}</dd></div>}
            <div><dt>Archetype</dt><dd>{ins.recap.archetype ? `${ins.recap.archetype.id}${ins.recap.archetype.override ? ' (design override)' : ''} — ${ins.recap.archetype.evidence.join('; ')}` : 'My Mining Journey (no archetype)'}</dd></div>
          </dl>
          <h4>Activity calendar — tap or use arrow keys to inspect a day</h4>
          <div className="seg-ctl">{(['year', 'months', 'halves'] as CalVariant[]).map(v => <button key={v} aria-pressed={variant === v} onClick={() => setVariant(v)}>{v === 'year' ? 'Year' : v === 'months' ? '12 months' : 'Compact'}</button>)}</div>
          <Calendar insight={ins} algo={algo} variant={variant} palette={pal} inspect />
          <h4>Public links</h4>
          {links.length ? <ul className="links">{links.map(l => <li key={l.token}><code>…{l.token.slice(-6)}</code> {l.format} · {l.created.slice(0, 10)} {l.revoked ? <em>revoked</em> : <button className="link" onClick={() => { revokeLink(l.token); setLinks(listLinks()); }}>Revoke</button>}</li>)}</ul> : <p className="muted">No public links yet.</p>}
          <p><a className="link" href="#" onClick={e => e.preventDefault()}>Open full reports (MOCK → Dashboard / Reports)</a></p>
        </div>
      </div>
    </div>
  );
}
