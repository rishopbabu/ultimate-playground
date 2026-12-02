import { expect, test } from 'vitest';
import { ARRAY, binary, insertion } from './invariant-model';

test('correct binary search keeps its invariant for every target, present or not', () => {
  for (const t of [...ARRAY, 0, 3, 50, 100]) {
    const steps = binary(ARRAY, t);
    expect(steps.every((s) => s.holds)).toBe(true);
    const last = steps.at(-1)!;
    expect(last.done).toBe(true);
    if (ARRAY.includes(t)) expect(last.mid !== undefined && ARRAY[last.mid] === t).toBe(true);
  }
});
test('the off-by-one variant breaks the invariant and misses a present target', () => {
  const steps = binary(ARRAY, 12, true);
  expect(steps.some((s) => !s.holds)).toBe(true);
  const last = steps.at(-1)!;
  expect(last.note).toMatch(/invariant was broken/);
});
test('the buggy variant is sometimes lucky: the invariant check, not the output, tells you it is wrong', () => {
  expect(binary(ARRAY, 5, true).every((s) => s.holds)).toBe(true);
});
test('insertion sort keeps its invariant on every step and ends sorted', () => {
  const input = [5, 2, 9, 1, 5, 6, 0];
  const steps = insertion(input);
  expect(steps.every((s) => s.holds)).toBe(true);
  expect(steps.at(-1)!.arr).toEqual([...input].sort((a, b) => a - b));
  expect(steps).toHaveLength(input.length);
});
