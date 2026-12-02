function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] || grid[n - 1][n - 1]) return -1;
  let queue = [[0, 0]];
  const seen = new Set([0]);
  let steps = 1;
  while (queue.length) {
    const next = [];
    for (const [r, c] of queue) {
      if (r === n - 1 && c === n - 1) return steps;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const y = r + dr, x = c + dc;
          if (y >= 0 && x >= 0 && y < n && x < n && !grid[y][x] && !seen.has(y * n + x)) { seen.add(y * n + x); next.push([y, x]); }
        }
    }
    queue = next;
    steps++;
  }
  return -1;
}
