import { expect, test } from 'vitest';
import { type, validate } from './forms-model';

test('controlled: every key updates state and re-renders; the input mirrors state', () => {
  const s = type('hey', 'controlled');
  const last = s.at(-1)!;
  expect(last.shown).toBe('hey'); expect(last.state).toBe('hey'); expect(last.renders).toBe(4);
  expect(s.every((x) => x.shown === x.state)).toBe(true);
});
test('stuck: without onChange the input never changes and nothing re-renders', () => {
  const last = type('hey', 'stuck').at(-1)!;
  expect(last.shown).toBe(''); expect(last.state).toBe(''); expect(last.renders).toBe(1);
});
test('uncontrolled: the text appears but React never re-renders', () => {
  const last = type('hey', 'uncontrolled').at(-1)!;
  expect(last.shown).toBe('hey'); expect(last.renders).toBe(1);
});
test('validation is a pure function of the current value', () => {
  expect(validate('')).toBe('Name is required');
  expect(validate('  ')).toBe('Name is required');
  expect(validate('Al')).toBe('At least 3 characters');
  expect(validate('Ana')).toBe('');
});
