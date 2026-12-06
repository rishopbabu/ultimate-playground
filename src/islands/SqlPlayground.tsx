import { useEffect, useRef, useState } from 'react';
import CodeEditor from '../components/CodeEditor';

// Write real SQL and run it in the browser (ADR-0002). Every Run starts from a fresh database built from `setup`, so nothing you do can break the sample data.
interface Result { sql: string; columns: string[]; rows: unknown[][]; truncated: boolean; rowcount?: number }
interface Out { results: Result[]; error: { sql: string; message: string; type: string } | null }
type Phase = 'idle' | 'running' | 'done' | 'failed';

export default function SqlPlayground({ id, initial, setup, presets = [] }: { id: string; initial: string; setup: string; presets?: { label: string; sql: string }[] }) {
  const key = `devladder.sql.${id}`;
  const [code, setCode] = useState(initial);
  const [resetKey, setResetKey] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [status, setStatus] = useState('');
  const [out, setOut] = useState<Out | null>(null);
  const [failure, setFailure] = useState('');
  const worker = useRef<Worker | undefined>(undefined);
  const next = useRef(1);
  const pending = useRef(new Map<number, (m: any) => void>());

  useEffect(() => { try { const s = localStorage.getItem(key); if (s) { setCode(s); setResetKey((k) => k + 1); } } catch {} }, [key]);
  useEffect(() => () => worker.current?.terminate(), []);

  function call(msg: Record<string, unknown>, timeoutMs: number): Promise<any> {
    if (!worker.current) {
      const w = new Worker(new URL('../runners/sql.worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e) => {
        if (e.data.type === 'status') { setStatus(e.data.text); return; }
        pending.current.get(e.data.id)?.(e.data); pending.current.delete(e.data.id);
      };
      worker.current = w;
    }
    const reqId = next.current++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => { // a runaway query: throw the worker away and start fresh next time
        worker.current?.terminate(); worker.current = undefined; pending.current.delete(reqId);
        resolve({ type: 'error', error: `No answer after ${timeoutMs / 1000} seconds. Does a query run forever?` });
      }, timeoutMs);
      pending.current.set(reqId, (m) => { clearTimeout(timer); resolve(m); });
      worker.current!.postMessage({ ...msg, id: reqId });
    });
  }

  async function run() {
    setPhase('running'); setFailure(''); setStatus('Running…');
    const m = await call({ type: 'run', setup, sql: code }, 60000);
    if (m.type === 'result') { setOut({ results: m.results, error: m.error }); setPhase('done'); }
    else { setOut(null); setFailure(m.error); setPhase('failed'); }
  }
  const edit = (v: string) => { setCode(v); try { localStorage.setItem(key, v); } catch {} };

  return (
    <div className="my-4 rounded-md border border-line p-3" data-playground="sql">
      {presets.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Example queries">
          {presets.map((p) => <button key={p.label} type="button" className="rounded-md border border-line-strong px-2 py-1 text-sm" onClick={() => { edit(p.sql); setResetKey((k) => k + 1); }}>{p.label}</button>)}
        </div>
      )}
      <div className="h-48"><CodeEditor value={code} lang="sql" label="SQL editor" resetKey={resetKey} onChange={edit} /></div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className="rounded-md border-2 border-ink bg-play px-3 py-1.5 text-sm font-bold text-on-play" onClick={run} disabled={phase === 'running'}>{phase === 'running' ? 'Running…' : '▶ Run SQL'}</button>
        <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={() => { try { localStorage.removeItem(key); } catch {} setCode(initial); setResetKey((k) => k + 1); }}>Reset</button>
        <span className="text-xs text-muted" role="status">{phase === 'running' ? status : phase === 'idle' ? 'The first run downloads Python (about 10 MB). Every run starts from fresh sample data.' : ''}</span>
      </div>
      <details className="mt-2 text-sm"><summary className="cursor-pointer">Sample data this runs against (setup script)</summary><pre className="m-0 max-h-48 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{setup}</pre></details>
      {failure && <p role="alert" className="mt-2 text-sm text-danger">{failure}</p>}
      {out && (
        <div className="mt-3 space-y-3" aria-live="polite">
          {out.results.map((r, i) => r.columns.length > 0 ? (
            <div key={i} className="overflow-auto">
              <table className="w-full border-collapse text-sm">
                <caption className="text-left text-xs text-muted">{r.rows.length}{r.truncated ? '+' : ''} row{r.rows.length === 1 ? '' : 's'}{r.truncated ? ' (only the first rows are shown)' : ''}: <code>{r.sql.length > 70 ? r.sql.slice(0, 70) + '…' : r.sql}</code></caption>
                <thead><tr>{r.columns.map((c) => <th key={c} scope="col" className="border border-line bg-surface px-2 py-1 text-left font-mono">{c}</th>)}</tr></thead>
                <tbody>{r.rows.map((row, ri) => <tr key={ri}>{row.map((v, ci) => <td key={ci} className="border border-line px-2 py-1 font-mono">{v === null ? <em className="text-muted">NULL</em> : String(v)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ) : <p key={i} className="m-0 text-sm text-muted">Done: <code>{r.sql.length > 70 ? r.sql.slice(0, 70) + '…' : r.sql}</code> {r.rowcount !== undefined && r.rowcount >= 0 ? ` (${r.rowcount} row${r.rowcount === 1 ? '' : 's'} changed)` : ''}</p>)}
          {out.error && <p role="alert" className="m-0 text-sm text-danger"><strong>{out.error.type}:</strong> {out.error.message}<br /><code className="text-xs">{out.error.sql}</code></p>}
        </div>
      )}
    </div>
  );
}
