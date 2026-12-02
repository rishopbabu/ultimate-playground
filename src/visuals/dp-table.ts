// Dynamic-programming tables built cell by cell, with the cells each answer depends on.
export type Problem = 'edit-distance' | 'unique-paths';
export type Cell = [number, number];

export function editTable(a: string, b: string): number[][] {
  const t = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j - 1], t[i - 1][j], t[i][j - 1]);
  return t;
}
export function pathsTable(m: number, n: number): number[][] {
  const t = Array.from({ length: m }, () => new Array<number>(n).fill(1));
  for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) t[i][j] = t[i - 1][j] + t[i][j - 1];
  return t;
}

/** Cells to fill, in order, and what each one is computed from. */
export function plan(problem: Problem, a: string, b: string, m: number, n: number): { cell: Cell; deps: Cell[]; why: string; value: number }[] {
  const out: { cell: Cell; deps: Cell[]; why: string; value: number }[] = [];
  if (problem === 'edit-distance') {
    const t = editTable(a, b);
    for (let i = 0; i <= a.length; i++) for (let j = 0; j <= b.length; j++) {
      let deps: Cell[] = [], why: string;
      if (i === 0) why = `Turning "" into the first ${j} letter(s) of "${b}" takes ${j} insertion(s).`;
      else if (j === 0) why = `Turning the first ${i} letter(s) of "${a}" into "" takes ${i} deletion(s).`;
      else if (a[i - 1] === b[j - 1]) { deps = [[i - 1, j - 1]]; why = `"${a[i - 1]}" matches "${b[j - 1]}", so copy the diagonal: no new edit.`; }
      else { deps = [[i - 1, j - 1], [i - 1, j], [i, j - 1]]; why = `"${a[i - 1]}" ≠ "${b[j - 1]}": 1 + the smallest of replace (diagonal), delete (above), insert (left).`; }
      out.push({ cell: [i, j], deps, why, value: t[i][j] });
    }
  } else {
    const t = pathsTable(m, n);
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const deps: Cell[] = [...(i > 0 ? [[i - 1, j] as Cell] : []), ...(j > 0 ? [[i, j - 1] as Cell] : [])];
      out.push({ cell: [i, j], deps, value: t[i][j], why: deps.length === 2 ? `Arrive from above (${t[i - 1][j]}) or from the left (${t[i][j - 1]}): ${t[i][j]} paths.` : 'Edge cells have only one way to arrive: 1 path.' });
    }
  }
  return out;
}
