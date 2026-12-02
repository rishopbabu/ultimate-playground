def floodFill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return [row[:] for row in image]
    out = [row[:] for row in image]
    stack = [(sr, sc)]
    while stack:
        r, c = stack.pop()
        if 0 <= r < len(out) and 0 <= c < len(out[0]) and out[r][c] == old:
            out[r][c] = color
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
    return out
