// PLAN §17.1 contract 1: a locked ID/URL may never vanish without a redirect.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const lock = JSON.parse(readFileSync('content/ids.lock.json', 'utf8'));
const redirects = JSON.parse(readFileSync('content/redirects.json', 'utf8'));
const urls = new Set();
const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = join(d, e.name);
  if (e.isDirectory()) return walk(p);
  if (!p.endsWith('.mdx')) return;
  const fm = readFileSync(p, 'utf8').split('---')[1] ?? '';
  const get = (k) => fm.match(new RegExp(`^${k}:\\s*(\\S+)`, 'm'))?.[1];
  urls.add(`/learn/${get('track')}/${get('id')}`);
});
walk('src/content/lessons');
for (const f of readdirSync('src/content/projects')) {
  const id = readFileSync(join('src/content/projects', f), 'utf8').match(/^id:\s*(\S+)/m)?.[1];
  urls.add(`/projects/${id}`);
}
for (const f of readdirSync('src/content/problems')) {
  const id = readFileSync(join('src/content/problems', f), 'utf8').match(/^id:\s*(\S+)/m)?.[1];
  for (const lang of ['python', 'javascript']) urls.add(`/dsa/${lang}/${id}`);
}

const missing = Object.entries(lock).filter(([, url]) => !urls.has(url) && !redirects[url]);
if (missing.length) {
  console.error('Locked IDs missing without redirect:', missing);
  process.exit(1);
}
console.log(`ids ok (${Object.keys(lock).length} locked)`);
