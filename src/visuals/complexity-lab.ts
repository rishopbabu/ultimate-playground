// Complexity Lab maths (PLAN §10.11). Pure + deterministic so it is unit-tested; the Worker only supplies a clock and user code.

export type Shape = 'random' | 'sorted' | 'reversed' | 'duplicates' | 'distinct';
export const shapes: { id: Shape; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Sorted ascending' },
  { id: 'reversed', label: 'Sorted descending' },
  { id: 'duplicates', label: 'Many duplicates' },
  { id: 'distinct', label: 'All distinct (shuffled)' },
];

function rng(seed: number) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function makeInput(shape: Shape, n: number, seed = 1): number[] {
  const r = rng(seed + n);
  switch (shape) {
    case 'sorted': return Array.from({ length: n }, (_, i) => i * 2);
    case 'reversed': return Array.from({ length: n }, (_, i) => (n - i) * 2);
    case 'duplicates': { const k = Math.max(2, Math.floor(Math.sqrt(n))); return Array.from({ length: n }, () => Math.floor(r() * k)); }
    case 'distinct': { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    default: return Array.from({ length: n }, () => Math.floor(r() * n * 4));
  }
}

export interface Point { n: number; ms: number }

/** Least-squares slope of log10(ms) against log10(n): the empirical exponent k in time ≈ c·n^k. */
export function fitExponent(points: Point[]): { slope: number; r2: number } | null {
  const p = points.filter((q) => q.n > 0 && q.ms > 0);
  if (p.length < 3) return null;
  const xs = p.map((q) => Math.log10(q.n)), ys = p.map((q) => Math.log10(q.ms));
  const mx = xs.reduce((a, b) => a + b, 0) / p.length, my = ys.reduce((a, b) => a + b, 0) / p.length;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < p.length; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  if (sxx === 0) return null;
  return { slope: sxy / sxx, r2: syy === 0 ? 1 : (sxy * sxy) / (sxx * syy) };
}

export function classify(slope: number): string {
  if (slope < 0.3) return 'about O(1) or O(log n)';
  if (slope < 1.3) return 'about O(n) or O(n log n)';
  if (slope < 1.8) return 'between O(n log n) and O(n²)';
  if (slope < 2.5) return 'about O(n²)';
  return 'O(n³) or worse';
}

/** "Grow the input k× and the time grows about this many×." */
export const growthFactor = (slope: number, k: number) => k ** Math.max(0, slope);

/** Doubling sizes from `start` up to `max`. */
export function sizes(start: number, max: number): number[] {
  const out: number[] = [];
  for (let n = start; n <= max; n *= 2) out.push(n);
  return out;
}

/**
 * Median per-call ms of `fn(input)`. Browser clocks are coarse (0.1 ms or worse), so fast calls are timed in batches:
 * the batch size doubles until one batch takes at least `minMs`, then the per-call time is batch time / batch size.
 */
export function timeCall(fn: (a: number[]) => unknown, make: () => number[], now: () => number, minMs = 2, maxBatch = 1 << 16): number {
  const input = make();
  const batch = (k: number) => { const t0 = now(); for (let i = 0; i < k; i++) fn(input); return now() - t0; };
  let k = 1, dt = batch(1);
  if (dt > 250) return dt; // one slow call is enough
  while (dt < minMs && k < maxBatch) { k *= dt === 0 ? 16 : 2; dt = batch(k); }
  const samples = [dt / k, batch(k) / k, batch(k) / k].sort((x, y) => x - y);
  return samples[1];
}

export interface Preset { id: string; title: string; blurb: string; a: { name: string; code: string }; b: { name: string; code: string }; shape: Shape }
export const presets: Preset[] = [
  {
    id: 'duplicates', title: 'Has a duplicate?', blurb: 'Compare every pair, or remember what you have seen.', shape: 'distinct',
    a: { name: 'Nested loops', code: 'function solve(arr) {\n  for (let i = 0; i < arr.length; i++)\n    for (let j = i + 1; j < arr.length; j++)\n      if (arr[i] === arr[j]) return true;\n  return false;\n}' },
    b: { name: 'Set', code: 'function solve(arr) {\n  const seen = new Set();\n  for (const x of arr) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}' },
  },
  {
    id: 'find', title: 'Find a value', blurb: 'Scan from the start, or halve a sorted range each step.', shape: 'sorted',
    a: { name: 'Linear scan', code: 'function solve(arr) {\n  const target = arr[arr.length - 1];\n  for (let i = 0; i < arr.length; i++) if (arr[i] === target) return i;\n  return -1;\n}' },
    b: { name: 'Binary search', code: 'function solve(arr) {\n  const target = arr[arr.length - 1];\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;\n  }\n  return -1;\n}' },
  },
  {
    id: 'sort', title: 'Sort a list', blurb: 'Insertion sort versus the built-in sort.', shape: 'random',
    a: { name: 'Insertion sort', code: 'function solve(arr) {\n  const a = arr.slice();\n  for (let i = 1; i < a.length; i++) {\n    const x = a[i];\n    let j = i - 1;\n    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }\n    a[j + 1] = x;\n  }\n  return a;\n}' },
    b: { name: 'Array.sort', code: 'function solve(arr) {\n  return arr.slice().sort((x, y) => x - y);\n}' },
  },
];
