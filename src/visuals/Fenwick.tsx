import { VisualFrame, usePermalink } from './frame';
import { build, prefix, queryPath, rangeOf, updatePath, range } from './fenwick-model';

const VALUES = [3, 2, -1, 6, 5, 4, -3, 3];

export default function Fenwick() {
  const [s, set, reset] = usePermalink('fenwick', { mode: 'query' as 'query' | 'update', i: 7, l: 3, r: 6, delta: 5 });
  const n = VALUES.length;
  const t = build(VALUES);
  const path = s.mode === 'query' ? queryPath(s.i) : updatePath(s.i, n);
  const l = Math.min(s.l, s.r), r = Math.max(s.l, s.r);
  const caption = s.mode === 'query'
    ? `prefix(${s.i}) visits nodes ${path.join(' → ')} (${path.length} of ${n}) and adds ${path.map((k) => t[k]).join(' + ')} = ${prefix(t, s.i)}. Range sum of items ${l}..${r} is prefix(${r}) − prefix(${l - 1}) = ${range(t, l, r)}.`
    : `Adding ${s.delta} to item ${s.i} updates nodes ${path.join(' → ')} (${path.length} of ${n}): each next node is i + lowbit(i), the next node whose range contains this item.`;
  const W = 52, x = (k: number) => 24 + (k - 1) * W;
  return (
    <VisualFrame title="Fenwick tree (binary indexed tree)" onReset={reset} caption={caption}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Operation <select value={s.mode} onChange={(e) => set({ ...s, mode: e.target.value as 'query' | 'update' })} className="rounded-sm border border-line-strong bg-surface">
          <option value="query">Prefix / range query</option><option value="update">Point update</option></select></label>
        <label>Item i = {s.i}<input type="range" min={1} max={n} value={s.i} onChange={(e) => set({ ...s, i: +e.target.value })} className="ml-2 w-28 align-middle" /></label>
        {s.mode === 'query' && <label>Range {l}..{r}<input type="range" min={1} max={n} value={s.l} onChange={(e) => set({ ...s, l: +e.target.value })} className="ml-2 w-20 align-middle" aria-label="Range start" /><input type="range" min={1} max={n} value={s.r} onChange={(e) => set({ ...s, r: +e.target.value })} className="w-20 align-middle" aria-label="Range end" /></label>}
      </div>
      <svg viewBox={`0 0 ${24 + n * W} 220`} role="img" aria-label={`Fenwick tree over ${n} items. ${caption}`} className="h-auto w-full max-w-2xl">
        <text x={4} y={20} fontSize="11" fill="var(--text-muted)">items</text>
        {VALUES.map((v, k) => (
          <g key={k}>
            <rect x={x(k + 1)} y={28} width={W - 6} height={28} rx="3" fill={s.mode === 'query' && k + 1 >= l && k + 1 <= r ? 'var(--highlighter)' : 'var(--bg-surface)'} stroke={k + 1 === s.i ? 'var(--chart-2)' : 'var(--line-strong)'} strokeWidth={k + 1 === s.i ? 3 : 1} />
            <text x={x(k + 1) + (W - 6) / 2} y={47} textAnchor="middle" fontSize="14" fill={s.mode === 'query' && k + 1 >= l && k + 1 <= r ? 'var(--on-highlighter)' : 'var(--text-primary)'}>{v}</text>
            <text x={x(k + 1) + (W - 6) / 2} y={70} textAnchor="middle" fontSize="10" fill="var(--text-muted)">{k + 1}</text>
          </g>
        ))}
        <text x={4} y={92} fontSize="11" fill="var(--text-muted)">tree nodes (bar = the items each node sums)</text>
        {Array.from({ length: n }, (_, k) => k + 1).map((i) => {
          const [a, b] = rangeOf(i);
          const level = Math.log2(i & -i);
          const on = path.includes(i);
          return (
            <g key={i}>
              <rect x={x(a)} y={100 + level * 26} width={(b - a + 1) * W - 6} height={22} rx="3" fill={on ? 'var(--brand-primary)' : 'var(--bg-surface)'} stroke="var(--text-primary)" strokeWidth={on ? 2 : 1} />
              <text x={x(a) + ((b - a + 1) * W - 6) / 2} y={115 + level * 26} textAnchor="middle" fontSize="12" fontWeight={on ? 700 : 400} fill={on ? 'var(--on-brand-primary)' : 'var(--text-primary)'}>[{i}] = {t[i]}</text>
            </g>
          );
        })}
      </svg>
      <p className="m-0 text-xs text-muted">Node [i] stores the sum of the lowbit(i) items ending at i. Filled nodes are the ones this operation touches: at most log₂ n of them.</p>
    </VisualFrame>
  );
}
