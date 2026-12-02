function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const half = total / 2;
  let reach = new Set([0]);
  for (const x of nums) for (const r of [...reach]) if (r + x <= half) reach.add(r + x);
  return reach.has(half);
}
