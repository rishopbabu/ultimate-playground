import { expect, test } from 'vitest';
import { traces } from './reference-traces';

test.each(Object.entries(traces))('%s trace matches real execution', (_, t) => {
  const out: string[] = [];
  new Function('console', t.code)({ log: (...a: unknown[]) => out.push(a.join(' ')) });
  expect(out).toEqual(t.steps.at(-1)!.log);
});
