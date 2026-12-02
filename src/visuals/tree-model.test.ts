import { expect, test } from 'vitest';
import { height, layout, searchPath, tree, visitOrder } from './tree-model';

test('traversal orders on the sample BST', () => {
  const t = tree();
  expect(visitOrder(t, 'inorder')).toEqual([1, 3, 4, 6, 7, 8, 10, 13, 14]); // sorted: the BST property
  expect(visitOrder(t, 'preorder')).toEqual([8, 3, 1, 6, 4, 7, 10, 14, 13]);
  expect(visitOrder(t, 'postorder')).toEqual([1, 4, 7, 6, 3, 13, 14, 10, 8]);
  expect(visitOrder(t, 'level')).toEqual([8, 3, 10, 1, 6, 14, 4, 7, 13]);
});
test('BST search follows one branch per comparison', () => {
  const t = tree();
  expect(searchPath(t, 7)).toEqual({ path: [8, 3, 6, 7], found: true });
  expect(searchPath(t, 5)).toEqual({ path: [8, 3, 6, 4], found: false });
  expect(searchPath(t, 8).path).toEqual([8]);
});
test('height and layout', () => {
  expect(height(tree())).toBe(4);
  const l = layout(tree());
  expect(l).toHaveLength(9);
  expect(l.map((n) => n.val)).toEqual([1, 3, 4, 6, 7, 8, 10, 13, 14]);
  expect(l.find((n) => n.val === 8)!.y).toBe(0);
});
