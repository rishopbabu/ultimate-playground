// Hand-verified traces (deterministic, so permalinks reproduce exactly). A test runs each snippet for real
// and checks the final console order matches the trace.
export interface Step { line: number; stack: string[]; webApis: string[]; micro: string[]; tasks: string[]; log: string[]; note: string }
export interface Trace { title: string; code: string; steps: Step[] }

const s = (line: number, stack: string[], webApis: string[], micro: string[], tasks: string[], log: string[], note: string): Step => ({ line, stack, webApis, micro, tasks, log, note });

export const traces: Record<string, Trace> = {
  'timeout-vs-promise': {
    title: 'setTimeout vs Promise',
    code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
    steps: [
      s(1, ['main script'], [], [], [], ['A'], 'Synchronous code runs first, top to bottom: logs A.'),
      s(2, ['main script', 'setTimeout'], ['timer 0 ms → log B'], [], [], ['A'], 'setTimeout hands the callback to the browser\'s timer. JavaScript does not wait.'),
      s(2, ['main script'], [], [], ['log B'], ['A'], 'The 0 ms timer finishes. Its callback joins the TASK queue; it can\'t run while the stack is busy.'),
      s(3, ['main script'], [], ['log C'], ['log B'], ['A'], 'The promise is already resolved, so its .then callback joins the MICROTASK queue.'),
      s(4, ['main script'], [], ['log C'], ['log B'], ['A', 'D'], 'Still synchronous: logs D.'),
      s(0, [], [], ['log C'], ['log B'], ['A', 'D'], 'The script is done and the stack is empty. The event loop drains ALL microtasks before any task.'),
      s(3, ['then callback'], [], [], ['log B'], ['A', 'D', 'C'], 'The microtask runs: logs C.'),
      s(0, [], [], [], ['log B'], ['A', 'D', 'C'], 'Microtasks empty. The browser may render, then takes ONE task from the task queue.'),
      s(2, ['timeout callback'], [], [], [], ['A', 'D', 'C', 'B'], 'The timer callback runs: logs B. Final order: A D C B.'),
    ],
  },
  'async-await': {
    title: 'async / await',
    code: "async function f() {\n  console.log('1');\n  await null;\n  console.log('3');\n}\nf();\nconsole.log('2');",
    steps: [
      s(6, ['main script', 'f'], [], [], [], [], 'Calling f() runs its body synchronously, like a normal function, until the first await.'),
      s(2, ['main script', 'f'], [], [], [], ['1'], 'Logs 1.'),
      s(3, ['main script'], [], ['resume f after await'], [], ['1'], 'await pauses f and returns to the caller. The rest of f is queued as a MICROTASK.'),
      s(7, ['main script'], [], ['resume f after await'], [], ['1', '2'], 'The caller continues: logs 2.'),
      s(0, [], [], ['resume f after await'], [], ['1', '2'], 'The stack is empty, so the event loop runs microtasks.'),
      s(4, ['f (resumed)'], [], [], [], ['1', '2', '3'], 'f resumes after the await: logs 3. Order: 1 2 3.'),
    ],
  },
  'nested-microtasks': {
    title: 'Microtasks queue more microtasks',
    code: "setTimeout(() => console.log('T1'), 0);\nPromise.resolve().then(() => {\n  console.log('M1');\n  Promise.resolve().then(() => console.log('M2'));\n});\nsetTimeout(() => console.log('T2'), 0);",
    steps: [
      s(1, ['main script'], [], [], ['log T1'], [], 'The first timer\'s callback goes to the task queue (after 0 ms).'),
      s(2, ['main script'], [], ['M1 callback'], ['log T1'], [], 'The .then callback goes to the microtask queue.'),
      s(6, ['main script'], [], ['M1 callback'], ['log T1', 'log T2'], [], 'The second timer\'s callback queues behind the first.'),
      s(0, [], [], ['M1 callback'], ['log T1', 'log T2'], [], 'The script ends. Microtasks first.'),
      s(3, ['M1 callback'], [], [], ['log T1', 'log T2'], ['M1'], 'Logs M1…'),
      s(4, ['M1 callback'], [], ['log M2'], ['log T1', 'log T2'], ['M1'], '…and queues ANOTHER microtask.'),
      s(4, ['M2 callback'], [], [], ['log T1', 'log T2'], ['M1', 'M2'], 'The queue is drained completely, including new microtasks, before any task: logs M2.'),
      s(1, ['timeout T1'], [], [], ['log T2'], ['M1', 'M2', 'T1'], 'Now one task: logs T1. (Microtasks would run again here if there were any.)'),
      s(6, ['timeout T2'], [], [], [], ['M1', 'M2', 'T1', 'T2'], 'Next task: logs T2. Order: M1 M2 T1 T2.'),
    ],
  },
};
