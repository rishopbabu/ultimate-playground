function maxEnvelopes(envelopes) {
  // width ascending; for equal widths, height descending so equal widths can never chain
  const ordered = [...envelopes].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const tails = [];
  for (const [, h] of ordered) {
    let lo = 0, hi = tails.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < h) lo = mid + 1; else hi = mid; }
    tails[lo] = h;
  }
  return tails.length;
}
