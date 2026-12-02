import { expect, test } from 'vitest';
import { EDGES, NODES, dijkstra, kruskal } from './weighted-graph-model';

test('Dijkstra from A gives the classic shortest distances', () => {
  const last = dijkstra('A').at(-1)!;
  expect(last.dist).toEqual({ A: 0, B: 7, C: 15, D: 5, E: 14, F: 11, G: 22 });
  expect(last.done).toHaveLength(7);
  expect(last.tree).toHaveLength(6); // a shortest-path tree has n - 1 edges
});
test('Dijkstra finalises nodes in non-decreasing distance order', () => {
  for (const s of NODES) {
    const last = dijkstra(s.id).at(-1)!;
    const ds = last.done.map((n) => last.dist[n]!);
    expect(ds).toEqual([...ds].sort((a, b) => a - b));
  }
});
test('Kruskal builds a spanning tree of the known minimum weight', () => {
  const last = kruskal().at(-1)!;
  expect(last.accepted).toHaveLength(6);
  expect(last.total).toBe(39);
  // independent check with Prim
  const inTree = new Set(['A']); let prim = 0;
  while (inTree.size < NODES.length) {
    const e = EDGES.filter((x) => inTree.has(x.a) !== inTree.has(x.b)).sort((p, q) => p.w - q.w)[0];
    prim += e.w; inTree.add(e.a); inTree.add(e.b);
  }
  expect(prim).toBe(last.total);
});
