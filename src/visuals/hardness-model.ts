// "Easy to check, hard to find": subset sum searched by brute force, verified in one pass, and attacked with a greedy heuristic.

/** A reproducible list of n distinct-ish positive numbers. */
export function instance(n: number): number[] {
  let a = 12345 + n * 7919;
  const next = () => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return a; };
  return Array.from({ length: n }, () => 5 + (next() % 96));
}
/** Check subsets in counting order until one sums to target. Returns how many subsets were examined. */
export function bruteForce(nums: number[], target: number): { found: number[] | null; checks: number } {
  const n = nums.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    let sum = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) sum += nums[i];
    if (sum === target) return { found: nums.filter((_, i) => mask & (1 << i)), checks: mask + 1 };
  }
  return { found: null, checks: 1 << n };
}
/** Checking a proposed answer ("this subset") costs one pass over it. */
export const verify = (subset: number[], target: number) => ({ ok: subset.reduce((a, b) => a + b, 0) === target, steps: subset.length });

/** Greedy heuristic: take the largest numbers that still fit under the target. Fast, but only an approximation. */
export function greedy(nums: number[], target: number): { sum: number; picked: number[] } {
  let sum = 0; const picked: number[] = [];
  for (const x of [...nums].sort((a, b) => b - a)) if (sum + x <= target) { sum += x; picked.push(x); }
  return { sum, picked };
}
/** Best achievable sum not above the target (exhaustive). */
export function best(nums: number[], target: number): number {
  let top = 0;
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    let sum = 0;
    for (let i = 0; i < nums.length; i++) if (mask & (1 << i)) sum += nums[i];
    if (sum <= target && sum > top) top = sum;
  }
  return top;
}
export const SECONDS_PER_YEAR = 365 * 24 * 3600;
/** Human readable duration for `checks` operations at one billion per second. */
export function duration(checks: number): string {
  const s = checks / 1e9;
  if (s < 1e-3) return 'under a millisecond';
  if (s < 1) return `${(s * 1000).toFixed(0)} ms`;
  if (s < 60) return `${s.toFixed(1)} seconds`;
  if (s < 3600) return `${(s / 60).toFixed(0)} minutes`;
  if (s < 86400) return `${(s / 3600).toFixed(0)} hours`;
  if (s < SECONDS_PER_YEAR) return `${(s / 86400).toFixed(0)} days`;
  const y = s / SECONDS_PER_YEAR;
  return y < 1e6 ? `${Math.round(y).toLocaleString()} years` : `${y.toExponential(1)} years`;
}
