import { expect, test } from 'vitest';
import { downtimePerYearMinutes, lruHitRate, nines, systemAvailability, tierAvailability } from './sd-math';

test('series multiplies, parallel improves', () => {
  expect(systemAvailability([{ name: 'a', availability: 0.99, replicas: 1 }, { name: 'b', availability: 0.99, replicas: 1 }])).toBeCloseTo(0.9801, 6);
  expect(tierAvailability({ name: 'a', availability: 0.99, replicas: 2 })).toBeCloseTo(0.9999, 6);
  expect(nines(0.999)).toBeCloseTo(3, 6);
  expect(downtimePerYearMinutes(0.999)).toBeCloseTo(525.6, 1);
});

test('LRU hit rate grows with cache size and with skew, and is deterministic', () => {
  const small = lruHitRate(10, 1000, 1), big = lruHitRate(200, 1000, 1);
  expect(big).toBeGreaterThan(small);
  expect(lruHitRate(50, 1000, 1.2)).toBeGreaterThan(lruHitRate(50, 1000, 0.6));
  expect(lruHitRate(1000, 1000, 1)).toBeGreaterThan(0.8); // everything fits → only cold misses
  expect(lruHitRate(50, 1000, 1)).toBe(lruHitRate(50, 1000, 1));
  expect(lruHitRate(0, 1000, 1)).toBe(0);
});
