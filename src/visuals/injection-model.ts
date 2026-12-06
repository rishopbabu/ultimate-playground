// What happens when user text is glued into SQL, compared with a parameterised query? Expected outcomes were produced by real SQLite
// (Python's sqlite3 module) and are re-checked against it in injection-model.test.ts.
export type Outcome = { rows: (string | number)[][] } | { error: string };
export interface Case { id: string; label: string; input: string; note: string; unsafe: Outcome; safe: Outcome }

export const UNSAFE_TEMPLATE = (input: string) => `SELECT id, name FROM members WHERE name = '${input}'`;
export const SAFE_SQL = 'SELECT id, name FROM members WHERE name = ?';
const ALL = [[1, 'Ana'], [2, 'Ben'], [3, 'Chloe'], [4, "O'Brien"]];

export const CASES: Case[] = [
  { id: 'normal', label: 'A normal name', input: 'Ana', note: 'Both ways give the same answer. This is why the bug goes unnoticed.', unsafe: { rows: [[1, 'Ana']] }, safe: { rows: [[1, 'Ana']] } },
  { id: 'nomatch', label: 'A name that does not exist', input: 'Zed', note: 'Both find nothing.', unsafe: { rows: [] }, safe: { rows: [] } },
  { id: 'apostrophe', label: "A real name with an apostrophe", input: "O'Brien", note: "Not even an attack: the apostrophe ends the quoted text early and the glued-in query breaks. The parameterised query finds him.", unsafe: { error: 'OperationalError: near "Brien": syntax error' }, safe: { rows: [[4, "O'Brien"]] } },
  { id: 'or1', label: "Always-true condition", input: "' OR '1'='1", note: 'The attacker closes the quote and adds a condition that is always true, so every member comes back. As a login check, this logs anyone in.', unsafe: { rows: ALL }, safe: { rows: [] } },
  { id: 'admin', label: 'Pick the admin', input: 'x\' OR is_admin = 1 --', note: 'The -- turns the rest of the query into a comment. The attacker chose which row to get: the admin.', unsafe: { rows: [[3, 'Chloe']] }, safe: { rows: [] } },
  { id: 'union', label: 'Steal another column', input: "x' UNION SELECT id, email FROM members --", note: 'UNION glues a second query on. The email addresses come back in the name column: a data leak.', unsafe: { rows: [[1, 'ana@example.com'], [2, 'ben@example.com'], [3, 'chloe@example.com'], [4, 'obrien@example.com']] }, safe: { rows: [] } },
  { id: 'drop', label: 'Try to drop the table', input: "'; DROP TABLE members; --", note: "Python's sqlite3 refuses to run two statements in one execute, so this particular attack fails here. Many other databases and drivers allow it, and the attacks above work regardless: never rely on this refusal.", unsafe: { error: 'ProgrammingError: You can only execute one statement at a time.' }, safe: { rows: [] } },
];
