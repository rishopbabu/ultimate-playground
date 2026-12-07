import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { COMMON, USERS, insights, instantlyCracked, sharedPassword } from './password-model';

test('every SHA-256 value in the fixture equals real Python hashlib', () => {
  const py = `import hashlib,json,sys\nd=json.loads(sys.stdin.read())\nsha=lambda s:hashlib.sha256(s.encode()).hexdigest()\nprint(json.dumps({'users':[{'sha256':sha(u['password']),'salted':u['salt']+'$'+sha(u['salt']+u['password'])} for u in d['users']],'common':[sha(c['guess']) for c in d['common']]}))`;
  const r = spawnSync('python3', ['-I', '-c', py], { input: JSON.stringify({ users: USERS, common: COMMON }), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const real = JSON.parse(r.stdout);
  expect(USERS.map((u) => ({ sha256: u.sha256, salted: u.salted }))).toEqual(real.users);
  expect(COMMON.map((c) => c.sha256)).toEqual(real.common);
});
test('argon2 strings have the argon2id format with a different salt and hash per user', () => {
  for (const u of USERS) expect(u.argon2).toMatch(/^\$argon2id\$v=19\$m=8192,t=1,p=1\$[A-Za-z0-9+/]{22}\$[A-Za-z0-9+/]{43}$/);
  expect(new Set(USERS.map((u) => u.argon2.split('$')[4])).size).toBe(USERS.length);
});
test('two users with the same password: identical only without a salt', () => {
  expect(USERS[0].password).toBe(USERS[1].password);
  expect(sharedPassword('plain')).toEqual(['Ana', 'Ben']);
  expect(sharedPassword('sha256')).toEqual(['Ana', 'Ben']);
  expect(sharedPassword('salted')).toEqual([]);
  expect(sharedPassword('argon2')).toEqual([]);
});
test('a lookup table of common password hashes cracks the unsalted hashes only', () => {
  expect(instantlyCracked('plain')).toHaveLength(3);
  expect(instantlyCracked('sha256')).toEqual(['Ana: sunshine1', 'Ben: sunshine1']);
  expect(instantlyCracked('salted')).toEqual([]);
  expect(instantlyCracked('argon2')).toEqual([]);
});
test('every method has explanations', () => { for (const m of ['plain', 'sha256', 'salted', 'argon2'] as const) expect(insights(m).length).toBeGreaterThan(0); });
