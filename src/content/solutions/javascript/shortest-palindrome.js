function shortestPalindrome(s) {
  const combined = s + '#' + [...s].reverse().join('');
  const table = new Array(combined.length).fill(0);
  for (let i = 1, k = 0; i < combined.length; i++) {
    while (k && combined[i] !== combined[k]) k = table[k - 1];
    if (combined[i] === combined[k]) k++;
    table[i] = k;
  }
  return [...s.slice(table[combined.length - 1])].reverse().join('') + s;
}
