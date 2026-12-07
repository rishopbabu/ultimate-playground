import { expect, test } from 'vitest';
import fx from './test-mutants-fixtures.json';
import { MUTANTS, SUITES, caught, change, rows } from './test-mutants-model';

test('each change description really applies to the app source, and exactly once', () => {
  for (const m of MUTANTS) if (m.old !== null) expect(fx.base.split(m.old).length - 1, m.id).toBe(1);
});
test('the correct app passes every test in both suites', () => {
  expect(caught('correct', 'starter')).toBe(false);
  expect(caught('correct', 'complete')).toBe(false);
  expect(change('correct')).toBeNull();
});
test('every broken version is caught by the complete suite', () => {
  for (const m of MUTANTS.filter((x) => x.id !== 'correct')) expect(caught(m.id, 'complete'), m.id).toBe(true);
});
test('the lesson claim: the starter suite misses the capital-letters bug, and the test you write catches it', () => {
  expect(caught('shouting', 'starter')).toBe(false);
  const r = rows('shouting', 'complete').filter((x) => !x.passed);
  expect(r.map((x) => x.name)).toEqual(['test_created_todo_can_be_read']);
  expect(r[0].message).toContain("left:  'BUY MILK'");
});
test('the starter suite catches the other seven broken versions', () => {
  for (const m of MUTANTS.filter((x) => !['correct', 'shouting'].includes(x.id))) expect(caught(m.id, 'starter'), m.id).toBe(true);
});
test('failures only name tests that exist in the suite, and the starter suite is a prefix of the complete one', () => {
  expect(SUITES.complete.slice(0, 4)).toEqual(SUITES.starter);
  for (const [mid, f] of Object.entries(fx.failures)) for (const t of Object.keys(f)) expect(SUITES.complete, mid + ' ' + t).toContain(t);
});
test('every failure message names the failing line and shows left and right', () => {
  for (const f of Object.values(fx.failures)) for (const msg of Object.values(f)) { expect(msg).toMatch(/^line \d+\n/); expect(msg).toContain('left:'); expect(msg).toContain('right:'); }
});
test('the tests quoted in the fixture are the lesson tests (same names, same order)', () => {
  const names = [...fx.testSource.complete.matchAll(/^async def (test_\w+)/gm)].map((m) => m[1]);
  expect(names).toEqual(SUITES.complete);
});
