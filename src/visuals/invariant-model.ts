// Loop invariants made visible: each step checks the claim the algorithm relies on.
export type Algo = 'binary' | 'binary-bug' | 'insertion';
export const ARRAY = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
export interface Step { arr: number[]; lo?: number; hi?: number; mid?: number; i?: number; invariant: string; holds: boolean; note: string; done: boolean }

/** Binary search. The invariant: "if target is in the array, its index is within [lo, hi]". The buggy variant shrinks hi by 2. */
export function binary(arr: number[], target: number, buggy = false): Step[] {
  const out: Step[] = [];
  const pos = arr.indexOf(target);
  const claim = (lo: number, hi: number) => pos === -1 || (pos >= lo && pos <= hi);
  let lo = 0, hi = arr.length - 1;
  const inv = 'If the target is present, it lies inside [lo, hi].';
  out.push({ arr, lo, hi, invariant: inv, holds: claim(lo, hi), done: false, note: `Start: the whole array is the search range, so the invariant is true.` });
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === target) { out.push({ arr, lo, hi, mid, invariant: inv, holds: true, done: true, note: `arr[${mid}] = ${target}: found it.` }); return out; }
    if (arr[mid] < target) { lo = mid + 1; out.push({ arr, lo, hi, mid, invariant: inv, holds: claim(lo, hi), done: false, note: `arr[${mid}] = ${arr[mid]} < ${target}: everything up to ${mid} is too small, so lo = ${lo}.` }); }
    else {
      hi = buggy ? mid - 2 : mid - 1;
      out.push({ arr, lo, hi, mid, invariant: inv, holds: claim(lo, hi), done: false, note: `arr[${mid}] = ${arr[mid]} > ${target}: everything from ${mid} is too big, so hi = ${hi}${buggy ? ' (the bug: it should be mid - 1)' : ''}.` });
    }
  }
  out.push({ arr, lo, hi, invariant: inv, holds: claim(lo, hi), done: true, note: lo > hi ? `The range is empty, so the target is not in the array${pos !== -1 ? ' ... but it IS there: the invariant was broken, and the algorithm gave the wrong answer.' : '.'}` : '' });
  return out;
}

/** Insertion sort. The invariant: "a[0..i) is sorted and holds the same items as the original first i items". */
export function insertion(input: number[]): Step[] {
  const a = [...input], out: Step[] = [];
  const inv = 'The first i items are sorted, and are the original first i items.';
  const ok = (i: number) => a.slice(0, i).every((v, k, s) => !k || s[k - 1] <= v) && [...a.slice(0, i)].sort((x, y) => x - y).join() === [...input.slice(0, i)].sort((x, y) => x - y).join();
  out.push({ arr: [...a], i: 1, invariant: inv, holds: ok(1), done: a.length <= 1, note: 'Start: one item is trivially sorted.' });
  for (let i = 1; i < a.length; i++) {
    const x = a[i]; let j = i - 1;
    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
    a[j + 1] = x;
    out.push({ arr: [...a], i: i + 1, invariant: inv, holds: ok(i + 1), done: i === a.length - 1, note: `Insert ${x} into its place among the first ${i}. Now the first ${i + 1} items are sorted.` });
  }
  return out;
}
