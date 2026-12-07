// pnpm swift:record [name-filter]   Compile and run every snippet with the real Swift toolchain and write <name>.out next to it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { listSnippets, runSnippet, outFile, idOf, swiftVersion, pool, SNIPPET_DIR } from './swift-lib.mjs';

const filter = process.argv[2];
const version = await swiftVersion();
if (!version) { console.error('swiftc was not found: install Xcode or the Command Line Tools, then try again.'); process.exit(1); }
const files = listSnippets().filter((f) => !filter || f.includes(filter));
let failed = 0, changed = 0;
const results = await pool(files, 4, async (f) => ({ f, r: await runSnippet(f) }));
for (const { f, r } of results) {
  if (!r.ok) { failed++; console.error(`✗ ${idOf(f)}: ${r.problem}`); continue; }
  const path = outFile(f); const next = r.out + '\n';
  let prev = null; try { prev = readFileSync(path, 'utf8'); } catch {}
  if (prev !== next) { writeFileSync(path, next); changed++; console.log(`${prev === null ? '+ recorded' : '~ updated '} ${idOf(f)}`); }
}
mkdirSync(SNIPPET_DIR, { recursive: true });
writeFileSync(`${SNIPPET_DIR}/_swift-version.json`, JSON.stringify({ swift: version }, null, 2) + '\n');
console.log(`${files.length} snippet(s) with Swift ${version}: ${changed} written, ${failed} failed.`);
process.exit(failed ? 1 : 0);
