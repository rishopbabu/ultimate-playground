// Small, tested models behind the system-design visuals.

// Availability: a chain of tiers in SERIES; each tier has n identical replicas in PARALLEL.
export interface Tier { name: string; availability: number; replicas: number }
export const tierAvailability = (t: Tier) => 1 - (1 - t.availability) ** t.replicas;
export const systemAvailability = (tiers: Tier[]) => tiers.reduce((a, t) => a * tierAvailability(t), 1);
export const downtimePerYearMinutes = (a: number) => (1 - a) * 365 * 24 * 60;
export const nines = (a: number) => (a >= 1 ? Infinity : -Math.log10(1 - a));

// LRU cache hit rate under Zipf-skewed traffic, deterministic (seeded) so permalinks and SSR agree.
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
export function zipfSampler(keys: number, skew: number, seed = 42) {
  const weights = Array.from({ length: keys }, (_, i) => 1 / (i + 1) ** skew);
  const total = weights.reduce((a, b) => a + b, 0);
  const cdf: number[] = [];
  let acc = 0;
  for (const w of weights) cdf.push((acc += w / total));
  const r = rng(seed);
  return () => {
    const u = r();
    let lo = 0, hi = keys - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid + 1; else hi = mid; }
    return lo;
  };
}
export function lruHitRate(cacheSize: number, keys: number, skew: number, requests = 5000): number {
  if (cacheSize <= 0) return 0;
  const next = zipfSampler(keys, skew);
  const cache = new Map<number, true>();
  let hits = 0;
  for (let i = 0; i < requests; i++) {
    const k = next();
    if (cache.has(k)) { hits++; cache.delete(k); }
    else if (cache.size >= cacheSize) cache.delete(cache.keys().next().value!);
    cache.set(k, true); // Map keeps insertion order → re-inserting marks most-recently-used
  }
  return hits / requests;
}
