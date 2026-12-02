import { expect, test } from 'vitest';
import { CITIES, DIST, FULL, bit, bruteForce, maskCities, solve, states } from './bitmask-dp-model';

test('bitmask helpers', () => {
  expect(bit(1)).toBe(1); expect(bit(4)).toBe(8); expect(FULL).toBe(15);
  expect(maskCities(0b1010)).toEqual([2, 4]);
});
test('there is one state per (non-empty subset, last city in it)', () => {
  expect(states()).toHaveLength(32); // 4 * 2^3
});
test('DP matches brute force over all 4! tours', () => {
  expect(solve().total).toBe(bruteForce());
});
test('the reconstructed route is a valid tour whose length is the total', () => {
  const { route, total } = solve();
  expect(route[0]).toBe(0); expect(route.at(-1)).toBe(0);
  expect([...route.slice(1, -1)].sort()).toEqual([1, 2, 3, 4]);
  expect(route.slice(1).reduce((s, c, i) => s + DIST[route[i]][c], 0)).toBe(total);
  expect(CITIES[route[0]]).toBe('A');
});
