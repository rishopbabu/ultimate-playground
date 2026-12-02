import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { plan, type Problem } from './dp-table';

const clean = (v: string) => v.toLowerCase().replace(/[^a-z]/g, '').slice(0, 8);

export default function DpTable() {
  const [s, set, reset] = usePermalink('dp-table', { p: 'edit-distance' as Problem, a: 'horse', b: 'ros', m: 3, n: 4 });
  const [step, setStep] = useState(0);
  const steps = plan(s.p, s.a, s.b, s.m, s.n);
  const k = Math.min(step, steps.length - 1);
  const cur = steps[k];
  const controls = useTimeline(steps.length, step, setStep);
  const rows = s.p === 'edit-distance' ? s.a.length + 1 : s.m;
  const cols = s.p === 'edit-distance' ? s.b.length + 1 : s.n;
  const value = (i: number, j: number) => { const idx = steps.findIndex((x) => x.cell[0] === i && x.cell[1] === j); return idx >= 0 && idx <= k ? steps[idx].value : null; };
  const isDep = (i: number, j: number) => cur.deps.some((d) => d[0] === i && d[1] === j);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const cell = (i: number, j: number) => `h-9 w-9 border text-center font-mono text-sm ${cur.cell[0] === i && cur.cell[1] === j ? 'border-ink bg-play font-bold text-on-play' : isDep(i, j) ? 'border-brand bg-surface font-bold text-brand ring-2 ring-brand' : 'border-line bg-surface'}`;
  return (
    <VisualFrame title="Dynamic programming table" onReset={() => { reset(); setStep(0); }}
      caption={`Cell (${cur.cell[0]}, ${cur.cell[1]}) = ${cur.value}. ${cur.why} Final answer: ${steps.at(-1)!.value}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Problem <select value={s.p} onChange={(e) => change({ p: e.target.value as Problem })} className="rounded-sm border border-line-strong bg-surface">
          <option value="edit-distance">Edit distance</option><option value="unique-paths">Unique paths</option></select></label>
        {s.p === 'edit-distance' ? (<>
          <label>From <input value={s.a} onChange={(e) => change({ a: clean(e.target.value) })} className="w-24 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
          <label>To <input value={s.b} onChange={(e) => change({ b: clean(e.target.value) })} className="w-24 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
        </>) : (<>
          <label>rows {s.m}<input type="range" min={2} max={7} value={s.m} onChange={(e) => change({ m: +e.target.value })} className="ml-2 w-24 align-middle" /></label>
          <label>cols {s.n}<input type="range" min={2} max={7} value={s.n} onChange={(e) => change({ n: +e.target.value })} className="ml-2 w-24 align-middle" /></label>
        </>)}
      </div>
      <table className="border-collapse" aria-label="DP table">
        {s.p === 'edit-distance' && <thead><tr><th /><th className="text-xs text-muted">""</th>{[...s.b].map((c, j) => <th key={j} className="text-xs text-muted">{c}</th>)}</tr></thead>}
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              {s.p === 'edit-distance' && <th className="pr-1 text-xs text-muted">{i === 0 ? '""' : s.a[i - 1]}</th>}
              {Array.from({ length: cols }, (_, j) => <td key={j} className={cell(i, j)}>{value(i, j) ?? ''}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="m-0 mt-1 text-xs text-muted">Orange cell = being filled now · ringed cells = the earlier answers it is built from.</p>
      {controls}
    </VisualFrame>
  );
}
