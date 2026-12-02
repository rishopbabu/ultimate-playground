import { expect, test } from 'vitest';
import { answer, longestUnique, pairSum } from './window-model';

test('pairSum finds a pair or reports none, in at most n steps', () => {
  const a = [1, 3, 4, 6, 8, 11];
  const hit = pairSum(a, 10).at(-1)!;
  expect(hit.found).toBe(true);
  expect(a[hit.left] + a[hit.right]).toBe(10);
  expect(pairSum(a, 2).at(-1)!.found).toBe(false);
  expect(pairSum(a, 10).length).toBeLessThanOrEqual(a.length + 1);
});
test('sliding window gives the known answers', () => {
  expect(answer('abcabcbb')).toBe(3);
  expect(answer('bbbbb')).toBe(1);
  expect(answer('pwwkew')).toBe(3);
  expect(answer('')).toBe(0);
  expect(answer('abba')).toBe(2);
});
test('the window never contains a repeat and left never moves backwards', () => {
  const s = 'dvdfabcdeabc';
  let prevLeft = 0;
  for (const st of longestUnique(s)) {
    if (st.right < 0) continue;
    const w = s.slice(st.left, st.right + 1);
    expect(new Set(w).size).toBe(w.length);
    expect(st.left).toBeGreaterThanOrEqual(prevLeft); prevLeft = st.left;
  }
});
