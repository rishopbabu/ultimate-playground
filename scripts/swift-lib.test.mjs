import { expect, test } from 'vitest';
import { normalizeDiagnostics, parseOptions, trapMessage, idOf, hashOf, pool } from './swift-lib.mjs';

test('options come from the sidecar words, with safe defaults', () => {
  expect(parseOptions('')).toEqual({ expect: 'output', allowWarnings: false });
  expect(parseOptions('compile-error\n')).toEqual({ expect: 'compile-error', allowWarnings: false });
  expect(parseOptions('trap allow-warnings')).toEqual({ expect: 'trap', allowWarnings: true });
});
test('compiler messages lose the temporary directory and the blank trailing listing lines', () => {
  const raw = '/tmp/abc/main.swift:2:1: error: nope\n1 | let a = 1\n2 | a = 2\n  | `- error: nope\n3 |\n';
  expect(normalizeDiagnostics(raw, '/tmp/abc')).toBe('main.swift:2:1: error: nope\n1 | let a = 1\n2 | a = 2\n  | `- error: nope');
});
test('the trap message is the text after Fatal error:, without the file and line', () => {
  expect(trapMessage('Swift/x.swift:101: Fatal error: Index out of range\nCurrent stack trace:')).toBe('Index out of range');
  expect(trapMessage('nothing here')).toBeNull();
});
test('snippet ids are relative paths without the extension', () => { expect(idOf('src/swift/basics/let-var.swift')).toBe('basics/let-var'); });
test('the cache key changes with the source or the compiler version', () => {
  expect(hashOf('a', '6.4.2')).not.toBe(hashOf('b', '6.4.2'));
  expect(hashOf('a', '6.4.2')).not.toBe(hashOf('a', '6.5.0'));
  expect(hashOf('a', '6.4.2')).toBe(hashOf('a', '6.4.2'));
});
test('pool runs every item, keeps the order of results and respects the limit', async () => {
  let live = 0, peak = 0;
  const r = await pool([1, 2, 3, 4, 5, 6], 2, async (x) => { live++; peak = Math.max(peak, live); await new Promise((s) => setTimeout(s, 5)); live--; return x * 2; });
  expect(r).toEqual([2, 4, 6, 8, 10, 12]);
  expect(peak).toBeLessThanOrEqual(2);
});
