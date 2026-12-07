// Where does a setting's value come from, and is it valid? The rules below were checked against real pydantic-settings output (settings-fixtures.json).
import fx from './settings-fixtures.json';

export type FieldKind = 'int' | 'bool';
export type Source = 'env' | 'dotenv' | 'default';
export type Parsed = { ok: true; value: number | boolean } | { ok: false; type: string; msg: string };

export const INT_TEXTS = fx.int.map((c) => c.text);
export const BOOL_TEXTS = fx.bool.map((c) => c.text);

const INT_ERR = { type: 'int_parsing', msg: 'Input should be a valid integer, unable to parse string as an integer' };
const BOOL_ERR = { type: 'bool_parsing', msg: 'Input should be a valid boolean, unable to interpret input' };
// Only the spellings that were actually tried against pydantic-settings (the visual offers only these).
const TRUE = new Set(['true', '1', 'yes', 'on']); const FALSE = new Set(['false', '0', 'no', 'off']);

/** Text from the environment is always a string: it is converted to the field's type, or rejected. */
export function parse(kind: FieldKind, text: string): Parsed {
  const t = text.trim();
  if (kind === 'int') return /^[+-]?\d+$/.test(t) ? { ok: true, value: parseInt(t, 10) } : { ok: false, ...INT_ERR };
  const l = t.toLowerCase();
  return TRUE.has(l) ? { ok: true, value: true } : FALSE.has(l) ? { ok: true, value: false } : { ok: false, ...BOOL_ERR };
}

/** Real environment variable first, then the .env file, then the default in the code. */
export function resolve(kind: FieldKind, env: string | null, dotenv: string | null, def: number | boolean): { source: Source; text: string | null; result: Parsed } {
  const source: Source = env !== null ? 'env' : dotenv !== null ? 'dotenv' : 'default';
  const text = env ?? dotenv;
  return { source, text, result: text === null ? { ok: true, value: def } : parse(kind, text) };
}
