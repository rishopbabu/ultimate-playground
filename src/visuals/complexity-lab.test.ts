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

test('timeCall batches calls so a coarse clock still measures fast code', () => {
  let t = 0;
  const now = () => Math.floor(t / 0.1) * 0.1; // clock that only ticks every 0.1 ms
  const fn = () => { t += 0.002; };              // each call really takes 0.002 ms
  const ms = timeCall(fn, () => [], now, 2);
  expect(ms).toBeGreaterThan(0.0015);
  expect(ms).toBeLessThan(0.0025);
});
test('timeCall returns immediately for a slow call', () => {
  let t = 0; const now = () => t; const fn = () => { t += 300; };
  expect(timeCall(fn, () => [], now)).toBe(300);
});

test('presets: both solutions define solve and agree on a truthy/falsy answer', () => {
  for (const p of presets) {
    const input = makeInput(p.shape, 64);
    const [a, b] = [p.a, p.b].map((s) => new Function(`${s.code}\nreturn solve;`)()(input));
    if (p.id === 'sort') expect(a).toEqual(b);
    else expect(Boolean(a === -1 ? false : a)).toBe(Boolean(b === -1 ? false : b));
  }
});
