import { expect, test } from 'vitest';
import { parseHeaders } from './http-headers';

test('parses Name: value lines, lower-cases names and trims', () => {
  expect(parseHeaders('Authorization: Bearer abc.def.ghi\nX-Token:  secret ')).toEqual({ pairs: [['authorization', 'Bearer abc.def.ghi'], ['x-token', 'secret']], errors: [] });
});
test('keeps colons that are part of the value', () => {
  expect(parseHeaders('Referer: http://example.com:8080/x').pairs).toEqual([['referer', 'http://example.com:8080/x']]);
});
test('ignores blank lines and comments', () => {
  expect(parseHeaders('\n# a comment\n\nAccept: application/json\n').pairs).toEqual([['accept', 'application/json']]);
});
test('reports malformed lines with their line number and keeps the good ones', () => {
  const r = parseHeaders('Accept: x\nno colon here\n: no name\nBad Name: x');
  expect(r.pairs).toEqual([['accept', 'x']]);
  expect(r.errors).toHaveLength(3);
  expect(r.errors[0]).toContain('Line 2');
});
test('rejects control characters in values (no header smuggling)', () => {
  expect(parseHeaders('X-A: ok\u0001bad').errors).toHaveLength(1);
});
