def shortestPathBinaryMatrix(grid):
    n = len(grid)
    if grid[0][0] or grid[n - 1][n - 1]:
        return -1
    queue = [(0, 0)]
    seen = {(0, 0)}
    steps = 1
    while queue:
        nxt = []
        for r, c in queue:
            if (r, c) == (n - 1, n - 1):
                return steps
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    y, x = r + dr, c + dc
                    if 0 <= y < n and 0 <= x < n and not grid[y][x] and (y, x) not in seen:
                        seen.add((y, x))
                        nxt.append((y, x))
        queue = nxt
        steps += 1
    return -1
