// Break a small API in nine ways and see which tests notice. The outcomes were captured from the real runner (FastAPI + httpx in the browser); see test-mutants-fixtures.json.
import fx from './test-mutants-fixtures.json';

export type SuiteId = 'starter' | 'complete';
export interface Row { name: string; passed: boolean; message: string }
export const MUTANTS = fx.mutants as { id: string; label: string; old: string | null; new: string | null }[];
export const SUITES = fx.suites as Record<SuiteId, string[]>;

export function rows(mutantId: string, suite: SuiteId): Row[] {
  const failures = (fx.failures as Record<string, Record<string, string>>)[mutantId] ?? {};
  return SUITES[suite].map((name) => ({ name, passed: !(name in failures), message: failures[name] ?? '' }));
}
export const caught = (mutantId: string, suite: SuiteId) => rows(mutantId, suite).some((r) => !r.passed);
/** What was changed in main.py, as removed and added lines. */
export function change(mutantId: string): { removed: string; added: string } | null {
  const m = MUTANTS.find((x) => x.id === mutantId);
  return m && m.old !== null ? { removed: m.old, added: m.new ?? '' } : null;
}
