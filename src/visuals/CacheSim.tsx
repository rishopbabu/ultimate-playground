import { useMemo } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { lruHitRate } from './sd-math';

const KEYS = 1000, HIT_MS = 1, MISS_MS = 20;
const SIZES = [0, 10, 25, 50, 100, 200, 400, 700, 1000];

export default function CacheSim() {
  const [s, set, reset] = usePermalink('cache', { size: 100, skew: 1 });
  const curve = useMemo(() => SIZES.map((n) => ({ n, hit: lruHitRate(n, KEYS, s.skew) })), [s.skew]);
  const hit = useMemo(() => lruHitRate(s.size, KEYS, s.skew), [s.size, s.skew]);
  const avg = hit * HIT_MS + (1 - hit) * MISS_MS;
  const W = 520, H = 160, P = 30;
  const x = (n: number) => P + (n / KEYS) * (W - 2 * P), y = (h: number) => H - P + -h * (H - 2 * P);
  return (
    <VisualFrame title="Cache hit-rate simulator (LRU)" onReset={reset}
      caption={`Caching ${s.size} of ${KEYS} items (${Math.round((s.size / KEYS) * 100)}%) serves ${Math.round(hit * 100)}% of requests from memory; average latency ≈ ${avg.toFixed(1)} ms instead of ${MISS_MS} ms.`}>
      <div className="grid gap-4 md:grid-cols-[1fr_15rem]">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Hit rate rises with cache size, quickly at first and then slowly" className="h-auto w-full">
          <line x1={P} x2={W - P} y1={H - P} y2={H - P} stroke="var(--line-strong)" />
          <line x1={P} x2={P} y1={P} y2={H - P} stroke="var(--line-strong)" />
          <text x={W / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--text-muted)">cache size (items)</text>
          <text x={P - 4} y={P + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)">100%</text>
          <polyline fill="none" stroke="var(--chart-1)" strokeWidth="2.5" points={curve.map((c) => `${x(c.n).toFixed(1)},${y(c.hit).toFixed(1)}`).join(' ')} />
          <circle cx={x(s.size)} cy={y(hit)} r="6" fill="var(--highlighter)" stroke="var(--text-primary)" />
          <text x={x(s.size) + 8} y={y(hit) - 8} fontSize="12" fill="var(--text-primary)">{Math.round(hit * 100)}%</text>
        </svg>
        <div className="space-y-2 text-sm">
          <label className="block">Cache size: {s.size} items<input type="range" min={0} max={KEYS} step={5} value={s.size} onChange={(e) => set({ ...s, size: +e.target.value })} className="block w-full" /></label>
          <label className="block">Traffic skew: {s.skew.toFixed(1)} {s.skew >= 1 ? '(a few items are very popular)' : '(spread out)'}
            <input type="range" min={0} max={1.5} step={0.1} value={s.skew} onChange={(e) => set({ ...s, skew: +e.target.value })} className="block w-full" /></label>
          <table className="text-left"><tbody>
            <tr><th className="pr-3 font-normal text-muted">Hit rate</th><td className="font-mono font-bold">{Math.round(hit * 100)}%</td></tr>
            <tr><th className="pr-3 font-normal text-muted">Avg latency</th><td className="font-mono">{avg.toFixed(1)} ms</td></tr>
            <tr><th className="pr-3 font-normal text-muted">DB load saved</th><td className="font-mono">{Math.round(hit * 100)}%</td></tr>
          </tbody></table>
        </div>
      </div>
    </VisualFrame>
  );
}
