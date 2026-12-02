import { VisualFrame, usePermalink } from './frame';
import { best, bruteForce, duration, greedy, instance, verify } from './hardness-model';

const MAX_RUN = 18; // brute force really runs up to here; beyond it we only project the cost

export default function Hardness() {
  const [s, set, reset] = usePermalink('hardness', { n: 12, worst: true });
  const nums = instance(Math.min(s.n, MAX_RUN));
  const total = nums.reduce((a, b) => a + b, 0);
  const target = s.worst ? total + 1 : Math.floor(total / 2);   // total + 1 can never be reached: forces the full search
  const run = bruteForce(nums, target);
  const space = 2 ** s.n;
  const g = greedy(nums, Math.floor(total / 2));
  const opt = s.n <= MAX_RUN ? best(nums, Math.floor(total / 2)) : null;
  const check = run.found ? verify(run.found, target) : null;
  const ns = Array.from({ length: 11 }, (_, i) => 10 + i * 5);
  return (
    <VisualFrame title="Hard to find, easy to check" onReset={reset}
      caption={`With n = ${s.n} numbers there are ${space.toLocaleString()} subsets. ${s.n <= MAX_RUN ? `Searching for a subset summing to ${target} examined ${run.checks.toLocaleString()} of them${run.found ? `, found ${run.found.join(' + ')}` : ' and found none'}.` : `Brute force is projected at about ${duration(space)} on a machine doing a billion checks a second.`} Checking a proposed answer takes ${check ? check.steps : 'at most ' + s.n} step${check?.steps === 1 ? '' : 's'}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Numbers n = {s.n}<input type="range" min={4} max={60} value={s.n} onChange={(e) => set({ ...s, n: +e.target.value })} className="ml-2 w-40 align-middle" /></label>
        <label><input type="checkbox" checked={s.worst} onChange={(e) => set({ ...s, worst: e.target.checked })} /> impossible target (worst case: look at everything)</label>
      </div>
      <div className="grid gap-3 text-sm md:grid-cols-3">
        <div className="rounded-md border border-line p-2"><p className="m-0 text-xs font-bold text-muted">Find (brute force)</p><p className="m-0 text-2xl font-bold">{s.n <= MAX_RUN ? run.checks.toLocaleString() : space.toLocaleString()}</p><p className="m-0 text-xs text-muted">subsets examined · about {duration(s.n <= MAX_RUN ? run.checks : space)}</p></div>
        <div className="rounded-md border border-line p-2"><p className="m-0 text-xs font-bold text-muted">Check a proposed answer</p><p className="m-0 text-2xl font-bold">{check ? check.steps : s.n}</p><p className="m-0 text-xs text-muted">additions · always fast (polynomial)</p></div>
        <div className="rounded-md border border-line p-2"><p className="m-0 text-xs font-bold text-muted">Greedy heuristic (half the total)</p><p className="m-0 text-2xl font-bold">{opt === null ? '—' : `${g.sum} / ${opt}`}</p><p className="m-0 text-xs text-muted">{opt === null ? 'exhaustive best too slow to run here' : g.sum === opt ? 'reached the best possible' : 'close but not the best: a heuristic, not a proof'}</p></div>
      </div>
      <table className="mt-3 border-collapse text-center font-mono text-xs" aria-label="Search cost against n">
        <thead><tr className="text-muted"><th className="px-2">n</th><th className="px-2">n² (checking, easy)</th><th className="px-2">2ⁿ (searching, hard)</th><th className="px-2 text-left">at a billion per second</th></tr></thead>
        <tbody>{ns.map((n) => <tr key={n} className={n === Math.round(s.n / 5) * 5 ? 'font-bold' : ''}><td className="px-2">{n}</td><td className="px-2">{(n * n).toLocaleString()}</td><td className="px-2">{n >= 50 ? (2 ** n).toExponential(1) : (2 ** n).toLocaleString()}</td><td className="px-2 text-left">{duration(2 ** n)}</td></tr>)}</tbody>
      </table>
      <p className="m-0 mt-1 text-xs text-muted">Brute force really runs up to n = {MAX_RUN}; above that the cost is projected. Every extra number doubles the search, while checking an answer barely changes.</p>
    </VisualFrame>
  );
}
