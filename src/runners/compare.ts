import type { CompareMode } from './types.ts';

// unordered: outer list order ignored. unordered-deep: inner lists' order ignored too (e.g. groups, triplets).
const norm = (v: unknown, mode: CompareMode): unknown => {
  if (mode === 'exact' || !Array.isArray(v)) return v;
  const items = mode === 'unordered-deep' ? v.map((x) => (Array.isArray(x) ? [...x].sort() : x)) : v;
  return items.map((x) => JSON.stringify(x)).sort();
};

export function same(actual: unknown, expected: unknown, mode: CompareMode = 'exact'): boolean {
  return JSON.stringify(norm(actual, mode)) === JSON.stringify(norm(expected, mode));
}
