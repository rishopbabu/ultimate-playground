// One sample weighted graph with Dijkstra (shortest paths) and Kruskal (minimum spanning tree), recorded step by step.
export type N = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export const NODES: { id: N; x: number; y: number }[] = [
  { id: 'A', x: 50, y: 125 }, { id: 'B', x: 150, y: 40 }, { id: 'C', x: 300, y: 40 }, { id: 'D', x: 150, y: 210 },
  { id: 'E', x: 290, y: 130 }, { id: 'F', x: 330, y: 220 }, { id: 'G', x: 440, y: 150 },
];
export interface Edge { a: N; b: N; w: number }
export const EDGES: Edge[] = [
  { a: 'A', b: 'B', w: 7 }, { a: 'A', b: 'D', w: 5 }, { a: 'B', b: 'C', w: 8 }, { a: 'B', b: 'D', w: 9 }, { a: 'B', b: 'E', w: 7 },
  { a: 'C', b: 'E', w: 5 }, { a: 'D', b: 'E', w: 15 }, { a: 'D', b: 'F', w: 6 }, { a: 'E', b: 'F', w: 8 }, { a: 'E', b: 'G', w: 9 }, { a: 'F', b: 'G', w: 11 },
];
export const edgeKey = (e: Edge) => `${e.a}${e.b}`;
const nbrs = (n: N) => EDGES.flatMap((e) => (e.a === n ? [{ to: e.b, w: e.w, e }] : e.b === n ? [{ to: e.a, w: e.w, e }] : []));

export interface DStep { dist: Partial<Record<N, number>>; done: N[]; queue: [N, number][]; tree: string[]; current: N | null; note: string }
export function dijkstra(start: N): DStep[] {
  const dist: Partial<Record<N, number>> = { [start]: 0 };
  const parent: Partial<Record<N, string>> = {};
  const done: N[] = [];
  let queue: [N, number][] = [[start, 0]];
  const out: DStep[] = [];
  const snap = (current: N | null, note: string) => out.push({ dist: { ...dist }, done: [...done], queue: [...queue], tree: Object.values(parent) as string[], current, note });
  snap(null, `Start: distance to ${start} is 0, everything else is unknown (∞).`);
  while (queue.length) {
    queue.sort((p, q) => p[1] - q[1] || (p[0] < q[0] ? -1 : 1));
    const [u, d] = queue.shift()!;
    if (done.includes(u)) continue;
    done.push(u);
    const notes: string[] = [];
    for (const { to, w, e } of nbrs(u)) {
      if (done.includes(to)) continue;
      if (dist[to] === undefined || d + w < dist[to]!) { notes.push(`${to}: ${d} + ${w} = ${d + w}${dist[to] !== undefined ? ` beats ${dist[to]}` : ''}`); dist[to] = d + w; parent[to] = edgeKey(e); queue.push([to, d + w]); }
    }
    snap(u, `Take the closest unfinished node ${u} (distance ${d}). ${notes.length ? 'Improved: ' + notes.join('; ') + '.' : 'No distances improved.'}`);
  }
  return out;
}

export interface KStep { edge: Edge | null; accepted: string[]; rejected: string[]; total: number; note: string }
export function kruskal(): KStep[] {
  const parent: Record<string, string> = Object.fromEntries(NODES.map((n) => [n.id, n.id]));
  const find = (x: string): string => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const accepted: string[] = [], rejected: string[] = [];
  let total = 0;
  const out: KStep[] = [{ edge: null, accepted: [], rejected: [], total: 0, note: 'Sort all edges by weight, then consider them cheapest first.' }];
  for (const e of [...EDGES].sort((p, q) => p.w - q.w || (edgeKey(p) < edgeKey(q) ? -1 : 1))) {
    const ra = find(e.a), rb = find(e.b);
    if (ra === rb) { rejected.push(edgeKey(e)); out.push({ edge: e, accepted: [...accepted], rejected: [...rejected], total, note: `${e.a}–${e.b} (${e.w}): both ends are already connected, so it would make a cycle. Skip.` }); }
    else { parent[ra] = rb; accepted.push(edgeKey(e)); total += e.w; out.push({ edge: e, accepted: [...accepted], rejected: [...rejected], total, note: `${e.a}–${e.b} (${e.w}): joins two separate groups. Keep it. Total ${total}.` }); }
  }
  return out;
}
