import { PY_INSTALL, PY_SHIM, PY_THREADS_PATCH } from './fastapi-shim';
import { PY_TESTS, PY_TEST_BUILTINS } from './fastapi-tests-shim';

// FastAPI in the browser (ADR-0001): Pyodide + micropip-installed FastAPI, called directly through ASGI. One long-lived worker.
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
let py: any;
let ready: Promise<void> | undefined;
let userNs: any; // the namespace the learner's code ran in

type In = { id: number; type: 'start'; code: string } | { id: number; type: 'tests'; code: string; tests: string } | { id: number; type: 'request'; method: string; path: string; query: string; body: string; headers?: [string, string][] };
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

// The test runner (ADR-0004) needs httpx; install it only when a lesson actually runs tests.
let testsReady: Promise<void> | undefined;
function bootTests(id: number) {
  return (testsReady ??= (async () => {
    say({ id, type: 'status', text: 'Installing the test tools…' });
    await py.runPythonAsync("import micropip\nawait micropip.install('httpx')");
    await py.runPythonAsync(PY_TESTS);
    await py.runPythonAsync(PY_TEST_BUILTINS);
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
    } else if (m.type === 'tests') {
      await bootTests(m.id).catch((err) => { testsReady = undefined; throw err; });
      say({ id: m.id, type: 'status', text: 'Running your tests…' });
      // The app runs INSIDE a module called main, so tests can `import main` and change its globals, like in a real project.
      const appNs = await py.runPythonAsync('import sys, types\n_mod = types.ModuleType("main")\nsys.modules["main"] = _mod\n_mod.__dict__');
      await py.runPythonAsync(m.code, { globals: appNs });
      const app = appNs.get('app');
      if (!app) throw new Error('Define a FastAPI app named app:  app = FastAPI()');
      py.globals.set('_dl_t_app', app); py.globals.set('_dl_t_src', m.tests);
      const raw = await py.runPythonAsync(`
_ns = dl_namespace()
exec(dl_compile_tests(_dl_t_src), _ns)
await dl_run_tests(_ns, dl_builtins(_dl_t_app))
`);
      say({ id: m.id, type: 'tested', ...JSON.parse(raw), logs });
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
