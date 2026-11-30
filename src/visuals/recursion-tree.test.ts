import { expect, test } from 'vitest';
import { callTree } from './recursion-tree';

const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2));

test('naive fib makes 2·fib(n+1) − 1 calls; memo makes 2n − 1', () => {
  for (const n of [1, 2, 5, 7]) {
    expect(callTree('fib', n, false)).toHaveLength(2 * fib(n + 1) - 1);
    expect(callTree('fib', n, true)).toHaveLength(Math.max(1, 2 * n - 1));
    expect(callTree('fib', n, false)[0].result).toBe(fib(n));
    expect(callTree('fib', n, true)[0].result).toBe(fib(n));
  }
});
test('factorial is a straight chain', () => {
  const t = callTree('fact', 5, false);
  expect(t).toHaveLength(5);
  expect(t[0].result).toBe(120);
});
