import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { PY_SQL, ROW_LIMIT } from './sql-shim';
import { LIBRARY_SETUP } from './sql-datasets';

// Runs the shim with REAL Python's sqlite3 (the browser uses the same module inside Pyodide).
const run = (setup: string, sql: string) => {
  const script = `${PY_SQL}\nimport sys\nd = json.loads(sys.stdin.read())\nprint(_dl_sql(d["setup"], d["sql"]))`;
  const r = spawnSync('python3', ['-I', '-c', script], { input: JSON.stringify({ setup, sql }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};

test('a SELECT returns columns and rows', () => {
  const r = run(LIBRARY_SETUP, 'SELECT title, year FROM books WHERE author = \'Jane Austen\' ORDER BY year;');
  expect(r.error).toBeNull();
  expect(r.results[0].columns).toEqual(['title', 'year']);
  expect(r.results[0].rows).toEqual([['Emma', 1815], ['Persuasion', 1817]]);
});
test('NULL comes back as null and is skipped by comparisons', () => {
  const r = run(LIBRARY_SETUP, 'SELECT title FROM books WHERE rating IS NULL ORDER BY id; SELECT COUNT(*) FROM books WHERE rating < 4;');
  expect(r.results[0].rows).toEqual([['Beloved'], ['Gilead']]);
  expect(r.results[1].rows).toEqual([[3]]);
});
test('several statements run in order and every result is returned', () => {
  const r = run(LIBRARY_SETUP, 'SELECT 1;\nSELECT 2;');
  expect(r.results.map((x: any) => x.rows[0][0])).toEqual([1, 2]);
});
test('a mistake gives the real SQLite message and stops, keeping earlier results', () => {
  const r = run(LIBRARY_SETUP, 'SELECT 1; SELECT nope FROM books; SELECT 3;');
  expect(r.results).toHaveLength(1);
  expect(r.error).toMatchObject({ type: 'OperationalError', message: 'no such column: nope' });
});
test('every run starts from fresh data: a DELETE never leaks into the next run', () => {
  const a = run(LIBRARY_SETUP, 'DELETE FROM books; SELECT COUNT(*) FROM books;');
  expect(a.results[1].rows).toEqual([[0]]);
  const b = run(LIBRARY_SETUP, 'SELECT COUNT(*) FROM books;');
  expect(b.results[0].rows).toEqual([[10]]);
});
test('long results are cut at the row limit and flagged', () => {
  const r = run('', `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < ${ROW_LIMIT + 50}) SELECT x FROM n;`);
  expect(r.results[0].rows).toHaveLength(ROW_LIMIT);
  expect(r.results[0].truncated).toBe(true);
});
test('a trailing comment is not run as a statement', () => {
  const r = run(LIBRARY_SETUP, 'SELECT 1;\n-- the end');
  expect(r.results).toHaveLength(1);
});
