function minimumEffortPath(heights) {
  const rows = heights.length, cols = heights[0].length;
  const best = new Set();
  let queue = [[0, 0, 0]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]); // small grids: a sorted array stands in for a heap
    const [effort, r, c] = queue.shift();
    const key = r * cols + c;
    if (best.has(key)) continue;
    best.add(key);
    if (r === rows - 1 && c === cols - 1) return effort;
    for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
      if (y >= 0 && x >= 0 && y < rows && x < cols && !best.has(y * cols + x))
        queue.push([Math.max(effort, Math.abs(heights[y][x] - heights[r][c])), y, x]);
  }
  return 0;
}
