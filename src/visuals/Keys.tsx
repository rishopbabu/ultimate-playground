import { useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { simulate, type KeyMode, type Op } from './keys-model';

const LABEL: Record<Op, string> = { removeFirst: 'Remove the first item', reverse: 'Reverse the list', addTop: 'Add an item at the top', moveLastUp: 'Swap the last two' };

export default function Keys() {
  const [s, set, reset] = usePermalink('keys', { mode: 'index' as KeyMode });
  const [ops, setOps] = useState<Op[]>([]);
  const { rows } = simulate(ops, s.mode);
  const wrong = rows.filter((r) => r.mismatch).length;
  const add = (o: Op) => setOps((x) => [...x, o].slice(-12));
  return (
    <VisualFrame title="Why keys matter" onReset={() => { reset(); setOps([]); }}
      caption={`Each row has an input that remembers what was typed (here, "note for X"). Key = ${s.mode === 'id' ? 'item id (stable)' : 'array index (position)'}. After ${ops.length} change${ops.length === 1 ? '' : 's'}: ${wrong ? `${wrong} row${wrong === 1 ? '' : 's'} show the wrong note, because React matched them by ${s.mode === 'index' ? 'position' : 'key'}.` : 'every note is still with its own item.'}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Key <select value={s.mode} onChange={(e) => { set({ ...s, mode: e.target.value as KeyMode }); setOps([]); }} className="rounded-sm border border-line-strong bg-surface">
          <option value="index">key={'{index}'} (the position)</option><option value="id">key={'{item.id}'} (a stable id)</option></select></label>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {(Object.keys(LABEL) as Op[]).map((o) => <button key={o} type="button" onClick={() => add(o)} className="rounded-md border border-line-strong px-2 py-1 text-sm">{LABEL[o]}</button>)}
        <button type="button" onClick={() => setOps([])} className="rounded-md border border-line-strong px-2 py-1 text-xs">Start again</button>
      </div>
      <ul className="m-0 max-w-md list-none space-y-1 p-0" aria-label="Rendered list">
        {rows.length ? rows.map((r, i) => (
          <li key={i} className={`flex items-center gap-3 rounded-md border-2 px-3 py-2 ${r.mismatch ? 'border-danger' : 'border-line'}`}>
            <span className="w-8 text-xl font-bold">{r.item}</span>
            <span className="rounded-sm border border-line-strong bg-surface px-2 py-0.5 font-mono text-sm">note for {r.owner}</span>
            {r.mismatch && <span className="text-xs font-bold text-danger">✘ wrong note</span>}
          </li>
        )) : <li className="text-sm text-muted">The list is empty.</li>}
      </ul>
      <p className="m-0 mt-2 text-xs text-muted">The boxed text stands for state inside each row (an input the user typed in). With index keys, React keeps the state at each <em>position</em> and just changes the item shown there.</p>
    </VisualFrame>
  );
}
