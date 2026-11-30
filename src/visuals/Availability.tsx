import { VisualFrame, usePermalink } from './frame';
import { downtimePerYearMinutes, nines, systemAvailability, tierAvailability, type Tier } from './sd-math';

const init: { tiers: Tier[] } = { tiers: [
  { name: 'Load balancer', availability: 0.9999, replicas: 1 },
  { name: 'App server', availability: 0.999, replicas: 1 },
  { name: 'Database', availability: 0.999, replicas: 1 },
] };
const pct = (a: number) => `${(a * 100).toFixed(a > 0.9999 ? 5 : 3)}%`;
const dur = (min: number) => (min >= 1440 ? `${(min / 1440).toFixed(1)} days` : min >= 60 ? `${(min / 60).toFixed(1)} h` : `${min.toFixed(1)} min`);

export default function Availability() {
  const [s, set, reset] = usePermalink('availability', init);
  const total = systemAvailability(s.tiers);
  const weakest = s.tiers.reduce((w, t) => (tierAvailability(t) < tierAvailability(w) ? t : w));
  const update = (i: number, patch: Partial<Tier>) => set({ tiers: s.tiers.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  return (
    <VisualFrame title="Availability calculator" onReset={reset}
      caption={`Tiers in series multiply: the whole system is ${pct(total)} available (${nines(total).toFixed(1)} nines), about ${dur(downtimePerYearMinutes(total))} of downtime a year. Weakest tier: ${weakest.name}.`}>
      <div className="flex flex-wrap items-stretch gap-2">
        {s.tiers.map((t, i) => (
          <div key={t.name} className="flex items-center gap-2">
            <div className={`rounded-md border-2 p-2 text-sm ${t === weakest ? 'border-danger' : 'border-line'} bg-surface`}>
              <p className="m-0 font-bold">{t.name}</p>
              <div className="my-1 flex gap-1">{Array.from({ length: t.replicas }, (_, r) => <span key={r} className="h-6 w-6 rounded-sm bg-brand" aria-hidden="true" />)}</div>
              <label className="block text-xs">each: <select value={t.availability} onChange={(e) => update(i, { availability: +e.target.value })} className="rounded-sm border border-line-strong bg-surface">
                {[0.99, 0.999, 0.9995, 0.9999].map((a) => <option key={a} value={a}>{pct(a)}</option>)}
              </select></label>
              <label className="block text-xs">replicas: {t.replicas}<input type="range" min={1} max={4} value={t.replicas} onChange={(e) => update(i, { replicas: +e.target.value })} className="block w-28" /></label>
              <p className="m-0 font-mono text-xs">tier: {pct(tierAvailability(t))}</p>
            </div>
            {i < s.tiers.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
          </div>
        ))}
      </div>
      <table className="mt-3 text-left text-sm">
        <tbody>
          <tr><th className="pr-4 font-normal text-muted">System availability</th><td className="font-mono font-bold">{pct(total)}</td></tr>
          <tr><th className="pr-4 font-normal text-muted">Downtime per year</th><td className="font-mono">{dur(downtimePerYearMinutes(total))}</td></tr>
          <tr><th className="pr-4 font-normal text-muted">Downtime per month</th><td className="font-mono">{dur(downtimePerYearMinutes(total) / 12)}</td></tr>
        </tbody>
      </table>
    </VisualFrame>
  );
}
