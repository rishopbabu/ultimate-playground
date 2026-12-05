import { VisualFrame, usePermalink } from './frame';
import { DEP_CODE, DEP_SCENARIOS, stepKind } from './dependency-model';
import fixtures from './dependency-fixtures.json';

const KIND: Record<string, string> = { dependency: 'border-play', handler: 'border-brand', cleanup: 'border-line-strong' };

export default function Dependencies() {
  const [s, set, reset] = usePermalink('dependencies', { id: DEP_SCENARIOS[0].id });
  const sc = DEP_SCENARIOS.find((x) => x.id === s.id) ?? DEP_SCENARIOS[0];
  const real = fixtures.cases.find((c) => c.id === sc.id)!;
  return (
    <VisualFrame title="What runs when a route has dependencies?" onReset={reset}
      caption={`${sc.label}: ${real.calls.join(', then ')}. Reply ${real.status}. ${sc.note}`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Requests">
        {DEP_SCENARIOS.map((x) => <button key={x.id} type="button" onClick={() => set({ id: x.id })} aria-pressed={x.id === sc.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === sc.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.label}</button>)}
      </div>
      <p className="m-0 text-sm"><span className="font-bold">Situation:</span> {sc.situation}</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">The app</p>
          <pre className="m-0 max-h-64 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{DEP_CODE}</pre>
        </div>
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">What ran, in order</p>
          <ol className="m-0 list-none space-y-1 p-0 text-sm" aria-label="Order of calls">
            {real.calls.map((c, i) => <li key={i} className={`rounded-sm border-l-4 bg-surface px-2 py-1 font-mono ${KIND[stepKind(c)]}`}>{i + 1}. {c} <span className="text-xs text-muted">{stepKind(c)}</span></li>)}
          </ol>
          <p className="m-0 mt-2 text-xs font-bold text-muted">The reply</p>
          <pre className={`m-0 max-h-40 overflow-auto rounded-md border-2 bg-surface p-2 text-xs ${real.status === 200 ? 'border-brand' : 'border-danger'}`}>{`${real.status}\n${JSON.stringify(real.body, null, 2)}`}</pre>
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">Orders and replies were recorded from real FastAPI 0.136.1 running in the browser.</p>
    </VisualFrame>
  );
}
