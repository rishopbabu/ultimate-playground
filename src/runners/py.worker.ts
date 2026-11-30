import { same } from './compare';
import type { RunInput, RunResult, TestResult } from './types';

// ponytail: Pyodide from jsDelivr (~10 MB, loaded on first Run). Self-host + service-worker cache for offline (PLAN §14).
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
let py: any;

self.onmessage = async (e: MessageEvent<RunInput>) => {
  const { code, entry, params, tests, compareMode } = e.data;
  const logs: string[] = [];
  let out: RunResult;
  try {
    if (!py) {
      self.postMessage({ status: 'loading' });
      const { loadPyodide } = await import(/* @vite-ignore */ PYODIDE);
      py = await loadPyodide();
    }
    py.setStdout({ batched: (s: string) => logs.push(s) });
    py.setStderr({ batched: (s: string) => logs.push('error: ' + s) });
    const ns = py.globals.get('dict')();
    py.runPython(code, { globals: ns });
    const fn = ns.get(entry);
    if (!fn) throw new Error(`Define a function named ${entry}`);
    const toJson = py.runPython('import json; json.dumps');
    const fromJson = py.runPython('json.loads');
    const results: TestResult[] = tests.map((t) => {
      const start = performance.now();
      try {
        const args = params.map((p) => fromJson(JSON.stringify(t.input[p])));
        const actual = JSON.parse(toJson(fn(...args)));
        return { pass: same(actual, t.expected, compareMode), input: t.input, expected: t.expected, actual, ms: performance.now() - start };
      } catch (err) {
        return { pass: false, input: t.input, expected: t.expected, error: String(err).split('\n').slice(-2).join(' '), ms: performance.now() - start };
      }
    });
    ns.destroy();
    out = { ok: results.every((r) => r.pass), logs, results };
  } catch (err) {
    out = { ok: false, logs, results: [], error: String(err).split('\n').slice(-3).join('\n') };
  }
  self.postMessage(out);
};
