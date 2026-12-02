function findCircleNum(isConnected) {
  const n = isConnected.length, seen = new Set();
  let groups = 0;
  for (let start = 0; start < n; start++) {
    if (seen.has(start)) continue;
    groups++;
    const stack = [start];
    while (stack.length) {
      const city = stack.pop();
      if (seen.has(city)) continue;
      seen.add(city);
      for (let j = 0; j < n; j++) if (isConnected[city][j] && !seen.has(j)) stack.push(j);
    }
  }
  return groups;
}
