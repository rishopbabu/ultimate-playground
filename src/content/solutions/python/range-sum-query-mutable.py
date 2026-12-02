class NumArray:
    def __init__(self, nums):
        self.n = len(nums)
        self.vals = list(nums)
        self.tree = [0] * (self.n + 1)
        for i, v in enumerate(nums, 1):
            self._add(i, v)

    def _add(self, i, delta):
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def update(self, index, val):
        self._add(index + 1, val - self.vals[index])
        self.vals[index] = val

    def sumRange(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)
