// How safe is each way of storing passwords if the database leaks? Hash values come from real Python hashlib and real argon2-cffi (password-fixtures.json).
import fixtures from './password-fixtures.json';

export type MethodId = 'plain' | 'sha256' | 'salted' | 'argon2';
export const METHODS: { id: MethodId; label: string; code: string }[] = [
  { id: 'plain', label: 'Plain text', code: 'stored = password' },
  { id: 'sha256', label: 'SHA-256, no salt', code: 'stored = sha256(password)' },
  { id: 'salted', label: 'SHA-256 + salt', code: 'stored = salt + "$" + sha256(salt + password)' },
  { id: 'argon2', label: 'argon2id (what you should use)', code: 'stored = PasswordHasher().hash(password)' },
];
export const USERS = fixtures.users;
export const COMMON = fixtures.common;
export const stored = (m: MethodId, u: (typeof USERS)[number]) => u[m];

/** The password an attacker with the leaked table and a short list of common passwords can recover without any per-user guessing. */
export function instantlyCracked(m: MethodId): string[] {
  if (m === 'plain') return USERS.map((u) => `${u.name}: ${u.password}`);
  if (m === 'sha256') { const table = new Map(COMMON.map((c) => [c.sha256, c.guess])); return USERS.filter((u) => table.has(u.sha256)).map((u) => `${u.name}: ${table.get(u.sha256)}`); }
  return [];
}
export const sharedPassword = (m: MethodId): string[] => {
  const seen = new Map<string, string[]>();
  for (const u of USERS) { const k = stored(m, u); seen.set(k, [...(seen.get(k) ?? []), u.name]); }
  return [...seen.values()].filter((g) => g.length > 1).flat();
};

export function insights(m: MethodId): string[] {
  const shared = sharedPassword(m); const instant = instantlyCracked(m);
  const out: string[] = [];
  if (m === 'plain') out.push('Every password is readable straight away, and people reuse passwords on other sites.');
  if (shared.length) out.push(`${shared.join(' and ')} have identical stored values, so the attacker knows they chose the same password.`);
  else if (m !== 'plain') out.push('No two stored values match, even for the same password, so nothing is revealed about who shares one.');
  if (m === 'sha256') out.push(`A ready-made table of hashes of common passwords finds ${instant.map((s) => s.split(':')[0]).join(' and ')} at once (${instant[0].split(': ')[1]}). Chloe's is not on the list.`);
  if (m === 'salted') out.push('The salt defeats a shared lookup table, but SHA-256 is fast by design: the attacker can still try a guess list against each user separately, very quickly.');
  if (m === 'argon2') out.push('The salt and the cost settings are inside the stored string. Every guess now costs real time and memory, so guessing is slow. A weak password such as sunshine1 can still fall to a short list: strong passwords still matter.');
  return out;
}
