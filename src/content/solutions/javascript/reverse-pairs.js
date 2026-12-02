function reversePairs(nums) {
  const keys = [...new Set([...nums, ...nums.map((x) => 2 * x)])].sort((a, b) => a - b);
  const rank = new Map(keys.map((v, i) => [v, i + 1]));
  const tree = new Array(keys.length + 1).fill(0);
  const add = (i) => { for (; i < tree.length; i += i & -i) tree[i]++; };
  const countLe = (i) => { let t = 0; for (; i > 0; i -= i & -i) t += tree[i]; return t; };
  let seen = 0, pairs = 0;
  for (const x of nums) {
    pairs += seen - countLe(rank.get(2 * x)); // earlier values y with y > 2 * x
    add(rank.get(x));
    seen++;
  }
  return pairs;
}
