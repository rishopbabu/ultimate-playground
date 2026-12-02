import { expect, test } from 'vitest';
import { classify, fitExponent, growthFactor, makeInput, presets, shapes, sizes, timeCall } from './complexity-lab';

test('inputs are deterministic, the right length and shape', () => {
  for (const s of shapes) { expect(makeInput(s.id, 50)).toEqual(makeInput(s.id, 50)); expect(makeInput(s.id, 50)).toHaveLength(50); }
  const sorted = makeInput('sorted', 20); expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
  const rev = makeInput('reversed', 20); expect(rev).toEqual([...rev].sort((a, b) => b - a));
  expect(new Set(makeInput('distinct', 100)).size).toBe(100);
  expect(new Set(makeInput('duplicates', 100)).size).toBeLessThan(20);
});

test('fitExponent recovers known power laws', () => {
  const pts = (k: number) => sizes(100, 12800).map((n) => ({ n, ms: 1e-6 * n ** k }));
  expect(fitExponent(pts(1))!.slope).toBeCloseTo(1, 6);
  expect(fitExponent(pts(2))!.slope).toBeCloseTo(2, 6);
  expect(fitExponent(pts(2))!.r2).toBeCloseTo(1, 6);
  expect(fitExponent([{ n: 1, ms: 1 }])).toBeNull();
});

test('classification and growth projection', () => {
  expect(classify(0.05)).toMatch(/log n/);
  expect(classify(1.05)).toMatch(/O\(n\)/);
  expect(classify(2)).toBe('about O(n²)');
  expect(growthFactor(2, 10)).toBeCloseTo(100, 6);
  expect(growthFactor(-1, 10)).toBe(1);
});

test('timeCall uses the injected clock and returns the median', () => {
  let t = 0; const durations = [5, 1, 3, 9, 2]; let i = 0;
  const now = () => t;
  const fn = () => { t += durations[i++ % durations.length]; };
  // now() is read before and after fn; the clock only advances inside fn.
  expect(timeCall(fn, () => [], now, 0, 5)).toBe(3);
});

test('presets: both solutions define solve and agree on a truthy/falsy answer', () => {
  for (const p of presets) {
    const input = makeInput(p.shape, 64);
    const [a, b] = [p.a, p.b].map((s) => new Function(`${s.code}\nreturn solve;`)()(input));
    if (p.id === 'sort') expect(a).toEqual(b);
    else expect(Boolean(a === -1 ? false : a)).toBe(Boolean(b === -1 ? false : b));
  }
});
