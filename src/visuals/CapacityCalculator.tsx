import { VisualFrame, usePermalink } from './frame';

// PLAN §11.1 item 4 / §11.8: back-of-envelope estimator with case-study presets.
const DAY = 86_400;
const presets = {
  'URL shortener': { writesPerDay: 3_300_000, readRatio: 100, bytes: 500, years: 5, peak: 2 },
  'Chat app': { writesPerDay: 2_000_000_000, readRatio: 5, bytes: 100, years: 3, peak: 3 },
  'Photo feed': { writesPerDay: 10_000_000, readRatio: 100, bytes: 200_000, years: 5, peak: 2 },
};
type S = (typeof presets)['URL shortener'];
const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
const bytes = (b: number) => { let i = 0; while (b >= 1000 && i < units.length - 1) { b /= 1000; i++; } return `${b.toFixed(b < 10 ? 1 : 0)} ${units[i]}`; };
const num = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : n.toFixed(n < 10 ? 1 : 0));

const fields: [keyof S, string, number, number, number][] = [
  ['writesPerDay', 'New items per day', 1_000, 5_000_000_000, 0],
  ['readRatio', 'Reads per write', 1, 1000, 0],
  ['bytes', 'Bytes per item', 10, 5_000_000, 0],
  ['years', 'Retention (years)', 1, 10, 1],
  ['peak', 'Peak ÷ average', 1, 10, 1],
];

export default function CapacityCalculator() {
  const [s, set, reset] = usePermalink<S>('capacity', presets['URL shortener']);
  const wqps = s.writesPerDay / DAY, rqps = wqps * s.readRatio;
  const perYear = s.writesPerDay * 365 * s.bytes, total = perYear * s.years;
  const egress = rqps * s.bytes;
  const rows: [string, string, string][] = [
    ['Write QPS (avg / peak)', `${num(wqps)} / ${num(wqps * s.peak)}`, `${num(s.writesPerDay)} ÷ 86,400 s`],
    ['Read QPS (avg / peak)', `${num(rqps)} / ${num(rqps * s.peak)}`, `write QPS × ${s.readRatio}`],
    ['Storage per year', bytes(perYear), `items/day × 365 × ${bytes(s.bytes)}`],
    [`Storage for ${s.years} yr`, bytes(total), 'before replication (×3 is typical)'],
    ['Read bandwidth', `${bytes(egress)}/s`, 'read QPS × item size'],
  ];
  const W = 520, H = 120, bar = (W - 40) / s.years;
  return (
    <VisualFrame title="Capacity estimator" onReset={reset}
      caption={`About ${num(wqps)} writes/s and ${num(rqps)} reads/s on average; ${bytes(total)} of data after ${s.years} years.`}>
      <div className="mb-3 flex flex-wrap gap-1">{Object.entries(presets).map(([n, p]) => <button key={n} type="button" onClick={() => set(p)} className="rounded-sm border border-line-strong px-2 py-0.5 text-xs">{n}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 text-sm">
          {fields.map(([k, label, min, max]) => (
            <label key={k} className="block">{label}
              <input type="number" min={min} max={max} value={s[k]} onChange={(e) => set({ ...s, [k]: Math.min(max, Math.max(min, +e.target.value || min)) })}
                className="block w-full rounded-sm border border-line-strong bg-surface px-2 py-1 font-mono" />
            </label>
          ))}
        </div>
        <div>
          <table className="w-full text-left text-sm">
            <tbody>{rows.map(([k, v, how]) => <tr key={k} className="border-b border-line"><th className="py-1 pr-2 font-normal text-muted">{k}<span className="block text-xs">{how}</span></th><td className="py-1 font-mono font-bold">{v}</td></tr>)}</tbody>
          </table>
          <svg viewBox={`0 0 ${W} ${H + 20}`} role="img" aria-label={`Cumulative storage grows to ${bytes(total)} by year ${s.years}`} className="mt-3 h-auto w-full">
            {Array.from({ length: s.years }, (_, i) => {
              const h = ((i + 1) / s.years) * H;
              return <g key={i}><rect x={20 + i * bar + 2} y={H - h} width={bar - 4} height={h} fill="var(--chart-1)" rx="2" /><text x={20 + i * bar + bar / 2} y={H + 14} fontSize="11" textAnchor="middle" fill="var(--text-muted)">yr {i + 1}</text></g>;
            })}
            <text x={W - 20} y={12} fontSize="12" textAnchor="end" fill="var(--text-primary)">{bytes(total)}</text>
          </svg>
        </div>
      </div>
    </VisualFrame>
  );
}
