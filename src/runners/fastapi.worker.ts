import { PY_INSTALL, PY_SHIM, PY_THREADS_PATCH } from './fastapi-shim';

// FastAPI in the browser (ADR-0001): Pyodide + micropip-installed FastAPI, called directly through ASGI. One long-lived worker.
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
let py: any;
let ready: Promise<void> | undefined;
let userNs: any; // the namespace the learner's code ran in

type In = { id: number; type: 'start'; code: string } | { id: number; type: 'request'; method: string; path: string; query: string; body: string; headers?: [string, string][] };
const say = (m: Record<string, unknown>) => self.postMessage(m);
const tidy = (e: unknown) => String(e).split('\n').filter((l) => l.trim()).slice(-4).join('\n');

function boot(id: number) {
  return (ready ??= (async () => {
    say({ id, type: 'status', text: 'Loading Python…' });
    const { loadPyodide } = await import(/* @vite-ignore */ PYODIDE);
    py = await loadPyodide();
    say({ id, type: 'status', text: 'Installing FastAPI…' });
    await py.loadPackage('micropip');
    await py.runPythonAsync(PY_INSTALL);
    await py.runPythonAsync(PY_THREADS_PATCH);
    await py.runPythonAsync(PY_SHIM);
  })());
}

self.onmessage = async (e: MessageEvent<In>) => {
  const m = e.data;
  const logs: string[] = [];
  try {
    await boot(m.id).catch((err) => { ready = undefined; throw err; });
    py.setStdout({ batched: (s: string) => logs.push(s) });
    py.setStderr({ batched: (s: string) => logs.push('error: ' + s) });
    if (m.type === 'start') {
      say({ id: m.id, type: 'status', text: 'Starting your app…' });
      userNs = py.globals.get('dict')();
      await py.runPythonAsync(m.code, { globals: userNs });
      const app = userNs.get('app');
      if (!app) throw new Error('Define a FastAPI app named app:  app = FastAPI()');
      py.globals.set('_dl_app', app);
      const routes = JSON.parse(await py.runPythonAsync('_dl_routes(_dl_app)'));
      say({ id: m.id, type: 'started', routes, logs });
    } else {
      if (!userNs) throw new Error('Start the app first.');
      py.globals.set('_dl_args', py.toPy({ method: m.method, path: m.path, query: m.query, body: m.body, headers: m.headers ?? [] }));
      const t0 = performance.now();
      const raw = await py.runPythonAsync('await _dl_request(_dl_app, _dl_args["method"], _dl_args["path"], _dl_args["query"], _dl_args["body"], _dl_args["headers"])');
      say({ id: m.id, type: 'response', ...JSON.parse(raw), ms: performance.now() - t0, logs });
    }
  } catch (err) {
    say({ id: m.id, type: 'error', error: tidy(err), logs });
  }
};
