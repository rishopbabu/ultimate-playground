function wordBreak(s, words) {
  const ws = new Set(words);
  const ok = [true];
  for (let end = 1; end <= s.length; end++) {
    ok[end] = false;
    for (let st = 0; st < end && !ok[end]; st++) ok[end] = ok[st] && ws.has(s.slice(st, end));
  }
  return ok[s.length];
}
