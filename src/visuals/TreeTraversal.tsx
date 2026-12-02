import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { layout, searchPath, tree, visitOrder, type Order } from './tree-model';

const LABEL: Record<Order, string> = { preorder: 'Pre-order (node, left, right)', inorder: 'In-order (left, node, right)', postorder: 'Post-order (left, right, node)', level: 'Level-order (BFS)' };
const HINT: Record<Order, string> = {
  preorder: 'Visit the node before its children: handy for copying a tree.',
  inorder: 'Left, then node, then right: on a BST this gives sorted order.',
  postorder: 'Children before the node: handy for deleting or summing a tree.',
  level: 'Row by row with a queue: handy for "shortest" and "per level" questions.',
};

export default function TreeTraversal() {
  const [s, set, reset] = usePermalink('tree', { order: 'inorder' as Order, find: 7 });
  const [step, setStep] = useState(0);
  const root = tree();
  const nodes = layout(root);
  const order = visitOrder(root, s.order);
  const controls = useTimeline(order.length + 1, step, setStep);
  const seen = order.slice(0, Math.min(step, order.length));
  const now = step > 0 ? order[Math.min(step, order.length) - 1] : null;
  const sp = searchPath(root, s.find);
  const X = (r: number) => 30 + r * 52, Y = (d: number) => 30 + d * 62;
  const pos = Object.fromEntries(nodes.map((n) => [n.val, n]));
  return (
    <VisualFrame title="Binary tree traversals" onReset={() => { reset(); setStep(0); }}
      caption={`${LABEL[s.order]}: ${seen.length ? `visited ${seen.join(', ')}` : 'nothing visited yet'}. ${HINT[s.order]} Searching for ${s.find} compares ${sp.path.join(' → ')} and ${sp.found ? 'finds it' : 'does not find it'}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Traversal <select value={s.order} onChange={(e) => { set({ ...s, order: e.target.value as Order }); setStep(0); }} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(LABEL) as Order[]).map((o) => <option key={o} value={o}>{LABEL[o]}</option>)}</select></label>
        <label>Search for <input type="number" min={0} max={20} value={s.find} onChange={(e) => set({ ...s, find: +e.target.value || 0 })} className="w-16 rounded-sm border border-line-strong bg-surface px-1" /></label>
      </div>
      <svg viewBox="0 0 500 270" role="img" aria-label={`Binary search tree with 9 nodes. Visited: ${seen.join(', ') || 'none'}`} className="h-auto w-full max-w-xl">
        {nodes.filter((n) => n.parent !== undefined).map((n) => {
          const p = pos[n.parent!];
          const onPath = sp.path.includes(n.val) && sp.path.includes(n.parent!);
          return <line key={n.val} x1={X(p.x)} y1={Y(p.y)} x2={X(n.x)} y2={Y(n.y)} stroke={onPath ? 'var(--chart-2)' : 'var(--line-strong)'} strokeWidth={onPath ? 4 : 2} />;
        })}
        {nodes.map((n) => {
          const done = seen.includes(n.val), cur = n.val === now;
          return (
            <g key={n.val}>
              <circle cx={X(n.x)} cy={Y(n.y)} r="20" fill={cur ? 'var(--highlighter)' : done ? 'var(--brand-primary)' : 'var(--bg-surface)'} stroke="var(--text-primary)" strokeWidth="2" />
              <text x={X(n.x)} y={Y(n.y) + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={cur ? 'var(--on-highlighter)' : done ? 'var(--on-brand-primary)' : 'var(--text-primary)'}>{n.val}</text>
              {done && <text x={X(n.x)} y={Y(n.y) - 26} textAnchor="middle" fontSize="11" fill="var(--text-muted)">#{seen.indexOf(n.val) + 1}</text>}
            </g>
          );
        })}
      </svg>
      <p className="m-0 text-xs text-muted">Numbers above nodes show visit order. The thick line shows the path a BST search for {s.find} takes: one comparison, one branch.</p>
      {controls}
    </VisualFrame>
  );
}
