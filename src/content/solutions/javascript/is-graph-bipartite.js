function isBipartite(graph) {
  const side = new Array(graph.length).fill(-1);
  for (let start = 0; start < graph.length; start++) {
    if (side[start] !== -1) continue;
    side[start] = 0;
    const stack = [start];
    while (stack.length) {
      const node = stack.pop();
      for (const nb of graph[node]) {
        if (side[nb] === -1) { side[nb] = 1 - side[node]; stack.push(nb); }
        else if (side[nb] === side[node]) return false;
      }
    }
  }
  return true;
}
