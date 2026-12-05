import { expect, test } from 'vitest';
import { DEP_SCENARIOS, stepKind } from './dependency-model';
import fixtures from './dependency-fixtures.json';

test('every scenario has a captured real run', () => {
  expect(DEP_SCENARIOS.map((s) => s.id)).toEqual(fixtures.cases.map((c) => c.id));
});
test('the handler runs only for successful requests, and only once', () => {
  for (const c of fixtures.cases) {
    const handlers = c.calls.filter((x) => stepKind(x) === 'handler').length;
    expect(handlers).toBe(c.status === 200 ? 1 : 0);
  }
});
test('a sub-dependency used twice runs once', () => {
  const c = fixtures.cases.find((x) => x.id === 'admin-ok')!;
  expect(c.calls.filter((x) => x === 'current_user')).toHaveLength(1);
});
test('cleanup runs after what it cleans up, even on a 422', () => {
  for (const c of fixtures.cases) if (c.calls.includes('close db')) expect(c.calls.indexOf('close db')).toBeGreaterThan(c.calls.indexOf('open db'));
  expect(stepKind('close db')).toBe('cleanup');
});
