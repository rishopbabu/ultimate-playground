import { expect, test } from 'vitest';
import { fromList, fromTree, toList, toTree } from './structures';

test('list round-trip', () => {
  expect(fromList(toList([1, 2, 3]))).toEqual([1, 2, 3]);
  expect(fromList(toList([]))).toEqual([]);
});
test('tree round-trip (level order with nulls)', () => {
  for (const t of [[3, 9, 20, null, null, 15, 7], [1, null, 2, 3], [], [1]]) expect(fromTree(toTree(t))).toEqual(t);
});

test('toCycleList links the tail back to pos (and not when pos is -1)', async () => {
  const { toCycleList } = await import('./structures');
  const c = toCycleList({ values: [1, 2, 3], pos: 1 })!;
  expect(c.next!.next!.next).toBe(c.next);
  expect(toCycleList({ values: [1, 2], pos: 0 })!.next!.next).toBeTruthy();
  expect(toCycleList({ values: [1, 2], pos: -1 })!.next!.next).toBeNull();
  expect(toCycleList({ values: [], pos: -1 })).toBeNull();
});

test('drive runs a script of method calls against a class', async () => {
  const { drive, bindEntry } = await import('./structures');
  class C { n = 0; add(k: number) { this.n += k; } get() { return this.n; } }
  const script = { ops: ['C', 'add', 'add', 'get'], args: [[], [2], [3], []] };
  expect(drive(C, script)).toEqual([null, null, null, 5]);
  expect(bindEntry(C, ['Ops'])(script)).toEqual([null, null, null, 5]);
  const f = (x: number) => x; expect(bindEntry(f, [''])).toBe(f);
});
