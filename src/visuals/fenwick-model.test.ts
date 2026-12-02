import { expect, test } from 'vitest';
import { build, lowbit, prefix, queryPath, range, rangeOf, update, updatePath } from './fenwick-model';

const vals = [3, 2, -1, 6, 5, 4, -3, 3];
test('lowbit and the range each node covers', () => {
  expect([1, 2, 3, 4, 6, 8].map(lowbit)).toEqual([1, 2, 1, 4, 2, 8]);
  expect(rangeOf(6)).toEqual([5, 6]);
  expect(rangeOf(8)).toEqual([1, 8]);
});
test('paths touch O(log n) nodes', () => {
  expect(queryPath(7)).toEqual([7, 6, 4]);
  expect(updatePath(3, 8)).toEqual([3, 4, 8]);
  expect(queryPath(8)).toEqual([8]);
});
test('prefix and range sums match brute force, also after updates', () => {
  const t = build(vals);
  const brute = (l: number, r: number) => vals.slice(l - 1, r).reduce((a, b) => a + b, 0);
  for (let l = 1; l <= 8; l++) for (let r = l; r <= 8; r++) expect(range(t, l, r)).toBe(brute(l, r));
  update(t, 3, 10); vals[2] += 10;
  for (let l = 1; l <= 8; l++) for (let r = l; r <= 8; r++) expect(range(t, l, r)).toBe(brute(l, r));
  expect(prefix(t, 0)).toBe(0);
});
