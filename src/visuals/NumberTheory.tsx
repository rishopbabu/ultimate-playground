import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { euclid, powMod, primesFrom, sieve } from './number-theory-model';

const int = (v: string, max: number) => Math.max(0, Math.min(max, Math.floor(+v || 0)));

export default function NumberTheory() {
  const [s, set, reset] = usePermalink('number-theory', { mode: 'sieve' as 'sieve' | 'gcd' | 'pow', a: 252, b: 105, base: 3, exp: 13, mod: 7 });
  const [step, setStep] = useState(0);
  const steps = sieve(100);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const g = euclid(s.a, s.b);
  const p = powMod(s.base, s.exp, Math.max(1, s.mod));
  const caption = s.mode === 'sieve' ? cur.note
    : s.mode === 'gcd' ? `gcd(${s.a}, ${s.b}) = ${g.gcd}, found in ${g.steps.length} division${g.steps.length === 1 ? '' : 's'}. Each step replaces (a, b) by (b, a mod b).`
    : `${s.base}^${s.exp} mod ${s.mod} = ${p.value}, using ${p.trace.length} squarings instead of ${s.exp} multiplications. ${s.exp.toString(2)} is ${s.exp} in binary.`;
  const primes = new Set(primesFrom(cur.composite, 100));
  return (
    <VisualFrame title="Number theory toolkit" onReset={() => { reset(); setStep(0); }} caption={caption}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Tool <select value={s.mode} onChange={(e) => set({ ...s, mode: e.target.value as typeof s.mode })} className="rounded-sm border border-line-strong bg-surface">
          <option value="sieve">Sieve of Eratosthenes (primes to 100)</option><option value="gcd">Euclid's gcd</option><option value="pow">Fast modular power</option></select></label>
        {s.mode === 'gcd' && <><label>a <input type="number" min={0} max={100000} value={s.a} onChange={(e) => set({ ...s, a: int(e.target.value, 100000) })} className="w-24 rounded-sm border border-line-strong bg-surface px-1" /></label>
          <label>b <input type="number" min={0} max={100000} value={s.b} onChange={(e) => set({ ...s, b: int(e.target.value, 100000) })} className="w-24 rounded-sm border border-line-strong bg-surface px-1" /></label></>}
        {s.mode === 'pow' && <><label>base <input type="number" min={0} max={1000} value={s.base} onChange={(e) => set({ ...s, base: int(e.target.value, 1000) })} className="w-20 rounded-sm border border-line-strong bg-surface px-1" /></label>
          <label>exponent <input type="number" min={0} max={100000} value={s.exp} onChange={(e) => set({ ...s, exp: int(e.target.value, 100000) })} className="w-24 rounded-sm border border-line-strong bg-surface px-1" /></label>
          <label>mod <input type="number" min={1} max={1000000} value={s.mod} onChange={(e) => set({ ...s, mod: Math.max(1, int(e.target.value, 1000000)) })} className="w-24 rounded-sm border border-line-strong bg-surface px-1" /></label></>}
      </div>
      {s.mode === 'sieve' && (<>
        <div className="grid max-w-md grid-cols-10 gap-1" role="group" aria-label="Numbers 1 to 100">
          {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
            const crossedNow = cur.crossed.includes(n), isP = cur.prime === n;
            const final = step >= steps.length - 1;
            return <div key={n} className={`h-8 rounded-sm border text-center font-mono text-xs leading-8 ${isP ? 'border-ink bg-play font-bold text-on-play' : crossedNow ? 'border-danger text-danger' : n === 1 ? 'border-line text-muted' : cur.composite[n] ? 'border-line bg-surface text-muted line-through' : final && primes.has(n) ? 'border-brand bg-brand font-bold text-on-brand' : 'border-line-strong'}`}>{n}</div>;
          })}
        </div>
        <p className="m-0 mt-1 text-xs text-muted">Orange = the prime being processed · red = multiples crossed out this step · struck through = already composite · blue at the end = prime.</p>
        {controls}
      </>)}
      {s.mode === 'gcd' && (
        <table className="border-collapse text-sm" aria-label="Euclid's algorithm steps"><tbody>
          {g.steps.map((st, i) => <tr key={i}><td className="pr-3 font-mono">{st.note}</td><td className="text-xs text-muted">→ now ({st.b}, {st.r})</td></tr>)}
          <tr><td className="pr-3 pt-1 font-bold" colSpan={2}>gcd = {g.gcd}</td></tr>
        </tbody></table>
      )}
      {s.mode === 'pow' && (
        <table className="border-collapse text-center font-mono text-sm" aria-label="Square and multiply steps"><thead><tr className="text-xs text-muted"><th className="px-2">bit</th><th className="px-2">base² chain</th><th className="px-2">result so far</th></tr></thead><tbody>
          {p.trace.map((t, i) => <tr key={i} className={t.bit ? 'font-bold' : 'text-muted'}><td className="px-2">{t.bit}</td><td className="px-2">{t.base}</td><td className="px-2">{t.result}</td></tr>)}
        </tbody></table>
      )}
    </VisualFrame>
  );
}
