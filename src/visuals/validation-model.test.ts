import { expect, test } from 'vitest';
import { parseBody, summary, validate, validateText } from './validation-model';

test('a valid body passes and optional fields get their defaults', () => {
  const r = validate({ name: 'Tea', price: 3.5 });
  expect(r).toEqual({ ok: true, value: { name: 'Tea', price: 3.5, in_stock: true, tags: [] } });
});
test('required fields are reported when missing, one error per field', () => {
  const r = validate({});
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.errors.map((e) => [e.type, e.loc.join('.')])).toEqual([['missing', 'body.name'], ['missing', 'body.price']]);
});
test('constraints: min length and greater-than', () => {
  const r = validate({ name: 'T', price: -1 });
  if (r.ok) throw new Error('should fail');
  expect(r.errors.map((e) => e.type)).toEqual(['string_too_short', 'greater_than']);
  expect(r.errors[0].msg).toBe('String should have at least 2 characters');
});
test('lax coercion: numeric strings and 1/0 are accepted, words are not', () => {
  expect(validate({ name: 'Tea', price: '3.5', in_stock: 'yes' })).toMatchObject({ ok: true, value: { price: 3.5, in_stock: true } });
  const bad = validate({ name: 'Tea', price: 'cheap' });
  if (bad.ok) throw new Error('should fail');
  expect(bad.errors[0]).toMatchObject({ type: 'float_parsing', msg: 'Input should be a valid number, unable to parse string as a number' });
});
test('a number is not accepted where a string is required', () => {
  const r = validate({ name: 42, price: 1 });
  if (r.ok) throw new Error('should fail');
  expect(r.errors[0].type).toBe('string_type');
});
test('list items are checked one by one with their index in loc', () => {
  const r = validate({ name: 'Tea', price: 1, tags: ['a', 2] });
  if (r.ok) throw new Error('should fail');
  expect(r.errors[0].loc).toEqual(['body', 'tags', 1]);
});
test('malformed JSON and non-objects are rejected as a whole', () => {
  expect(parseBody('{"name": ').ok).toBe(false);
  expect(summary({ malformed: true }).status).toBe(422);
  const r = validate([1, 2]);
  expect(r.ok).toBe(false);
});
test('summary reports the status and a plain-English line', () => {
  expect(summary(validate({ name: 'Tea', price: 1 })).status).toBe(201);
  expect(summary(validate({})).text).toMatch(/2 problems/);
});

// The fixture holds what REAL FastAPI + Pydantic answered for each body (captured in a browser). The model must agree exactly.
import fixtures from './validation-fixtures.json';
test.each(fixtures.cases.map((c) => [c.body, c] as const))('matches real FastAPI for %s', (_body, c) => {
  const parsed = parseBody(c.body);
  if (!parsed.ok) throw new Error('fixture body is not JSON');
  const out = validate(parsed.value);
  expect(summary(out).status === 422 ? 422 : 201).toBe(c.status);
  if (c.status === 422) {
    if (out.ok) throw new Error('model accepted a body real FastAPI rejected');
    expect(out.errors.map((e) => ({ type: e.type, loc: e.loc, msg: e.msg }))).toEqual(c.result);
  } else {
    if (!out.ok) throw new Error('model rejected a body real FastAPI accepted: ' + JSON.stringify(out.errors));
    expect(out.value).toEqual(c.result);
  }
});

// Real FastAPI answers for bodies that are not valid JSON objects (captured in the browser on 2026-12-03).
test('broken JSON: json_invalid with the character position, like real FastAPI', () => {
  const r = validateText('{"name": "Tea", ');
  expect(r.kind).toBe('malformed');
  expect(r.errors).toEqual([{ type: 'json_invalid', loc: ['body', 16], msg: 'JSON decode error' }]);
});
test('an empty body is a missing body, not broken JSON', () => {
  expect(validateText('')).toMatchObject({ status: 422, kind: 'empty', errors: [{ type: 'missing', loc: ['body'], msg: 'Field required' }] });
  expect(validateText('   ').kind).toBe('empty');
});
test('validateText still handles valid and invalid objects', () => {
  expect(validateText('{"name": "Tea", "price": 3.5}')).toMatchObject({ status: 201, kind: 'valid', value: { name: 'Tea', price: 3.5, in_stock: true, tags: [] } });
  expect(validateText('[1, 2]').errors).toEqual([{ type: 'model_attributes_type', loc: ['body'], msg: 'Input should be a valid dictionary or object to extract fields from' }]);
});
