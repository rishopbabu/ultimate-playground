import { expect, test } from 'vitest';
import { countPrimes, euclid, powMod, primesFrom, sieve } from './number-theory-model';

test('sieve finds the known primes and counts', () => {
  const last = sieve(30).at(-1)!;
  expect(primesFrom(last.composite, 30)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  expect(countPrimes(100)).toBe(25);
  expect(countPrimes(1000)).toBe(168);
  expect(countPrimes(1)).toBe(0);
});
test('sieve only needs primes up to the square root, and never crosses a prime', () => {
  const steps = sieve(100);
  expect(steps.filter((s) => s.prime !== null).map((s) => s.prime)).toEqual([2, 3, 5, 7]);
  const primes = new Set(primesFrom(steps.at(-1)!.composite, 100));
  for (const s of steps) for (const c of s.crossed) expect(primes.has(c)).toBe(false);
});
test('Euclid gives the gcd in few steps', () => {
  expect(euclid(48, 18).gcd).toBe(6);
  expect(euclid(17, 5).gcd).toBe(1);
  expect(euclid(0, 7).gcd).toBe(7);
  expect(euclid(832040, 514229).steps.length).toBeLessThan(35); // consecutive Fibonacci numbers: the worst case
});
test('square-and-multiply matches big-integer maths', () => {
  const big = (b: bigint, e: bigint, m: bigint) => { let r = 1n; b %= m; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
  for (const [b, e, m] of [[2, 10, 1000], [3, 200, 13], [7, 0, 5], [123456, 98765, 1000000007]]) expect(powMod(b, e, m).value).toBe(Number(big(BigInt(b), BigInt(e), BigInt(m))));
  expect(powMod(2, 1000000, 1000000007).trace.length).toBe(20);
});
