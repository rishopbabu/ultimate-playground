import { VisualFrame, usePermalink } from './frame';
import { MUTANTS, change, rows, type SuiteId } from './test-mutants-model';

export default function TestMutants() {
  const [s, setAll, reset] = usePermalink('test-mutants', { m: 'done-true', suite: 'starter' });
  const set = (p: Partial<typeof s>) => setAll({ ...s, ...p });
  const m = MUTANTS.find((x) => x.id === s.m) ?? MUTANTS[1];
  const suite = (s.suite === 'complete' ? 'complete' : 'starter') as SuiteId;
  const rs = rows(m.id, suite); const ch = change(m.id); const failed = rs.filter((r) => !r.passed);
  const verdict = m.id === 'correct' ? 'No bug here, so every test passes: that is what a healthy app looks like.' : failed.length ? `Caught: ${failed.length} test${failed.length === 1 ? '' : 's'} failed.` : 'NOT caught: every test still passes, but the app is wrong. No test looks at this behaviour.';
  return (
    <VisualFrame title="Break the app: which tests notice?" onReset={reset}
      caption={`${m.label}. With ${suite === 'starter' ? 'the 4 starter tests' : 'all 6 tests'}: ${verdict}`}>
      <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Versions of the app">
        {MUTANTS.map((x) => <button key={x.id} type="button" onClick={() => set({ m: x.id })} aria-pressed={x.id === m.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === m.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.id === 'correct' ? 'No bug' : x.label}</button>)}
      </div>
      <label className="text-sm">Test suite <select className="rounded-sm border border-line-strong bg-surface px-1" value={suite} onChange={(e) => set({ suite: e.target.value })}><option value="starter">The 4 starter tests</option><option value="complete">All 6 (with the two you write)</option></select></label>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">What changed in main.py</p>
          {ch ? <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs"><span className="text-danger">{'- ' + ch.removed.split('\n').join('\n- ')}</span>{'\n'}<span className="text-brand">{'+ ' + ch.added.split('\n').join('\n+ ')}</span></pre> : <p className="m-0 rounded-md border border-line p-2 text-sm text-muted">Nothing: this is the correct app.</p>}
          <p role="status" className={`m-0 mt-2 rounded-md border-2 p-2 text-sm font-bold ${m.id === 'correct' || failed.length ? 'border-brand' : 'border-danger text-danger'}`}>{verdict}</p>
        </div>
        <ul className="m-0 min-w-0 list-none space-y-1 p-0" aria-label="Test results">
          {rs.map((r) => (
            <li key={r.name} className={`rounded-sm border-l-4 bg-surface px-2 py-1 ${r.passed ? 'border-brand' : 'border-danger'}`}>
              <span aria-hidden="true">{r.passed ? '✔' : '✘'}</span> <span className="font-mono text-xs">{r.name}</span> <span className="text-xs text-muted">{r.passed ? 'passed' : 'FAILED'}</span>
              {r.message && <pre className="m-0 mt-1 whitespace-pre-wrap break-words text-xs text-danger">{r.message}</pre>}
            </li>
          ))}
        </ul>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">Every result here was produced by running the real tests against the real broken app in the browser. Try the capital-letters version with the 4 starter tests, then with all 6.</p>
    </VisualFrame>
  );
}
