def canPartitionKSubsets(nums, k):
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    n = len(nums)
    if max(nums) > target:
        return False
    # best[mask] = sum of the current, unfinished bucket after using the numbers in mask (or -1 if unreachable)
    best = [-1] * (1 << n)
    best[0] = 0
    for mask in range(1 << n):
        if best[mask] < 0:
            continue
        for i in range(n):
            if not mask & (1 << i) and best[mask] + nums[i] <= target:
                nxt = mask | (1 << i)
                best[nxt] = (best[mask] + nums[i]) % target
    return best[(1 << n) - 1] == 0
