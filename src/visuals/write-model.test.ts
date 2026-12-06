import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { SCENARIOS, START, diff } from './write-model';
import { COLS } from './select-model';
import { LIBRARY_SETUP } from '../runners/sql-datasets';

// Each statement runs on a fresh copy of the data in REAL SQLite; the model must give the same final table, rows changed, or error text.
const real = () => {
  const py = `import sqlite3,json,sys\nd=json.loads(sys.stdin.read())\nout=[]\nfor s in d['stmts']:\n c=sqlite3.connect(':memory:');c.execute('PRAGMA foreign_keys=ON');c.executescript(d['setup'])\n try:\n  cur=c.execute(s);ch=cur.rowcount\n  out.append({'changed':ch,'rows':[list(r) for r in c.execute('select * from books order by id')]})\n except sqlite3.Error as e:\n  out.append({'error':str(e)})\nprint(json.dumps(out))`;
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify({ setup: LIBRARY_SETUP, stmts: SCENARIOS.map((s) => s.sql) }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as ({ changed: number; rows: unknown[][] } | { error: string })[];
};

test(`the model matches real SQLite for all ${SCENARIOS.length} statements`, () => {
  const want = real();
  const got = SCENARIOS.map((s) => { const o = s.apply(START); return 'error' in o ? o : { changed: o.changed, rows: o.rows.map((r) => COLS.map((c) => r[c])) }; });
  expect(got).toEqual(want);
});
test('the dangerous statements really do touch every row', () => {
  const all = SCENARIOS.filter((s) => s.sql.includes('rating = 5.0;') || s.sql === 'DELETE FROM books;');
  expect(all.length).toBe(2);
  for (const s of all) { const o = s.apply(START); if ('error' in o) throw new Error('unexpected'); expect(o.changed).toBe(START.length); }
});
test('diff reports added, removed and modified ids', () => {
  const o = SCENARIOS[0].apply(START); if ('error' in o) throw new Error('x');
  expect(diff(START, o.rows)).toEqual({ added: [11], removed: [], modified: [] });
  const u = SCENARIOS[2].apply(START); if ('error' in u) throw new Error('x');
  expect(diff(START, u.rows).modified).toEqual([2, 3]);
});
