import { same } from './compare';
import type { RunInput, RunResult, TestResult } from './types';

self.onmessage = (e: MessageEvent<RunInput>) => {
  const { code, entry, params, tests, compareMode } = e.data;
  const logs: string[] = [];
  const fmt = (a: unknown[]) => a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
  console.log = (...a) => logs.push(fmt(a));
  console.error = (...a) => logs.push('error: ' + fmt(a));
  let out: RunResult;
  try {
    const fn = new Function(`${code}\nreturn typeof ${entry} === 'function' ? ${entry} : undefined;`)();
    if (!fn) throw new Error(`Define a function named ${entry}`);
    const results: TestResult[] = tests.map((t) => {
      const start = performance.now();
      try {
        const actual = fn(...params.map((p) => structuredClone(t.input[p])));
        return { pass: same(actual, t.expected, compareMode), input: t.input, expected: t.expected, actual, ms: performance.now() - start };
      } catch (err) {
        return { pass: false, input: t.input, expected: t.expected, error: String(err), ms: performance.now() - start };
      }
    });
    out = { ok: results.every((r) => r.pass), logs, results };
  } catch (err) {
    out = { ok: false, logs, results: [], error: String(err) };
  }
  self.postMessage(out);
};
