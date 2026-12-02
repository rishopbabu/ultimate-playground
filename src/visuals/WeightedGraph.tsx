import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { EDGES, NODES, dijkstra, edgeKey, kruskal, type N } from './weighted-graph-model';

export default function WeightedGraph() {
  const [s, set, reset] = usePermalink('weighted-graph', { mode: 'dijkstra' as 'dijkstra' | 'kruskal', start: 'A' as N });
  const [step, setStep] = useState(0);
  const dsteps = dijkstra(s.start), ksteps = kruskal();
  const steps = s.mode === 'dijkstra' ? dsteps : ksteps;
  const idx = Math.min(step, steps.length - 1);
  const d = dsteps[Math.min(step, dsteps.length - 1)], k = ksteps[Math.min(step, ksteps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const pos = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const caption = s.mode === 'dijkstra' ? d.note : `${k.note} Accepted ${k.accepted.length} of 6 edges needed.`;
  return (
    <VisualFrame title="Weighted graphs: Dijkstra and minimum spanning tree" onReset={() => { reset(); setStep(0); }} caption={caption}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Algorithm <select value={s.mode} onChange={(e) => change({ mode: e.target.value as 'dijkstra' | 'kruskal' })} className="rounded-sm border border-line-strong bg-surface">
          <option value="dijkstra">Dijkstra (shortest paths)</option><option value="kruskal">Kruskal (minimum spanning tree)</option></select></label>
        {s.mode === 'dijkstra' && <label>Start <select value={s.start} onChange={(e) => change({ start: e.target.value as N })} className="rounded-sm border border-line-strong bg-surface">
          {NODES.map((n) => <option key={n.id} value={n.id}>{n.id}</option>)}</select></label>}
      </div>
      <svg viewBox="0 0 500 260" role="img" aria-label={`Weighted graph of 7 nodes. ${caption}`} className="h-auto w-full max-w-xl">
        {EDGES.map((e) => {
          const key = edgeKey(e), a = pos[e.a], b = pos[e.b];
          const kept = s.mode === 'dijkstra' ? d.tree.includes(key) : k.accepted.includes(key);
          const skipped = s.mode === 'kruskal' && k.rejected.includes(key);
          const now = s.mode === 'kruskal' && k.edge && edgeKey(k.edge) === key;
          return (
            <g key={key}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={kept ? 'var(--chart-2)' : 'var(--line-strong)'} strokeWidth={kept ? 5 : now ? 4 : 2} strokeDasharray={skipped ? '5 4' : undefined} opacity={skipped ? 0.5 : 1} />
              <rect x={(a.x + b.x) / 2 - 11} y={(a.y + b.y) / 2 - 9} width="22" height="16" rx="3" fill="var(--bg-surface)" stroke={now ? 'var(--text-primary)' : 'none'} />
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} textAnchor="middle" fontSize="12" fontWeight={kept ? 700 : 400} fill="var(--text-primary)">{e.w}</text>
            </g>
          );
        })}
        {NODES.map((n) => {
          const fin = s.mode === 'dijkstra' && d.done.includes(n.id), cur = s.mode === 'dijkstra' && d.current === n.id;
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="19" fill={cur ? 'var(--highlighter)' : fin ? 'var(--brand-primary)' : 'var(--bg-surface)'} stroke="var(--text-primary)" strokeWidth="2" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={cur ? 'var(--on-highlighter)' : fin ? 'var(--on-brand-primary)' : 'var(--text-primary)'}>{n.id}</text>
              {s.mode === 'dijkstra' && <text x={n.x} y={n.y - 25} textAnchor="middle" fontSize="12" fill="var(--text-primary)">{d.dist[n.id] ?? '∞'}</text>}
            </g>
          );
        })}
      </svg>
      {s.mode === 'dijkstra'
        ? <p className="m-0 mt-1 text-sm"><strong>Priority queue (closest first):</strong> {d.queue.length ? d.queue.slice().sort((p, q) => p[1] - q[1]).map(([n, v]) => `${n}:${v}`).join('  ') : 'empty'}</p>
        : <p className="m-0 mt-1 text-sm"><strong>Total weight so far:</strong> {k.total}{idx === steps.length - 1 ? ' (the minimum possible)' : ''}</p>}
      <p className="m-0 mt-1 text-xs text-muted">{s.mode === 'dijkstra' ? 'Numbers above nodes are the best known distance. Filled nodes are final; thick lines are the shortest-path tree.' : 'Thick lines are kept edges; dashed lines were skipped because they would close a loop.'}</p>
      {controls}
    </VisualFrame>
  );
}
