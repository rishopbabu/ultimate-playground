import { useRef, useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { IDS, TREE, rendered, type Id } from './react-render-model';

const POS: Record<Id, { x: number; y: number }> = { App: { x: 210, y: 28 }, Header: { x: 60, y: 108 }, Counter: { x: 210, y: 108 }, Display: { x: 150, y: 188 }, Button: { x: 270, y: 188 }, Footer: { x: 360, y: 108 } };

export default function ReactRender() {
  const [s, set, reset] = usePermalink('react-render', { owner: 'Counter' as 'Counter' | 'App', memo: false });
  const [counts, setCounts] = useState<Record<Id, number>>(() => Object.fromEntries(IDS.map((i) => [i, 1])) as Record<Id, number>);
  const [last, setLast] = useState<Id[]>([]);
  const [flash, setFlash] = useState(0);
  const clicks = useRef(0);
  const hit = rendered(s.owner, s.memo);
  const click = () => {
    clicks.current++;
    setCounts((c) => { const n = { ...c }; for (const id of hit) n[id]++; return n; });
    setLast(hit); setFlash((f) => f + 1);
  };
  const clear = () => { setCounts(Object.fromEntries(IDS.map((i) => [i, 1])) as Record<Id, number>); setLast([]); clicks.current = 0; };
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); clear(); };
  return (
    <VisualFrame title="Which components re-render?" onReset={() => { reset(); clear(); }}
      caption={`Click the button to change the count (state lives in ${s.owner}${s.memo ? ', children wrapped in memo' : ''}). ${last.length ? `Last click re-rendered ${last.length} of 6: ${last.join(', ')}.` : 'Nothing has re-rendered yet.'} After ${clicks.current} click${clicks.current === 1 ? '' : 's'} the render totals are shown on each node.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>State lives in <select value={s.owner} onChange={(e) => change({ owner: e.target.value as 'Counter' | 'App' })} className="rounded-sm border border-line-strong bg-surface">
          <option value="Counter">Counter (close to where it is used)</option><option value="App">App (lifted to the top)</option></select></label>
        <label><input type="checkbox" checked={s.memo} onChange={(e) => change({ memo: e.target.checked })} /> wrap children in <code>memo</code></label>
        <button type="button" onClick={click} className="rounded-md bg-play px-3 py-1 font-bold text-on-play">+1 (change state)</button>
        <button type="button" onClick={clear} className="rounded-md border border-line-strong px-2 py-1 text-xs">Reset counts</button>
      </div>
      <svg viewBox="0 0 420 230" role="img" aria-label={`Component tree. Last click re-rendered: ${last.join(', ') || 'nothing yet'}`} className="h-auto w-full max-w-lg">
        {IDS.filter((i) => TREE[i].parent).map((i) => <line key={i} x1={POS[TREE[i].parent!].x} y1={POS[TREE[i].parent!].y} x2={POS[i].x} y2={POS[i].y} stroke="var(--line-strong)" strokeWidth="2" />)}
        {IDS.map((i) => {
          const on = last.includes(i), owns = i === s.owner;
          return (
            <g key={`${i}-${on ? flash : 'x'}`}>
              <rect x={POS[i].x - 42} y={POS[i].y - 17} width="84" height="34" rx="6" fill={on ? 'var(--highlighter)' : 'var(--bg-surface)'} stroke={owns ? 'var(--chart-2)' : 'var(--text-primary)'} strokeWidth={owns ? 4 : 2} />
              <text x={POS[i].x} y={POS[i].y - 2} textAnchor="middle" fontSize="12" fontWeight="700" fill={on ? 'var(--on-highlighter)' : 'var(--text-primary)'}>{i}</text>
              <text x={POS[i].x} y={POS[i].y + 11} textAnchor="middle" fontSize="10" fill={on ? 'var(--on-highlighter)' : 'var(--text-muted)'}>rendered {counts[i]}×</text>
            </g>
          );
        })}
      </svg>
      <p className="m-0 mt-1 text-xs text-muted">Yellow = re-rendered by the last click; the thick outline marks the component that owns the state. Re-rendering a component re-runs its function; it does not necessarily change the page.</p>
    </VisualFrame>
  );
}
