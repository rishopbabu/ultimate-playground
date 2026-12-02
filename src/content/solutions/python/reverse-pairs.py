def reversePairs(nums):
    keys = sorted(set(nums) | {2 * x for x in nums})
    rank = {v: i + 1 for i, v in enumerate(keys)}
    tree = [0] * (len(keys) + 1)
    def add(i):
        while i < len(tree):
            tree[i] += 1
            i += i & -i
    def count_le(i):
        total = 0
        while i > 0:
            total += tree[i]
            i -= i & -i
        return total
    seen = 0
    pairs = 0
    for x in nums:
        # earlier values y with y > 2 * x
        pairs += seen - count_le(rank[2 * x])
        add(rank[x])
        seen += 1
    return pairs
