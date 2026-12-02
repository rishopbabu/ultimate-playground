import heapq

def minimumEffortPath(heights):
    rows, cols = len(heights), len(heights[0])
    best = {}
    heap = [(0, 0, 0)]
    while heap:
        effort, r, c = heapq.heappop(heap)
        if (r, c) in best:
            continue
        best[(r, c)] = effort
        if (r, c) == (rows - 1, cols - 1):
            return effort
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and (y, x) not in best:
                heapq.heappush(heap, (max(effort, abs(heights[y][x] - heights[r][c])), y, x))
    return 0
