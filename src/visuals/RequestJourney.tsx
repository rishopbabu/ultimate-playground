import { VisualFrame, usePermalink, useTimeline } from './frame';
import { journey, type Opts } from './journey';

const NODES = ['Browser', 'DNS', 'CDN edge', 'Load balancer', 'App server', 'Cache', 'Database'];
const toggles: [keyof Opts, string][] = [
  ['far', 'User far from the data centre'], ['dnsCached', 'DNS already cached'], ['https', 'HTTPS'],
  ['cdn', 'CDN enabled'], ['staticAsset', 'Requesting a static file (image/CSS)'], ['cacheHit', 'App cache hit'],
];
const init: Opts & { step: number } = { far: false, dnsCached: false, https: true, cdn: false, staticAsset: false, cacheHit: false, step: 0 };

export default function RequestJourney() {
  const [s, set, reset] = usePermalink('journey', init);
  const hops = journey(s);
  const step = Math.min(s.step, hops.length - 1);
  const cur = hops[step];
  const total = hops.reduce((a, h) => a + h.ms, 0);
  const elapsed = hops.slice(0, step + 1).reduce((a, h) => a + h.ms, 0);
  const controls = useTimeline(hops.length, step, (n) => set({ ...s, step: n }));
  const used = new Set(hops.flatMap((h) => [h.from, h.to]));
  return (
    <VisualFrame title="Life of a request" onReset={reset}
      caption={`${cur.label} (${cur.ms} ms): ${cur.note} Total so far: ${elapsed} ms of ${total} ms.`}>
      <div className="flex flex-wrap items-center gap-1" aria-label="Components">
        {NODES.map((n, i) => (
          <span key={n} className="flex items-center gap-1">
            <span className={`rounded-md border-2 px-2 py-1 text-xs font-bold ${n === cur.from || n === cur.to ? 'border-ink bg-play text-on-play' : used.has(n) ? 'border-brand bg-surface' : 'border-line bg-canvas text-muted line-through'}`}>{n}</span>
            {i < NODES.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
          </span>
        ))}
      </div>
      {/* Waterfall: one bar per hop, width ∝ latency. */}
      <div className="mt-3 space-y-1" role="list" aria-label="Latency waterfall">
        {hops.map((h, i) => {
          const start = hops.slice(0, i).reduce((a, x) => a + x.ms, 0);
          return (
            <div key={i} role="listitem" className="flex items-center gap-2 text-xs">
              <span className={`w-28 shrink-0 ${i === step ? 'font-bold' : i > step ? 'text-muted' : ''}`}>{h.label}</span>
              <div className="relative h-4 flex-1 rounded-sm bg-canvas">
                <div className={`absolute h-4 rounded-sm ${i <= step ? 'bg-brand' : 'bg-line'}`} style={{ left: `${(start / total) * 100}%`, width: `${Math.max(0.6, (h.ms / total) * 100)}%` }} />
              </div>
              <span className="w-14 shrink-0 text-right font-mono">{h.ms} ms</span>
            </div>
          );
        })}
        <p className="m-0 text-right font-mono text-sm font-bold">total ≈ {total} ms</p>
      </div>
      <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
        {toggles.map(([k, label]) => (
          <label key={k}><input type="checkbox" checked={s[k]} onChange={(e) => set({ ...s, [k]: e.target.checked, step: 0 })} /> {label}</label>
        ))}
      </div>
      {controls}
    </VisualFrame>
  );
}
