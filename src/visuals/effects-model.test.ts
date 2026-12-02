import { expect, test } from 'vitest';
import { simulate } from './effects-model';

const o = { cleanup: true, strict: false };
test('empty array: the effect runs once after mount and its cleanup runs on unmount', () => {
  const r = simulate('empty', ['mount', 'count', 'other', 'count', 'unmount'], o);
  expect(r.effectRuns).toBe(1); expect(r.cleanups).toBe(1);
});
test('dependency on count: runs on mount and whenever count changes, not when other state changes', () => {
  const r = simulate('count', ['mount', 'count', 'other', 'other', 'count'], o);
  expect(r.effectRuns).toBe(3);
  expect(r.cleanups).toBe(2); // the last effect is still active
  expect(r.entries.filter((e) => e.kind === 'render')).toHaveLength(5);
});
test('no array: the effect re-runs after every render', () => {
  const r = simulate('none', ['mount', 'other', 'other', 'count'], o);
  expect(r.effectRuns).toBe(4);
});
test('cleanup always runs before the next effect', () => {
  const r = simulate('count', ['mount', 'count', 'count'], o).entries.filter((e) => e.kind !== 'render').map((e) => e.kind);
  expect(r).toEqual(['effect', 'cleanup', 'effect', 'cleanup', 'effect']);
});
test('StrictMode runs the effect, cleans it up and runs it again on mount', () => {
  const r = simulate('empty', ['mount'], { cleanup: true, strict: true });
  expect(r.effectRuns).toBe(2); expect(r.cleanups).toBe(1);
});
test('without cleanup, old effects leak', () => {
  const r = simulate('count', ['mount', 'count', 'count', 'unmount'], { cleanup: false, strict: false });
  expect(r.effectRuns).toBe(3); expect(r.cleanups).toBe(0); expect(r.leaked).toBe(3);
});
test('actions before mount or after unmount do nothing', () => {
  const r = simulate('count', ['count', 'mount', 'unmount', 'count', 'other'], o);
  expect(r.entries.filter((e) => e.kind === 'render').length).toBe(2);
});
