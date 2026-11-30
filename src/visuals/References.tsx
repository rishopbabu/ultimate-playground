import { VisualFrame, usePermalink, useTimeline } from './frame';
import { traces, type Val } from './reference-traces';

type Key = keyof typeof traces;
const HUES = ['bg-brand text-on-brand', 'bg-success text-on-success', 'bg-warning text-on-warning'];

export default function References({ preset = 'values-vs-references' }: { preset?: Key }) {
  const [s, set, reset] = usePermalink('references', { preset, step: 0 });
  const t = traces[s.preset as Key] ?? traces[preset];
  const step = Math.min(s.step, t.steps.length - 1);
  const cur = t.steps[step];
  const controls = useTimeline(t.steps.length, step, (n) => set({ ...s, step: n }));
  const tone = (id: string) => HUES[Math.max(0, cur.heap.findIndex(([h]) => h === id)) % HUES.length];
  const cell = (v: Val) => ('prim' in v
    ? <span className="font-mono">{v.prim}</span>
    : <span className={`rounded-sm px-1.5 font-mono text-xs ${tone(v.ref)}`}>→ {v.ref}</span>);
  return (
    <VisualFrame title={`Memory · ${t.title}`} caption={cur.note} onReset={reset}>
      <div className="mb-3 flex flex-wrap gap-1">
        {(Object.keys(traces) as Key[]).map((k) => (
          <button key={k} type="button" onClick={() => set({ preset: k, step: 0 })}
            className={`rounded-sm border px-2 py-0.5 text-xs ${k === s.preset ? 'border-brand font-bold' : 'border-line-strong'}`}>{traces[k].title}</button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr_1fr]">
        <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs leading-6" aria-label="Code">
          {t.code.split('\n').map((l, i) => <div key={i} className={i + 1 === cur.line ? 'rounded-sm bg-play text-on-play' : ''}><span className="mr-2 inline-block w-4 text-right text-muted">{i + 1}</span>{l}</div>)}
        </pre>
        <div className="space-y-2" aria-label="Variables (stack)">
          <p className="m-0 text-xs font-bold text-muted">Variables (stack)</p>
          {[...cur.frames].reverse().map((f) => (
            <div key={f.name} className="rounded-md border-2 border-line-strong bg-surface p-2">
              <p className="m-0 text-xs font-bold">{f.name}</p>
              <table className="w-full text-sm"><tbody>{f.vars.map(([n, v]) => <tr key={n}><td className="w-16 font-mono text-muted">{n}</td><td>{cell(v)}</td></tr>)}</tbody></table>
            </div>
          ))}
        </div>
        <div aria-label="Objects (heap)">
          <p className="m-0 text-xs font-bold text-muted">Objects (heap)</p>
          <div className="mt-2 space-y-2">
            {cur.heap.length ? cur.heap.map(([id, content]) => (
              <div key={id} className="rounded-md border border-line bg-surface p-2">
                <span className={`rounded-sm px-1.5 font-mono text-xs ${tone(id)}`}>{id}</span> <code className="text-sm">{content}</code>
              </div>
            )) : <p className="text-xs text-muted">(no objects yet)</p>}
          </div>
        </div>
      </div>
      <p className="m-0 mt-2 rounded-md border border-line bg-surface p-2 font-mono text-xs"><span className="text-muted">console › </span>{cur.log.join('  ') || <span className="text-muted">(nothing yet)</span>}</p>
      {controls}
    </VisualFrame>
  );
}
