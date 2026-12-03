import { expect, test } from 'vitest';
import { callsFor, replay } from './hooks-model';

test('hooks called unconditionally keep a stable order, whatever the data does', () => {
  const r = replay([true, false, true, false], false);
  expect(r.every((x) => x.rows.length === 3)).toBe(true);
  expect(r.every((x) => x.problem === '')).toBe(true);
  expect(r.every((x) => x.rows.every((row) => !row.mismatch))).toBe(true);
});
test('a conditional hook changes how many hooks run, which React reports as an error', () => {
  const r = replay([true, false], true);
  expect(r[0].problem).toBe('');
  expect(r[1].rows).toHaveLength(2);
  expect(r[1].problem).toMatch(/fewer hooks/);
});
test('after the condition flips, later hooks read the wrong slot', () => {
  const r = replay([true, false], true);
  const age = r[1].rows[1]; // the "age" hook now sits in slot 1
  expect(age.hook).toMatch(/age/);
  expect(age.value).toBe('extra');   // it reads what the extra hook stored
  expect(age.mismatch).toBe(true);
});
test('growing from fewer to more hooks is reported too', () => {
  const r = replay([false, true], true);
  expect(r[1].problem).toMatch(/more hooks/);
});
test('callsFor lists the hooks in call order', () => {
  expect(callsFor(true, true)).toHaveLength(3);
  expect(callsFor(false, true)).toHaveLength(2);
  expect(callsFor(false, false)).toHaveLength(3);
});
