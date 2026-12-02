// Pointer-level traces of three classic linked-list routines. `next[i]` is the index of the node after node i (-1 = null).
export type Mode = 'reverse' | 'middle' | 'cycle';
export interface Step { next: number[]; ptrs: Record<string, number>; note: string; done: boolean }
const NULL = -1;
const snap = (next: number[], ptrs: Record<string, number>, note: string, done = false): Step => ({ next: [...next], ptrs: { ...ptrs }, note, done });

export function trace(mode: Mode, n: number, cycleAt = -1): Step[] {
  const next = Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : NULL));
  const out: Step[] = [];
  if (mode === 'reverse') {
    let prev = NULL, curr = 0;
    out.push(snap(next, { prev, curr }, 'Start: prev is null, curr is the head.'));
    while (curr !== NULL) {
      const nxt = next[curr];
      out.push(snap(next, { prev, curr, next: nxt }, `Remember next = ${nxt === NULL ? 'null' : nxt}, so the rest of the list is not lost.`));
      next[curr] = prev;
      out.push(snap(next, { prev, curr, next: nxt }, `Point node ${curr} backwards at ${prev === NULL ? 'null' : prev}.`));
      prev = curr; curr = nxt;
      out.push(snap(next, { prev, curr }, `Move prev and curr one step forward.`));
    }
    out.push(snap(next, { head: prev }, `curr is null: prev (${prev}) is the new head. Reversed in one pass.`, true));
  } else if (mode === 'middle') {
    let slow = 0, fast = 0;
    out.push(snap(next, { slow, fast }, 'Both pointers start at the head.'));
    while (fast !== NULL && next[fast] !== NULL) {
      slow = next[slow]; fast = next[next[fast]];
      out.push(snap(next, { slow, fast }, `slow moves 1 step, fast moves 2.`));
    }
    out.push(snap(next, { slow, fast }, `fast reached the end, so slow is at the middle: node ${slow}.`, true));
  } else {
    if (cycleAt >= 0 && cycleAt < n) next[n - 1] = cycleAt;
    let slow = 0, fast = 0;
    out.push(snap(next, { slow, fast }, cycleAt >= 0 ? `Tail links back to node ${cycleAt}. Both pointers start at the head.` : 'No cycle. Both pointers start at the head.'));
    for (let guard = 0; guard < 4 * n + 4; guard++) {
      if (fast === NULL || next[fast] === NULL) { out.push(snap(next, { slow, fast }, 'fast fell off the end: the list is finite, no cycle.', true)); return out; }
      slow = next[slow]; fast = next[next[fast]];
      if (slow === fast) { out.push(snap(next, { slow, fast }, `fast caught up with slow at node ${slow}: there is a cycle.`, true)); return out; }
      out.push(snap(next, { slow, fast }, 'slow moves 1, fast moves 2.'));
    }
  }
  return out;
}
/** Values in order from `head`, stopping at null or a repeat. */
export function walk(next: number[], head: number): number[] {
  const seen = new Set<number>(), out: number[] = [];
  for (let i = head; i !== NULL && !seen.has(i); i = next[i]) { seen.add(i); out.push(i); }
  return out;
}
