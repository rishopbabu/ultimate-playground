function insert(intervals, add) {
  let [s, e] = add, i = 0;
  const out = [];
  while (i < intervals.length && intervals[i][1] < s) out.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= e) { s = Math.min(s, intervals[i][0]); e = Math.max(e, intervals[i][1]); i++; }
  out.push([s, e]);
  return out.concat(intervals.slice(i));
}
