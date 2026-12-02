function singleNumber(nums) {
  let out = 0;
  for (const x of nums) out ^= x;
  return out;
}
