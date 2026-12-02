def countSmaller(nums):
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(nums)))}
    tree = [0] * (len(ranks) + 1)
    out = []
    for x in reversed(nums):
        r = ranks[x] - 1
        count = 0
        while r > 0:
            count += tree[r]
            r -= r & -r
        out.append(count)
        r = ranks[x]
        while r < len(tree):
            tree[r] += 1
            r += r & -r
    return out[::-1]
