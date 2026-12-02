import { expect, test } from 'vitest';
import { lps, naive, search } from './kmp-model';

test('failure table', () => {
  expect(lps('ababaca')).toEqual([0, 0, 1, 2, 3, 0, 1]);
  expect(lps('aaaa')).toEqual([0, 1, 2, 3]);
  expect(lps('abcd')).toEqual([0, 0, 0, 0]);
});
test('KMP finds the same matches as brute force, including overlaps', () => {
  const cases: [string, string][] = [['abxabcabcaby', 'abcaby'], ['aaaaa', 'aa'], ['hello world', 'o w'], ['abc', 'd'], ['abababab', 'abab'], ['', 'a']];
  for (const [t, p] of cases) {
    const last = search(t, p).at(-1);
    expect(last?.found ?? []).toEqual(naive(t, p).found);
  }
});
test('KMP never needs more than 2n comparisons; naive can need far more', () => {
  const text = 'a'.repeat(200) + 'b', p = 'a'.repeat(50) + 'b';
  const k = search(text, p).at(-1)!;
  expect(k.comparisons).toBeLessThanOrEqual(2 * text.length);
  expect(naive(text, p).comparisons).toBeGreaterThan(5 * k.comparisons);
});
