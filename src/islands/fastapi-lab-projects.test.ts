import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { expect, test } from 'vitest';

// Every capstone with a requirements check: the starter, the reference solution and the acceptance tests are valid Python,
// the acceptance tests match the single source file, and every requirement R1..Rn has at least one check named test_rN_...
const dir = 'src/content/projects';
const labs = readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => ({ f, fm: parse(readFileSync(`${dir}/${f}`, 'utf8').split(/^---$/m)[1]) })).filter((p) => p.fm.starter && 'acceptance' in p.fm.starter);

const compiles = (src: string, topLevelAwait = false) => {
  const flags = topLevelAwait ? 'import ast,sys; compile(sys.stdin.read(),"x","exec",flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)' : 'import sys; compile(sys.stdin.read(),"x","exec")';
  const r = spawnSync('python3', ['-I', '-c', flags], { input: src, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
};

test('there is at least one project with a requirements check', () => expect(labs.length).toBeGreaterThan(0));
for (const { f, fm } of labs) {
  const base = `content/solutions/${fm.id}`;
  test(`${f}: starter app, starter tests and reference solution are valid Python`, () => {
    compiles(fm.starter.app, true); compiles(fm.starter.tests, true);
    expect(existsSync(`${base}.py`)).toBe(true); compiles(readFileSync(`${base}.py`, 'utf8'), true);
  });
  test(`${f}: the embedded acceptance tests equal the single source file`, () => {
    expect(fm.starter.acceptance.trim()).toBe(readFileSync(`${base}.acceptance.py`, 'utf8').trim());
    compiles(fm.starter.acceptance);
  });
  test(`${f}: every requirement has at least one acceptance test named after it`, () => {
    const names = [...fm.starter.acceptance.matchAll(/^(?:async )?def (test_\w+)/gm)].map((m) => m[1]);
    for (const r of fm.requirements as string[]) { const id = r.match(/^R(\d+):/)?.[1]; expect(id, r).toBeTruthy(); expect(names.some((n) => n.startsWith(`test_r${id}_`)), `no check for R${id}`).toBe(true); }
    for (const n of names) expect(n, n).toMatch(/^test_r\d+_/);
  });
  test(`${f}: the starter app is not already a solution (it defines no routes)`, () => {
    expect(fm.starter.app).not.toMatch(/@app\.(get|post|put|delete)/);
  });
  test(`${f}: the reference solution mentions every route of the contract`, () => {
    const sol = readFileSync(`${base}.py`, 'utf8');
    for (const route of ['/register', '/login', '/me', '/notes', '/notes/{note_id}']) expect(sol).toContain(route);
  });
}
