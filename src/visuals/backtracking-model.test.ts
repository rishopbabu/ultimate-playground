import { expect, test } from 'vitest';
import { answers, record } from './backtracking-model';

test('subsets: 2^n results including the empty set', () => {
  expect(answers('subsets', 3)).toHaveLength(8);
  expect(answers('subsets', 3)).toContain('');
  expect(answers('subsets', 3)).toContain('1,2,3');
});
test('permutations: n! distinct orderings', () => {
  const a = answers('permutations', 3);
  expect(a).toHaveLength(6); expect(new Set(a).size).toBe(6);
  expect(answers('permutations', 4)).toHaveLength(24);
});
test('parentheses: Catalan numbers, all balanced', () => {
  expect(answers('parentheses', 2).sort()).toEqual(['(())', '()()']);
  expect(answers('parentheses', 3)).toHaveLength(5);
  for (const s of answers('parentheses', 4)) { let d = 0; for (const c of s) { d += c === '(' ? 1 : -1; expect(d).toBeGreaterThanOrEqual(0); } expect(d).toBe(0); }
});
test('every choose is undone and the path returns to empty', () => {
  for (const k of ['subsets', 'permutations', 'parentheses'] as const) {
    const s = record(k, 3);
    expect(s.filter((x) => x.action === 'choose')).toHaveLength(s.filter((x) => x.action === 'undo').length);
    expect(s.at(-1)!.path).toEqual([]);
  }
  expect(record('parentheses', 3).some((x) => x.action === 'prune')).toBe(true);
});
