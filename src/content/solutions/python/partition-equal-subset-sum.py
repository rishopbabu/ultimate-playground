def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    reach = {0}
    for x in nums:
        reach |= {r + x for r in reach if r + x <= half}
    return half in reach
