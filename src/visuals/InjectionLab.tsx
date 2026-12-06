import { VisualFrame, usePermalink } from './frame';
import { CASES, SAFE_SQL, UNSAFE_TEMPLATE, type Outcome } from './injection-model';

const show = (o: Outcome) => ('error' in o ? o.error : o.rows.length === 0 ? '(no rows)' : o.rows.map((r) => JSON.stringify(r)).join('\n'));

export default function InjectionLab() {
  const [s, set, reset] = usePermalink('injection-lab', { id: CASES[0].id });
  const c = CASES.find((x) => x.id === s.id) ?? CASES[0];
  const leaks = 'rows' in c.unsafe && c.unsafe.rows.length > 1;
  return (
    <VisualFrame title="Gluing text into SQL, or passing it as a parameter?" onReset={reset}
      caption={`The user types ${c.input}. Glued-in query: ${show(c.unsafe).replace(/\n/g, ' ')}. Parameterised query: ${show(c.safe).replace(/\n/g, ' ')}. ${c.note}`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="What the user types">
        {CASES.map((x) => <button key={x.id} type="button" onClick={() => set({ id: x.id })} aria-pressed={x.id === c.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === c.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.label}</button>)}
      </div>
      <p className="m-0 text-sm"><span className="font-bold">The user types:</span> <code className="rounded-sm border border-line bg-surface px-1">{c.input}</code></p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-danger">Glued into the text (unsafe)</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{`f"SELECT id, name FROM members WHERE name = '{name}'"\n\n` + UNSAFE_TEMPLATE(c.input)}</pre>
          <pre className={`m-0 mt-1 max-h-40 overflow-auto rounded-md border-2 bg-surface p-2 text-xs ${leaks || 'error' in c.unsafe ? 'border-danger' : 'border-line-strong'}`} aria-label="Result of the unsafe query">{show(c.unsafe)}</pre>
        </div>
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-brand">Passed as a parameter (safe)</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{`db.execute("${SAFE_SQL}", (name,))\n\nname is sent separately, as data only`}</pre>
          <pre className="m-0 mt-1 max-h-40 overflow-auto rounded-md border-2 border-brand bg-surface p-2 text-xs" aria-label="Result of the safe query">{show(c.safe)}</pre>
        </div>
      </div>
      <p className="m-0 mt-2 text-sm">{c.note}</p>
      <p className="m-0 mt-1 text-xs text-muted">Every result here was produced by real SQLite (Python's sqlite3 module) on a table of four members, and is re-checked by a test.</p>
    </VisualFrame>
  );
}
