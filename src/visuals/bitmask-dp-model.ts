// Bitmask DP on a tiny travelling-salesman problem: 5 cities, start at city 0, visit every city once, return home.
export const CITIES = ['A', 'B', 'C', 'D', 'E'];
export const DIST: number[][] = [
  [0, 12, 10, 19, 8],
  [12, 0, 3, 7, 6],
  [10, 3, 0, 2, 20],
  [19, 7, 2, 0, 4],
  [8, 6, 20, 4, 0],
];
const N = CITIES.length;
/** `mask` has bit (c - 1) set when city c (1..N-1) is visited; city 0 is always the start. */
export const bit = (c: number) => 1 << (c - 1);
export const FULL = (1 << (N - 1)) - 1;
export const maskCities = (mask: number) => Array.from({ length: N - 1 }, (_, i) => i + 1).filter((c) => mask & bit(c));

export interface State { mask: number; last: number; value: number; from: number | null; note: string }
/** All reachable states in the order they are computed (increasing mask), each with the choice that gave its value. */
export function states(): State[] {
  const best = new Map<string, number>();
  const key = (m: number, l: number) => `${m}:${l}`;
  const out: State[] = [];
  for (let mask = 1; mask <= FULL; mask++) {
    for (const last of maskCities(mask)) {
      const rest = mask ^ bit(last);
      if (rest === 0) {
        const v = DIST[0][last]; best.set(key(mask, last), v);
        out.push({ mask, last, value: v, from: 0, note: `Only ${CITIES[last]} visited: go straight from A, cost ${v}.` });
        continue;
      }
      let value = Infinity, from = -1; const parts: string[] = [];
      for (const p of maskCities(rest)) {
        const c = best.get(key(rest, p))! + DIST[p][last];
        parts.push(`via ${CITIES[p]}: ${best.get(key(rest, p))} + ${DIST[p][last]} = ${c}`);
        if (c < value) { value = c; from = p; }
      }
      best.set(key(mask, last), value);
      out.push({ mask, last, value, from, note: `Visited {${maskCities(mask).map((c) => CITIES[c]).join(', ')}} ending at ${CITIES[last]}: best of ${parts.join('; ')} → ${value}.` });
    }
  }
  return out;
}
export function solve() {
  const table = states();
  const get = (m: number, l: number) => table.find((s) => s.mask === m && s.last === l)!;
  let total = Infinity, end = -1;
  for (const c of maskCities(FULL)) { const t = get(FULL, c).value + DIST[c][0]; if (t < total) { total = t; end = c; } }
  const route: number[] = [0];
  const back: number[] = [];
  for (let m = FULL, l = end; l !== 0; ) { back.push(l); const f = get(m, l).from!; m ^= bit(l); l = f; }
  route.push(...back.reverse(), 0);
  return { total, route, table };
}
export function bruteForce(): number {
  let best = Infinity;
  const go = (cur: number, seen: number, cost: number) => {
    if (seen === FULL) { best = Math.min(best, cost + DIST[cur][0]); return; }
    for (let c = 1; c < N; c++) if (!(seen & bit(c))) go(c, seen | bit(c), cost + DIST[cur][c]);
  };
  go(0, 0, 0);
  return best;
}
