import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { run } from './union-find-model';

const N = 8;
const PRESETS: Record<string, [number, number][]> = {
  groups: [[0, 1], [2, 3], [4, 5], [1, 3], [6, 7], [5, 7], [0, 6]],
  cycle: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6]],
  chain: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
};

export default function UnionFind() {
  const [s, set, reset] = usePermalink('union-find', { preset: 'groups', compress: true });
  const [step, setStep] = useState(0);
  const pairs = PRESETS[s.preset] ?? PRESETS.groups;
  const steps = run(N, pairs, s.compress);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const roots = cur.parent.map((p, i) => (p === i ? i : -1)).filter((x) => x >= 0);
  const members = (r: number) => cur.parent.map((_, i) => i).filter((i) => { let x = i; while (cur.parent[x] !== x) x = cur.parent[x]; return x === r; });
  return (
    <VisualFrame title="Union-Find (disjoint sets)" onReset={() => { reset(); setStep(0); }} caption={`${cur.note} Parent array: [${cur.parent.join(', ')}].`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Connections <select value={s.preset} onChange={(e) => change({ preset: e.target.value })} className="rounded-sm border border-line-strong bg-surface">
          <option value="groups">Two groups merging</option><option value="cycle">Contains a cycle</option><option value="chain">One long chain</option></select></label>
        <label><input type="checkbox" checked={s.compress} onChange={(e) => change({ compress: e.target.checked })} /> path compression</label>
        <span className="text-muted">Connection {Math.min(step, pairs.length)}/{pairs.length}{step > 0 ? `: ${pairs[Math.min(step, pairs.length) - 1].join(' – ')}` : ''}</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {roots.map((r) => (
          <div key={r} className="rounded-md border border-line p-2">
            <p className="m-0 text-xs font-bold text-muted">root {r} · {cur.size[r]} item{cur.size[r] === 1 ? '' : 's'}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {members(r).map((m) => (
                <span key={m} className={`rounded-sm border px-2 py-1 font-mono text-sm ${m === r ? 'border-ink bg-play text-on-play' : m === cur.a || m === cur.b ? 'border-brand ring-2 ring-brand' : 'border-line-strong bg-surface'}`}>
                  {m}{m !== r && <span className="text-xs text-muted"> →{cur.parent[m]}</span>}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="m-0 mt-2 text-sm"><strong>Sets:</strong> {cur.sets}{step > 0 && !cur.merged ? <span className="text-danger"> · redundant connection</span> : null}</p>
      <p className="m-0 mt-1 text-xs text-muted">Orange = the set's root · ringed = the two items just connected · “→p” = that item's parent.</p>
      {controls}
    </VisualFrame>
  );
}
