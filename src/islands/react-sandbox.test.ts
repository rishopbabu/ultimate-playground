import { expect, test } from 'vitest';
import { compile, reactDocument } from './react-sandbox';

test('JSX compiles to the automatic runtime import', () => {
  const out = compile("function App() { return <h1 className=\"x\">Hi {1 + 1}</h1>; }");
  expect('js' in out).toBe(true);
  if ('js' in out) { expect(out.js).toContain('react/jsx-runtime'); expect(out.js).not.toContain('<h1'); expect(out.js).not.toContain('jsx-dev-runtime'); }
});
test('syntax errors come back as a message, not an exception', () => {
  const out = compile('function App() { return <div; }');
  expect('error' in out).toBe(true);
  if ('error' in out) expect(out.error.length).toBeGreaterThan(0);
});
test('the document inlines React, mounts App, and never needs a network request', () => {
  const out = reactDocument("import { useState } from 'react';\nfunction App() { return <p>hi</p>; }", 'p{color:red}', 'export const x = 1;');
  expect('html' in out).toBe(true);
  if ('html' in out) {
    const html = out.html;
    expect(html).toContain('type="importmap"');
    expect(html).toContain('data:text/javascript');
    expect(html).not.toMatch(/https?:\/\/localhost/);
    expect(html).toContain('createRoot');
    expect(html).toContain('p{color:red}');
    expect(html.indexOf('importmap')).toBeLessThan(html.indexOf('type="module"')); // the import map must come first
  }
});
test('a syntax error stops the document from being built', () => {
  expect('error' in reactDocument('function App( {', '', '')).toBe(true);
});
