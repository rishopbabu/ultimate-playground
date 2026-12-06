import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { CASES, SAFE_SQL, UNSAFE_TEMPLATE } from './injection-model';
import { MEMBERS_SETUP } from '../runners/sql-datasets';

// Re-run every case on REAL SQLite (fresh data each time) and compare with the stored expectations.
const py = `import sqlite3,json,sys
d=json.loads(sys.stdin.read()); out=[]
def run(c,sql,params=()):
    try: return {'rows':[list(r) for r in c.execute(sql,params)]}
    except Exception as e: return {'error':type(e).__name__+': '+str(e)}
for case in d['cases']:
    c=sqlite3.connect(':memory:'); c.executescript(d['setup'])
    u=run(c,case['unsafe_sql'])
    s=run(c,case['safe_sql'],(case['input'],))
    left=c.execute('select count(*) from members').fetchone()[0]
    out.append({'unsafe':u,'safe':s,'left':left})
print(json.dumps(out))`;
test(`all ${CASES.length} cases behave on real SQLite exactly as the model says, and no table is ever lost`, () => {
  const input = { setup: MEMBERS_SETUP, cases: CASES.map((c) => ({ input: c.input, unsafe_sql: UNSAFE_TEMPLATE(c.input), safe_sql: SAFE_SQL })) };
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify(input), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const real = JSON.parse(r.stdout) as { unsafe: unknown; safe: unknown; left: number }[];
  expect(real.map((x) => ({ unsafe: x.unsafe, safe: x.safe }))).toEqual(CASES.map((c) => ({ unsafe: c.unsafe, safe: c.safe })));
  expect(real.every((x) => x.left === 4)).toBe(true);
});
test('a parameterised query never returns more than an exact name match', () => {
  for (const c of CASES) { const s = c.safe; if ('rows' in s) expect(s.rows.length).toBeLessThanOrEqual(1); }
});
