import { useMemo } from 'react';
import { VisualFrame, usePermalink, useTimeline } from './frame';

// Stepped visual — exercises the shared time controls.
const ARR = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91, 104, 120, 133, 150, 177, 199];

export default function BinarySearch() {
  const [s, set, reset] = usePermalink('binary-search', { target: 72, step: 0 });
  const trace = useMemo(() => {
    const t: { lo: number; hi: number; mid: number; note: string }[] = [];
    let lo = 0, hi = ARR.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const v = ARR[mid];
      const note = v === s.target ? `nums[${mid}] = ${v} — found it in ${t.length + 1} checks.`
        : v < s.target ? `nums[${mid}] = ${v} < ${s.target}: discard the left half.` : `nums[${mid}] = ${v} > ${s.target}: discard the right half.`;
      t.push({ lo, hi, mid, note });
      if (v === s.target) break;
      v < s.target ? (lo = mid + 1) : (hi = mid - 1);
    }
    if (ARR[t[t.length - 1].mid] !== s.target) t.push({ lo, hi: lo - 1, mid: -1, note: `Range is empty: ${s.target} is not in the array (${t.length} checks).` });
    return t;
  }, [s.target]);
  const step = Math.min(s.step, trace.length - 1);
  const cur = trace[step];
  const controls = useTimeline(trace.length, step, (n) => set({ ...s, step: n }));
  return (
    <VisualFrame title="Binary search" caption={cur.note} onReset={reset}>
      <div className="flex flex-wrap gap-1" role="list">
        {ARR.map((v, i) => {
          const live = i >= cur.lo && i <= cur.hi;
          return (
            <div key={i} role="listitem" aria-current={i === cur.mid ? 'true' : undefined}
              className={`flex h-12 w-11 flex-col items-center justify-center rounded-sm border text-sm transition-opacity duration-(--motion-base) ${i === cur.mid ? 'border-2 border-ink bg-play font-bold text-on-play' : live ? 'border-brand bg-surface' : 'border-line bg-canvas opacity-40'}`}>
              {v}<span className="text-[10px] text-muted">{i}</span>
            </div>
          );
        })}
      </div>
      {controls}
      <label className="mt-2 block text-sm">target <select value={s.target} onChange={(e) => set({ target: +e.target.value, step: 0 })} className="rounded-sm border border-line-strong bg-surface">
        {[...ARR, 60].map((v) => <option key={v}>{v}</option>)}
      </select></label>
    </VisualFrame>
  );
}
