import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { build, height, layout, type Node } from './avl-model';

const parse = (v: string) => [...new Set(v.split(/[ ,]+/).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 99 && v.trim() !== ''))].slice(0, 15);

function Tree({ root, title, accent }: { root: Node; title: string; accent?: string }) {
  const nodes = layout(root);
  const cols = Math.max(1, nodes.length), rows = height(root);
  const X = (r: number) => 20 + r * Math.min(34, 300 / cols), Y = (d: number) => 24 + d * 44;
  const pos = Object.fromEntries(nodes.map((n) => [n.key, n]));
  return (
    <div className="min-w-0 flex-1">
      <p className="m-0 text-sm font-bold">{title} <span className="font-normal text-muted">height {rows}</span></p>
      <svg viewBox={`0 0 ${Math.max(200, X(cols) + 10)} ${Y(Math.max(rows, 1)) + 4}`} role="img" aria-label={`${title}, ${nodes.length} nodes, height ${rows}`} className="h-auto w-full">
        {nodes.filter((n) => n.parent !== undefined).map((n) => <line key={n.key} x1={X(pos[n.parent!].x)} y1={Y(pos[n.parent!].y)} x2={X(n.x)} y2={Y(n.y)} stroke="var(--line-strong)" strokeWidth="2" />)}
        {nodes.map((n) => (
          <g key={n.key}>
            <circle cx={X(n.x)} cy={Y(n.y)} r="14" fill={n.y === 0 && accent ? accent : 'var(--bg-surface)'} stroke="var(--text-primary)" strokeWidth={n.y === 0 ? 3 : 2} />
            <text x={X(n.x)} y={Y(n.y) + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={n.y === 0 && accent ? 'var(--on-highlighter)' : 'var(--text-primary)'}>{n.key}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Avl() {
  const [s, set, reset] = usePermalink('avl', { keys: '1, 2, 3, 4, 5, 6, 7' });
  const [step, setStep] = useState(0);
  const keys = parse(s.keys);
  const steps = build(keys);
  const idx = Math.min(step, Math.max(0, steps.length - 1));
  const cur = steps[idx];
  const controls = useTimeline(Math.max(1, steps.length), step, setStep);
  const change = (keys: string) => { set({ ...s, keys }); setStep(0); };
  return (
    <VisualFrame title="AVL tree vs plain BST" onReset={() => { reset(); setStep(0); }}
      caption={cur ? `${cur.note} AVL height ${height(cur.avl)}, plain BST height ${height(cur.bst)}. Rotations so far: ${cur.rotations}.` : 'Enter some numbers between 0 and 99.'}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Insert in this order <input value={s.keys} onChange={(e) => change(e.target.value.replace(/[^0-9, ]/g, ''))} className="w-64 max-w-full rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
        <button type="button" onClick={() => change('1, 2, 3, 4, 5, 6, 7')} className="rounded-md border border-line-strong px-2 py-0.5 text-xs">Sorted (worst case)</button>
        <button type="button" onClick={() => change('50, 20, 70, 10, 30, 60, 80')} className="rounded-md border border-line-strong px-2 py-0.5 text-xs">Already balanced</button>
        <button type="button" onClick={() => change('30, 10, 20, 50, 40, 60, 5, 1')} className="rounded-md border border-line-strong px-2 py-0.5 text-xs">Zig-zag</button>
      </div>
      {cur && <div className="flex flex-wrap gap-4"><Tree root={cur.avl} title="AVL (self-balancing)" accent="var(--highlighter)" /><Tree root={cur.bst} title="Plain BST" /></div>}
      <p className="m-0 mt-1 text-xs text-muted">The top node of each tree is the root. After every insert the AVL tree rotates if any node's two sides differ in height by more than 1.</p>
      {controls}
    </VisualFrame>
  );
}
