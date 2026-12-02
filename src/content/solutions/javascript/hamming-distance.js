function hammingDistance(x, y) {
  let diff = x ^ y, count = 0;
  while (diff) { diff &= diff - 1; count++; }
  return count;
}
