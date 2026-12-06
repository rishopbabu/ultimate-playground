import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { expect, test } from 'vitest';
import { PY_SQL } from '../runners/sql-shim';
import { REPORTS_SETUP } from '../runners/sql-datasets';

// Every SQL capstone: the setup script runs, and its reference solution (content/solutions/<id>.sql) produces exactly the expected results on REAL SQLite.
const dir = 'src/content/projects';
const sqlProjects = readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => ({ f, fm: parse(readFileSync(`${dir}/${f}`, 'utf8').split(/^---$/m)[1]) })).filter((p) => p.fm.starter && 'sql' in p.fm.starter);

const run = (setup: string, sql: string) => {
  const script = `${PY_SQL}\nimport sys\nd = json.loads(sys.stdin.read())\nprint(_dl_sql(d["setup"], d["sql"]))`;
  const r = spawnSync('python3', ['-I', '-c', script], { input: JSON.stringify({ setup, sql }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as { results: { columns: string[]; rows: unknown[][] }[]; error: { message: string } | null };
};

test('there is at least one SQL capstone', () => expect(sqlProjects.length).toBeGreaterThan(0));
for (const { f, fm } of sqlProjects) {
  test(`${f}: the setup script runs and its tables are listed`, () => {
    const r = run(fm.starter.setup, "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;");
    expect(r.error).toBeNull();
    expect(r.results[0].rows.length).toBeGreaterThan(0);
  });
  test(`${f}: the starter is not already a solution (it contains only comments)`, () => {
    const code = fm.starter.sql.split('\n').filter((l: string) => l.trim() && !l.trim().startsWith('--'));
    expect(code).toEqual([]);
  });
  test(`${f}: presets run without errors`, () => {
    for (const p of fm.starter.presets) expect(run(fm.starter.setup, p.sql).error).toBeNull();
  });
  test(`${f}: the reference solution matches the expected results on real SQLite`, () => {
    const base = `content/solutions/${fm.id}`;
    expect(existsSync(`${base}.sql`)).toBe(true);
    const expected = JSON.parse(readFileSync(`${base}.expected.json`, 'utf8')) as Record<string, unknown[][][]>;
    const blocks = readFileSync(`${base}.sql`, 'utf8').split(/^-- (Q\d+)\n/m).slice(1);
    const got: Record<string, unknown> = {};
    for (let i = 0; i < blocks.length; i += 2) {
      const r = run(fm.starter.setup, blocks[i + 1]);
      expect(r.error, blocks[i]).toBeNull();
      const tables = r.results.filter((x) => x.columns.length).map((x) => x.rows);
      got[blocks[i]] = blocks[i] === 'Q9' ? tables.map((t) => t.map((row) => [row[3]])) : tables; // plan node numbers differ between SQLite versions: compare the plan text only
    }
    expect(got).toEqual(expected);
  });
}
test('the project setup is exactly the shared dataset', () => {
  const p = sqlProjects.find((x) => x.fm.id === 'sql-library-reports')!;
  expect(p.fm.starter.setup.trim()).toBe(REPORTS_SETUP.trim());
});
