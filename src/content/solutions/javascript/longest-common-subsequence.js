function longestCommonSubsequence(text1, text2) {
  let prev = new Array(text2.length + 1).fill(0);
  for (const a of text1) {
    const cur = [0];
    for (let j = 1; j <= text2.length; j++)
      cur.push(a === text2[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]));
    prev = cur;
  }
  return prev[text2.length];
}
