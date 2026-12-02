// Two pointers on a sorted array, and a sliding window over a string, recorded step by step.
export interface Step { left: number; right: number; note: string; best: number; bestFrom: number; done: boolean; found?: boolean }

/** Sorted array, find two values adding to `target`: left from the start, right from the end. */
export function pairSum(arr: number[], target: number): Step[] {
  const out: Step[] = [];
  let l = 0, r = arr.length - 1;
  out.push({ left: l, right: r, best: 0, bestFrom: 0, done: false, note: `Start with the smallest (${arr[l]}) and the largest (${arr[r]}).` });
  while (l < r) {
    const sum = arr[l] + arr[r];
    if (sum === target) { out.push({ left: l, right: r, best: 0, bestFrom: 0, done: true, found: true, note: `${arr[l]} + ${arr[r]} = ${sum}: found the pair.` }); return out; }
    if (sum < target) { out.push({ left: l + 1, right: r, best: 0, bestFrom: 0, done: false, note: `${arr[l]} + ${arr[r]} = ${sum} is too small: move left up for a bigger value.` }); l++; }
    else { out.push({ left: l, right: r - 1, best: 0, bestFrom: 0, done: false, note: `${arr[l]} + ${arr[r]} = ${sum} is too big: move right down for a smaller value.` }); r--; }
  }
  out.push({ left: l, right: r, best: 0, bestFrom: 0, done: true, found: false, note: 'The pointers met: no pair adds up to the target.' });
  return out;
}

/** Longest substring with no repeated letter: grow the window on the right, shrink it from the left on a repeat. */
export function longestUnique(s: string): Step[] {
  const out: Step[] = [];
  const last = new Map<string, number>();
  let left = 0, best = 0, bestFrom = 0;
  out.push({ left: 0, right: -1, best, bestFrom, done: s.length === 0, note: 'The window starts empty.' });
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    let note = `Add "${ch}" on the right.`;
    if (last.has(ch) && last.get(ch)! >= left) { left = last.get(ch)! + 1; note = `"${ch}" is already inside, so the left edge jumps past its old position.`; }
    last.set(ch, right);
    if (right - left + 1 > best) { best = right - left + 1; bestFrom = left; note += ` New best: ${best}.`; }
    out.push({ left, right, best, bestFrom, done: right === s.length - 1, note });
  }
  return out;
}
export const answer = (s: string) => longestUnique(s).at(-1)!.best;
