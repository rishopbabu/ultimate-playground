import { useMemo } from 'react';
import { VisualFrame, usePermalink, useTimeline } from './frame';
import { callTree, type Call } from './recursion-tree';

type S = { fn: 'fib' | 'fact'; n: number; memo: boolean; step: number };
const init: S = { fn: 'fib', n: 5, memo: false, step: 0 };

export default function RecursionTree() {
  const [s, set, reset] = usePermalink<S>('recursion', init);
  const calls = useMemo(() => callTree(s.fn, s.n, s.memo), [s.fn, s.n, s.memo]);
  const step = Math.min(s.step, calls.length - 1);
  const controls = useTimeline(calls.length, step, (n) => set({ ...s, step: n }));

  // Layout: leaves get consecutive x slots, parents sit centred over their children.
  const { pos, width, depth } = useMemo(() => {
    const kids = new Map<number, Call[]>();
    calls.forEach((c) => c.parent !== null && kids.set(c.parent, [...(kids.get(c.parent) ?? []), c]));
    const pos = new Map<number, { x: number; y: number }>();
    let slot = 0;
    const place = (c: Call): number => {
      const ch = kids.get(c.id) ?? [];
      const x = ch.length ? ch.map(place).reduce((a, b) => a + b, 0) / ch.length : slot++;
      pos.set(c.id, { x, y: c.depth });
      return x;
    };
    place(calls[0]);
    return { pos, width: Math.max(slot, 1), depth: Math.max(...calls.map((c) => c.depth)) + 1 };
  }, [calls]);
  const subtreeEnd = useMemo(() => {
    const end = new Map<number, number>();
    for (let i = calls.length - 1; i >= 0; i--) {
      const c = calls[i];
      end.set(c.id, Math.max(end.get(c.id) ?? c.order, c.order));
      if (c.parent !== null) end.set(c.parent, Math.max(end.get(c.parent) ?? 0, end.get(c.id)!));
    }
    return end;
  }, [calls]);
  const cur = calls[step];
  const stack: Call[] = [];
  for (let c: Call | undefined = cur; c; c = c.parent === null ? undefined : calls[c.parent]) stack.unshift(c);

  const W = Math.max(320, width * 64), H = depth * 64 + 20;
  const X = (x: number) => 32 + (x / Math.max(1, width - 1 || 1)) * (W - 64), Y = (d: number) => 24 + d * 64;
  const cachedCount = calls.slice(0, step + 1).filter((c) => c.cached).length;
  const caption = `Call ${step + 1} of ${calls.length}: ${cur.label}${cur.cached ? ' — answer taken from the memo cache, no further calls' : ''}. Stack depth ${stack.length}. ${s.fn === 'fib' && !s.memo ? 'Notice the same sub-problems being solved again and again.' : s.memo ? `${cachedCount} cache hit(s) so far.` : ''}`;

  return (
    <VisualFrame title="Recursion call tree" onReset={reset} caption={caption}>
      <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
        <label>Function <select value={s.fn} onChange={(e) => set({ ...s, fn: e.target.value as S['fn'], step: 0 })} className="rounded-sm border border-line-strong bg-surface">
          <option value="fib">fib(n)</option><option value="fact">factorial(n)</option>
        </select></label>
        <label>n = {s.n}<input type="range" min={1} max={7} value={s.n} onChange={(e) => set({ ...s, n: +e.target.value, step: 0 })} className="ml-2 w-28 align-middle" /></label>
        <label><input type="checkbox" checked={s.memo} onChange={(e) => set({ ...s, memo: e.target.checked, step: 0 })} /> memoize</label>
        <span className="ml-auto font-mono">calls: <strong>{calls.length}</strong></span>
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 900), maxWidth: W }} className="mx-auto block h-auto w-full" role="img" aria-label={`Call tree of ${s.fn}(${s.n}) with ${calls.length} calls`}>
          {calls.map((c) => c.parent !== null && c.order <= step && (
            <line key={`e${c.id}`} x1={X(pos.get(c.parent)!.x)} y1={Y(pos.get(c.parent)!.y)} x2={X(pos.get(c.id)!.x)} y2={Y(pos.get(c.id)!.y)} stroke="var(--line-strong)" />
          ))}
          {calls.map((c) => {
            if (c.order > step) return null;
            const p = pos.get(c.id)!;
            const done = subtreeEnd.get(c.id)! <= step && c.id !== cur.id;
            const fill = c.id === cur.id ? 'var(--highlighter)' : c.cached ? 'var(--success)' : stack.includes(c) ? 'var(--brand-primary)' : 'var(--bg-surface)';
            const text = c.id === cur.id ? 'var(--on-highlighter)' : c.cached ? 'var(--on-success)' : stack.includes(c) ? 'var(--on-brand-primary)' : 'var(--text-primary)';
            return (
              <g key={c.id}>
                <rect x={X(p.x) - 28} y={Y(p.y) - 14} width="56" height="28" rx="6" fill={fill} stroke="var(--line-strong)" />
                <text x={X(p.x)} y={Y(p.y) + 1} textAnchor="middle" fontSize="11" fill={text}>{c.label.replace('fact', 'f')}</text>
                {done && <text x={X(p.x)} y={Y(p.y) + 26} textAnchor="middle" fontSize="10" fill="var(--text-muted)">= {c.result}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="m-0 text-xs text-muted">Call stack (top is running): {stack.map((c) => c.label).reverse().join(' ← ')}</p>
      {controls}
    </VisualFrame>
  );
}
