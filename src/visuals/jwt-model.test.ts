import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import fx from './jwt-fixtures.json';
import { b64urlDecode, b64urlEncode, decodeToken, hmacSha256, makeToken, sha256, sign, tamper, toHex, utf8, verify } from './jwt-model';

const py = (script: string, input: unknown) => {
  const r = spawnSync('python3', ['-I', '-c', script], { input: JSON.stringify(input), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};

test('SHA-256 and HMAC-SHA-256 equal Python hashlib/hmac, including empty, long and multi-block inputs', () => {
  const msgs = ['', 'abc', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(64), 'a'.repeat(1000), 'héllo wörld ✓'];
  const keys = ['k', fx.secret, 'x'.repeat(64), 'y'.repeat(200)];
  const real = py(`import hashlib,hmac,json,sys\nd=json.loads(sys.stdin.read())\nprint(json.dumps({'sha':[hashlib.sha256(m.encode()).hexdigest() for m in d['msgs']],'hmac':[[hmac.new(k.encode(),m.encode(),hashlib.sha256).hexdigest() for m in d['msgs']] for k in d['keys']]}))`, { msgs, keys });
  expect(msgs.map((m) => toHex(sha256(utf8(m))))).toEqual(real.sha);
  expect(keys.map((k) => msgs.map((m) => toHex(hmacSha256(utf8(k), utf8(m)))))).toEqual(real.hmac);
});
test('base64url round trips, with no padding and url-safe characters', () => {
  const bytes = Uint8Array.from([251, 255, 254, 0, 1, 2, 3]);
  const e = b64urlEncode(bytes);
  expect(e).not.toMatch(/[+/=]/);
  expect([...b64urlDecode(e)]).toEqual([...bytes]);
});
test('the signatures of the REAL PyJWT tokens equal our HMAC, and also Python\'s hmac module', () => {
  const toks = Object.values(fx.tokens);
  const real = py(`import hmac,hashlib,base64,json,sys\nd=json.loads(sys.stdin.read())\nout=[]\nfor t in d['tokens']:\n h,p,s=t.split('.')\n sig=hmac.new(d['secret'].encode(),(h+'.'+p).encode(),hashlib.sha256).digest()\n out.append(base64.urlsafe_b64encode(sig).decode().rstrip('='))\nprint(json.dumps(out))`, { tokens: toks, secret: fx.secret });
  expect(toks.map((t) => t.split('.')[2])).toEqual(real);
  for (const t of toks) { const d = decodeToken(t); if ('error' in d) throw new Error(d.error); expect(sign(d.signingInput, fx.secret)).toBe(d.signature); }
});
test('verify reproduces what real PyJWT said for every captured case, in the same words', () => {
  expect(verify(fx.tokens.ok, fx.secret, fx.now)).toEqual({ ok: true, claims: fx.pyjwt.ok.ok });
  expect(verify(fx.tokens.admin, fx.secret, fx.now)).toEqual({ ok: true, claims: fx.pyjwt.admin.ok });
  expect(verify(fx.tokens.expired, fx.secret, fx.now)).toEqual({ ok: false, error: fx.pyjwt.expired.error });
  expect(verify(fx.tokens.ok, fx.wrongSecret, fx.now)).toEqual({ ok: false, error: fx.pyjwt.wrongSecret.error });
});
test('changing the payload without the secret breaks the signature: promoting yourself to admin fails', () => {
  const forged = tamper(fx.tokens.ok, '{"sub":"ana","role":"admin","iat":1750000000,"exp":4102444800}');
  expect(verify(forged, fx.secret, fx.now)).toEqual({ ok: false, error: 'InvalidSignatureError: Signature verification failed' });
});
test('an attacker who knows the secret can mint any token (so the secret must stay secret and long)', () => {
  const t = makeToken({ sub: 'eve', role: 'admin', exp: 4102444800 }, fx.secret);
  expect(verify(t, fx.secret, fx.now).ok).toBe(true);
});
test('the signature is checked before the expiry, and malformed tokens are reported', () => {
  const expiredWrongKey = verify(fx.tokens.expired, fx.wrongSecret, fx.now);
  expect(expiredWrongKey).toEqual({ ok: false, error: 'InvalidSignatureError: Signature verification failed' });
  expect(verify('not-a-token', fx.secret, fx.now)).toEqual({ ok: false, error: 'DecodeError: Not enough segments' });
});
test('the payload is only encoded, not encrypted: anyone can read it', () => {
  const d = decodeToken(fx.tokens.ok);
  if ('error' in d) throw new Error(d.error);
  expect(d.payload).toEqual({ sub: 'ana', role: 'user', iat: 1750000000, exp: 4102444800 });
  expect(d.header).toEqual({ alg: 'HS256', typ: 'JWT' });
});
