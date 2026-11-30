import { expect, test } from 'vitest';
import { load, migrate } from './progress';

test('legacy v0 migrates without losing completed items', () => {
  const s = migrate({ 'two-sum': 'done', 'unknown-future-id': 'mastered' });
  expect(s.v).toBe(1);
  expect(s.items['two-sum'].status).toBe('done');
  expect(s.items['unknown-future-id'].status).toBe('mastered');
});

test('v1 is passed through and old data is backed up before migrating', () => {
  const mem = new Map<string, string>([['devladder.progress', JSON.stringify({ a: 'done' })]]);
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  expect(load(storage).items.a.status).toBe('done');
  expect(mem.has('devladder.progress.backup.v0')).toBe(true);
});
