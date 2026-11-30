import { expect, test } from 'vitest';
import { cmp, specificity } from './specificity-score';

test.each([
  ['p', [0, 0, 1]],
  ['.btn', [0, 1, 0]],
  ['#main', [1, 0, 0]],
  ['nav ul li a', [0, 0, 4]],
  ['#nav .item:hover > a', [1, 2, 1]],
  ['a[href^="http"]', [0, 1, 1]],
  ['p::first-line', [0, 0, 2]],
  ['*', [0, 0, 0]],
  [':where(#x, .y) p', [0, 0, 1]],
  [':is(#x, .y) p', [1, 0, 1]],
  ['li:not(.done, #last)', [1, 0, 1]],
  ['input:focus-visible', [0, 1, 1]],
])('%s', (sel, expected) => expect(specificity(sel)).toEqual(expected));

test('ids beat any number of classes', () => {
  expect(cmp(specificity('#a'), specificity('.a.b.c.d.e.f.g.h.i.j.k'))).toBeGreaterThan(0);
});
