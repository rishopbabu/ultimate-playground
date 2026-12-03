import { expect, test } from 'vitest';
import { VARIANTS, announce, checks, passes } from './a11y-model';

const v = (id: string) => VARIANTS.find((x) => x.id === id)!;
test('only the native button passes every check among the click targets', () => {
  const passing = VARIANTS.filter((x) => x.group === 'click' && passes(x)).map((x) => x.id);
  expect(passing).toEqual(['button']);
});
test('a role without tabindex or key handling is still not usable by keyboard', () => {
  expect(checks(v('div-role')).find((c) => c.label.startsWith('Reachable'))!.ok).toBe(false);
  expect(checks(v('div-tab')).find((c) => c.label.startsWith('Activates'))!.ok).toBe(false);
});
test('fields need a real label; a placeholder or aria-label is only a fallback', () => {
  expect(passes(v('input-none'))).toBe(false);
  expect(passes(v('input-label'))).toBe(true);
  expect(passes(v('input-aria'))).toBe(true);
  expect(v('input-placeholder').fix).toMatch(/label/);
});
test('images need alt text; empty alt is the correct way to mark decoration', () => {
  expect(passes(v('img-none'))).toBe(false);
  expect(passes(v('img-alt'))).toBe(true);
  expect(announce(v('img-decor'))).toMatch(/ignored/);
});
test('every failing variant explains how to fix it', () => {
  for (const x of VARIANTS) if (!passes(x)) expect(x.fix, x.id).toBeTruthy();
});
test('announcements read like a screen reader', () => {
  expect(announce(v('button'))).toBe('button, "Save"');
  expect(announce(v('input-none'))).toBe('textbox, unlabelled');
  expect(announce(v('div'))).toMatch(/not announced/);
});
