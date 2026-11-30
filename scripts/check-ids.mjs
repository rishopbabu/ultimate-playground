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

const missing = Object.entries(lock).filter(([, url]) => !urls.has(url) && !redirects[url]);
if (missing.length) {
  console.error('Locked IDs missing without redirect:', missing);
  process.exit(1);
}
console.log(`ids ok (${Object.keys(lock).length} locked)`);
