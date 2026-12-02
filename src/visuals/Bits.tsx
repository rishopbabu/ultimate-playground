import { VisualFrame, usePermalink } from './frame';
import { apply, bits, isPowerOfTwo, popcount, type Op } from './bits-model';

const OPS: Record<Op, string> = { and: 'a & b (AND)', or: 'a | b (OR)', xor: 'a ^ b (XOR)', not: '~a (NOT)', shl: 'a << b (shift left)', shr: 'a >> b (shift right)' };
const Row = ({ label, n, flip }: { label: string; n: number; flip?: (i: number) => void }) => (
  <div className="flex items-center gap-2">
    <span className="w-14 text-sm font-bold">{label}</span>
    <div className="flex gap-1" role="group" aria-label={`${label} in binary`}>
      {bits(n).map((b, i) => (
        <button key={i} type="button" disabled={!flip} onClick={() => flip?.(i)} aria-label={`bit ${7 - i} of ${label} is ${b}`}
          className={`h-9 w-8 rounded-sm border font-mono ${b ? 'border-ink bg-play text-on-play' : 'border-line-strong bg-surface'}`}>{b}</button>
      ))}
    </div>
    <span className="font-mono text-sm">= {n}</span>
  </div>
);

export default function Bits() {
  const [s, set, reset] = usePermalink('bits', { a: 12, b: 10, op: 'xor' as Op });
  const { result, why } = apply(s.op, s.a, s.b);
  const flip = (k: 'a' | 'b') => (i: number) => set({ ...s, [k]: s[k] ^ (1 << (7 - i)) });
  const usesB = s.op !== 'not';
  return (
    <VisualFrame title="Bit operations (8 bits)" onReset={reset}
      caption={`${OPS[s.op]} with a = ${s.a}, ${usesB ? `b = ${s.b}` : 'no b'}: result ${result}. ${why} The result has ${popcount(result)} set bit${popcount(result) === 1 ? '' : 's'}${isPowerOfTwo(result) ? ' and is a power of two' : ''}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Operation <select value={s.op} onChange={(e) => set({ ...s, op: e.target.value as Op })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(OPS) as Op[]).map((o) => <option key={o} value={o}>{OPS[o]}</option>)}</select></label>
        <label>a <input type="number" min={0} max={255} value={s.a} onChange={(e) => set({ ...s, a: Math.max(0, Math.min(255, +e.target.value || 0)) })} className="w-16 rounded-sm border border-line-strong bg-surface px-1" /></label>
        {usesB && <label>b <input type="number" min={0} max={255} value={s.b} onChange={(e) => set({ ...s, b: Math.max(0, Math.min(255, +e.target.value || 0)) })} className="w-16 rounded-sm border border-line-strong bg-surface px-1" /></label>}
      </div>
      <div className="grid gap-2">
        <Row label="a" n={s.a} flip={flip('a')} />
        {usesB && <Row label="b" n={s.b} flip={flip('b')} />}
        <Row label="result" n={result} />
      </div>
      <p className="m-0 mt-2 text-xs text-muted">Click a bit in a or b to flip it. Orange = 1. Place values from the left: 128, 64, 32, 16, 8, 4, 2, 1.</p>
    </VisualFrame>
  );
}
