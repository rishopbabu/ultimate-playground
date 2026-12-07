import { useEffect, useRef, useState } from 'react';
import CodeEditor from '../components/CodeEditor';

// Write a FastAPI app and the tests for it, run the tests in the browser (ADR-0004). A small pytest-style runner, not real pytest.
interface TestResult { name: string; outcome: 'passed' | 'failed' | 'error'; message: string; ms: number }
interface Report { tests: TestResult[]; passed: number; failed: number; errors: number; seconds: number }
type Phase = 'idle' | 'running' | 'done' | 'failed';

export default function FastApiTestLab({ id, app, tests, acceptance }: { id: string; app: string; tests: string; acceptance?: string }) {
  const keyApp = `devladder.fastapitest.${id}.app`; const keyTests = `devladder.fastapitest.${id}.tests`;
  const [appCode, setAppCode] = useState(app);
  const [testCode, setTestCode] = useState(tests);
  const [resetKey, setResetKey] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [status, setStatus] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [reqReport, setReqReport] = useState<Report | null>(null);
  const [failure, setFailure] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const worker = useRef<Worker | undefined>(undefined);
  const next = useRef(1);
  const pending = useRef(new Map<number, (m: any) => void>());

  useEffect(() => { try { const a = localStorage.getItem(keyApp); const t = localStorage.getItem(keyTests); if (a !== null) setAppCode(a); if (t !== null) setTestCode(t); if (a !== null || t !== null) setResetKey((k) => k + 1); } catch {} }, [keyApp, keyTests]);
  useEffect(() => () => worker.current?.terminate(), []);

  function call(msg: Record<string, unknown>, timeoutMs: number): Promise<any> {
    if (!worker.current) {
      const w = new Worker(new URL('../runners/fastapi.worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e) => {
        if (e.data.type === 'status') { setStatus(e.data.text); return; }
        pending.current.get(e.data.id)?.(e.data); pending.current.delete(e.data.id);
      };
      worker.current = w;
    }
    const reqId = next.current++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => { // stuck in a loop: throw the worker away and start fresh next time
        worker.current?.terminate(); worker.current = undefined; pending.current.delete(reqId);
        resolve({ type: 'error', error: `No answer after ${timeoutMs / 1000} seconds. Is there an infinite loop?`, logs: [] });
      }, timeoutMs);
      pending.current.set(reqId, (m) => { clearTimeout(timer); resolve(m); });
      worker.current!.postMessage({ ...msg, id: reqId });
    });
  }

  async function run(kind: 'mine' | 'requirements' = 'mine') {
    setPhase('running'); setFailure(''); setStatus('Starting…');
    const m = await call({ type: 'tests', code: appCode, tests: kind === 'mine' ? testCode : acceptance }, 120000);
    setLogs(m.logs ?? []);
    if (m.type === 'tested') { if (kind === 'mine') setReport(m); else setReqReport(m); setPhase('done'); }
    else { if (kind === 'mine') setReport(null); else setReqReport(null); setFailure(m.error); setPhase('failed'); }
  }
  const saveApp = (v: string) => { setAppCode(v); try { localStorage.setItem(keyApp, v); } catch {} };
  const saveTests = (v: string) => { setTestCode(v); try { localStorage.setItem(keyTests, v); } catch {} };
  const summary = report ? [report.passed && `${report.passed} passed`, report.failed && `${report.failed} failed`, report.errors && `${report.errors} error${report.errors === 1 ? '' : 's'}`].filter(Boolean).join(', ') + ` in ${report.seconds} s` : '';

  return (
    <div className="my-4 rounded-md border border-line p-3" data-playground="fastapi-tests">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="min-w-0"><p className="m-0 text-xs font-bold text-muted">main.py (the app)</p><div className="h-80"><CodeEditor value={appCode} lang="python" label="App code, main.py" resetKey={resetKey} onChange={saveApp} /></div></div>
        <div className="min-w-0"><p className="m-0 text-xs font-bold text-muted">test_main.py (the tests)</p><div className="h-80"><CodeEditor value={testCode} lang="python" label="Test code, test_main.py" resetKey={resetKey} onChange={saveTests} /></div></div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => run('mine')} disabled={phase === 'running'} className="rounded-md border-2 border-ink bg-play px-3 py-1.5 text-sm font-bold text-on-play disabled:opacity-60">{phase === 'running' ? status || 'Running…' : acceptance ? '▶ Run my tests' : '▶ Run tests'}</button>
        {acceptance && <button type="button" onClick={() => run('requirements')} disabled={phase === 'running'} className="rounded-md border-2 border-brand px-3 py-1.5 text-sm font-bold text-brand disabled:opacity-60">✔ Check the requirements</button>}
        <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={() => { try { localStorage.removeItem(keyApp); localStorage.removeItem(keyTests); } catch {} setAppCode(app); setTestCode(tests); setReport(null); setReqReport(null); setResetKey((k) => k + 1); }}>Reset both</button>
        <span className="text-xs text-muted" role="status">{phase === 'idle' ? 'The first run downloads Python, FastAPI and a small HTTP client (about 10 MB). This is a small pytest-style runner: on your own computer you would use pytest.' : phase === 'done' ? summary : ''}</span>
      </div>
      {failure && <p role="alert" className="mt-2 whitespace-pre-wrap break-words rounded-md border border-danger p-2 text-sm text-danger">{failure}</p>}
      {report && (
        <ul className="mt-3 list-none space-y-2 p-0" aria-label="Test results">
          {report.tests.map((t) => (
            <li key={t.name} className={`rounded-md border-l-4 bg-surface px-3 py-2 ${t.outcome === 'passed' ? 'border-brand' : 'border-danger'}`}>
              <p className="m-0 text-sm"><span aria-hidden="true">{t.outcome === 'passed' ? '✔' : '✘'}</span> <span className="font-mono">{t.name}</span> <span className="text-xs text-muted">{t.outcome === 'passed' ? `passed (${t.ms} ms)` : t.outcome === 'failed' ? 'FAILED' : 'ERROR'}</span></p>
              {t.message && <pre className="m-0 mt-1 whitespace-pre-wrap break-words text-xs text-danger">{t.message}</pre>}
            </li>
          ))}
          {report.tests.length === 0 && <li className="text-sm text-muted">No tests found. Test functions must start with <code>test_</code>.</li>}
        </ul>
      )}
      {reqReport && (
        <div className="mt-3" aria-label="Requirements check">
          <p className="m-0 text-sm font-bold" role="status">Requirements check: {reqReport.passed} of {reqReport.tests.length} met</p>
          <ul className="mt-1 list-none space-y-1 p-0">
            {reqReport.tests.map((t) => (
              <li key={t.name} className={`rounded-md border-l-4 bg-surface px-3 py-1 ${t.outcome === 'passed' ? 'border-brand' : 'border-danger'}`}>
                <p className="m-0 text-sm"><span aria-hidden="true">{t.outcome === 'passed' ? '✔' : '✘'}</span> <span className="font-mono text-xs">{t.name.replace(/^test_/, '').replace(/_/g, ' ')}</span></p>
                {t.message && <pre className="m-0 mt-1 whitespace-pre-wrap break-words text-xs text-danger">{t.message}</pre>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {logs.length > 0 && <div className="mt-2"><p className="m-0 text-xs font-bold text-muted">print() output</p><pre className="m-0 max-h-24 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-surface p-2 text-xs">{logs.join('\n')}</pre></div>}
    </div>
  );
}
