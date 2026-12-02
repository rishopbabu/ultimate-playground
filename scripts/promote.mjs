// Promotes reviewed content from `status: preview` to `status: stable`.
//   pnpm promote                       promotes every item ticked [x] in content/REVIEW.md
//   pnpm promote lesson:dsa-greedy     promotes specific items (kind:id), kinds: lesson | problem | project
//   pnpm promote --dry ...             shows what would change without writing
// Only the `status:` line in the frontmatter changes. Anything not currently `preview` is left alone and reported.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
let targets = args.filter((a) => !a.startsWith('--'));
if (!targets.length) {
  if (!existsSync('content/REVIEW.md')) { console.error('No targets given and content/REVIEW.md does not exist. Run `pnpm review` first.'); process.exit(1); }
  targets = [...readFileSync('content/REVIEW.md', 'utf8').matchAll(/^- \[x\] .*<!-- (lesson|problem|project):([a-z0-9-]+) -->/gim)].map((m) => `${m[1]}:${m[2]}`);
  if (!targets.length) { console.log('Nothing ticked [x] in content/REVIEW.md.'); process.exit(0); }
}
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = {
  lesson: walk('src/content/lessons').filter((f) => f.endsWith('.mdx')),
  problem: walk('src/content/problems').filter((f) => f.endsWith('.yaml')),
  project: walk('src/content/projects').filter((f) => f.endsWith('.mdx')),
};
const idOf = (text) => text.match(/^id:\s*(\S+)/m)?.[1];
let changed = 0, failed = 0;
for (const t of new Set(targets)) {
  const [kind, id] = t.split(':');
  const file = files[kind]?.find((f) => idOf(readFileSync(f, 'utf8')) === id);
  if (!file) { console.error(`✗ ${t}: not found`); failed++; continue; }
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^status:\s*(\S+)\s*$/m);
  if (!m) { console.error(`✗ ${t}: no status line`); failed++; continue; }
  if (m[1] !== 'preview') { console.log(`- ${t}: already ${m[1]}, left alone`); continue; }
  if (!dry) writeFileSync(file, text.replace(/^status:\s*preview\s*$/m, 'status: stable'));
  console.log(`${dry ? '(dry) ' : ''}✓ ${t} → stable`);
  changed++;
}
console.log(`${dry ? 'Would promote' : 'Promoted'} ${changed} item(s)${failed ? `, ${failed} failed` : ''}.`);
if (failed) process.exit(1);
if (!dry && changed) console.log('Next: run `pnpm review` to refresh the checklist, then `pnpm check`.');
