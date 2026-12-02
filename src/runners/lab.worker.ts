import { makeInput, timeCall, type Shape } from '../visuals/complexity-lab';

// Complexity Lab worker: times solve(arr) for growing n and streams each point back. Stops growing once one size is slow.
interface LabInput { code: string; shape: Shape; sizes: number[]; stopMs: number }
self.onmessage = (e: MessageEvent<LabInput>) => {
  const { code, shape, sizes, stopMs } = e.data;
  try {
    const solve = new Function(`${code}\nreturn typeof solve === 'function' ? solve : undefined;`)();
    if (!solve) throw new Error('Define a function named solve(arr)');
    for (const n of sizes) {
      const ms = timeCall(solve, () => makeInput(shape, n), () => performance.now());
      self.postMessage({ n, ms });
      if (ms > stopMs) break;
    }
    self.postMessage({ done: true });
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
};
