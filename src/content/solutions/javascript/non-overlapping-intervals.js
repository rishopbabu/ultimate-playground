function eraseOverlapIntervals(intervals) {
  let end = -Infinity, keep = 0;
  for (const [s, e] of [...intervals].sort((a, b) => a[1] - b[1])) {
    if (s >= end) { keep++; end = e; }
  }
  return intervals.length - keep;
}
