import { VisualFrame, usePermalink } from './frame';

// Each call to makeCounter() creates a NEW scope that the returned function keeps alive.
const code = "function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}";
type S = { counters: { name: string; count: number }[]; log: string[] };
const init: S = { counters: [], log: [] };
const names = ['a', 'b', 'c', 'd'];

export default function Closures() {
  const [s, set, reset] = usePermalink<S>('closures', init);
  const make = () => {
    const name = names[s.counters.length];
    set({ counters: [...s.counters, { name, count: 0 }], log: [...s.log, `const ${name} = makeCounter()`].slice(-6) });
  };
  const call = (i: number) => {
    const counters = s.counters.map((c, j) => (j === i ? { ...c, count: c.count + 1 } : c));
    set({ counters, log: [...s.log, `${counters[i].name}() → ${counters[i].count}`].slice(-6) });
  };
  const caption = !s.counters.length ? 'Create a counter. Each call to makeCounter() makes a fresh scope holding its own count.'
    : s.counters.length === 1 ? `${s.counters[0].name} keeps its scope alive after makeCounter returned — that's a closure. Make a second counter and compare.`
    : `Each counter remembers its OWN count: ${s.counters.map((c) => `${c.name} = ${c.count}`).join(', ')}. They never share a variable.`;
  return (
    <VisualFrame title="Closures & scope chain" caption={caption} onReset={reset}>
      <div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
        <div>
          <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs">{code}</pre>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={make} disabled={s.counters.length >= names.length} className="rounded-md bg-play px-3 py-1 text-sm font-bold text-on-play disabled:opacity-50">+ makeCounter()</button>
            {s.counters.map((c, i) => <button key={c.name} type="button" onClick={() => call(i)} className="rounded-md border border-line-strong px-3 py-1 font-mono text-sm">{c.name}()</button>)}
          </div>
          <pre aria-live="polite" className="mt-2 min-h-20 rounded-md border border-line bg-surface p-2 text-xs">{s.log.join('\n') || '// your calls appear here'}</pre>
        </div>
        <div className="rounded-md border-2 border-line-strong bg-surface p-3">
          <p className="m-0 text-xs font-bold text-muted">Global scope</p>
          <p className="m-0 font-mono text-xs">makeCounter: ƒ{s.counters.map((c) => `   ${c.name}: ƒ`).join('')}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {s.counters.map((c) => (
              <div key={c.name} className="rounded-md border-2 border-dashed border-brand bg-canvas p-2">
                <p className="m-0 text-xs font-bold">Scope of {c.name}'s makeCounter() call</p>
                <p className="m-0 font-mono text-2xl">count = {c.count}</p>
                <p className="m-0 text-xs text-muted">↑ kept alive by <code>{c.name}</code>'s arrow function</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </VisualFrame>
  );
}
