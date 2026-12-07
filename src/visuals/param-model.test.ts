import { expect, test } from 'vitest';
import ids from '../runners/pytest-ids-fixtures.json';
import { SCENARIOS, asciiEscape, expand } from './param-model';

test('the visual scenarios generate exactly the ids that REAL pytest printed, in the same order', () => {
  const all = SCENARIOS.flatMap((s) => expand(s).map((e) => e.id));
  // real pytest also listed test_param_multi, which the visual does not show
  expect(all).toEqual(ids.ids.filter((i) => !i.startsWith('test_param_multi')));
});
test('each scenario still agrees with pytest when looked at on its own', () => {
  for (const s of SCENARIOS) {
    const fn = s.test.replace('def ', '').replace(/\(.*$/, '');
    expect(expand(s).map((e) => e.id), s.id).toEqual(ids.ids.filter((i) => i.startsWith(fn + '[')));
  }
});
test('non-ASCII, control characters and backslashes are escaped the way Python does it', () => {
  expect(asciiEscape('ünï')).toBe('\\xfcn\\xef');
  expect(asciiEscape('a\nb')).toBe('a\\nb');
  expect(asciiEscape('a\\b')).toBe('a\\\\b');
  expect(asciiEscape('€')).toBe('\\u20ac');
  expect(asciiEscape('has space')).toBe('has space');
});
test('every generated id comes with an explanation', () => {
  for (const s of SCENARIOS) for (const e of expand(s)) expect(e.why.length).toBeGreaterThan(0);
});
