// CSS Selectors Level 4 specificity as [ids, classes, types].
// :is()/:not()/:has() take their most specific argument; :where() counts 0.
export type Spec = [number, number, number];

const add = (a: Spec, b: Spec): Spec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const cmp = (a: Spec, b: Spec) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

function splitTop(list: string): string[] {
  const out: string[] = []; let depth = 0, cur = '';
  for (const c of list) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += c;
  }
  return [...out, cur].map((s) => s.trim()).filter(Boolean);
}

export function specificity(selector: string): Spec {
  let s: Spec = [0, 0, 0];
  let i = 0;
  const src = selector.trim();
  while (i < src.length) {
    const c = src[i];
    if (c === '#') { s = add(s, [1, 0, 0]); i = skipName(src, i + 1); }
    else if (c === '.') { s = add(s, [0, 1, 0]); i = skipName(src, i + 1); }
    else if (c === '[') { s = add(s, [0, 1, 0]); i = src.indexOf(']', i) + 1 || src.length; }
    else if (c === ':') {
      const el = src[i + 1] === ':';
      const start = i + (el ? 2 : 1);
      const end = skipName(src, start);
      const name = src.slice(start, end).toLowerCase();
      let args = '';
      i = end;
      if (src[i] === '(') {
        let depth = 0, j = i;
        for (; j < src.length; j++) { if (src[j] === '(') depth++; if (src[j] === ')' && --depth === 0) break; }
        args = src.slice(i + 1, j); i = j + 1;
      }
      if (el || ['before', 'after', 'first-line', 'first-letter'].includes(name)) s = add(s, [0, 0, 1]);
      else if (name === 'where') {}
      else if (['is', 'not', 'has', 'matches'].includes(name)) s = add(s, splitTop(args).map(specificity).sort(cmp).at(-1) ?? [0, 0, 0]);
      else s = add(s, [0, 1, 0]);
    }
    else if (/[a-zA-Z]/.test(c)) { s = add(s, [0, 0, 1]); i = skipName(src, i); }
    else i++; // combinators, whitespace, *
  }
  return s;
}

function skipName(src: string, i: number) {
  while (i < src.length && /[\w-]/.test(src[i])) i++;
  return i;
}
