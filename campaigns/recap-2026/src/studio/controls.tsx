import { useId } from 'react';

export function Slider({ label, value, min, max, step = 0.01, onChange, unit, hint }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string; hint?: string }) {
  const id = useId();
  return (
    <div className="ctl ctl--slider">
      <label htmlFor={id}>{label}<output>{fmt(value, step)}{unit}</output></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} title={hint} />
    </div>
  );
}
const fmt = (v: number, step: number) => (step >= 1 ? String(Math.round(v)) : v.toFixed(step >= 0.1 ? 1 : 2));

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<T | [T, string]>; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <div className="ctl">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={e => onChange(e.target.value as T)}>
        {options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}
      </select>
    </div>
  );
}

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return <label className="ctl ctl--toggle" title={hint}><input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} /><span>{label}</span></label>;
}

export function Color({ label, value, onChange, swatches }: { label: string; value: string; onChange: (v: string) => void; swatches?: string[] }) {
  const id = useId();
  return (
    <div className="ctl ctl--color">
      <label htmlFor={id}>{label}<code>{value}</code></label>
      <div className="swatches">
        <input id={id} type="color" value={value} onChange={e => onChange(e.target.value)} />
        {swatches?.map(s => <button key={s} className="sw" style={{ background: s }} aria-label={`Use ${s}`} onClick={() => onChange(s)} />)}
      </div>
    </div>
  );
}

export function Text({ label, value, onChange, placeholder, multiline }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean }) {
  const id = useId();
  return (
    <div className="ctl">
      <label htmlFor={id}>{label}</label>
      {multiline ? <textarea id={id} rows={2} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} /> : <input id={id} type="text" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />}
    </div>
  );
}

export function Group({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return <fieldset className="grp"><legend>{title}</legend>{note && <p className="grp__note">{note}</p>}{children}</fieldset>;
}
