// Disjoint-set union with union by size and path compression, recorded per operation for the visual and tests.
export interface UfStep { parent: number[]; size: number[]; sets: number; a: number; b: number; rootA: number; rootB: number; merged: boolean; note: string }

export function run(n: number, pairs: [number, number][], compress = true): UfStep[] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array<number>(n).fill(1);
  let sets = n;
  const find = (x: number): number => {
    let r = x;
    while (parent[r] !== r) r = parent[r];
    if (compress) while (parent[x] !== r) { const nx = parent[x]; parent[x] = r; x = nx; }
    return r;
  };
  const out: UfStep[] = [{ parent: [...parent], size: [...size], sets, a: -1, b: -1, rootA: -1, rootB: -1, merged: false, note: `Start: ${n} separate sets, each item is its own parent.` }];
  for (const [a, b] of pairs) {
    const ra = find(a), rb = find(b);
    let merged = false, note: string;
    if (ra === rb) note = `${a} and ${b} already share the root ${ra}: this connection is redundant (it would make a cycle).`;
    else {
      const [big, small] = size[ra] >= size[rb] ? [ra, rb] : [rb, ra];
      parent[small] = big; size[big] += size[small]; sets--; merged = true;
      note = `Union ${a} and ${b}: attach the smaller tree (root ${small}) under the larger (root ${big}). ${sets} set${sets === 1 ? '' : 's'} left.`;
    }
    out.push({ parent: [...parent], size: [...size], sets, a, b, rootA: ra, rootB: rb, merged, note });
  }
  return out;
}
export const depth = (parent: number[], x: number) => { let d = 0; while (parent[x] !== x) { x = parent[x]; d++; } return d; };
