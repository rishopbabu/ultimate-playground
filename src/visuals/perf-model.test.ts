import { expect, test } from 'vitest';
import { calcRuns, click, sortUnits } from './perf-model';

test('without optimisation one click re-renders App, List and every item', () => {
  expect(click('none', 100)).toEqual({ components: 102, listRenders: 1, itemRenders: 100 });
});
test('memo does nothing when a prop is a new function on every render', () => {
  expect(click('memo-inline', 100)).toEqual(click('none', 100));
});
test('memo + useCallback skips the whole list', () => {
  expect(click('memo-callback', 100)).toEqual({ components: 1, listRenders: 0, itemRenders: 0 });
});
test('moving state down removes the work without any memo', () => {
  expect(click('colocate', 100).itemRenders).toBe(0);
});
test('the saving grows with the list; the unoptimised cost scales with n', () => {
  expect(click('none', 1000).itemRenders).toBe(1000);
  expect(click('memo-callback', 1000).itemRenders).toBe(0);
});
test('useMemo runs the calculation once instead of on every render', () => {
  expect(calcRuns(10, false)).toBe(10);
  expect(calcRuns(10, true)).toBe(1);
  expect(calcRuns(0, true)).toBe(0);
  expect(sortUnits(1024)).toBe(10240);
});
