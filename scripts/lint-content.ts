// PLAN §7/§13.3 lesson linter. Applies to every lesson that isn't `status: draft`.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const REQUIRED = ['What is it?', 'Why do we need it?', 'How does it work?', 'See it', 'Real-world examples', 'Play with it', 'Try it', 'Common mistakes', 'Interview angle', 'Recap', 'Quiz'];
const visualIds = new Set([...readFileSync('src/visuals/manifest.ts', 'utf8').matchAll(/id: '([a-z0-9-]+)'/g)].map((m) => m[1]));
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const lessons = walk('src/content/lessons').filter((f) => f.endsWith('.mdx')).map((f) => {
  const [, fm, body] = readFileSync(f, 'utf8').split(/^---$/m);
  return { f, fm: parse(fm), body };
});
const ids = new Set(lessons.map((l) => l.fm.id));
const errors: string[] = [];

for (const { f, fm, body } of lessons) {
  if (fm.status === 'draft') continue;
  const err = (m: string) => errors.push(`${f}: ${m}`);
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  for (const h of REQUIRED) if (!headings.includes(h)) err(`missing section "## ${h}"`);
  if (headings.join('|') !== REQUIRED.filter((h) => headings.includes(h)).join('|')) err('sections out of order');
  const examples = body.split(/^## Real-world examples$/m)[1]?.split(/^## /m)[0] ?? '';
  if ((examples.match(/^- /gm) ?? []).length < 3) err('Real-world examples needs ≥3 list items');
  if (!fm.visualExemption && (!fm.visuals?.length || !fm.playables?.length)) err('needs ≥1 visual and ≥1 playable (or visualExemption)');
  for (const v of [...(fm.visuals ?? []), ...(fm.playables ?? [])]) if (!visualIds.has(v)) err(`unknown visual "${v}"`);
  for (const p of fm.prerequisites ?? []) if (!ids.has(p)) err(`unknown prerequisite "${p}"`);
  if (fm.track === 'ios-swift') { // ADR-0005: every Swift example must be a verified snippet
    if (/^```swift/m.test(body)) err('contains a ```swift code fence: use <SwiftRun id="..." /> so the code is compiled and verified');
    for (const m of body.matchAll(/<SwiftRun\s+id="([^"]+)"/g)) if (!existsSync(`src/swift/${m[1]}.swift`) || !existsSync(`src/swift/${m[1]}.out`)) err(`SwiftRun id "${m[1]}" has no .swift/.out file in src/swift`);
  }
  const quiz = `src/content/quizzes/${fm.id}.yaml`;
  if (!existsSync(quiz)) err(`missing quiz ${quiz}`);
  else if ((parse(readFileSync(quiz, 'utf8')).questions?.length ?? 0) < 5) err('quiz needs ≥5 questions');
  const colourLine = body.split('\n').find((l) => /#[0-9a-f]{3,8}\b(?![\w-])|\brgba?\(/i.test(l) && !/design-ok/.test(l));
  if (colourLine) err(`hard-coded colour; use tokens (or mark a teaching example with design-ok): ${colourLine.trim().slice(0, 60)}`);
}
// Capstone projects: prerequisites must be real lessons.
for (const f of readdirSync('src/content/projects').filter((x) => x.endsWith('.mdx'))) {
  const fm = parse(readFileSync(join('src/content/projects', f), 'utf8').split(/^---$/m)[1]);
  for (const p of fm.prerequisites ?? []) if (!ids.has(p)) errors.push(`src/content/projects/${f}: unknown prerequisite "${p}"`);
  if ((fm.requirements?.length ?? 0) < 5) errors.push(`src/content/projects/${f}: needs ≥5 requirements`);
}
// Level exams: every listed problem must exist and belong to the exam's level or below.
const exams = (await import('../src/core/exams.ts')).EXAMS;
const problemLevel = new Map(readdirSync('src/content/problems').map((f) => { const y = parse(readFileSync(join('src/content/problems', f), 'utf8')); return [y.id, y.level as string]; }));
for (const [level, e] of Object.entries(exams)) {
  if (e.problems.length !== 3) errors.push(`exam ${level}: needs exactly 3 problems`);
  for (const id of e.problems) { const l = problemLevel.get(id); if (!l) errors.push(`exam ${level}: unknown problem "${id}"`); else if (l > level) errors.push(`exam ${level}: problem "${id}" is harder (${l})`); }
  if (lessons.filter((l) => l.fm.track === 'dsa' && l.fm.level === level && l.fm.status !== 'draft').length < 3) errors.push(`exam ${level}: needs ≥3 lessons at that level`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`content ok (${lessons.filter((l) => l.fm.status !== 'draft').length} lessons linted)`);
