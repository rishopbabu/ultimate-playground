// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import { standalonePage } from './standalone-page';

test('builds a complete, shim-free page that parses with the parts in place', () => {
  const page = standalonePage('habit-tracker.html', { html: '<h1>Hi</h1>', css: 'h1 { color: red; }', js: 'window.ran = true;' });
  expect(page.startsWith('<!doctype html>')).toBe(true);
  expect(page).not.toContain('devladder'); // no playground console shim
  const doc = new DOMParser().parseFromString(page, 'text/html');
  expect(doc.title).toBe('habit-tracker');
  expect(doc.querySelector('h1')?.textContent).toBe('Hi');
  expect(doc.querySelector('style')?.textContent).toContain('color: red');
  expect(doc.querySelector('body script')?.textContent).toContain('window.ran = true');
  expect(doc.querySelector('meta[name=viewport]')).not.toBeNull();
});
