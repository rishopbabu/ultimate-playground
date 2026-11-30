// PLAN §10.2/§16: a solution is published only if it passes the shared tests with a real toolchain.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { same } from '../src/runners/compare.ts';

let failed = 0;
for (const f of readdirSync('src/content/problems')) {
  const p = parse(readFileSync(`src/content/problems/${f}`, 'utf8'));
  const names: string[] = p.signature.params.map((x: { name: string }) => x.name);
  for (const [lang, ext] of [['javascript', 'js'], ['python', 'py']]) {
    const file = `src/content/solutions/${lang}/${p.id}.${ext}`;
    if (!existsSync(file)) continue;
    const code = readFileSync(file, 'utf8');
    let actuals: unknown[];
    if (lang === 'javascript') {
      const fn = new Function(`${code}\nreturn ${p.signature.name};`)();
      actuals = p.tests.map((t: any) => fn(...names.map((n) => t.input[n])));
    } else {
      const harness = `${code}\nimport json,sys\ntests=json.loads(sys.stdin.read())\nprint(json.dumps([${p.signature.name}(*[t["input"][n] for n in ${JSON.stringify(names)}]) for t in tests]))`;
      actuals = JSON.parse(execFileSync('python3', ['-c', harness], { input: JSON.stringify(p.tests) }).toString());
    }
    const bad = p.tests.filter((t: any, i: number) => !same(actuals[i], t.expected, p.compareMode));
    console.log(`${bad.length ? '✗' : '✓'} ${p.id} [${lang}] ${p.tests.length - bad.length}/${p.tests.length}`);
    failed += bad.length;
  }
}
if (failed) process.exit(1);
