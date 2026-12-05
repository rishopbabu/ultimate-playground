import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { AGGS, HAVINGS, KEYS, SALES, run, toSql, type GQuery } from './group-model';
import { SALES_SETUP } from '../runners/sql-datasets';

const sqlite = (queries: string[]) => {
  const py = `import sqlite3,json,sys\nd=json.loads(sys.stdin.read())\nc=sqlite3.connect(':memory:');c.executescript(d['setup'])\nprint(json.dumps([[list(r) for r in c.execute(q)] for q in d['queries']]))`;
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify({ setup: SALES_SETUP, queries }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as (string | number | null)[][][];
};

test('the model data is exactly the lesson data set', () => {
  const rows = sqlite(['select * from sales order by id'])[0];
  expect(rows).toEqual(SALES.map((s) => [s.id, s.region, s.product, s.units, s.unit_price, s.discount]));
});

const queries: GQuery[] = [];
for (const key of KEYS) for (const agg of AGGS) for (const having of HAVINGS) { if (key === 'none' && having.id !== 'none') continue; queries.push({ key, agg: agg.id, having: having.id }); }
const round = (v: unknown) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v);

test(`the model matches real SQLite on all ${queries.length} group/aggregate/having combinations`, () => {
  const real = sqlite(queries.map((q) => toSql(q).replace(/;$/, '')));
  const bad = queries.map((q, i) => {
    const got = run(q).groups.map((g) => (q.key === 'none' ? [round(g.value)] : [g.key, round(g.value)]));
    return { sql: toSql(q), got, want: real[i].map((r) => r.map(round)) };
  }).filter((x) => JSON.stringify(x.got) !== JSON.stringify(x.want));
  expect(bad).toEqual([]);
});
test('NULLs: COUNT(*) counts rows, COUNT(discount) and AVG(discount) skip NULL', () => {
  expect(run({ key: 'none', agg: 'count', having: 'none' }).groups[0].value).toBe(12);
  expect(run({ key: 'none', agg: 'count_disc', having: 'none' }).groups[0].value).toBe(5);
  expect(round(run({ key: 'none', agg: 'avg_disc', having: 'none' }).groups[0].value)).toBe(0.12);
});
test('HAVING drops whole groups', () => {
  expect(run({ key: 'region', agg: 'count', having: 'count3' }).dropped).toEqual(['West']);
});
