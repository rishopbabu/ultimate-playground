import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { BOOKS, COLS, WHERES, run, toSql, type Col, type Query } from './select-model';
import { LIBRARY_SETUP } from '../runners/sql-datasets';

test('the model data is exactly the lesson data set', () => {
  const py = `import sqlite3,json,sys\nc=sqlite3.connect(':memory:');c.executescript(sys.stdin.read());print(json.dumps([list(r) for r in c.execute('select * from books order by id')]))`;
  const r = spawnSync('python3', ['-I', '-c', py], { input: LIBRARY_SETUP, encoding: 'utf8' });
  expect(JSON.parse(r.stdout)).toEqual(BOOKS.map((b) => COLS.map((c) => b[c])));
});

// Every combination of filter, sort and limit must give the same rows, in the same order, as real SQLite.
const orders: (Col | '')[] = ['', 'title', 'year', 'pages', 'rating', 'author'];
const queries: Query[] = [];
for (const w of WHERES) for (const o of orders) for (const dir of ['ASC', 'DESC'] as const) for (const limit of [0, 3]) {
  if (!o && dir === 'DESC') continue;
  queries.push({ cols: COLS, where: w.id, orderBy: o, dir, limit });
}
test(`the model matches real SQLite on all ${queries.length} filter/sort/limit combinations`, () => {
  const py = `import sqlite3,json,sys\nd=json.loads(sys.stdin.read())\nc=sqlite3.connect(':memory:');c.executescript(d['setup'])\nprint(json.dumps([[r[0] for r in c.execute(q)] for q in d['queries']]))`;
  const sqls = queries.map((q) => toSql(q).replace('SELECT *', 'SELECT id').replace(/;$/, ''));
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify({ setup: LIBRARY_SETUP, queries: sqls }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const real: number[][] = JSON.parse(r.stdout);
  const bad = queries.map((q, i) => ({ sql: sqls[i], got: run(q).ids, want: real[i] })).filter((x) => JSON.stringify(x.got) !== JSON.stringify(x.want));
  expect(bad).toEqual([]);
});
test('NULL is skipped by comparisons: rating < 4 does not keep the unrated books', () => {
  const r = run({ cols: COLS, where: 'low', orderBy: '', dir: 'ASC', limit: 0 });
  expect(r.ids).toEqual([2, 4, 7]);
});
