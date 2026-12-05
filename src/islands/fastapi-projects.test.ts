import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { expect, test } from 'vitest';

// Every FastAPI capstone must ship a starter that is valid Python and defines app, so learners never begin from broken code.
const dir = 'src/content/projects';
const apiProjects = readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => ({ f, fm: parse(readFileSync(`${dir}/${f}`, 'utf8').split(/^---$/m)[1]) })).filter((p) => p.fm.starter && 'py' in p.fm.starter);

test('there is at least one FastAPI capstone', () => expect(apiProjects.length).toBeGreaterThan(0));
for (const { f, fm } of apiProjects) {
  test(`${f}: starter is valid Python and defines app`, () => {
    execFileSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: fm.starter.py });
    expect(fm.starter.py).toMatch(/app\s*=\s*FastAPI\(/);
  });
  test(`${f}: has a reference solution that is valid Python and defines app`, () => {
    const sol = readFileSync(`content/solutions/${fm.id}.py`, 'utf8');
    execFileSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: sol });
    expect(sol).toMatch(/app\s*=\s*FastAPI\(/);
  });
  test(`${f}: presets start with a valid method and a leading slash`, () => {
    for (const p of fm.starter.presets) { expect(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).toContain(p.method); expect(p.path.startsWith('/')).toBe(true); }
  });
}
