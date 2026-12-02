import { expect, test } from 'vitest';
import { build, height, inorder, isBalanced } from './avl-model';

const seq = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
test('sorted input: the AVL tree stays perfectly shallow, the plain BST becomes a chain', () => {
  const last = build(seq(7)).at(-1)!;
  expect(height(last.avl)).toBe(3);
  expect(height(last.bst)).toBe(7);
  expect(last.avl.key).toBe(4); // the median ends up at the root
});
test('the tree is balanced and sorted after every single insert', () => {
  const keys = [50, 20, 70, 10, 30, 60, 80, 5, 15, 25, 35, 1, 2, 3, 4, 90, 95, 99, 97];
  const steps = build(keys);
  steps.forEach((s, i) => {
    expect(isBalanced(s.avl)).toBe(true);
    expect(inorder(s.avl)).toEqual([...new Set(keys.slice(0, i + 1))].sort((a, b) => a - b));
  });
});
test('each rotation case is reported', () => {
  expect(build([3, 2, 1]).at(-1)!.note).toMatch(/Left-left.*rotate right/);
  expect(build([1, 2, 3]).at(-1)!.note).toMatch(/Right-right.*rotate left/);
  expect(build([3, 1, 2]).at(-1)!.note).toMatch(/Left-right/);
  expect(build([1, 3, 2]).at(-1)!.note).toMatch(/Right-left/);
});
test('height stays within 1.44 log2(n + 2) even for 1000 sorted keys', () => {
  const last = build(seq(1000)).at(-1)!;
  expect(height(last.avl)).toBeLessThanOrEqual(1.44 * Math.log2(1002));
  expect(isBalanced(last.avl)).toBe(true);
});
