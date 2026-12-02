import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { longestUnique, pairSum } from './window-model';

const nums = (v: string) => v.split(/[ ,]+/).map(Number).filter((n) => Number.isFinite(n) && v.trim() !== '').slice(0, 12);

export default function SlidingWindow() {
  const [s, set, reset] = usePermalink('window', { mode: 'window' as 'window' | 'pair', text: 'abcabcbb', arr: '1, 3, 4, 6, 8, 11', target: 10 });
  const [step, setStep] = useState(0);
  const cells: string[] = s.mode === 'window' ? [...s.text] : nums(s.arr).sort((a, b) => a - b).map(String);
  const steps = s.mode === 'window' ? longestUnique(s.text) : pairSum(cells.map(Number), s.target);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const inWin = (i: number) => (s.mode === 'window' ? i >= cur.left && i <= cur.right : i === cur.left || i === cur.right);
  const caption = s.mode === 'window'
    ? `${cur.note} Window "${s.text.slice(cur.left, cur.right + 1)}" (length ${Math.max(0, cur.right - cur.left + 1)}); best so far ${cur.best}${cur.best ? ` ("${s.text.slice(cur.bestFrom, cur.bestFrom + cur.best)}")` : ''}.`
    : `${cur.note}`;
  return (
    <VisualFrame title="Two pointers and sliding window" onReset={() => { reset(); setStep(0); }} caption={caption}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Technique <select value={s.mode} onChange={(e) => change({ mode: e.target.value as 'window' | 'pair' })} className="rounded-sm border border-line-strong bg-surface">
          <option value="window">Sliding window: longest substring with no repeats</option><option value="pair">Two pointers: pair with a target sum</option></select></label>
        {s.mode === 'window'
          ? <label>Text <input value={s.text} onChange={(e) => change({ text: e.target.value.replace(/[^a-z]/gi, '').toLowerCase().slice(0, 16) })} className="w-40 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
          : <><label>Sorted numbers <input value={s.arr} onChange={(e) => change({ arr: e.target.value.replace(/[^0-9, -]/g, '') })} className="w-44 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
              <label>Target <input type="number" value={s.target} onChange={(e) => change({ target: +e.target.value || 0 })} className="w-16 rounded-sm border border-line-strong bg-surface px-1" /></label></>}
      </div>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Items">
        {cells.map((c, i) => (
          <div key={i} className="text-center">
            <div className={`h-10 w-10 rounded-sm border-2 pt-1.5 font-mono text-lg ${inWin(i) ? 'border-ink bg-play text-on-play' : 'border-line-strong bg-surface'}`}>{c}</div>
            <div className="h-4 text-xs font-bold text-muted">{s.mode === 'pair' ? (i === cur.left ? 'L' : i === cur.right ? 'R' : '') : (i === cur.left ? 'L' : i === cur.right ? 'R' : '')}</div>
          </div>
        ))}
      </div>
      <p className="m-0 mt-1 text-xs text-muted">{s.mode === 'window' ? 'The highlighted cells are the current window; L and R are its edges.' : 'L starts at the smallest value, R at the largest; each step moves exactly one of them.'}</p>
      {controls}
    </VisualFrame>
  );
}
