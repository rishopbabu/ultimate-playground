import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { CUSTOMERS, FILTERS, JOINS, MODES, ORDERS, run, toSql, type JQuery } from './join-model';
import { SHOP_SETUP } from '../runners/sql-datasets';

const sqlite = (queries: string[]) => {
  const py = `import sqlite3,json,sys\nd=json.loads(sys.stdin.read())\nc=sqlite3.connect(':memory:');c.executescript(d['setup'])\nprint(json.dumps([[list(r) for r in c.execute(q)] for q in d['queries']]))`;
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify({ setup: SHOP_SETUP, queries }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as unknown[][][];
};

test('the model data is exactly the lesson data set', () => {
  const [c, o] = sqlite(['select * from customers order by id', 'select * from orders order by id']);
  expect(c).toEqual(CUSTOMERS.map((x) => [x.id, x.name, x.city]));
  expect(o).toEqual(ORDERS.map((x) => [x.id, x.customer_id, x.item, x.amount]));
});
const queries: JQuery[] = [];
for (const join of JOINS) for (const filter of FILTERS) for (const mode of MODES) queries.push({ join, filter, mode });
test(`the model matches real SQLite on all ${queries.length} join/filter/mode combinations`, () => {
  const real = sqlite(queries.map((q) => toSql(q).replace(/;$/, '')));
  const bad = queries.map((q, i) => ({ sql: toSql(q), got: run(q).rows, want: real[i] })).filter((x) => JSON.stringify(x.got) !== JSON.stringify(x.want));
  expect(bad).toEqual([]);
});
test('the lesson numbers: INNER 7 rows, LEFT 8 rows, and COUNT(*) gives Eli 1 while COUNT(o.id) gives 0', () => {
  expect(run({ join: 'INNER', filter: 'none', mode: 'rows' }).rows).toHaveLength(7);
  expect(run({ join: 'LEFT', filter: 'none', mode: 'rows' }).rows).toHaveLength(8);
  expect(run({ join: 'LEFT', filter: 'none', mode: 'count_star' }).rows.at(-1)).toEqual(['Eli', 1]);
  expect(run({ join: 'LEFT', filter: 'none', mode: 'count_o' }).rows.at(-1)).toEqual(['Eli', 0]);
});
test('a filter in WHERE turns a LEFT JOIN into an INNER JOIN; in ON it keeps unmatched customers', () => {
  expect(run({ join: 'LEFT', filter: 'where', mode: 'rows' }).rows.some((r) => r[0] === 'Eli')).toBe(false);
  expect(run({ join: 'LEFT', filter: 'on', mode: 'rows' }).rows.some((r) => r[0] === 'Eli')).toBe(true);
});
