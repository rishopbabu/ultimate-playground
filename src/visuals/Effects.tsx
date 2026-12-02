import { useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { DEPS_LABEL, simulate, type Action, type Deps } from './effects-model';

const KIND = { render: 'Render', effect: 'Effect', cleanup: 'Cleanup' } as const;
const STYLE = { render: 'border-line-strong', effect: 'border-brand text-brand', cleanup: 'border-danger text-danger' } as const;

export default function Effects() {
  const [s, set, reset] = usePermalink('effects', { deps: 'count' as Deps, cleanup: true, strict: false });
  const [actions, setActions] = useState<Action[]>(['mount']);
  const r = simulate(s.deps, actions, { cleanup: s.cleanup, strict: s.strict });
  const add = (a: Action) => setActions((x) => [...x, a].slice(-40));
  const btn = 'rounded-md border border-line-strong px-2 py-1 text-sm disabled:opacity-50';
  return (
    <VisualFrame title="useEffect: when does it run?" onReset={() => { reset(); setActions(['mount']); }}
      caption={`${DEPS_LABEL[s.deps]}. So far: ${r.effectRuns} effect run${r.effectRuns === 1 ? '' : 's'}, ${r.cleanups} cleanup${r.cleanups === 1 ? '' : 's'}${r.leaked ? `, and ${r.leaked} effect${r.leaked === 1 ? '' : 's'} that were never cleaned up (a leak)` : ''}. ${r.mounted ? 'The component is on the page.' : 'The component is not on the page.'}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Dependencies <select value={s.deps} onChange={(e) => { set({ ...s, deps: e.target.value as Deps }); setActions(['mount']); }} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(DEPS_LABEL) as Deps[]).map((d) => <option key={d} value={d}>{DEPS_LABEL[d]}</option>)}</select></label>
        <label><input type="checkbox" checked={s.cleanup} onChange={(e) => set({ ...s, cleanup: e.target.checked })} /> effect returns a cleanup</label>
        <label><input type="checkbox" checked={s.strict} onChange={(e) => { set({ ...s, strict: e.target.checked }); setActions(['mount']); }} /> StrictMode (development)</label>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={r.mounted} onClick={() => add('mount')}>Mount</button>
        <button type="button" className={btn} disabled={!r.mounted} onClick={() => add('count')}>Change count (count = {r.count})</button>
        <button type="button" className={btn} disabled={!r.mounted} onClick={() => add('other')}>Change other state ({r.other})</button>
        <button type="button" className={btn} disabled={!r.mounted} onClick={() => add('unmount')}>Unmount</button>
        <button type="button" className={btn} onClick={() => setActions(['mount'])}>Clear</button>
      </div>
      <ol className="m-0 max-h-72 list-none space-y-1 overflow-auto p-0" aria-label="Timeline of renders, effects and cleanups">
        {r.entries.map((e, i) => <li key={i} className={`flex gap-2 rounded-sm border-l-4 bg-surface px-2 py-1 text-sm ${STYLE[e.kind]}`}><span className="w-16 shrink-0 text-xs font-bold uppercase">{KIND[e.kind]}</span><span>{e.text}</span></li>)}
      </ol>
      <p className="m-0 mt-2 text-xs text-muted">Read from top to bottom. React renders first, then runs effects after the page is updated. Before an effect runs again, the previous one is cleaned up.</p>
    </VisualFrame>
  );
}
