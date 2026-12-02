import { expect, test } from 'vitest';
import { best, bruteForce, duration, greedy, instance, verify } from './hardness-model';

test('instances are reproducible', () => {
  expect(instance(10)).toEqual(instance(10));
  expect(instance(10)).toHaveLength(10);
  expect(Math.min(...instance(30))).toBeGreaterThanOrEqual(5);
});
test('brute force finds a subset or exhausts all 2^n, and an answer is cheap to verify', () => {
  const nums = [3, 34, 4, 12, 5, 2];
  const hit = bruteForce(nums, 9);
  expect(hit.found).not.toBeNull();
  expect(verify(hit.found!, 9).ok).toBe(true);
  expect(verify(hit.found!, 9).steps).toBeLessThanOrEqual(nums.length);
  const miss = bruteForce(nums, 1000);
  expect(miss.found).toBeNull();
  expect(miss.checks).toBe(2 ** nums.length);
});
test('the search space doubles with every extra number', () => {
  for (let n = 4; n < 14; n++) expect(bruteForce(instance(n), 100000).checks * 2).toBe(bruteForce(instance(n + 1), 100000).checks);
});
test('greedy can miss the best answer', () => {
  expect(greedy([6, 5, 5], 10).sum).toBe(6);   // takes 6, then nothing else fits
  expect(best([6, 5, 5], 10)).toBe(10);        // 5 + 5
  expect(greedy([10, 4, 3, 2, 1], 10).sum).toBe(10);
});
test('duration reads sensibly', () => {
  expect(duration(1e3)).toBe('under a millisecond');
  expect(duration(2 ** 30)).toMatch(/seconds/);
  expect(duration(2 ** 60)).toMatch(/years/);
});
