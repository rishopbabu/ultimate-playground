// BFS and DFS on one fixed sample graph, recorded step by step so the visual and the tests share the same truth.
export type NodeId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export const NODES: { id: NodeId; x: number; y: number }[] = [
  { id: 'A', x: 80, y: 120 }, { id: 'B', x: 190, y: 50 }, { id: 'C', x: 190, y: 190 }, { id: 'D', x: 310, y: 30 },
  { id: 'E', x: 310, y: 120 }, { id: 'F', x: 310, y: 210 }, { id: 'G', x: 430, y: 165 }, { id: 'H', x: 430, y: 40 },
];
const EDGES: [NodeId, NodeId][] = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['E', 'G'], ['F', 'G'], ['D', 'H']];
export const edges = EDGES;
export const neighbours = (n: NodeId): NodeId[] =>
  EDGES.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : [])).sort() as NodeId[];

export interface Step { current: NodeId | null; visited: NodeId[]; frontier: NodeId[]; dist: Partial<Record<NodeId, number>>; note: string }

/** BFS marks nodes when they are discovered (queue, take from the front); DFS marks them when taken (stack, take from the back). */
export function traverse(start: NodeId, mode: 'bfs' | 'dfs'): Step[] {
  const steps: Step[] = [];
  const visited: NodeId[] = [];
  const dist: Partial<Record<NodeId, number>> = { [start]: 0 };
  const frontier: NodeId[] = [start];
  const seen = new Set<NodeId>(mode === 'bfs' ? [start] : []);
  steps.push({ current: null, visited: [], frontier: [...frontier], dist: { ...dist }, note: `Start: put ${start} in the ${mode === 'bfs' ? 'queue' : 'stack'}.` });
  while (frontier.length) {
    const cur = mode === 'bfs' ? frontier.shift()! : frontier.pop()!;
    if (mode === 'dfs') {
      if (seen.has(cur)) { steps.push({ current: cur, visited: [...visited], frontier: [...frontier], dist: { ...dist }, note: `${cur} was already visited, skip it.` }); continue; }
      seen.add(cur);
    }
    visited.push(cur);
    const next = neighbours(cur).filter((n) => !seen.has(n));
    for (const n of mode === 'bfs' ? next : [...next].reverse()) {
      if (mode === 'bfs') { seen.add(n); dist[n] = (dist[cur] ?? 0) + 1; }
      frontier.push(n);
    }
    steps.push({ current: cur, visited: [...visited], frontier: [...frontier], dist: { ...dist },
      note: `Visit ${cur}. ${next.length ? `Add ${next.join(', ')} to the ${mode === 'bfs' ? 'queue' : 'stack'}.` : 'Nothing new to add.'}` });
  }
  return steps;
}
export const order = (start: NodeId, mode: 'bfs' | 'dfs') => traverse(start, mode).at(-1)!.visited;
