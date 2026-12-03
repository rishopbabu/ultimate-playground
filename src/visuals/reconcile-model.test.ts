import { expect, test } from 'vitest';
import { SCENARIOS, diff, domChanges } from './reconcile-model';

const s = (id: string) => SCENARIOS.find((x) => x.id === id)!;
const run = (id: string) => diff(s(id).before, s(id).after);
const kinds = (id: string) => run(id).map((o) => o.kind);

test('same type, different text: one update', () => {
  expect(kinds('text')).toEqual(['update']);
});
test('a different type at the same position replaces the whole subtree', () => {
  const k = kinds('type');
  expect(k[0]).toBe('replace');
  expect(k).toContain('create');
  expect(domChanges(run('type'))).toBeGreaterThanOrEqual(2);
});
test('appending without keys creates one item and keeps the others', () => {
  expect(kinds('append').filter((k) => k === 'create')).toHaveLength(1);
  expect(domChanges(run('append'))).toBe(1);
});
test('prepending without keys updates every existing item and creates one', () => {
  expect(domChanges(run('prepend'))).toBe(3); // b->a, c->b, new c
  expect(kinds('prepend').filter((k) => k === 'update')).toHaveLength(2);
});
test('prepending with keys needs just one change', () => {
  expect(domChanges(run('prepend-keys'))).toBe(1); // only <li a> is created: b and c are recognised and untouched
  expect(kinds('prepend-keys').filter((k) => k === 'create')).toHaveLength(1);
  expect(kinds('prepend-keys').filter((k) => k === 'update')).toHaveLength(0);
});
test('with keys, reversing is only moves: nothing is created, removed or replaced', () => {
  const k = kinds('reorder-keys');
  expect(k.every((x) => x === 'move' || x === 'keep')).toBe(true);
  expect(k.filter((x) => x === 'move')).toHaveLength(2); // c stays put as the anchor; b and a move behind it
});
test('keys beat positions: keyed prepend does strictly fewer changes than unkeyed', () => {
  expect(domChanges(run('prepend-keys'))).toBeLessThan(domChanges(run('prepend')));
});
