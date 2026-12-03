import { useEffect, useRef, useState } from 'react';
import CodeEditor, { type Lang } from '../components/CodeEditor';
import { standalonePage } from './standalone-page';

// PLAN §9.7 3-pane playground. User code runs in <iframe sandbox="allow-scripts"> (no same-origin → can't touch our page/storage).
// ponytail: console only; DevTools-lite (Elements/box overlay/network) lands with the lessons that need it.
const consoleShim = `<script>
for (const k of ['log','warn','error']) { const o = console[k]; console[k] = (...a) => { parent.postMessage({ devladder: k, text: a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') }, '*'); o(...a); }; }
addEventListener('error', e => parent.postMessage({ devladder: 'error', text: e.message + ' (line ' + e.lineno + ')' }, '*'));
</` + 'script>';

const build = (h: string, c: string, j: string) =>
  `<!doctype html><html><head><meta charset="utf-8">${consoleShim}<style>${c}</style></head><body>${h}<script>${j}</` + 'script></body></html>';

type Files = { html: string; css: string; js: string };


function download(name: string, f: Files) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([standalonePage(name, f)], { type: 'text/html' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000); // revoking immediately can cancel the download
}
const panes: [keyof Files, Lang, string][] = [['html', 'html', 'HTML'], ['css', 'css', 'CSS'], ['js', 'javascript', 'JS']];

export default function WebPlayground({ id, initial, filename }: { id: string; initial: Files; filename?: string }) {
  const key = `devladder.web.${id}`;
  const [files, setFiles] = useState<Files>(initial);
  const [doc, setDoc] = useState('');
  const [logs, setLogs] = useState<{ kind: string; text: string }[]>([]);
  const [resetKey, setResetKey] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => { const saved = localStorage.getItem(key); if (saved) { setFiles(JSON.parse(saved)); setResetKey((k) => k + 1); } }, [key]);
  useEffect(() => {
    const t = setTimeout(() => { setLogs([]); setDoc(build(files.html, files.css, files.js)); }, 300);
    return () => clearTimeout(t);
  }, [files]);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.devladder) setLogs((l) => [...l.slice(-99), { kind: e.data.devladder, text: e.data.text }]); };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);
  const edit = (k: keyof Files) => (v: string) => setFiles((f) => { const n = { ...f, [k]: v }; localStorage.setItem(key, JSON.stringify(n)); return n; });

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="flex flex-col gap-2">
        {panes.map(([k, lang, label]) => (
          <div key={k}>
            <p className="m-0 text-xs font-bold text-muted">{label}</p>
            <div className="h-36"><CodeEditor value={files[k]} lang={lang} label={`${label} editor`} resetKey={resetKey} onChange={edit(k)} /></div>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={() => { localStorage.removeItem(key); setFiles(initial); setResetKey((k) => k + 1); }}>Reset</button>
          {filename && <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm" onClick={() => download(filename, files)}>⬇ Download {filename}</button>}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-xs font-bold text-muted">Preview (live)</p>
        <iframe ref={frame} title="Live preview" sandbox="allow-scripts allow-modals allow-forms" srcDoc={doc} className="h-80 w-full rounded-md border border-line bg-surface" />
        <p className="m-0 text-xs font-bold text-muted">Console</p>
        <pre aria-live="polite" className="m-0 h-28 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">
          {logs.length ? logs.map((l, i) => <div key={i} className={l.kind === 'error' ? 'text-danger' : l.kind === 'warn' ? 'text-warning' : ''}>{l.text}</div>) : <span className="text-muted">console.log output appears here</span>}
        </pre>
      </div>
    </div>
  );
}
