def orangesRotting(grid):
    rows, cols = len(grid), len(grid[0])
    fresh, queue = 0, []
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                fresh += 1
            elif grid[r][c] == 2:
                queue.append((r, c))
    seen = set(queue)
    minutes = 0
    while queue and fresh:
        minutes += 1
        nxt = []
        for r, c in queue:
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < rows and 0 <= x < cols and grid[y][x] == 1 and (y, x) not in seen:
                    seen.add((y, x))
                    fresh -= 1
                    nxt.append((y, x))
        queue = nxt
    return -1 if fresh else minutes
