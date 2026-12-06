import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { SCENARIOS, START, simulate } from './transaction-model';
import { BANK_SETUP } from '../runners/sql-datasets';

// REAL SQLite: one writer connection ("you") and one separate reader connection ("others") on the same file; a crash closes the writer WITHOUT committing.
const py = `
import sqlite3, json, sys, tempfile, os
d = json.loads(sys.stdin.read())
def read(c):
    return {n: b for n, b in c.execute("select name, balance from accounts order by id")}
out = []
for sc in d['scenarios']:
    path = os.path.join(tempfile.mkdtemp(), 'bank.db')
    setup = sqlite3.connect(path, isolation_level=None); setup.executescript(d['setup']); setup.close()
    you = sqlite3.connect(path, isolation_level=None)   # autocommit: BEGIN/COMMIT are explicit
    others = sqlite3.connect(path, isolation_level=None)
    views = [{'you': read(you), 'others': read(others)}]
    for st in sc['steps']:
        if 'crash' in st:
            you.close(); you = None
        else:
            if you is None: you = sqlite3.connect(path, isolation_level=None)
            you.execute(st['sql'])
        views.append({'you': read(you) if you else None, 'others': read(others)})
    out.append(views)
print(json.dumps(out))
`;
test('the model equals real SQLite for all scenarios, step by step', () => {
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify({ setup: BANK_SETUP, scenarios: SCENARIOS }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const real = JSON.parse(r.stdout) as { you: unknown; others: unknown }[][];
  const got = SCENARIOS.map((s) => simulate(s).map((v) => ({ you: v.you, others: v.others })));
  expect(got).toEqual(real);
});
test('the lesson claims: money vanishes only without a transaction', () => {
  const total = (b: { Ana: number; Ben: number }) => b.Ana + b.Ben;
  for (const s of SCENARIOS) {
    const last = simulate(s).at(-1)!;
    expect(total(last.others)).toBe(s.id === 'crash-no-txn' ? 50 + 20 : 120);
  }
  expect(START.Ana + START.Ben).toBe(120);
});
test('a failing statement inside a transaction undoes only that statement; the transaction stays open', () => {
  const script = `import sqlite3,sys\nc=sqlite3.connect(':memory:',isolation_level=None);c.executescript(sys.stdin.read())\nc.execute('BEGIN');c.execute("UPDATE accounts SET balance=balance+50 WHERE name='Ben'")\ntry: c.execute("UPDATE accounts SET balance=balance-500 WHERE name='Ana'")\nexcept sqlite3.Error as e: err=str(e)\nopen_=c.in_transaction;mid=[r[0] for r in c.execute("select balance from accounts order by id")];c.execute('ROLLBACK')\nend=[r[0] for r in c.execute("select balance from accounts order by id")]\nprint(err,open_,mid,end)`;
  const r = spawnSync('python3', ['-I', '-c', script], { input: BANK_SETUP, encoding: 'utf8' });
  expect(r.stdout.trim()).toBe('CHECK constraint failed: balance >= 0 True [100, 70] [100, 20]');
});
