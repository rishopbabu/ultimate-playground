def rob(nums):
    if len(nums) == 1:
        return nums[0]
    def line(arr):
        a = b = 0
        for x in arr:
            a, b = b, max(b, a + x)
        return b
    return max(line(nums[1:]), line(nums[:-1]))
