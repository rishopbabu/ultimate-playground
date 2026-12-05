import { expect, test } from 'vitest';
import { SCENARIOS, familyOf } from './status-model';
import fixtures from './status-fixtures.json';

test('every scenario has a real captured reply with the same status', () => {
  expect(SCENARIOS.map((s) => s.id).sort()).toEqual(fixtures.cases.map((c) => c.id).sort());
  for (const s of SCENARIOS) expect(fixtures.cases.find((c) => c.id === s.id)?.status).toBe(s.status);
});
test('families follow the first digit and blame matches', () => {
  expect(familyOf(204)).toBe('2xx');
  expect(familyOf(409)).toBe('4xx');
  expect(familyOf(500)).toBe('5xx');
  for (const s of SCENARIOS) expect(s.blame).toBe(familyOf(s.status) === '2xx' ? 'nobody' : familyOf(s.status) === '4xx' ? 'client' : 'server');
});
