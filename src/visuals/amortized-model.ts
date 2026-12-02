// Cost of appending n items to a dynamic array under different growth rules.
// Cost of one push = 1 (write the item) + the number of items copied if the array was full and had to grow.
export type Strategy = 'double' | 'plus' | 'one';
export const LABEL: Record<Strategy, string> = { double: 'Double the capacity', plus: 'Grow by a fixed 8 slots', one: 'Grow by 1 slot' };

export interface Push { n: number; cost: number; capacity: number; grew: boolean; total: number; average: number }
export function simulate(n: number, strategy: Strategy): Push[] {
  let cap = 1, size = 0, total = 0;
  const out: Push[] = [];
  for (let k = 1; k <= n; k++) {
    let cost = 1, grew = false;
    if (size === cap) {
      cap = strategy === 'double' ? cap * 2 : strategy === 'plus' ? cap + 8 : cap + 1;
      cost += size; // copy every existing item into the new, bigger block
      grew = true;
    }
    size++; total += cost;
    out.push({ n: k, cost, capacity: cap, grew, total, average: total / k });
  }
  return out;
}
export const totalCost = (n: number, s: Strategy) => simulate(n, s).at(-1)?.total ?? 0;
/** Cost of the growth steps only (copies), for the "aggregate method" explanation. */
export const copies = (n: number, s: Strategy) => totalCost(n, s) - n;
