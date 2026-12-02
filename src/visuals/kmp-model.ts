// KMP string search: the failure (prefix) table and a step-by-step trace, plus a naive search to compare comparison counts.

/** lps[i] = length of the longest proper prefix of pattern[0..i] that is also its suffix. */
export function lps(p: string): number[] {
  const t = new Array(p.length).fill(0);
  for (let i = 1, k = 0; i < p.length; i++) {
    while (k > 0 && p[i] !== p[k]) k = t[k - 1];
    if (p[i] === p[k]) k++;
    t[i] = k;
  }
  return t;
}

export interface Step { i: number; j: number; match: boolean | null; found: number[]; note: string; comparisons: number }
/** Text index i, pattern index j. On a mismatch j falls back via the table, i never moves backwards. */
export function search(text: string, p: string): Step[] {
  const out: Step[] = [];
  if (!p) return out;
  const t = lps(p);
  const found: number[] = [];
  let j = 0, comparisons = 0;
  for (let i = 0; i < text.length; ) {
    comparisons++;
    if (text[i] === p[j]) {
      out.push({ i, j, match: true, found: [...found], comparisons, note: `text[${i}] "${text[i]}" = pattern[${j}] "${p[j]}": match, move both on.` });
      i++; j++;
      if (j === p.length) { found.push(i - j); out.push({ i: i - 1, j: j - 1, match: true, found: [...found], comparisons, note: `Whole pattern matched, starting at index ${i - j}. Fall back to j = ${t[j - 1]} and keep going.` }); j = t[j - 1]; }
    } else if (j > 0) {
      out.push({ i, j, match: false, found: [...found], comparisons, note: `text[${i}] "${text[i]}" ≠ pattern[${j}] "${p[j]}": the table says j falls back to ${t[j - 1]}. The text index stays at ${i}.` });
      j = t[j - 1];
    } else {
      out.push({ i, j, match: false, found: [...found], comparisons, note: `text[${i}] "${text[i]}" ≠ pattern[0] "${p[0]}": nothing to reuse, move the text on.` });
      i++;
    }
  }
  return out;
}
export function naive(text: string, p: string): { found: number[]; comparisons: number } {
  const found: number[] = []; let comparisons = 0;
  for (let s = 0; s + p.length <= text.length; s++) {
    let k = 0;
    while (k < p.length) { comparisons++; if (text[s + k] !== p[k]) break; k++; }
    if (k === p.length) found.push(s);
  }
  return { found, comparisons };
}
