// Flat, readable activity calendar (SVG) — year / 12 months / compact halves.
// States are distinguishable without colour: active = filled square (4 levels),
// inactive = small square, missing = hatched outline, outside = dot.
import { useMemo, useState } from 'react';
import type { Insight } from '../engine/personalization';
import { cellOf } from '../creative/formations';
import { fmtDate } from '../data/rng';
import { fmtHash } from '../data/derive';
import type { Palette } from '../creative/formations';

export type CalVariant = 'year' | 'months' | 'halves';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function Calendar({ insight, algo, variant, palette, inspect = false, compact = false }: { insight: Insight; algo: number; variant: CalVariant; palette: Palette; inspect?: boolean; compact?: boolean }) {
  const a = insight.d.algos[algo];
  const [sel, setSel] = useState<number>(() => a?.peak ? insight.d.days.indexOf(a.peak.date) : 0);
  const cells = useMemo(() => Array.from({ length: 365 }, (_, d) => cellOf(d, variant)), [variant]);
  if (!a) return <p className="muted">No daily telemetry for this account.</p>;
  const xs = cells.map(c => c[0]), zs = cells.map(c => c[1]);
  const minX = Math.min(...xs), minZ = Math.min(...zs), W = Math.max(...xs) - minX + 1, H = Math.max(...zs) - minZ + 1;
  const S = 12, pad = variant === 'year' ? 18 : 4;
  const vbW = W * S + pad, vbH = H * S + (variant === 'year' ? 16 : 12);
  const st = a.states[sel];
  const move = (dx: number) => setSel(s => Math.max(0, Math.min(364, s + dx)));
  const monthLabels = variant === 'year' ? MONTHS.map((m, i) => { const d = insight.d.days.findIndex(x => x.slice(5, 7) === String(i + 1).padStart(2, '0')); return [m, cells[d][0]] as const; }) : [];
  return (
    <div className={`cal ${compact ? 'cal--compact' : ''}`}>
      <svg viewBox={`0 0 ${vbW} ${vbH}`} role="img" tabIndex={inspect ? 0 : -1}
        aria-label={`${a.series.algorithm} activity calendar, 2026: ${a.activeDays} active days, ${a.inactiveDays} confirmed pauses, ${a.missingDays} days without data. ${inspect ? 'Use arrow keys to inspect days.' : ''}`}
        onKeyDown={inspect ? (e) => { const k = e.key; if (k === 'ArrowRight') move(variant === 'year' ? 7 : 1); else if (k === 'ArrowLeft') move(variant === 'year' ? -7 : -1); else if (k === 'ArrowDown') move(1); else if (k === 'ArrowUp') move(-1); else return; e.preventDefault(); } : undefined}>
        <defs>
          <pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="3" fill={palette.missing} /></pattern>
        </defs>
        <g transform={`translate(${variant === 'year' ? pad : 2},${variant === 'year' ? 14 : 2})`}>
          {monthLabels.map(([m, x]) => <text key={m} x={(x - minX) * S} y={-4} className="cal__m">{m}</text>)}
          {variant === 'year' && ['M', '', 'W', '', 'F', '', ''].map((l, i) => l && <text key={i} x={-pad + 2} y={i * S + 9} className="cal__m">{l}</text>)}
          {cells.map(([cx, cz], d) => {
            const x = (cx - minX) * S, y = (cz - minZ) * S, s = a.states[d], q = S - 2.5;
            const on = inspect ? { onClick: () => setSel(d) } : {};
            const ring = inspect && d === sel ? <rect x={x - 1.2} y={y - 1.2} width={q + 2.4} height={q + 2.4} rx={2.5} fill="none" stroke={palette.accent} strokeWidth={1.4} /> : null;
            if (s === 'outside') return <g key={d} {...on}><circle cx={x + q / 2} cy={y + q / 2} r={0.9} fill={palette.outside} />{ring}</g>;
            if (s === 'missing') return <g key={d} {...on}><rect x={x + 0.5} y={y + 0.5} width={q - 1} height={q - 1} rx={1.5} fill="url(#hatch)" stroke={palette.missing} strokeWidth={0.8} />{ring}</g>;
            if (s === 'inactive') return <g key={d} {...on}><rect x={x + q * 0.3} y={y + q * 0.3} width={q * 0.4} height={q * 0.4} rx={0.8} fill={palette.levels[0]} />{ring}</g>;
            return <g key={d} {...on}><rect x={x} y={y} width={q} height={q} rx={2} fill={palette.levels[a.levels[d]]} />{ring}</g>;
          })}
        </g>
      </svg>
      <div className="cal__legend" aria-hidden="true">
        <span><i className="lg lg--dot" style={{ background: palette.outside }} />Outside period</span>
        <span><i className="lg lg--small" style={{ background: palette.levels[0] }} />Confirmed pause</span>
        <span><i className="lg lg--hatch" style={{ borderColor: palette.missing }} />No data</span>
        <span>Less {palette.levels.slice(1).map((c, i) => <i key={i} className="lg" style={{ background: c }} />)} More</span>
      </div>
      {inspect && (
        <div className="cal__inspect" aria-live="polite">
          <strong>{fmtDate(insight.d.days[sel])}</strong>
          <span>{st === 'active' ? `Active · ${fmtHash(a.values[sel], a.series.unit).value} ${fmtHash(a.values[sel], a.series.unit).unit} · level ${a.levels[sel]}/4` : st === 'inactive' ? 'Confirmed pause (0)' : st === 'missing' ? 'No reliable data — not zero' : 'Outside the reporting period'}</span>
        </div>
      )}
    </div>
  );
}
