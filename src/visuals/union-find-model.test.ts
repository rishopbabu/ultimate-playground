import { expect, test } from 'vitest';
import { depth, run } from './union-find-model';

test('unions merge sets and count down', () => {
  const s = run(6, [[0, 1], [2, 3], [1, 3], [4, 5]]);
  expect(s.map((x) => x.sets)).toEqual([6, 5, 4, 3, 2]);
  const last = s.at(-1)!;
  expect(depth(last.parent, 0)).toBeGreaterThanOrEqual(0);
  const root = (x: number) => { while (last.parent[x] !== x) x = last.parent[x]; return x; };
  expect(root(0)).toBe(root(3));
  expect(root(0)).not.toBe(root(4));
});
test('a repeated connection is flagged as redundant and changes nothing', () => {
  const s = run(4, [[0, 1], [1, 2], [0, 2]]);
  expect(s[3].merged).toBe(false);
  expect(s[3].sets).toBe(s[2].sets);
  expect(s[3].note).toMatch(/redundant/);
});
test('union by size keeps trees shallow', () => {
  const pairs: [number, number][] = Array.from({ length: 15 }, (_, i) => [i, i + 1]);
  const last = run(16, pairs, false).at(-1)!;
  expect(Math.max(...last.parent.map((_, i) => depth(last.parent, i)))).toBeLessThanOrEqual(4); // log2(16)
});
