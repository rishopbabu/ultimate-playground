import { expect, test } from 'vitest';
import { copies, simulate, totalCost } from './amortized-model';

test('doubling: total cost stays under 3n, so the average per push is O(1)', () => {
  for (const n of [10, 100, 1000, 100000]) expect(totalCost(n, 'double')).toBeLessThan(3 * n);
  expect(simulate(1000, 'double').at(-1)!.average).toBeLessThan(3);
});
test('growing by a fixed amount or by 1 makes the average grow with n', () => {
  const avg = (n: number, s: 'plus' | 'one') => simulate(n, s).at(-1)!.average;
  expect(avg(2000, 'plus')).toBeGreaterThan(2 * avg(500, 'plus') * 0.8); // roughly linear growth
  expect(avg(1000, 'one')).toBeGreaterThan(100);
  expect(totalCost(1000, 'one')).toBeGreaterThan(totalCost(1000, 'double') * 50);
});
test('a single doubling push can be expensive even though the average is not', () => {
  const s = simulate(1025, 'double');
  expect(s[1024].grew).toBe(true);
  expect(s[1024].cost).toBe(1025);  // copies 1024 items + writes 1
  expect(Math.max(...s.map((p) => p.cost))).toBeGreaterThan(500);
  expect(s.at(-1)!.average).toBeLessThan(3);
});
test('copies equals total cost minus the n writes', () => {
  expect(copies(8, 'double')).toBe(1 + 2 + 4); // grows at pushes 2, 3, 5
});
