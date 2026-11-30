import { expect, test } from 'vitest';
import { fromList, fromTree, toList, toTree } from './structures';

test('list round-trip', () => {
  expect(fromList(toList([1, 2, 3]))).toEqual([1, 2, 3]);
  expect(fromList(toList([]))).toEqual([]);
});
test('tree round-trip (level order with nulls)', () => {
  for (const t of [[3, 9, 20, null, null, 15, 7], [1, null, 2, 3], [], [1]]) expect(fromTree(toTree(t))).toEqual(t);
});
