// Static accessibility lint over the built site (run `pnpm build` first). Catches structural WCAG failures that need no browser:
// language, title, one h1, heading order, image alt, names for links/buttons/inputs, duplicate ids, landmarks.
// It does not replace manual keyboard/screen-reader testing or colour-contrast checks (those run in `pnpm design`).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { Window } from 'happy-dom';

if (!existsSync('dist')) { console.error('dist/ not found: run pnpm build first'); process.exit(1); }
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'pagefind' ? [] : walk(join(d, e.name))) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const files = walk('dist');
const problems = [];
const text = (el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim();
const named = (el) => text(el) || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || el.querySelector('img[alt]:not([alt=""])');

for (const file of files) {
  const win = new Window({ settings: { disableJavaScriptEvaluation: true, disableCSSFileLoading: true } });
  const doc = win.document;
  doc.write(readFileSync(file, 'utf8'));
  const bad = (m) => problems.push(`${file.replace(/^dist/, '')}: ${m}`);
  const root = doc.documentElement;
  if (file.endsWith('404.html') && !root.getAttribute('lang')) bad('missing <html lang>');
  else if (!root.getAttribute('lang')) bad('missing <html lang>');
  if (!text(doc.querySelector('title') ?? { textContent: '' })) bad('missing <title>');
  if (!doc.querySelector('main')) bad('no <main> landmark');
  const h1s = doc.querySelectorAll('h1');
  if (h1s.length !== 1) bad(`expected exactly one <h1>, found ${h1s.length}`);
  let prev = 0;
  for (const h of doc.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    const level = +h.tagName[1];
    if (prev && level > prev + 1) bad(`heading level jumps h${prev} → h${level} ("${text(h).slice(0, 40)}")`);
    prev = level;
  }
  for (const img of doc.querySelectorAll('img')) if (!img.hasAttribute('alt')) bad(`<img src="${(img.getAttribute('src') ?? '').slice(0, 40)}"> has no alt`);
  for (const a of doc.querySelectorAll('a[href]')) if (!named(a)) bad(`link to ${a.getAttribute('href')} has no accessible name`);
  for (const b of doc.querySelectorAll('button')) if (!named(b)) bad('button has no accessible name');
  for (const i of doc.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea')) {
    const id = i.getAttribute('id');
    const labelled = i.getAttribute('aria-label') || i.getAttribute('aria-labelledby') || i.getAttribute('title') || (id && doc.querySelector(`label[for="${id}"]`)) || i.closest('label');
    if (!labelled) bad(`<${i.tagName.toLowerCase()}${i.getAttribute('type') ? ` type=${i.getAttribute('type')}` : ''}> has no label`);
  }
  for (const svg of doc.querySelectorAll('svg[role=img]')) if (!svg.getAttribute('aria-label') && !svg.querySelector('title')) bad('svg role=img has no name');
  const seen = new Set();
  for (const el of doc.querySelectorAll('[id]')) { const id = el.getAttribute('id'); if (seen.has(id)) bad(`duplicate id "${id}"`); seen.add(id); }
  await win.happyDOM.close();
}
const unique = [...new Set(problems)];
if (unique.length) { console.error(`${unique.length} accessibility problem(s) in ${files.length} pages:\n` + unique.slice(0, 60).join('\n') + (unique.length > 60 ? `\n… and ${unique.length - 60} more` : '')); process.exit(1); }
console.log(`a11y ok (${files.length} pages)`);
