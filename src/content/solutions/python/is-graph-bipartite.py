def isBipartite(graph):
    side = {}
    for start in range(len(graph)):
        if start in side:
            continue
        side[start] = 0
        stack = [start]
        while stack:
            node = stack.pop()
            for nb in graph[node]:
                if nb not in side:
                    side[nb] = 1 - side[node]
                    stack.append(nb)
                elif side[nb] == side[node]:
                    return False
    return True
