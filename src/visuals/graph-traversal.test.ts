import { expect, test } from 'vitest';
import { NODES, neighbours, order, traverse } from './graph-traversal';

test('neighbours are symmetric and sorted', () => {
  expect(neighbours('B')).toEqual(['A', 'D', 'E']);
  expect(neighbours('G')).toEqual(['E', 'F']);
});
test('BFS goes level by level and records shortest distances', () => {
  expect(order('A', 'bfs')).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'H', 'G']);
  const d = traverse('A', 'bfs').at(-1)!.dist;
  expect(d).toMatchObject({ A: 0, B: 1, C: 1, D: 2, E: 2, F: 2, H: 3, G: 3 });
});
test('DFS dives deep before backtracking', () => {
  expect(order('A', 'dfs')).toEqual(['A', 'B', 'D', 'H', 'E', 'G', 'F', 'C']);
});
test('both visit every node exactly once from any start', () => {
  for (const n of NODES) for (const m of ['bfs', 'dfs'] as const) {
    const o = order(n.id, m);
    expect(new Set(o).size).toBe(8); expect(o).toHaveLength(8);
  }
});
