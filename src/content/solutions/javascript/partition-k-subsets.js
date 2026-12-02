function canPartitionKSubsets(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k) return false;
  const target = total / k, n = nums.length;
  if (Math.max(...nums) > target) return false;
  // best[mask] = sum of the current, unfinished bucket after using the numbers in mask (or -1 if unreachable)
  const best = new Array(1 << n).fill(-1);
  best[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (best[mask] < 0) continue;
    for (let i = 0; i < n; i++) {
      if (!(mask & (1 << i)) && best[mask] + nums[i] <= target) best[mask | (1 << i)] = (best[mask] + nums[i]) % target;
    }
  }
  return best[(1 << n) - 1] === 0;
}
