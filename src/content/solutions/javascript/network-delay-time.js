function networkDelayTime(times, n, k) {
  const graph = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) graph[u].push([v, w]);
  const dist = new Map();
  let queue = [[0, k]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]); // small inputs: a sorted array stands in for a heap
    const [d, u] = queue.shift();
    if (dist.has(u)) continue;
    dist.set(u, d);
    for (const [v, w] of graph[u]) if (!dist.has(v)) queue.push([d + w, v]);
  }
  return dist.size === n ? Math.max(...dist.values()) : -1;
}
