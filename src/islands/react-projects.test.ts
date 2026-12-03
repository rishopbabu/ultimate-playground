import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { compile, reactDocument } from './react-sandbox';

// Every React capstone must ship a starter that compiles and defines App, so learners never begin from broken code.
const dir = 'src/content/projects';
const reactProjects = readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => ({ f, fm: parse(readFileSync(`${dir}/${f}`, 'utf8').split(/^---$/m)[1]) })).filter((p) => p.fm.starter && 'jsx' in p.fm.starter);

test('there is at least one React project', () => { expect(reactProjects.length).toBeGreaterThan(0); });
for (const { f, fm } of reactProjects) {
  test(`${f}: starter compiles, defines App and exports nothing odd`, () => {
    const out = compile(fm.starter.jsx);
    expect('js' in out).toBe(true);
    expect(fm.starter.jsx).toMatch(/function App\s*\(/);
    expect('html' in reactDocument(fm.starter.jsx, fm.starter.css ?? '', 'export const x = 1;')).toBe(true);
  });
}
