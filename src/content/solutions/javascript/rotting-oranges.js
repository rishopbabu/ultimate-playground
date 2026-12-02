function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  let fresh = 0, queue = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) fresh++;
      else if (grid[r][c] === 2) queue.push([r, c]);
    }
  const seen = new Set(queue.map(([r, c]) => r * cols + c));
  let minutes = 0;
  while (queue.length && fresh) {
    minutes++;
    const next = [];
    for (const [r, c] of queue)
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
        if (y >= 0 && x >= 0 && y < rows && x < cols && grid[y][x] === 1 && !seen.has(y * cols + x)) {
          seen.add(y * cols + x); fresh--; next.push([y, x]);
        }
    queue = next;
  }
  return fresh ? -1 : minutes;
}
