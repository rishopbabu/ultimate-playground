// PLAN §10.2/§16: a solution is published only if it passes the shared tests with a real toolchain.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { same } from '../src/runners/compare.ts';
import { ListNode, TreeNode, PY_PRELUDE, bindEntry, convertIn, convertOut } from '../src/runners/structures.ts';

let failed = 0;
for (const f of readdirSync('src/content/problems')) {
  const p = parse(readFileSync(`src/content/problems/${f}`, 'utf8'));
  const names: string[] = p.signature.params.map((x: { name: string }) => x.name);
  const types: string[] = p.signature.params.map((x: { type: string }) => x.type);
  for (const [lang, ext] of [['javascript', 'js'], ['python', 'py']]) {
    const file = `src/content/solutions/${lang}/${p.id}.${ext}`;
    if (!existsSync(file)) continue;
    const code = readFileSync(file, 'utf8');
    let actuals: unknown[];
    if (lang === 'javascript') {
      const fn = new Function('ListNode', 'TreeNode', `${code}\nreturn ${p.signature.name};`)(ListNode, TreeNode);
      actuals = p.tests.map((t: any) => convertOut(bindEntry(fn, types)(...names.map((n, i) => convertIn(structuredClone(t.input[n]), types[i]))), p.signature.returns));
    } else {
      const harness = `${PY_PRELUDE}\n${code}\nimport sys\ntests=json.loads(sys.stdin.read())\nprint('[' + ','.join(_dl_call(${p.signature.name}, json.dumps([t["input"][n] for n in ${JSON.stringify(names)}]), ${JSON.stringify(JSON.stringify(types))}, ${JSON.stringify(p.signature.returns)}) for t in tests) + ']')`;
      actuals = JSON.parse(execFileSync('python3', ['-c', harness], { input: JSON.stringify(p.tests) }).toString());
    }
    const bad = p.tests.filter((t: any, i: number) => !same(actuals[i], t.expected, p.compareMode));
    console.log(`${bad.length ? '✗' : '✓'} ${p.id} [${lang}] ${p.tests.length - bad.length}/${p.tests.length}`);
    failed += bad.length;
  }
}
if (failed) process.exit(1);
