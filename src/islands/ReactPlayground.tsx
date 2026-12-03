import { useEffect, useRef, useState } from 'react';
import CodeEditor from '../components/CodeEditor';
import { loadCore, reactDocument } from './react-sandbox';

// Live React editor: JSX is compiled in the page (sucrase) and run in <iframe sandbox="allow-scripts"> with a local React build,
// so it works with no network and user code can never touch our page or storage.
export default function ReactPlayground({ id, initial, css = '', tall = false }: { id: string; initial: string; css?: string; tall?: boolean }) {
  const key = `devladder.react.${id}`;
  const [code, setCode] = useState(initial);
  const [doc, setDoc] = useState('<p style="font-family:system-ui,sans-serif;color:#555;margin:12px">Starting React…</p>'); // design-ok: shown inside the white sandboxed preview
  const [problem, setProblem] = useState('');
  const [logs, setLogs] = useState<{ kind: string; text: string }[]>([]);
  const [resetKey, setResetKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const first = useRef(true); // the first compile runs immediately; later ones wait for a pause in typing

  useEffect(() => { try { const saved = localStorage.getItem(key); if (saved) { setCode(saved); setResetKey((k) => k + 1); } } catch {} }, [key]);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      loadCore().then((core) => {
        if (!live) return;
        setLogs([]);
        const out = reactDocument(code, css, core);
        if ('error' in out) { setProblem(out.error); return; } // keep the last good preview while the code has a syntax error
        setProblem(''); setDoc(out.html);
      }).catch((e) => live && setProblem(String(e.message ?? e)));
    }, first.current ? 0 : 400);
    first.current = false;
    return () => { live = false; clearTimeout(t); };
  }, [code, css]);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.devladder) setLogs((l) => [...l.slice(-99), { kind: e.data.devladder, text: e.data.text }]); };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);
  const edit = (v: string) => { setCode(v); try { localStorage.setItem(key, v); } catch {} };

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="m-0 text-xs font-bold text-muted">App.jsx (define <code>function App()</code>)</p>
        <div className={tall ? 'h-[30rem]' : 'h-72'}><CodeEditor value={code} lang="jsx" label="React code editor" resetKey={resetKey} onChange={edit} /></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={() => { try { localStorage.removeItem(key); } catch {} setCode(initial); setResetKey((k) => k + 1); }}>Reset</button>
          <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} }}>{copied ? 'Copied ✓' : 'Copy code'}</button>
        </div>
        {problem && <p role="alert" className="m-0 rounded-md border border-danger p-2 text-sm text-danger">Syntax problem: {problem}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="m-0 text-xs font-bold text-muted">Preview (live, real React)</p>
        <iframe ref={frame} title="React preview" sandbox="allow-scripts allow-modals allow-forms" srcDoc={doc} className={`${tall ? 'h-[26rem]' : 'h-64'} w-full rounded-md border border-line bg-white`} />
        <p className="m-0 text-xs font-bold text-muted">Console</p>
        <pre aria-live="polite" className="m-0 h-24 overflow-auto whitespace-pre-wrap break-words rounded-md border border-line bg-surface p-2 text-xs">
          {logs.length ? logs.map((l, i) => <div key={i} className={l.kind === 'error' ? 'text-danger' : l.kind === 'warn' ? 'text-warning' : ''}>{l.text}</div>) : <span className="text-muted">console.log output and React warnings appear here</span>}
        </pre>
      </div>
    </div>
  );
}
