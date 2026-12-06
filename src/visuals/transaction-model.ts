// What do you, and what do other connections, see after each step of a money transfer? Checked against real SQLite (two connections to one file) in transaction-model.test.ts.
export type Balances = { Ana: number; Ben: number };
export const START: Balances = { Ana: 100, Ben: 20 };
export type Step = { sql: string } | { crash: true };
export interface Scenario { id: string; label: string; note: string; steps: Step[] }

const DEBIT = "UPDATE accounts SET balance = balance - 50 WHERE name = 'Ana';";
const CREDIT = "UPDATE accounts SET balance = balance + 50 WHERE name = 'Ben';";
export const SCENARIOS: Scenario[] = [
  { id: 'commit', label: 'Transfer in a transaction', note: 'Both changes become visible to everyone together, at COMMIT.', steps: [{ sql: 'BEGIN;' }, { sql: DEBIT }, { sql: CREDIT }, { sql: 'COMMIT;' }] },
  { id: 'rollback', label: 'Change of mind: ROLLBACK', note: 'ROLLBACK throws away everything since BEGIN. Nobody else ever saw the missing money.', steps: [{ sql: 'BEGIN;' }, { sql: DEBIT }, { sql: 'ROLLBACK;' }] },
  { id: 'crash-in-txn', label: 'Crash inside a transaction', note: 'The unfinished transaction is discarded after the crash: it is as if it never started.', steps: [{ sql: 'BEGIN;' }, { sql: DEBIT }, { crash: true }] },
  { id: 'crash-no-txn', label: 'Crash with NO transaction', note: 'Each statement committed by itself, so 50 has left Ana and never reached Ben: money has vanished.', steps: [{ sql: DEBIT }, { crash: true }] },
];

export interface View { you: Balances | null; others: Balances; label: string }
// A tiny simulation: `committed` is what the file holds; `pending` is the open transaction's private copy.
export function simulate(s: Scenario): View[] {
  let committed: Balances = { ...START };
  let pending: Balances | null = null; let open = false; let alive = true;
  const views: View[] = [{ you: { ...committed }, others: { ...committed }, label: 'Start' }];
  for (const step of s.steps) {
    let label: string;
    if ('crash' in step) { alive = false; pending = null; open = false; label = 'CRASH'; }
    else {
      const sql = step.sql.trim().toUpperCase();
      label = step.sql;
      if (!alive) { alive = true; } // the app restarts before it can run the next statement
      if (sql === 'BEGIN;') { open = true; pending = { ...committed }; }
      else if (sql === 'COMMIT;') { if (pending) committed = pending; pending = null; open = false; }
      else if (sql === 'ROLLBACK;') { pending = null; open = false; }
      else {
        const target = open && pending ? pending : committed; // outside a transaction a statement commits at once
        if (sql.includes("'ANA'")) target.Ana += sql.includes('- 50') ? -50 : 50; else target.Ben += sql.includes('+ 50') ? 50 : -50;
      }
    }
    views.push({ you: alive ? { ...(pending ?? committed) } : null, others: { ...committed }, label });
  }
  return views;
}
