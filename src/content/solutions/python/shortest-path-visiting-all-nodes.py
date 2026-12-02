from collections import deque

def shortestPathLength(graph):
    n = len(graph)
    full = (1 << n) - 1
    queue = deque((i, 1 << i, 0) for i in range(n))
    seen = {(i, 1 << i) for i in range(n)}
    while queue:
        node, mask, dist = queue.popleft()
        if mask == full:
            return dist
        for nb in graph[node]:
            state = (nb, mask | (1 << nb))
            if state not in seen:
                seen.add(state)
                queue.append((nb, state[1], dist + 1))
    return 0
