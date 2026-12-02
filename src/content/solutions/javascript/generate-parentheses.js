function generateParenthesis(n) {
  const out = [];
  const go = (s, opened, closed) => {
    if (s.length === 2 * n) { out.push(s); return; }
    if (opened < n) go(s + '(', opened + 1, closed);
    if (closed < opened) go(s + ')', opened, closed + 1);
  };
  go('', 0, 0);
  return out;
}
