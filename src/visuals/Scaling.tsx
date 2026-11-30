import { VisualFrame, usePermalink } from './frame';

// Illustrative server sizes: capacity in requests/s and monthly price (bigger machines cost more per request).
const SIZES = [
  { name: 'Small', rps: 500, cost: 50 },
  { name: 'Large', rps: 4000, cost: 600 },
  { name: 'X-Large', rps: 16000, cost: 4000 },
];
type S = { load: number; mode: 'vertical' | 'horizontal'; size: number };
const init: S = { load: 1200, mode: 'vertical', size: 0 };

export default function Scaling() {
  const [s, set, reset] = usePermalink<S>('scaling', init);
  const vertical = s.mode === 'vertical';
  const server = SIZES[vertical ? s.size : 0];
  const count = vertical ? 1 : Math.max(2, Math.ceil(s.load / (server.rps * 0.7))); // keep ≤70% busy, min 2 for redundancy
  const capacity = count * server.rps;
  const util = Math.min(s.load / capacity, 1.5);
  const overloaded = s.load > capacity;
  const cost = count * server.cost + (vertical ? 0 : 20); // + load balancer
  const caption = overloaded
    ? `Overloaded: ${s.load.toLocaleString()} req/s on ${capacity.toLocaleString()} req/s of capacity. ${vertical && s.size === SIZES.length - 1 ? 'There is no bigger machine — vertical scaling has a ceiling.' : vertical ? 'Buy a bigger machine…' : ''}`
    : vertical ? `One ${server.name} server at ${Math.round(util * 100)}% busy. It's simple, but it's a single point of failure.`
    : `${count} small servers behind a load balancer, each ~${Math.round(util * 100)}% busy. Losing one is survivable, and you can keep adding more.`;
  return (
    <VisualFrame title="Vertical vs horizontal scaling" onReset={reset} caption={caption}>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label>Traffic: {s.load.toLocaleString()} req/s<input type="range" min={100} max={40000} step={100} value={s.load} onChange={(e) => set({ ...s, load: +e.target.value })} className="block w-64" /></label>
        <fieldset className="border-0 p-0"><legend className="text-xs text-muted">Strategy</legend>
          <label className="mr-3"><input type="radio" name="scale-mode" checked={vertical} onChange={() => set({ ...s, mode: 'vertical' })} /> Vertical (bigger box)</label>
          <label><input type="radio" name="scale-mode" checked={!vertical} onChange={() => set({ ...s, mode: 'horizontal' })} /> Horizontal (more boxes)</label>
        </fieldset>
        {vertical && <label>Machine <select value={s.size} onChange={(e) => set({ ...s, size: +e.target.value })} className="rounded-sm border border-line-strong bg-surface">
          {SIZES.map((z, i) => <option key={z.name} value={i}>{z.name} — {z.rps.toLocaleString()} req/s, ${z.cost}/mo</option>)}
        </select></label>}
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        {!vertical && <span className="rounded-md border-2 border-brand px-2 py-1 text-xs font-bold">Load balancer →</span>}
        {Array.from({ length: Math.min(count, 40) }, (_, i) => (
          <div key={i} className="flex flex-col items-center" title={`server ${i + 1}`}>
            <div className="relative w-8 overflow-hidden rounded-sm border border-line-strong bg-canvas" style={{ height: vertical ? 40 + s.size * 30 : 40 }}>
              <div className={`absolute bottom-0 w-full ${overloaded ? 'bg-danger' : util > 0.8 ? 'bg-warning' : 'bg-success'}`} style={{ height: `${Math.min(util, 1) * 100}%` }} />
            </div>
          </div>
        ))}
        {count > 40 && <span className="text-xs text-muted">+{count - 40} more</span>}
      </div>
      <table className="mt-3 text-left text-sm"><tbody>
        <tr><th className="pr-4 font-normal text-muted">Servers</th><td className="font-mono">{count} × {server.name}</td></tr>
        <tr><th className="pr-4 font-normal text-muted">Capacity</th><td className="font-mono">{capacity.toLocaleString()} req/s</td></tr>
        <tr><th className="pr-4 font-normal text-muted">Monthly cost</th><td className="font-mono">${cost.toLocaleString()}</td></tr>
        <tr><th className="pr-4 font-normal text-muted">Survives one server failing?</th><td className="font-mono">{count > 1 && (count - 1) * server.rps >= s.load ? 'yes' : 'no'}</td></tr>
      </tbody></table>
    </VisualFrame>
  );
}
