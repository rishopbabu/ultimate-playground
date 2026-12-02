function longestPrefix(s) {
  const table = new Array(s.length).fill(0);
  for (let i = 1, k = 0; i < s.length; i++) {
    while (k && s[i] !== s[k]) k = table[k - 1];
    if (s[i] === s[k]) k++;
    table[i] = k;
  }
  return s.length ? s.slice(0, table[s.length - 1]) : '';
}
