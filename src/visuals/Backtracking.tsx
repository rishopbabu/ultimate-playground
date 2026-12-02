import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { record, type Kind } from './backtracking-model';

const LABEL: Record<Kind, string> = { subsets: 'Subsets of 1..n', permutations: 'Permutations of 1..n', parentheses: 'Balanced parentheses (n pairs)' };
const BADGE = { start: 'Start', choose: 'Choose', save: 'Save answer', prune: 'Prune', undo: 'Undo (backtrack)' } as const;

export default function Backtracking() {
  const [s, set, reset] = usePermalink('backtracking', { kind: 'subsets' as Kind, n: 3 });
  const [step, setStep] = useState(0);
  const n = s.kind === 'parentheses' ? Math.min(s.n, 3) : Math.min(s.n, 4);
  const steps = record(s.kind, n);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const text = (r: string[]) => (s.kind === 'parentheses' ? r.join('') : `[${r.join(', ')}]`);
  return (
    <VisualFrame title="Backtracking: choose, explore, undo" onReset={() => { reset(); setStep(0); }}
      caption={`${BADGE[cur.action]}: ${cur.note} Path is ${s.kind === 'parentheses' ? `"${cur.path.join('')}"` : `[${cur.path.join(', ')}]`}; ${cur.results.length} answer${cur.results.length === 1 ? '' : 's'} saved.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Problem <select value={s.kind} onChange={(e) => change({ kind: e.target.value as Kind })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(LABEL) as Kind[]).map((k) => <option key={k} value={k}>{LABEL[k]}</option>)}</select></label>
        <label>n = {n}<input type="range" min={1} max={s.kind === 'parentheses' ? 3 : 4} value={n} onChange={(e) => change({ n: +e.target.value })} className="ml-2 w-24 align-middle" /></label>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <div>
          <p className="m-0 text-xs font-bold text-muted">Current path (depth {cur.depth})</p>
          <div className="mt-1 flex min-h-10 items-center gap-1" aria-hidden="true">
            {cur.path.length ? cur.path.map((p, i) => <span key={i} className="rounded-sm border border-ink bg-play px-2 py-1 font-mono text-on-play">{p}</span>) : <span className="text-sm text-muted">empty</span>}
          </div>
          <p className={`mt-2 inline-block rounded-sm border px-2 py-0.5 text-xs font-bold ${cur.action === 'prune' ? 'border-danger text-danger' : cur.action === 'save' ? 'border-brand text-brand' : 'border-line-strong'}`}>{BADGE[cur.action]}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-xs font-bold text-muted">Saved answers ({cur.results.length})</p>
          <ul className="m-0 mt-1 flex list-none flex-wrap gap-1 p-0">
            {cur.results.length ? cur.results.map((r, i) => <li key={i} className="rounded-sm border border-line px-2 font-mono text-sm">{text(r)}</li>) : <li className="text-sm text-muted">none yet</li>}
          </ul>
        </div>
      </div>
      {controls}
    </VisualFrame>
  );
}
