import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { ARRAY, binary, insertion, type Algo } from './invariant-model';

const LABEL: Record<Algo, string> = { binary: 'Binary search', 'binary-bug': 'Binary search with an off-by-one bug', insertion: 'Insertion sort' };
const UNSORTED = [5, 2, 9, 1, 5, 6, 0, 8];

export default function Invariant() {
  const [s, set, reset] = usePermalink('invariant', { algo: 'binary' as Algo, target: 12 });
  const [step, setStep] = useState(0);
  const steps = s.algo === 'insertion' ? insertion(UNSORTED) : binary(ARRAY, s.target, s.algo === 'binary-bug');
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const brokenSoFar = steps.slice(0, Math.min(step, steps.length - 1) + 1).some((x) => !x.holds);
  return (
    <VisualFrame title="Loop invariants: the claim that proves it works" onReset={() => { reset(); setStep(0); }}
      caption={`${cur.note} Invariant: ${cur.invariant} ${cur.holds ? 'It holds.' : 'It is FALSE here.'}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Algorithm <select value={s.algo} onChange={(e) => change({ algo: e.target.value as Algo })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(LABEL) as Algo[]).map((k) => <option key={k} value={k}>{LABEL[k]}</option>)}</select></label>
        {s.algo !== 'insertion' && <label>Target <input type="number" value={s.target} onChange={(e) => change({ target: +e.target.value || 0 })} className="w-16 rounded-sm border border-line-strong bg-surface px-1" /></label>}
      </div>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Array">
        {cur.arr.map((v, k) => {
          const inRange = cur.lo !== undefined && cur.hi !== undefined && k >= cur.lo && k <= cur.hi;
          const sortedPart = cur.i !== undefined && k < cur.i;
          return <div key={k} className="text-center"><div className={`h-9 w-10 rounded-sm border-2 pt-1 font-mono ${inRange || sortedPart ? 'border-ink bg-play text-on-play' : 'border-line bg-surface text-muted'} ${k === cur.mid ? 'ring-2 ring-brand' : ''}`}>{v}</div><div className="h-4 text-[10px] text-muted">{k === cur.lo ? 'lo' : ''}{k === cur.hi ? (k === cur.lo ? '/hi' : 'hi') : ''}{k === cur.mid ? ' mid' : ''}</div></div>;
        })}
      </div>
      <div role="status" className={`mt-2 inline-block rounded-md border-2 px-3 py-1 text-sm font-bold ${cur.holds ? 'border-brand text-brand' : 'border-danger text-danger'}`}>{cur.holds ? '✔ Invariant holds' : '✘ Invariant broken'}</div>
      <p className="m-0 mt-1 text-sm">{cur.invariant}</p>
      {brokenSoFar && <p className="m-0 mt-1 text-sm text-danger">The invariant failed earlier in this run, so the final answer cannot be trusted.</p>}
      <p className="m-0 mt-1 text-xs text-muted">{s.algo === 'insertion' ? 'Highlighted items are the sorted prefix.' : 'Highlighted items are the current search range [lo, hi]; the ringed cell is the middle being checked. Try target 12 with the buggy version.'}</p>
      {controls}
    </VisualFrame>
  );
}
