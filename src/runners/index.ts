import type { RunResult, Runner } from './types';
import { registerRunner } from '../core/registry';

// One long-lived worker per language (Pyodide is expensive to boot). Timeout → terminate + recreate.
function workerRunner(id: string, languages: string[], make: () => Worker, defaultTimeout: number): Runner {
  let w: Worker | undefined;
  return {
    id, languages,
    available: async () => typeof Worker !== 'undefined',
    run: (input, onStatus) => new Promise<RunResult>((resolve) => {
      w ??= make();
      const worker = w;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const arm = () => { clearTimeout(timer); timer = setTimeout(() => { worker.terminate(); w = undefined; resolve({ ok: false, logs: [], results: [], error: `Timed out after ${input.timeoutMs ?? defaultTimeout} ms — infinite loop?` }); }, input.timeoutMs ?? defaultTimeout); };
      worker.onmessage = (e) => {
        if (e.data?.status) { onStatus?.(e.data.status); return arm(); } // loading doesn't count toward the user's timeout
        clearTimeout(timer); onStatus?.('done'); resolve(e.data);
      };
      arm();
      worker.postMessage(input);
    }),
  };
}

export const runners: Record<string, Runner> = {
  javascript: workerRunner('js-worker', ['javascript'], () => new Worker(new URL('./js.worker.ts', import.meta.url), { type: 'module' }), 3000),
  python: workerRunner('pyodide', ['python'], () => new Worker(new URL('./py.worker.ts', import.meta.url), { type: 'module' }), 60000),
};
for (const r of Object.values(runners)) registerRunner({ id: r.id, languages: r.languages, apiVersion: 1 });
