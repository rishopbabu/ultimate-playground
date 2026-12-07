import { expect, test } from 'vitest';
import fx from './settings-fixtures.json';
import { parse, resolve } from './settings-model';

test('precedence matches real pydantic-settings: environment, then .env, then default', () => {
  for (const c of fx.precedence) {
    const r = resolve('int', c.env, c.dotenv, 15);
    expect(r.source).toBe(c.source);
    expect(r.result).toEqual({ ok: true, value: c.value });
  }
});
test('every captured integer case is parsed the way pydantic-settings parsed it', () => {
  for (const c of fx.int) {
    const r = parse('int', c.text);
    if ('ok' in c) expect(r, JSON.stringify(c.text)).toEqual({ ok: true, value: c.ok });
    else expect(r, JSON.stringify(c.text)).toEqual({ ok: false, ...c.error });
  }
});
test('every captured boolean case is parsed the way pydantic-settings parsed it', () => {
  for (const c of fx.bool) {
    const r = parse('bool', c.text);
    if ('ok' in c) expect(r, JSON.stringify(c.text)).toEqual({ ok: true, value: c.ok });
    else expect(r, JSON.stringify(c.text)).toEqual({ ok: false, ...c.error });
  }
});
test('the lesson facts hold in the captured data', () => {
  expect(parse('int', '-3')).toEqual({ ok: true, value: -3 }); // a number is not automatically a sensible number: add Field(ge=1)
  expect(parse('bool', '').ok).toBe(false);
  expect(fx.other.unprefixedIgnored.value).toBe(15);
  expect(fx.other.strayDotenvKey.default.error.type).toBe('extra_forbidden');
  expect(fx.other.strayDotenvKey.extraIgnore.value).toBe(30);
  expect(fx.other.requiredMissing.error.msg).toBe('Field required');
  expect(fx.other.secretRepr).not.toContain('abc');
});
