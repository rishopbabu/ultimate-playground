// pnpm swift:verify [--all]   Re-run every snippet and check it still produces the recorded output. Unchanged snippets are skipped (cached).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { listSnippets, runSnippet, outFile, idOf, swiftVersion, hashOf, pool } from './swift-lib.mjs';

const all = process.argv.includes('--all');
const files = listSnippets();
if (!files.length) { console.log('swift ok (no snippets yet)'); process.exit(0); }
let bad = 0;
for (const f of files) if (!existsSync(outFile(f))) { console.error(`✗ ${idOf(f)}: no recorded output. Run  pnpm swift:record`); bad++; }
const version = await swiftVersion();
if (!version) { console.log(`swift: toolchain not found, so snippets were NOT re-run (${files.length} recorded outputs are present).`); process.exit(bad ? 1 : 0); }
const cachePath = 'node_modules/.cache/swift-verify.json';
let cache = {}; try { cache = JSON.parse(readFileSync(cachePath, 'utf8')); } catch {}
const todo = files.filter((f) => existsSync(outFile(f)) && (all || cache[idOf(f)] !== hashOf(readFileSync(f, 'utf8') + readFileSync(outFile(f), 'utf8'), version)));
const results = await pool(todo, 4, async (f) => ({ f, r: await runSnippet(f) }));
for (const { f, r } of results) {
  const id = idOf(f);
  if (!r.ok) { console.error(`✗ ${id}: ${r.problem}`); bad++; continue; }
  const recorded = readFileSync(outFile(f), 'utf8').replace(/\s+$/, '');
  if (recorded !== r.out) { console.error(`✗ ${id}: recorded output is out of date.\n  recorded: ${JSON.stringify(recorded)}\n  actual:   ${JSON.stringify(r.out)}\n  (run  pnpm swift:record  if the change is intended)`); bad++; continue; }
  cache[id] = hashOf(readFileSync(f, 'utf8') + readFileSync(outFile(f), 'utf8'), version);
}
mkdirSync('node_modules/.cache', { recursive: true }); writeFileSync(cachePath, JSON.stringify(cache));
console.log(bad ? `swift: ${bad} problem(s)` : `swift ok (${files.length} snippets, Swift ${version}; ${todo.length} re-run, ${files.length - todo.length} cached)`);
process.exit(bad ? 1 : 0);
