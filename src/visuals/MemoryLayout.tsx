import { VisualFrame, usePermalink } from './frame';

// Array = one contiguous block; linked list = nodes scattered in memory joined by "next" addresses.
type Op = 'access' | 'insertFront' | 'insertEnd' | 'search';
const OPS: Record<Op, string> = { access: 'Read item i', insertFront: 'Insert at front', insertEnd: 'Append at end', search: 'Search for a value' };
const hex = (n: number) => '0x' + n.toString(16).toUpperCase();
// Deterministic "scattered" addresses for list nodes.
const nodeAddr = (i: number) => 0x400 + ((i * 7919) % 97) * 16;

export default function MemoryLayout() {
  const [s, set, reset] = usePermalink('memory', { n: 8, op: 'access' as Op, i: 5 });
  const i = Math.min(s.i, s.n - 1);
  const values = Array.from({ length: s.n }, (_, k) => (k + 1) * 10);
  // Cells touched and step counts for each structure.
  const arr = { access: { touched: [i], cost: 1, why: `address = start + ${i} × 4 bytes: one calculation, jump straight there` },
    insertFront: { touched: values.map((_, k) => k), cost: s.n, why: `every one of the ${s.n} items shifts one slot right to make room` },
    insertEnd: { touched: [s.n - 1], cost: 1, why: 'write into the next free slot (amortised: occasionally the whole array is copied to a bigger block)' },
    search: { touched: values.map((_, k) => k).slice(0, i + 1), cost: i + 1, why: `check items one by one until ${values[i]}` } }[s.op];
  const list = { access: { touched: values.map((_, k) => k).slice(0, i + 1), cost: i + 1, why: `follow next pointers from the head: ${i + 1} hops` },
    insertFront: { touched: [0], cost: 1, why: 'new node points at the old head; head points at the new node' },
    insertEnd: { touched: values.map((_, k) => k), cost: s.n, why: `walk all ${s.n} nodes to find the tail (O(1) only if you keep a tail pointer)` },
    search: { touched: values.map((_, k) => k).slice(0, i + 1), cost: i + 1, why: `follow pointers until ${values[i]}` } }[s.op];
  const cell = (on: boolean) => `rounded-sm border px-2 py-1 text-center font-mono text-xs ${on ? 'border-ink bg-play text-on-play' : 'border-line bg-surface'}`;
  return (
    <VisualFrame title="Array vs linked list in memory" onReset={reset}
      caption={`${OPS[s.op]}: the array takes ${arr.cost} step${arr.cost > 1 ? 's' : ''} (${arr.why}); the linked list takes ${list.cost} (${list.why}).`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Operation <select value={s.op} onChange={(e) => set({ ...s, op: e.target.value as Op })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(OPS) as Op[]).map((o) => <option key={o} value={o}>{OPS[o]}</option>)}
        </select></label>
        {(s.op === 'access' || s.op === 'search') && <label>i = {i}<input type="range" min={0} max={s.n - 1} value={i} onChange={(e) => set({ ...s, i: +e.target.value })} className="ml-2 w-28 align-middle" /></label>}
        <label>n = {s.n}<input type="range" min={4} max={12} value={s.n} onChange={(e) => set({ ...s, n: +e.target.value })} className="ml-2 w-28 align-middle" /></label>
      </div>
      <p className="m-0 text-xs font-bold text-muted">Array: one contiguous block · {arr.cost} step{arr.cost > 1 ? 's' : ''}</p>
      <div className="mt-1 flex flex-wrap">
        {values.map((v, k) => <div key={k} className={cell(arr.touched.includes(k))}><div>{v}</div><div className="text-[10px] opacity-70">{hex(0x100 + k * 4)}</div></div>)}
      </div>
      <p className="m-0 mt-3 text-xs font-bold text-muted">Linked list: nodes anywhere in memory · {list.cost} step{list.cost > 1 ? 's' : ''}</p>
      <div className="mt-1 flex flex-wrap items-center gap-1">
        <span className="font-mono text-xs text-muted">head →</span>
        {values.map((v, k) => (
          <span key={k} className="flex items-center gap-1">
            <span className={cell(list.touched.includes(k))}><div>{v} │ {k < s.n - 1 ? hex(nodeAddr(k + 1)) : 'null'}</div><div className="text-[10px] opacity-70">@{hex(nodeAddr(k))}</div></span>
            {k < s.n - 1 && <span aria-hidden="true" className="text-muted">→</span>}
          </span>
        ))}
      </div>
    </VisualFrame>
  );
}
