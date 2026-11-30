import { expect, test } from 'vitest';
import { same } from './compare';

test('exact vs unordered', () => {
  expect(same([0, 1], [0, 1])).toBe(true);
  expect(same([1, 0], [0, 1])).toBe(false);
  expect(same([1, 0], [0, 1], 'unordered')).toBe(true);
  expect(same([[1, 2]], [[2, 1]], 'unordered')).toBe(false); // only the outer list is unordered
  expect(same([['b', 'a'], ['c']], [['c'], ['a', 'b']], 'unordered-deep')).toBe(true);
  expect(same([[1, 2]], [[1, 3]], 'unordered-deep')).toBe(false);
});
