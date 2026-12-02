function numIslands(grid) {
  const rows = grid.length, cols = rows ? grid[0].length : 0;
  const seen = new Set();
  const sink = (r, c) => {
    const stack = [[r, c]];
    while (stack.length) {
      const [y, x] = stack.pop();
      if (y < 0 || x < 0 || y >= rows || x >= cols || grid[y][x] !== 1 || seen.has(y * cols + x)) continue;
      seen.add(y * cols + x);
      stack.push([y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]);
    }
  };
  let count = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (grid[r][c] === 1 && !seen.has(r * cols + c)) { count++; sink(r, c); }
  return count;
}
