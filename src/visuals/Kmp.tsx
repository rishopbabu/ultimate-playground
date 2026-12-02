import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { lps, naive, search } from './kmp-model';

const clean = (v: string, n: number) => v.toLowerCase().replace(/[^a-z]/g, '').slice(0, n);

export default function Kmp() {
  const [s, set, reset] = usePermalink('kmp', { text: 'abxabcabcaby', pat: 'abcaby' });
  const [step, setStep] = useState(0);
  const steps = search(s.text, s.pat);
  const table = lps(s.pat);
  const idx = Math.min(step, Math.max(0, steps.length - 1));
  const cur = steps[idx];
  const controls = useTimeline(Math.max(1, steps.length), step, setStep);
  const nv = naive(s.text, s.pat);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const offset = cur ? cur.i - cur.j : 0;
  const cell = (on: boolean, good: boolean | null) => `h-8 w-8 rounded-sm border text-center font-mono leading-8 ${on ? (good === false ? 'border-danger bg-surface text-danger' : good ? 'border-ink bg-play text-on-play' : 'border-ink') : 'border-line bg-surface'}`;
  const final = steps.at(-1);
  return (
    <VisualFrame title="KMP string search" onReset={() => { reset(); setStep(0); }}
      caption={cur ? `${cur.note} Comparisons so far: ${cur.comparisons}. ${idx === steps.length - 1 ? `Done: found at ${final!.found.length ? final!.found.join(', ') : 'no position'}. KMP used ${final!.comparisons} comparisons; the naive search needs ${nv.comparisons}.` : ''}` : 'Enter some text and a pattern.'}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Text <input value={s.text} onChange={(e) => change({ text: clean(e.target.value, 24) })} className="w-56 max-w-full rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
        <label>Pattern <input value={s.pat} onChange={(e) => change({ pat: clean(e.target.value, 10) })} className="w-32 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
      </div>
      {cur && (
        <div className="overflow-x-auto">
          <div className="flex" role="group" aria-label="Text">
            {[...s.text].map((c, i) => <div key={i} className={cell(i === cur.i, cur.match)}>{c}</div>)}
          </div>
          <div className="flex" style={{ marginLeft: offset * 32 }} role="group" aria-label="Pattern aligned under the text">
            {[...s.pat].map((c, j) => <div key={j} className={cell(j === cur.j, cur.match)}>{c}</div>)}
          </div>
          <p className="m-0 mt-3 text-xs font-bold text-muted">Failure table for “{s.pat}”: how far j falls back after a mismatch</p>
          <table className="border-collapse text-center font-mono text-sm"><tbody>
            <tr>{[...s.pat].map((c, j) => <td key={j} className={`h-7 w-8 border border-line ${j === cur.j ? 'bg-play text-on-play' : ''}`}>{c}</td>)}</tr>
            <tr>{table.map((v, j) => <td key={j} className={`h-7 w-8 border border-line ${j === cur.j - 1 ? 'bg-play text-on-play' : ''}`}>{v}</td>)}</tr>
          </tbody></table>
          <p className="m-0 mt-2 text-sm"><strong>Matches found so far:</strong> {cur.found.length ? cur.found.join(', ') : 'none'}</p>
        </div>
      )}
      {controls}
    </VisualFrame>
  );
}
