import { useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { replay } from './hooks-model';

export default function HookSlots() {
  const [s, set, reset] = usePermalink('hook-slots', { conditional: false });
  const [shows, setShows] = useState<boolean[]>([true]);
  const renders = replay(shows, s.conditional);
  const cur = renders.at(-1)!;
  const change = (conditional: boolean) => { set({ ...s, conditional }); setShows([true]); };
  const code = s.conditional
    ? "const [name] = useState('Ana');\nif (showExtra) {\n  const [extra] = useState('extra'); // ✘ conditional\n}\nconst [age] = useState(30);"
    : "const [name] = useState('Ana');\nconst [extra] = useState('extra');\nconst [age] = useState(30);";
  const btn = 'rounded-md border border-line-strong px-2 py-1 text-sm';
  return (
    <VisualFrame title="Why hooks keep their order" onReset={() => { reset(); setShows([true]); }}
      caption={`Render ${cur.n} (showExtra = ${String(cur.showExtra)}): React matched ${cur.rows.length} hook call${cur.rows.length === 1 ? '' : 's'} to slots by position. ${cur.problem || 'Every hook reads the slot it created.'}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label><input type="radio" name="hook-cond" checked={!s.conditional} onChange={() => change(false)} /> hooks always called (correct)</label>
        <label><input type="radio" name="hook-cond" checked={s.conditional} onChange={() => change(true)} /> one hook inside an <code>if</code> (breaks the rules)</label>
      </div>
      <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{code}</pre>
      <div className="my-3 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => setShows((x) => [...x, true].slice(-8))}>Re-render with showExtra = true</button>
        <button type="button" className={btn} onClick={() => setShows((x) => [...x, false].slice(-8))}>Re-render with showExtra = false</button>
        <button type="button" className={btn} onClick={() => setShows([true])}>Start again</button>
      </div>
      <table className="border-collapse text-left text-sm" aria-label="Hook slots on the latest render">
        <thead><tr className="text-xs text-muted"><th className="pr-3">slot</th><th className="pr-3">hook being called</th><th className="pr-3">value it receives</th><th>slot was created by</th></tr></thead>
        <tbody>
          {cur.rows.map((r) => (
            <tr key={r.slot} className={r.mismatch ? 'font-bold text-danger' : ''}>
              <td className="pr-3 font-mono">{r.slot}</td><td className="pr-3 font-mono text-xs">{r.hook}</td><td className="pr-3 font-mono">{r.value}</td><td className="font-mono text-xs">{r.owner}{r.mismatch ? '  ✘ mismatch' : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {cur.problem && <p role="alert" className="m-0 mt-2 rounded-md border border-danger p-2 text-sm text-danger">{cur.problem}</p>}
      <p className="m-0 mt-1 text-xs text-muted">Render history: {renders.map((r) => (r.showExtra ? 'T' : 'F')).join(' → ')}. React has no names for hooks, only their order, so the order must be identical on every render.</p>
    </VisualFrame>
  );
}
