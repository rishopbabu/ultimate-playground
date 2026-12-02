function isMatch(s, p) {
  const m = s.length, n = p.length;
  // ok[i][j]: do the first i characters of s match the first j characters of p?
  const ok = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
  ok[0][0] = true;
  for (let j = 2; j <= n; j++) if (p[j - 1] === '*') ok[0][j] = ok[0][j - 2];
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === '*') ok[i][j] = ok[i][j - 2] || ((p[j - 2] === s[i - 1] || p[j - 2] === '.') && ok[i - 1][j]);
      else ok[i][j] = (p[j - 1] === s[i - 1] || p[j - 1] === '.') && ok[i - 1][j - 1];
    }
  return ok[m][n];
}
