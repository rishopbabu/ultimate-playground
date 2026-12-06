import { useEffect, useRef, useState } from 'react';
import CodeEditor from '../components/CodeEditor';
import { parseHeaders } from '../runners/http-headers';

// Write a real FastAPI app and send it requests, all inside the browser (ADR-0001). The Python runs in a worker; nothing leaves the page.
interface Preset { label: string; method: string; path: string; query?: string; body?: string; headers?: string }
interface Route { method: string; path: string; name: string }
interface Reply { status: number; headers: Record<string, string>; body: string; ms: number; error?: string | null }
type Phase = 'idle' | 'loading' | 'ready' | 'error';

export default function FastApiPlayground({ id, initial, presets = [] }: { id: string; initial: string; presets?: Preset[] }) {
  const key = `devladder.fastapi.${id}`;
  const [code, setCode] = useState(initial);
  const [resetKey, setResetKey] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [routes, setRoutes] = useState<Route[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [method, setMethod] = useState(presets[0]?.method ?? 'GET');
  const [path, setPath] = useState(presets[0]?.path ?? '/');
  const [query, setQuery] = useState(presets[0]?.query ?? '');
  const [body, setBody] = useState(presets[0]?.body ?? '');
  const [headersText, setHeadersText] = useState(presets[0]?.headers ?? '');
  const [reply, setReply] = useState<Reply | null>(null);
  const [reqError, setReqError] = useState('');
  const [sending, setSending] = useState(false);
  const worker = useRef<Worker | undefined>(undefined);
  const next = useRef(1);
  const pending = useRef(new Map<number, (m: any) => void>());

  useEffect(() => { try { const s = localStorage.getItem(key); if (s) { setCode(s); setResetKey((k) => k + 1); } } catch {} }, [key]);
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
      const timer = setTimeout(() => { // an app stuck in a loop: throw the worker away and start fresh next time
        worker.current?.terminate(); worker.current = undefined; pending.current.delete(reqId);
        resolve({ type: 'error', error: `No answer after ${timeoutMs / 1000} seconds. Is there an infinite loop?`, logs: [] });
      }, timeoutMs);
      pending.current.set(reqId, (m) => { clearTimeout(timer); resolve(m); });
      worker.current!.postMessage({ ...msg, id: reqId });
    });
  }

  async function start() {
    setPhase('loading'); setError(''); setReply(null); setStatus('Starting…');
    const m = await call({ type: 'start', code }, 120000);
    setLogs(m.logs ?? []);
    if (m.type === 'started') { setRoutes(m.routes); setPhase('ready'); setStatus(`Running: ${m.routes.length} route${m.routes.length === 1 ? '' : 's'}`); }
    else { setPhase('error'); setError(m.error); setRoutes([]); }
  }
  async function send() {
    const parsed = parseHeaders(headersText);
    if (parsed.errors.length) { setReply(null); setReqError(parsed.errors.join('\n')); return; }
    setSending(true);
    const m = await call({ type: 'request', method, path, query, body, headers: parsed.pairs }, 15000);
    setLogs(m.logs ?? []);
    if (m.type === 'response') { setReply({ status: m.status, headers: m.headers, body: m.body, ms: m.ms, error: m.error }); setReqError(''); }
    else { setReply(null); setReqError(m.error); }
    setSending(false);
  }
  const fill = (p: { method: string; path: string; query?: string; body?: string; headers?: string }) => { setMethod(p.method); setPath(p.path); setQuery(p.query ?? ''); setBody(p.body ?? ''); if (p.headers !== undefined) setHeadersText(p.headers); };
  const pretty = (t: string) => { try { return JSON.stringify(JSON.parse(t), null, 2); } catch { return t; } };
  const field = 'rounded-sm border border-line-strong bg-surface px-1 font-mono text-sm';

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="m-0 text-xs font-bold text-muted">main.py (define <code>app = FastAPI()</code>)</p>
        <div className="h-96"><CodeEditor value={code} lang="python" label="FastAPI code editor" resetKey={resetKey} onChange={(v) => { setCode(v); try { localStorage.setItem(key, v); } catch {} }} /></div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={start} disabled={phase === 'loading'} className="rounded-md bg-play px-3 py-1.5 text-sm font-bold text-on-play disabled:opacity-60">{phase === 'loading' ? status || 'Loading…' : phase === 'idle' ? '▶ Run app' : '↻ Restart with my code'}</button>
          <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={() => { try { localStorage.removeItem(key); } catch {} setCode(initial); setResetKey((k) => k + 1); }}>Reset</button>
          <span className="text-xs text-muted" aria-live="polite">{phase === 'idle' ? 'The first run downloads Python and FastAPI (about 10 MB).' : phase === 'ready' ? status : ''}</span>
        </div>
        {phase === 'error' && <p role="alert" className="m-0 whitespace-pre-wrap break-words rounded-md border border-danger p-2 text-sm text-danger">{error}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="m-0 text-xs font-bold text-muted">API Explorer</p>
        {phase !== 'ready' ? <p className="m-0 rounded-md border border-line p-3 text-sm text-muted">Run your app to see its routes and send it requests.</p> : (<>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Routes in your app">
            {routes.map((r) => <button key={r.method + r.path} type="button" onClick={() => fill({ method: r.method, path: r.path.replace(/\{[^}]+\}/g, '1') })} className="rounded-sm border border-line-strong px-2 py-0.5 font-mono text-xs"><strong>{r.method}</strong> {r.path}</button>)}
            {presets.map((p) => <button key={p.label} type="button" onClick={() => fill(p)} className="rounded-sm border border-brand px-2 py-0.5 text-xs text-brand">{p.label}</button>)}
          </div>
          <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <div className="flex flex-wrap gap-2">
              <label className="text-xs">Method <select value={method} onChange={(e) => setMethod(e.target.value)} className={field}>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => <option key={m}>{m}</option>)}</select></label>
              <label className="min-w-0 flex-1 text-xs">Path <input value={path} onChange={(e) => setPath(e.target.value)} className={`${field} w-full`} /></label>
            </div>
            <label className="text-xs">Query string (after the ?) <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="limit=5&amp;sort=name" className={`${field} w-full`} /></label>
            <label className="text-xs">JSON body (for POST, PUT, PATCH) <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className={`${field} w-full`} /></label>
            <label className="text-xs">Headers (optional, one per line, like <code>Authorization: Bearer …</code>) <textarea value={headersText} onChange={(e) => setHeadersText(e.target.value)} rows={2} spellCheck={false} className={`${field} w-full`} /></label>
            <button type="submit" disabled={sending} className="self-start rounded-md bg-play px-3 py-1.5 text-sm font-bold text-on-play disabled:opacity-60">{sending ? 'Sending…' : 'Send request'}</button>
          </form>
          {reqError && <p role="alert" className="m-0 whitespace-pre-wrap break-words rounded-md border border-danger p-2 text-sm text-danger">{reqError}</p>}
          {reply && (
            <div aria-live="polite">
              <p className="m-0 text-sm"><span className={`rounded-sm border-2 px-2 py-0.5 font-bold ${reply.status < 300 ? 'border-brand text-brand' : 'border-danger text-danger'}`}>{reply.status}</span> <span className="text-xs text-muted">{reply.ms.toFixed(0)} ms · {reply.headers['content-type'] ?? ''}</span></p>
              {reply.error && <p role="alert" className="m-0 mt-1 whitespace-pre-wrap break-words rounded-md border border-danger p-2 text-sm text-danger">Your endpoint raised: {reply.error}. A real client would only see the plain 500 reply below.</p>}
              <details className="mt-1 text-xs"><summary className="cursor-pointer">Response headers</summary><pre className="m-0 overflow-auto whitespace-pre-wrap break-words rounded-md border border-line bg-surface p-2">{Object.entries(reply.headers).map(([k, v]) => `${k}: ${v}`).join('\n') || '(none)'}</pre></details>
              <pre className="m-0 mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md border border-line bg-surface p-2 text-xs">{pretty(reply.body)}</pre>
            </div>
          )}
        </>)}
        {logs.length > 0 && <div><p className="m-0 text-xs font-bold text-muted">print() output</p><pre className="m-0 max-h-24 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-surface p-2 text-xs">{logs.join('\n')}</pre></div>}
      </div>
    </div>
  );
}
