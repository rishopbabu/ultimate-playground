function permutations(nums) {
  const out = [];
  const build = (path, left) => {
    if (!left.length) { out.push(path); return; }
    left.forEach((x, i) => build([...path, x], [...left.slice(0, i), ...left.slice(i + 1)]));
  };
  build([], nums);
  return out;
}
