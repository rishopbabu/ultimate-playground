def findCircleNum(isConnected):
    n = len(isConnected)
    seen = set()
    groups = 0
    for start in range(n):
        if start in seen:
            continue
        groups += 1
        stack = [start]
        while stack:
            city = stack.pop()
            if city in seen:
                continue
            seen.add(city)
            stack += [j for j in range(n) if isConnected[city][j] and j not in seen]
    return groups
