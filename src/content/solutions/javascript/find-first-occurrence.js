function strStr(haystack, needle) {
  if (!needle.length) return 0;
  const table = new Array(needle.length).fill(0);
  for (let i = 1, k = 0; i < needle.length; i++) {
    while (k && needle[i] !== needle[k]) k = table[k - 1];
    if (needle[i] === needle[k]) k++;
    table[i] = k;
  }
  let j = 0;
  for (let i = 0; i < haystack.length; i++) {
    while (j && haystack[i] !== needle[j]) j = table[j - 1];
    if (haystack[i] === needle[j]) j++;
    if (j === needle.length) return i - j + 1;
  }
  return -1;
}
