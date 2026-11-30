import type { CompareMode } from './types.ts';

const norm = (v: unknown, mode: CompareMode): unknown =>
  mode === 'unordered' && Array.isArray(v) ? [...v].map((x) => JSON.stringify(x)).sort() : v;

export function same(actual: unknown, expected: unknown, mode: CompareMode = 'exact'): boolean {
  return JSON.stringify(norm(actual, mode)) === JSON.stringify(norm(expected, mode));
}
