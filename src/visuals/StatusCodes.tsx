import { VisualFrame, usePermalink } from './frame';
import { SCENARIOS, familyOf, familyText } from './status-model';
import fixtures from './status-fixtures.json';

export default function StatusCodes() {
  const [s, set, reset] = usePermalink('status-codes', { id: SCENARIOS[0].id });
  const sc = SCENARIOS.find((x) => x.id === s.id) ?? SCENARIOS[0];
  const real = fixtures.cases.find((c) => c.id === sc.id)!;
  const fam = familyOf(sc.status);
  const body = real.body === null ? '(empty body)' : typeof real.body === 'string' ? real.body : JSON.stringify(real.body, null, 2);
  return (
    <VisualFrame title="What status code does FastAPI send, and why?" onReset={reset}
      caption={`${sc.situation} FastAPI answers ${sc.status}. ${familyText[fam]}.`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Situations">
        {SCENARIOS.map((x) => <button key={x.id} type="button" onClick={() => set({ id: x.id })} aria-pressed={x.id === sc.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === sc.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.status} {x.id.replace(/-/g, ' ')}</button>)}
      </div>
      <p className="m-0 text-sm"><span className="font-bold">Situation:</span> {sc.situation}</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">The code that causes it</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{sc.code}</pre>
        </div>
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">The real reply ({real.request})</p>
          <pre className={`m-0 max-h-48 overflow-auto rounded-md border-2 bg-surface p-2 text-xs ${fam === '2xx' ? 'border-brand' : 'border-danger'}`}>{`${sc.status}\n${body}`}</pre>
        </div>
      </div>
      <p className="m-0 mt-2 text-sm"><span className="font-bold">{fam}:</span> {familyText[fam]}. {sc.meaning}</p>
      <p className="m-0 mt-2 text-xs text-muted">Replies were captured from real FastAPI 0.136.1 running in the browser.</p>
    </VisualFrame>
  );
}
