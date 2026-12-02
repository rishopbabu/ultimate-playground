function combinationSum(candidates, target) {
  const cands = [...candidates].sort((a, b) => a - b);
  const out = [];
  const go = (start, left, path) => {
    if (left === 0) { out.push(path); return; }
    for (let i = start; i < cands.length && cands[i] <= left; i++) go(i, left - cands[i], [...path, cands[i]]);
  };
  go(0, target, []);
  return out;
}
