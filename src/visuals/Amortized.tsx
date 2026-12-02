import { VisualFrame, usePermalink } from './frame';
import { LABEL, simulate, type Strategy } from './amortized-model';

const W = 560, H = 240, PAD = { l: 44, r: 12, t: 12, b: 28 };
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

export default function Amortized() {
  const [s, set, reset] = usePermalink('amortized', { n: 64, strategy: 'double' as Strategy });
  const pushes = simulate(s.n, s.strategy);
  const last = pushes.at(-1)!;
  const maxCost = Math.max(...pushes.map((p) => p.cost));
  const maxY = Math.max(maxCost, last.average, 4);
  const x = (k: number) => PAD.l + ((k - 0.5) / s.n) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / maxY) * (H - PAD.t - PAD.b);
  const bw = Math.max(1.5, (W - PAD.l - PAD.r) / s.n - 1);
  const costly = pushes.filter((p) => p.grew).length;
  return (
    <VisualFrame title="Amortized cost of appending to a dynamic array" onReset={reset}
      caption={`${LABEL[s.strategy]}: after ${s.n} pushes the total work is ${last.total}, an average of ${fmt(last.average)} per push. The array grew ${costly} time${costly === 1 ? '' : 's'}; the most expensive single push cost ${maxCost}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Growth rule <select value={s.strategy} onChange={(e) => set({ ...s, strategy: e.target.value as Strategy })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(LABEL) as Strategy[]).map((k) => <option key={k} value={k}>{LABEL[k]}</option>)}</select></label>
        <label>Pushes n = {s.n}<input type="range" min={8} max={512} step={8} value={s.n} onChange={(e) => set({ ...s, n: +e.target.value })} className="ml-2 w-32 align-middle" /></label>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cost of each of ${s.n} pushes as bars, with the running average as a line. Final average ${fmt(last.average)}.`} className="h-auto w-full max-w-2xl">
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="var(--line-strong)" />
        <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="var(--line-strong)" />
        <text x={PAD.l - 6} y={PAD.t + 8} textAnchor="end" fontSize="11" fill="var(--text-muted)">{fmt(maxY)}</text>
        <text x={PAD.l - 6} y={H - PAD.b} textAnchor="end" fontSize="11" fill="var(--text-muted)">0</text>
        <text x={(W + PAD.l) / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--text-muted)">push number (1 … {s.n})</text>
        {pushes.map((p) => <rect key={p.n} x={x(p.n) - bw / 2} y={y(p.cost)} width={bw} height={H - PAD.b - y(p.cost)} fill={p.grew ? 'var(--chart-1)' : 'var(--line-strong)'} />)}
        <polyline fill="none" stroke="var(--text-primary)" strokeWidth="2.5" points={pushes.map((p) => `${x(p.n).toFixed(1)},${y(p.average).toFixed(1)}`).join(' ')} />
        <text x={W - PAD.r} y={y(last.average) - 6} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--text-primary)">average {fmt(last.average)}</text>
      </svg>
      <p className="m-0 text-xs text-muted">Colored bars are pushes that had to grow (copy) the array; grey bars cost 1. The black line is the running average cost per push: flat means O(1) amortized, rising means it is not.</p>
    </VisualFrame>
  );
}
