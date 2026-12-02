function floodFill(image, sr, sc, color) {
  const out = image.map((row) => [...row]);
  const old = out[sr][sc];
  if (old === color) return out;
  const stack = [[sr, sc]];
  while (stack.length) {
    const [r, c] = stack.pop();
    if (r >= 0 && c >= 0 && r < out.length && c < out[0].length && out[r][c] === old) {
      out[r][c] = color;
      stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
    }
  }
  return out;
}
