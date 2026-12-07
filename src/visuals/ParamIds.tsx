import { VisualFrame, usePermalink } from './frame';
import { SCENARIOS, expand } from './param-model';

export default function ParamIds() {
  const [s, set, reset] = usePermalink('param-ids', { id: SCENARIOS[0].id });
  const sc = SCENARIOS.find((x) => x.id === s.id) ?? SCENARIOS[0];
  const cases = expand(sc);
  return (
    <VisualFrame title="One test function, many tests" onReset={reset}
      caption={`${sc.label}: ${cases.length} tests are created. ${cases.slice(0, 4).map((c) => c.id).join(', ')}${cases.length > 4 ? ', …' : ''}.`}>
      <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Examples">
        {SCENARIOS.map((x) => <button key={x.id} type="button" onClick={() => set({ id: x.id })} aria-pressed={x.id === sc.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === sc.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.label}</button>)}
      </div>
      <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{sc.decorators.join('\n') + '\n' + sc.test + '\n    ...'}</pre>
      <p className="m-0 mt-2 text-xs font-bold text-muted">The {cases.length} tests this creates, with the name each one gets</p>
      <ul className="m-0 mt-1 list-none space-y-1 p-0" aria-label="Generated tests">
        {cases.map((c) => (
          <li key={c.id} className="rounded-sm border-l-4 border-brand bg-surface px-2 py-1 text-sm">
            <span className="font-mono text-xs">{c.id}</span>
            <span className="block text-xs text-muted">{c.why.join('; ')}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-2 text-xs text-muted">The names are exactly what real pytest prints for these examples (checked against pytest 9.0.2). They matter: when a case fails, its name tells you which values broke it.</p>
    </VisualFrame>
  );
}
