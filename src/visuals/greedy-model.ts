// Greedy vs optimal, on two classic cases: making change and scheduling non-overlapping activities.

/** Largest coin first. Returns the coins used, or null if it gets stuck. */
export function greedyCoins(coins: number[], amount: number): number[] | null {
  const sorted = [...coins].sort((a, b) => b - a);
  const used: number[] = [];
  let left = amount;
  for (const c of sorted) while (c > 0 && left >= c) { used.push(c); left -= c; }
  return left === 0 ? used : null;
}
/** Fewest coins by dynamic programming, with the coins used. */
export function optimalCoins(coins: number[], amount: number): number[] | null {
  const best: (number[] | null)[] = [[], ...Array(amount).fill(null)];
  for (let a = 1; a <= amount; a++) for (const c of coins) {
    const prev = c > 0 && c <= a ? best[a - c] : null;
    if (prev && (!best[a] || prev.length + 1 < best[a]!.length)) best[a] = [...prev, c];
  }
  return best[amount];
}

export interface Activity { name: string; start: number; end: number }
export type Rule = 'earliest-finish' | 'earliest-start' | 'shortest';
export const ACTIVITIES: Activity[] = [
  { name: 'A', start: 0, end: 9 }, { name: 'B', start: 1, end: 3 }, { name: 'C', start: 2, end: 5 }, { name: 'D', start: 4, end: 7 },
  { name: 'E', start: 6, end: 10 }, { name: 'F', start: 8, end: 11 }, { name: 'G', start: 3, end: 8 }, { name: 'H', start: 9, end: 12 },
];
/** Pick activities one at a time by `rule`, skipping any that overlap one already chosen. */
export function schedule(acts: Activity[], rule: Rule): Activity[] {
  const key = (a: Activity) => (rule === 'earliest-finish' ? a.end : rule === 'earliest-start' ? a.start : a.end - a.start);
  const chosen: Activity[] = [];
  for (const a of [...acts].sort((x, y) => key(x) - key(y) || x.start - y.start)) if (chosen.every((c) => a.start >= c.end || a.end <= c.start)) chosen.push(a);
  return chosen.sort((x, y) => x.start - y.start);
}
/** Best possible count by brute force (fine for 8 activities). */
export function maxActivities(acts: Activity[]): number {
  let best = 0;
  for (let mask = 0; mask < 1 << acts.length; mask++) {
    const pick = acts.filter((_, i) => mask & (1 << i)).sort((a, b) => a.start - b.start);
    if (pick.every((a, i) => i === 0 || a.start >= pick[i - 1].end)) best = Math.max(best, pick.length);
  }
  return best;
}
