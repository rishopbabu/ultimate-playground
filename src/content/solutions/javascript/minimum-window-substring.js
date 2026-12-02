function minWindow(s, t) {
  if (!t.length || t.length > s.length) return '';
  const need = {};
  for (const ch of t) need[ch] = (need[ch] || 0) + 1;
  let missing = t.length, left = 0, bestLen = Infinity, bestFrom = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (need[ch] > 0) missing--;
    need[ch] = (need[ch] || 0) - 1;
    if (missing === 0) {
      while (need[s[left]] < 0) { need[s[left]]++; left++; }
      if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestFrom = left; }
      need[s[left]]++; missing++; left++;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestFrom, bestFrom + bestLen);
}
