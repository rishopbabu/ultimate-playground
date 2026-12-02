function shortestPathLength(graph) {
  const n = graph.length, full = (1 << n) - 1;
  const seen = new Set();
  let queue = [];
  for (let i = 0; i < n; i++) { queue.push([i, 1 << i]); seen.add(i * (1 << n) + (1 << i)); }
  for (let dist = 0; queue.length; dist++) {
    const next = [];
    for (const [node, mask] of queue) {
      if (mask === full) return dist;
      for (const nb of graph[node]) {
        const m = mask | (1 << nb), key = nb * (1 << n) + m;
        if (!seen.has(key)) { seen.add(key); next.push([nb, m]); }
      }
    }
    queue = next;
  }
  return 0;
}
