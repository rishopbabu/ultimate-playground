function rob(nums) {
  if (nums.length === 1) return nums[0];
  const line = (arr) => {
    let a = 0, b = 0;
    for (const x of arr) [a, b] = [b, Math.max(b, a + x)];
    return b;
  };
  return Math.max(line(nums.slice(1)), line(nums.slice(0, -1)));
}
