// Fenwick tree (binary indexed tree): prefix sums and point updates in O(log n), with the exact indexes each operation touches.
// Indexes are 1-based; node i stores the sum of the `lowbit(i)` items ending at i.
export const lowbit = (i: number) => i & -i;
export const rangeOf = (i: number): [number, number] => [i - lowbit(i) + 1, i];

export function build(values: number[]): number[] {
  const t = new Array(values.length + 1).fill(0);
  values.forEach((v, k) => update(t, k + 1, v));
  return t;
}
export function updatePath(i: number, n: number): number[] {
  const out: number[] = [];
  for (; i <= n; i += lowbit(i)) out.push(i);
  return out;
}
export function queryPath(i: number): number[] {
  const out: number[] = [];
  for (; i > 0; i -= lowbit(i)) out.push(i);
  return out;
}
export function update(t: number[], i: number, delta: number) { for (const k of updatePath(i, t.length - 1)) t[k] += delta; }
export const prefix = (t: number[], i: number) => queryPath(i).reduce((s, k) => s + t[k], 0);
export const range = (t: number[], l: number, r: number) => prefix(t, r) - prefix(t, l - 1);
