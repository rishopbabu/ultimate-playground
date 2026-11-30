// PLAN §16 design.yml: WCAG contrast on token pairs + no raw colours outside tokens.css.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync('src/styles/tokens.css', 'utf8');
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const vars = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2].toLowerCase()]));
const themes = {
  light: vars(css.match(/:root,\s*\[data-theme='light'\]\s*\{([^}]*)\}/)[1]),
  dark: vars(css.match(/\[data-theme='dark'\]\s*\{([^}]*)\}/)[1]),
  'high-contrast': vars(css.match(/\[data-theme='high-contrast'\]\s*\{([^}]*)\}/)[1]),
};
const tracks = vars(css.match(/\/\* Track identity[^]*?:root\s*\{([^}]*)\}/)[1]);

const fails = [];
const need = (label, fg, bg, min) => { const r = ratio(fg, bg); if (r < min) fails.push(`${label}: ${r.toFixed(2)} < ${min}`); };
for (const [name, t] of Object.entries(themes)) {
  const min = name === 'high-contrast' ? 7 : 4.5;
  for (const bg of ['bg-canvas', 'bg-surface']) {
    need(`${name} text-primary/${bg}`, t['text-primary'], t[bg], min);
    need(`${name} text-muted/${bg}`, t['text-muted'], t[bg], min);
    need(`${name} brand-primary/${bg}`, t['brand-primary'], t[bg], min);
    need(`${name} line-strong/${bg}`, t['line-strong'], t[bg], 3); // non-text UI (WCAG 1.4.11)
  }
  for (const k of ['brand-primary', 'highlighter', 'success', 'warning', 'danger', 'info'])
    need(`${name} on-${k}/${k}`, t[`on-${k}`], t[k], min);
}
for (const k of Object.keys(tracks).filter((k) => !k.startsWith('on-')))
  need(`track ${k}`, tracks[`on-${k}`], tracks[k], 4.5);

// Raw colour lint: hex/rgb()/hsl() anywhere in src except tokens.css.
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
for (const f of walk('src').filter((f) => /\.(astro|tsx?|css|mdx)$/.test(f) && !f.endsWith('tokens.css'))) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/#[0-9a-f]{3,8}\b(?![\w-])|\brgba?\(|\bhsla?\(/i.test(line) && !/design-ok/.test(line)) fails.push(`raw colour ${f}:${i + 1}`);
  });
}

if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('design ok (contrast + no raw colours)');
