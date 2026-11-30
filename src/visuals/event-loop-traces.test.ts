import { expect, test } from 'vitest';
import { traces } from './event-loop-traces';

// Run each snippet in the real JS engine and compare the final logged order to the trace.
test.each(Object.entries(traces))('%s trace matches real execution', async (_, t) => {
  const out: string[] = [];
  new Function('console', t.code)({ log: (x: unknown) => out.push(String(x)) });
  await new Promise((r) => setTimeout(r, 20));
  expect(out).toEqual(t.steps.at(-1)!.log);
});
