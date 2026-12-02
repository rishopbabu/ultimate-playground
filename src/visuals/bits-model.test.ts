import { expect, test } from 'vitest';
import { apply, bits, clearLowest, isPowerOfTwo, popcount } from './bits-model';

test('bits render fixed width, most significant first', () => {
  expect(bits(5)).toEqual([0, 0, 0, 0, 0, 1, 0, 1]);
  expect(bits(255)).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
});
test('operations match JavaScript within 8 bits', () => {
  expect(apply('and', 12, 10).result).toBe(8);
  expect(apply('or', 12, 10).result).toBe(14);
  expect(apply('xor', 12, 10).result).toBe(6);
  expect(apply('not', 0, 0).result).toBe(255);
  expect(apply('shl', 3, 2).result).toBe(12);
  expect(apply('shl', 200, 1).result).toBe(144); // top bit lost
  expect(apply('shr', 13, 2).result).toBe(3);
});
test('xor of equal values is 0 and xor is its own inverse', () => {
  expect(apply('xor', 77, 77).result).toBe(0);
  expect(apply('xor', apply('xor', 77, 19).result, 19).result).toBe(77);
});
test('popcount, power of two, clearLowest', () => {
  expect(popcount(0b10110)).toBe(3);
  expect([1, 2, 64, 128].every(isPowerOfTwo)).toBe(true);
  expect([0, 3, 6, 100].some(isPowerOfTwo)).toBe(false);
  expect(clearLowest(0b10100)).toBe(0b10000);
  let n = 0b10110, steps = 0; while (n) { n = clearLowest(n); steps++; }
  expect(steps).toBe(3);
});
