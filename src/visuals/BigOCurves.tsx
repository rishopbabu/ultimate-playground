import { useState } from 'react';
import { VisualFrame, usePermalink } from './frame';

const fact = (n: number) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const curves = [
  { id: 'O(1)', f: () => 1 },
  { id: 'O(log n)', f: (n: number) => Math.max(1, Math.log2(n)) },
  { id: 'O(n)', f: (n: number) => n },
  { id: 'O(n log n)', f: (n: number) => n * Math.max(1, Math.log2(n)) },
  { id: 'O(n²)', f: (n: number) => n * n },
  { id: 'O(2ⁿ)', f: (n: number) => 2 ** n },
  { id: 'O(n!)', f: fact },
];
const W = 640, H = 320, PAD = { l: 56, r: 96, t: 16, b: 36 };
const fmt = (v: number) => (v >= 1e6 ? v.toExponential(1).replace('e+', 'e') : Math.round(v).toLocaleString());

export default function BigOCurves() {
  const [s, set, reset] = usePermalink('big-o', { n: 20, log: true, hidden: [] as string[] });
  const [table, setTable] = useState(false);
  const shown = curves.filter((c) => !s.hidden.includes(c.id));
  const yMax = s.log ? Math.max(...shown.map((c) => c.f(s.n)), 10) : Math.max(s.n * s.n, 10);
  const x = (n: number) => PAD.l + ((n - 1) / Math.max(1, s.n - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => {
    const t = s.log ? Math.log10(Math.max(1, v)) / Math.log10(yMax) : v / yMax;
    return H - PAD.b - Math.min(1, t) * (H - PAD.t - PAD.b);
  };
  // Points are rounded to 1 decimal: server and client float maths differ in the last digits, which breaks hydration.
  const ns = Array.from({ length: s.n }, (_, i) => i + 1);
  const ratio = curves[4].f(s.n) / curves[2].f(s.n);
  // Direct labels at line ends, nudged apart so close curves stay readable.
  const labels = shown.filter((c) => c.f(s.n) <= yMax).map((c) => ({ id: c.id, y: y(c.f(s.n)) })).sort((a, b) => b.y - a.y);
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.min(labels[i].y, labels[i - 1].y - 14);
  const labelY = Object.fromEntries(labels.map((l) => [l.id, l.y]));
  return (
    <VisualFrame title="Big-O growth curves" onReset={reset}
      caption={`At n = ${s.n}, O(n²) does ${fmt(ratio)}× the work of O(n). ${s.log ? 'Log scale: each gridline is 10× the one below.' : 'Linear scale: fast-growing curves leave the chart.'}`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Operation counts for n from 1 to ${s.n}`} className="h-auto w-full">
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="var(--line-strong)" />
        <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="var(--line-strong)" />
        <text x={(W - PAD.r + PAD.l) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--text-muted)">n (input size)</text>
        <text x={PAD.l - 6} y={PAD.t + 10} textAnchor="end" fontSize="11" fill="var(--text-muted)">{fmt(yMax)}</text>
        <text x={PAD.l - 6} y={H - PAD.b} textAnchor="end" fontSize="11" fill="var(--text-muted)">{s.log ? 1 : 0}</text>
        <text x={W - PAD.r} y={H - PAD.b + 14} textAnchor="end" fontSize="11" fill="var(--text-muted)">{s.n}</text>
        {curves.map((c, i) => !s.hidden.includes(c.id) && (
          <g key={c.id}>
            <polyline fill="none" stroke={`var(--chart-${i + 1})`} strokeWidth="2.5" points={ns.map((n) => `${x(n).toFixed(1)},${y(c.f(n)).toFixed(1)}`).join(' ')} />
            {c.id in labelY && <text x={W - PAD.r + 6} y={labelY[c.id] + 4} fontSize="12" fill="var(--text-primary)">{c.id}</text>}
          </g>
        ))}
        {/* Dimension line between O(n) and O(n²) at current n */}
        {!s.hidden.includes('O(n)') && !s.hidden.includes('O(n²)') && curves[4].f(s.n) <= yMax && (
          <g stroke="var(--text-primary)" fontSize="11">
            <line x1={x(s.n) - 30} x2={x(s.n) - 30} y1={y(curves[2].f(s.n))} y2={y(curves[4].f(s.n))} />
            <line x1={x(s.n) - 36} x2={x(s.n) - 24} y1={y(curves[2].f(s.n))} y2={y(curves[2].f(s.n))} />
            <line x1={x(s.n) - 36} x2={x(s.n) - 24} y1={y(curves[4].f(s.n))} y2={y(curves[4].f(s.n))} />
            <text stroke="none" fill="var(--text-primary)" x={x(s.n) - 36} y={(y(curves[2].f(s.n)) + y(curves[4].f(s.n))) / 2} textAnchor="end">×{fmt(ratio)}</text>
          </g>
        )}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <label>n = {s.n} <input type="range" min={2} max={60} value={s.n} onChange={(e) => set({ ...s, n: +e.target.value })} /></label>
        <label><input type="checkbox" checked={s.log} onChange={(e) => set({ ...s, log: e.target.checked })} /> log scale</label>
        {curves.map((c, i) => (
          <label key={c.id} className="inline-flex items-center gap-1">
            <input type="checkbox" checked={!s.hidden.includes(c.id)} onChange={(e) => set({ ...s, hidden: e.target.checked ? s.hidden.filter((h) => h !== c.id) : [...s.hidden, c.id] })} />
            <span aria-hidden="true" className="inline-block h-0.5 w-4" style={{ background: `var(--chart-${i + 1})` }} />{c.id}
          </label>
        ))}
        <button type="button" onClick={() => setTable(!table)} className="rounded-md border border-line-strong px-2 py-0.5 text-xs">{table ? 'Hide' : 'Show'} data table</button>
      </div>
      {table && (
        <table className="mt-3 w-full text-left text-xs">
          <thead><tr><th>n</th>{curves.map((c) => <th key={c.id}>{c.id}</th>)}</tr></thead>
          <tbody>{[1, 2, 5, 10, 20, s.n].filter((v, i, a) => v <= s.n && a.indexOf(v) === i).map((n) => <tr key={n}><td>{n}</td>{curves.map((c) => <td key={c.id}>{fmt(c.f(n))}</td>)}</tr>)}</tbody>
        </table>
      )}
    </VisualFrame>
  );
}
