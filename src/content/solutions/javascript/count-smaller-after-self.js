function countSmaller(nums) {
  const sorted = [...new Set(nums)].sort((a, b) => a - b);
  const rank = new Map(sorted.map((v, i) => [v, i + 1]));
  const tree = new Array(sorted.length + 1).fill(0);
  const out = [];
  for (let k = nums.length - 1; k >= 0; k--) {
    let count = 0;
    for (let r = rank.get(nums[k]) - 1; r > 0; r -= r & -r) count += tree[r];
    out.push(count);
    for (let r = rank.get(nums[k]); r < tree.length; r += r & -r) tree[r]++;
  }
  return out.reverse();
}
