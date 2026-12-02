function getPermutation(n, k) {
  const digits = Array.from({ length: n }, (_, i) => String(i + 1));
  const fact = [1];
  for (let i = 1; i <= n; i++) fact.push(fact[i - 1] * i);
  k -= 1;
  let out = '';
  for (let i = n; i >= 1; i--) {
    const idx = Math.floor(k / fact[i - 1]);
    k %= fact[i - 1];
    out += digits.splice(idx, 1)[0];
  }
  return out;
}
