// A small model of how Pydantic v2 (lax mode) validates a JSON request body against a model. Cross-checked against real FastAPI in the browser.
export type FieldType = 'str' | 'float' | 'bool' | 'list[str]';
export interface Field { name: string; type: FieldType; required: boolean; default?: unknown; minLength?: number; gt?: number }
export interface VError { type: string; loc: (string | number)[]; msg: string; input?: unknown }
export type Outcome = { ok: true; value: Record<string, unknown> } | { ok: false; status: 422; errors: VError[] };

export const SCHEMA: Field[] = [
  { name: 'name', type: 'str', required: true, minLength: 2 },
  { name: 'price', type: 'float', required: true, gt: 0 },
  { name: 'in_stock', type: 'bool', required: false, default: true },
  { name: 'tags', type: 'list[str]', required: false, default: [] },
];
export const SCHEMA_CODE = `class Item(BaseModel):
    name: str = Field(min_length=2)
    price: float = Field(gt=0)
    in_stock: bool = True
    tags: list[str] = []`;

const TRUE = new Set(['1', 'true', 't', 'yes', 'y', 'on']), FALSE = new Set(['0', 'false', 'f', 'no', 'n', 'off']);

function checkStr(v: unknown, loc: (string | number)[], f: Field): { value?: string; errors: VError[] } {
  if (typeof v !== 'string') return { errors: [{ type: 'string_type', loc, msg: 'Input should be a valid string', input: v }] };
  if (f.minLength !== undefined && v.length < f.minLength) return { errors: [{ type: 'string_too_short', loc, msg: `String should have at least ${f.minLength} character${f.minLength === 1 ? '' : 's'}`, input: v }] };
  return { value: v, errors: [] };
}
function checkFloat(v: unknown, loc: (string | number)[], f: Field): { value?: number; errors: VError[] } {
  let n: number | undefined;
  if (typeof v === 'number') n = v;
  else if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) n = Number(v);
  else if (typeof v === 'string') return { errors: [{ type: 'float_parsing', loc, msg: 'Input should be a valid number, unable to parse string as a number', input: v }] };
  else if (typeof v === 'boolean') n = v ? 1 : 0;
  else return { errors: [{ type: 'float_type', loc, msg: 'Input should be a valid number', input: v }] };
  if (f.gt !== undefined && !(n > f.gt)) return { errors: [{ type: 'greater_than', loc, msg: `Input should be greater than ${f.gt}`, input: v }] };
  return { value: n, errors: [] };
}
function checkBool(v: unknown, loc: (string | number)[]): { value?: boolean; errors: VError[] } {
  if (typeof v === 'boolean') return { value: v, errors: [] };
  if (typeof v === 'number' && (v === 0 || v === 1)) return { value: v === 1, errors: [] };
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (TRUE.has(s)) return { value: true, errors: [] };
    if (FALSE.has(s)) return { value: false, errors: [] };
    return { errors: [{ type: 'bool_parsing', loc, msg: 'Input should be a valid boolean, unable to interpret input', input: v }] };
  }
  if (typeof v === 'number') return { errors: [{ type: 'bool_parsing', loc, msg: 'Input should be a valid boolean, unable to interpret input', input: v }] };
  return { errors: [{ type: 'bool_type', loc, msg: 'Input should be a valid boolean', input: v }] };
}
function checkList(v: unknown, loc: (string | number)[]): { value?: string[]; errors: VError[] } {
  if (!Array.isArray(v)) return { errors: [{ type: 'list_type', loc, msg: 'Input should be a valid list', input: v }] };
  const errors: VError[] = [];
  v.forEach((x, i) => { if (typeof x !== 'string') errors.push({ type: 'string_type', loc: [...loc, i], msg: 'Input should be a valid string', input: x }); });
  return errors.length ? { errors } : { value: v as string[], errors: [] };
}

/** Validate an already-parsed JSON value. Malformed JSON is handled by `parseBody`. */
export function validate(body: unknown, schema: Field[] = SCHEMA): Outcome {
  if (body === null || typeof body !== 'object' || Array.isArray(body))
    return { ok: false, status: 422, errors: [{ type: 'model_attributes_type', loc: ['body'], msg: 'Input should be a valid dictionary or object to extract fields from', input: body }] };
  const obj = body as Record<string, unknown>;
  const errors: VError[] = [], value: Record<string, unknown> = {};
  for (const f of schema) {
    const loc = ['body', f.name];
    if (!(f.name in obj)) {
      if (f.required) errors.push({ type: 'missing', loc, msg: 'Field required', input: body });
      else value[f.name] = f.default;
      continue;
    }
    const r = f.type === 'str' ? checkStr(obj[f.name], loc, f) : f.type === 'float' ? checkFloat(obj[f.name], loc, f) : f.type === 'bool' ? checkBool(obj[f.name], loc) : checkList(obj[f.name], loc);
    if (r.errors.length) errors.push(...r.errors); else value[f.name] = r.value;
  }
  return errors.length ? { ok: false, status: 422, errors } : { ok: true, value };
}

export function parseBody(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  try { return { ok: true, value: JSON.parse(text) }; } catch (e) { return { ok: false, error: String((e as Error).message) }; }
}
/** Status code and a one-line meaning for the whole request. */
export function summary(o: Outcome | { malformed: true }): { status: number; text: string } {
  if ('malformed' in o) return { status: 422, text: 'The body is not valid JSON, so FastAPI rejects it before looking at any field.' };
  return o.ok ? { status: 201, text: 'Every field passed: your function runs and receives a ready-made Item.' } : { status: 422, text: `${o.errors.length} problem${o.errors.length === 1 ? '' : 's'}: your function never runs.` };
}

export interface TextResult { status: 201 | 422; errors: { type: string; loc: (string | number)[]; msg: string }[]; value?: Record<string, unknown>; kind: 'valid' | 'invalid' | 'malformed' | 'empty' }
/** Everything FastAPI does with the raw request text: empty body, broken JSON, then field validation. Matches real responses (see tests). */
export function validateText(text: string): TextResult {
  if (text.trim() === '') return { status: 422, kind: 'empty', errors: [{ type: 'missing', loc: ['body'], msg: 'Field required' }] };
  const parsed = parseBody(text);
  if (!parsed.ok) {
    const pos = Number(parsed.error.match(/position (\d+)/)?.[1] ?? text.length); // the character where the JSON parser gave up
    return { status: 422, kind: 'malformed', errors: [{ type: 'json_invalid', loc: ['body', pos], msg: 'JSON decode error' }] };
  }
  const out = validate(parsed.value);
  return out.ok ? { status: 201, kind: 'valid', errors: [], value: out.value } : { status: 422, kind: 'invalid', errors: out.errors.map(({ type, loc, msg }) => ({ type, loc, msg })) };
}
