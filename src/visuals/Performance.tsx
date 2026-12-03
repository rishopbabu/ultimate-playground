import { useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { EXPLAIN, LABEL, calcRuns, click, sortUnits, type Strategy } from './perf-model';

export default function Performance() {
  const [s, set, reset] = usePermalink('perf', { strategy: 'none' as Strategy, items: 200, memoCalc: false });
  const [clicks, setClicks] = useState(0);
  const one = click(s.strategy, s.items);
  const total = { components: one.components * clicks, itemRenders: one.itemRenders * clicks };
  const runs = calcRuns(clicks + 1, s.memoCalc); // +1: the first render
  const maxBar = Math.max(1, s.items + 2);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setClicks(0); };
  return (
    <VisualFrame title="What does one unrelated click cost?" onReset={() => { reset(); setClicks(0); }}
      caption={`${LABEL[s.strategy]}: each click on the theme toggle causes ${one.components} component render${one.components === 1 ? '' : 's'} (${one.itemRenders} list items). After ${clicks} click${clicks === 1 ? '' : 's'}: ${total.components.toLocaleString()} component renders. ${EXPLAIN[s.strategy]}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Strategy <select value={s.strategy} onChange={(e) => change({ strategy: e.target.value as Strategy })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(LABEL) as Strategy[]).map((k) => <option key={k} value={k}>{LABEL[k]}</option>)}</select></label>
        <label>List items {s.items}<input type="range" min={20} max={1000} step={20} value={s.items} onChange={(e) => change({ items: +e.target.value })} className="ml-2 w-32 align-middle" /></label>
        <button type="button" onClick={() => setClicks((c) => c + 1)} className="rounded-md bg-play px-3 py-1 font-bold text-on-play">Toggle theme (click)</button>
      </div>
      <div className="max-w-xl space-y-2 text-sm">
        <div><div className="flex justify-between"><span>Components re-rendered per click</span><strong>{one.components}</strong></div>
          <div className="h-3 rounded-sm bg-surface"><div className="h-3 rounded-sm bg-brand" style={{ width: `${(one.components / maxBar) * 100}%` }} /></div></div>
        <p className="m-0">Total after {clicks} click{clicks === 1 ? '' : 's'}: <strong>{total.components.toLocaleString()}</strong> component renders.</p>
      </div>
      <div className="mt-4 max-w-xl rounded-md border border-line p-3 text-sm">
        <p className="m-0 font-bold">An expensive calculation: sorting the list on every render</p>
        <label className="mt-1 block"><input type="checkbox" checked={s.memoCalc} onChange={(e) => set({ ...s, memoCalc: e.target.checked })} /> wrap it in <code>useMemo(() =&gt; sort(items), [items])</code></label>
        <p className="m-0 mt-1">After {clicks + 1} render{clicks === 0 ? '' : 's'}: the sort ran <strong>{runs}</strong> time{runs === 1 ? '' : 's'} ≈ <strong>{(runs * sortUnits(s.items)).toLocaleString()}</strong> comparisons.</p>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">Numbers come from a model of React's rules, not a stopwatch. A real app is measured with the React DevTools Profiler.</p>
    </VisualFrame>
  );
}
