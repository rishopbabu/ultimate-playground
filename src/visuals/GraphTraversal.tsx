import { VisualFrame, useTimeline, usePermalink } from './frame';
import { NODES, edges, traverse, type NodeId } from './graph-traversal';
import { useState } from 'react';

export default function GraphTraversal() {
  const [s, set, reset] = usePermalink('graph', { mode: 'bfs' as 'bfs' | 'dfs', start: 'A' as NodeId });
  const [step, setStep] = useState(0);
  const steps = traverse(s.start, s.mode);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const pos = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const fill = (id: NodeId) => (id === cur.current ? 'var(--highlighter)' : cur.visited.includes(id) ? 'var(--brand-primary)' : cur.frontier.includes(id) ? 'var(--bg-surface)' : 'var(--bg-surface)');
  const textFill = (id: NodeId) => (id === cur.current ? 'var(--on-highlighter)' : cur.visited.includes(id) ? 'var(--on-brand-primary)' : 'var(--text-primary)');
  const ring = (id: NodeId) => (cur.frontier.includes(id) && !cur.visited.includes(id) ? 'var(--highlighter)' : 'var(--line-strong)');
  return (
    <VisualFrame title="Graph traversal: BFS vs DFS" onReset={() => { reset(); setStep(0); }} caption={`${cur.note} Visited so far: ${cur.visited.join(' → ') || 'none'}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Algorithm <select value={s.mode} onChange={(e) => change({ mode: e.target.value as 'bfs' | 'dfs' })} className="rounded-sm border border-line-strong bg-surface">
          <option value="bfs">BFS (queue)</option><option value="dfs">DFS (stack)</option></select></label>
        <label>Start <select value={s.start} onChange={(e) => change({ start: e.target.value as NodeId })} className="rounded-sm border border-line-strong bg-surface">
          {NODES.map((n) => <option key={n.id} value={n.id}>{n.id}</option>)}</select></label>
      </div>
      <svg viewBox="0 0 500 250" role="img" aria-label={`Graph of 8 nodes. ${cur.note}`} className="h-auto w-full max-w-xl">
        {edges.map(([a, b]) => <line key={a + b} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke="var(--line-strong)" strokeWidth="2" />)}
        {NODES.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r="20" fill={fill(n.id)} stroke={ring(n.id)} strokeWidth={cur.frontier.includes(n.id) && !cur.visited.includes(n.id) ? 4 : 2} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={textFill(n.id)}>{n.id}</text>
            {s.mode === 'bfs' && cur.dist[n.id] !== undefined && <text x={n.x} y={n.y - 26} textAnchor="middle" fontSize="11" fill="var(--text-muted)">dist {cur.dist[n.id]}</text>}
          </g>
        ))}
      </svg>
      <p className="m-0 mt-2 text-sm"><strong>{s.mode === 'bfs' ? 'Queue (front → back)' : 'Stack (top is last)'}:</strong>{' '}
        {cur.frontier.length ? cur.frontier.map((f, i) => <span key={i} className="mr-1 inline-block rounded-sm border border-line-strong px-2 font-mono">{f}</span>) : <span className="text-muted">empty</span>}</p>
      <p className="m-0 mt-1 text-xs text-muted">Filled = visited · bright fill = being visited now · thick ring = waiting in the {s.mode === 'bfs' ? 'queue' : 'stack'}.</p>
      {controls}
    </VisualFrame>
  );
}
