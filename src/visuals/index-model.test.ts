import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { INDEX_SETS, QUERIES } from './index-model';
import { LIBRARY_SETUP } from '../runners/sql-datasets';

// The model's plan text must equal what real SQLite prints for EXPLAIN QUERY PLAN, for every query and index combination it offers.
const jobs = INDEX_SETS.flatMap((i) => QUERIES.map((q) => ({ i: i.id, q: q.id, setup: [LIBRARY_SETUP, ...i.sql].join('\n'), sql: 'EXPLAIN QUERY PLAN ' + q.sql })));
test(`the model matches real SQLite EXPLAIN QUERY PLAN on all ${jobs.length} combinations`, () => {
  const py = `import sqlite3,json,sys\nd=json.loads(sys.stdin.read())\nout=[]\nfor j in d:\n c=sqlite3.connect(':memory:');c.executescript(j['setup'])\n out.append([r[3] for r in c.execute(j['sql'])])\nprint(json.dumps(out))`;
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify(jobs), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const real: string[][] = JSON.parse(r.stdout);
  const bad = jobs.map((j, k) => ({ idx: j.i, q: j.q, got: QUERIES.find((x) => x.id === j.q)!.plan(j.i), want: real[k] })).filter((x) => JSON.stringify(x.got) !== JSON.stringify(x.want));
  expect(bad).toEqual([]);
});
test('every explanation is present', () => { for (const q of QUERIES) for (const i of INDEX_SETS) expect(q.why(i.id).length).toBeGreaterThan(10); });
