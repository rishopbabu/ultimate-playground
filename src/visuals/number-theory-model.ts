// Sieve of Eratosthenes, Euclid's gcd and square-and-multiply, each as a recorded trace.

export interface SieveStep { prime: number | null; crossed: number[]; composite: boolean[]; note: string }
/** Sieve over 2..n. Each step handles one prime p: cross out p*p, p*p+p, … */
export function sieve(n: number): SieveStep[] {
  const composite = new Array(n + 1).fill(false);
  const out: SieveStep[] = [{ prime: null, crossed: [], composite: [...composite], note: `Start with 2..${n}, all unmarked.` }];
  for (let p = 2; p * p <= n; p++) {
    if (composite[p]) continue;
    const crossed: number[] = [];
    for (let m = p * p; m <= n; m += p) if (!composite[m]) { composite[m] = true; crossed.push(m); }
    out.push({ prime: p, crossed, composite: [...composite], note: `${p} is unmarked, so it is prime. Cross out its multiples from ${p}² = ${p * p}: ${crossed.length ? crossed.join(', ') : 'none new'}.` });
  }
  const primes = primesFrom(composite, n);
  out.push({ prime: null, crossed: [], composite: [...composite], note: `Every p with p² ≤ ${n} is done (only primes up to √${n} ≈ ${Math.floor(Math.sqrt(n))} are needed). The ${primes.length} unmarked numbers are prime.` });
  return out;
}
export const primesFrom = (composite: boolean[], n: number) => Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 2).filter((k) => !composite[k]);
export const countPrimes = (n: number) => primesFrom(sieve(n).at(-1)!.composite, n).length;

export interface EuclidStep { a: number; b: number; q: number; r: number; note: string }
export function euclid(a: number, b: number): { steps: EuclidStep[]; gcd: number } {
  const steps: EuclidStep[] = [];
  while (b) {
    const q = Math.floor(a / b), r = a % b;
    steps.push({ a, b, q, r, note: `${a} = ${q} × ${b} + ${r}` });
    [a, b] = [b, r];
  }
  return { steps, gcd: a };
}

/** base^exp mod m by squaring: returns the trace of (bit, result, base). */
export function powMod(base: number, exp: number, m: number): { value: number; trace: { bit: number; base: number; result: number }[] } {
  let result = 1 % m, b = base % m, e = exp;
  const trace: { bit: number; base: number; result: number }[] = [];
  while (e > 0) {
    const bit = e & 1;
    if (bit) result = Number((BigInt(result) * BigInt(b)) % BigInt(m));
    trace.push({ bit, base: b, result });
    b = Number((BigInt(b) * BigInt(b)) % BigInt(m));
    e = Math.floor(e / 2);
  }
  return { value: result, trace };
}
