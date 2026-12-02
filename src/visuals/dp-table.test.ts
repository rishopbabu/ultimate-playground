import { expect, test } from 'vitest';
import { editTable, pathsTable, plan } from './dp-table';

test('edit distance table matches known answers', () => {
  expect(editTable('horse', 'ros')[5][3]).toBe(3);
  expect(editTable('kitten', 'sitting')[6][7]).toBe(3);
  expect(editTable('', 'abc')[0][3]).toBe(3);
  expect(editTable('abc', 'abc')[3][3]).toBe(0);
});
test('unique paths table', () => {
  expect(pathsTable(3, 3)[2][2]).toBe(6);
  expect(pathsTable(3, 2)[2][1]).toBe(3);
  expect(pathsTable(1, 5)[0][4]).toBe(1);
});
test('plan visits every cell once, in order, with dependencies already filled', () => {
  for (const [p, size] of [['edit-distance', 6 * 4], ['unique-paths', 12]] as const) {
    const steps = plan(p, 'horse', 'ros', 3, 4);
    expect(steps).toHaveLength(size);
    const done = new Set<string>();
    for (const s of steps) { for (const d of s.deps) expect(done.has(d.join())).toBe(true); done.add(s.cell.join()); }
  }
  expect(plan('edit-distance', 'horse', 'ros', 0, 0).at(-1)!.value).toBe(3);
});
