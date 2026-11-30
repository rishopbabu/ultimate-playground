import { expect, test } from 'vitest';
import { contrast, grade } from './contrast';

test('known WCAG values', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5); // design-ok
  expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5); // design-ok
  expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2); // design-ok (classic AA-passing grey)
  expect(contrast('#fff', '#000')).toBeCloseTo(21, 5); // design-ok (3-digit hex)
  expect(grade(4.5)).toEqual({ aaNormal: true, aaLarge: true, aaaNormal: false, aaaLarge: true });
});
