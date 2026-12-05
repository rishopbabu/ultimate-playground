import { PY_SQL } from './sql-shim';

// SQL in the browser (ADR-0002): Pyodide's built-in sqlite3. One long-lived worker; each run builds a fresh in-memory database.
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
let py: any;
let ready: Promise<void> | undefined;

type In = { id: number; type: 'run'; setup: string; sql: string };
const say = (m: Record<string, unknown>) => self.postMessage(m);

function boot(id: number) {
  return (ready ??= (async () => {
    say({ id, type: 'status', text: 'Loading Python and SQLite…' });
    const { loadPyodide } = await import(/* @vite-ignore */ PYODIDE);
    py = await loadPyodide();
    await py.runPythonAsync(PY_SQL);
  })());
}

self.onmessage = async (e: MessageEvent<In>) => {
  const m = e.data;
  try {
    await boot(m.id).catch((err) => { ready = undefined; throw err; });
    py.globals.set('_dl_in', py.toPy({ setup: m.setup, sql: m.sql }));
    const raw = await py.runPythonAsync('_dl_sql(_dl_in["setup"], _dl_in["sql"])');
    say({ id: m.id, type: 'result', ...JSON.parse(raw) });
  } catch (err) {
    say({ id: m.id, type: 'error', error: String(err).split('\n').filter((l) => l.trim()).slice(-3).join('\n') });
  }
};
