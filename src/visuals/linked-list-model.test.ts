import { expect, test } from 'vitest';
import { trace, walk } from './linked-list-model';

test('reverse ends with the list fully reversed and the head at the old tail', () => {
  const s = trace('reverse', 5).at(-1)!;
  expect(s.done).toBe(true);
  expect(s.ptrs.head).toBe(4);
  expect(walk(s.next, 4)).toEqual([4, 3, 2, 1, 0]);
});
test('middle finds the second middle on even lengths', () => {
  expect(trace('middle', 5).at(-1)!.ptrs.slow).toBe(2);
  expect(trace('middle', 6).at(-1)!.ptrs.slow).toBe(3);
  expect(trace('middle', 1).at(-1)!.ptrs.slow).toBe(0);
});
test('cycle detection agrees with whether a cycle was built', () => {
  expect(trace('cycle', 6, 2).at(-1)!.note).toMatch(/there is a cycle/);
  expect(trace('cycle', 6, 0).at(-1)!.note).toMatch(/there is a cycle/);
  expect(trace('cycle', 6, -1).at(-1)!.note).toMatch(/no cycle/);
  for (let n = 2; n <= 9; n++) for (let c = 0; c < n; c++) expect(trace('cycle', n, c).at(-1)!.done).toBe(true);
});
