// HS256 JSON Web Tokens, computed for real in plain TypeScript (SHA-256, HMAC, base64url) so the visual can verify a token you edit.
// jwt-model.test.ts pins every step to real PyJWT output (captured in the browser) and to Python's hmac module.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function sha256(data: Uint8Array): Uint8Array {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const bitLen = data.length * 8;
  const padded = new Uint8Array(Math.ceil((data.length + 9) / 64) * 64);
  padded.set(data); padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000)); view.setUint32(padded.length - 4, bitLen >>> 0);
  const w = new Uint32Array(64);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  const out = new Uint8Array(32); const ov = new DataView(out.buffer);
  h.forEach((x, i) => ov.setUint32(i * 4, x));
  return out;
}

export const utf8 = (s: string) => new TextEncoder().encode(s);
export function hmacSha256(key: Uint8Array, msg: Uint8Array): Uint8Array {
  let k = key.length > 64 ? sha256(key) : key;
  const kp = new Uint8Array(64); kp.set(k);
  const inner = new Uint8Array(64 + msg.length); const outer = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) { inner[i] = kp[i] ^ 0x36; outer[i] = kp[i] ^ 0x5c; }
  inner.set(msg, 64); outer.set(sha256(inner), 64);
  return sha256(outer);
}
export const toHex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

export function b64urlEncode(bytes: Uint8Array): string {
  let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function b64urlDecode(text: string): Uint8Array {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  const bin = atob(padded); return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
export const b64urlText = (text: string) => new TextDecoder().decode(b64urlDecode(text));

export interface Decoded { header: unknown; payload: unknown; signature: string; signingInput: string; parts: [string, string, string] }
export function decodeToken(token: string): Decoded | { error: string } {
  const parts = token.trim().split('.');
  if (parts.length !== 3) return { error: 'DecodeError: Not enough segments' };
  try { return { header: JSON.parse(b64urlText(parts[0])), payload: JSON.parse(b64urlText(parts[1])), signature: parts[2], signingInput: parts[0] + '.' + parts[1], parts: parts as [string, string, string] }; }
  catch { return { error: 'DecodeError: Invalid token' }; }
}

export const sign = (signingInput: string, secret: string) => b64urlEncode(hmacSha256(utf8(secret), utf8(signingInput)));
export function makeToken(payload: Record<string, unknown>, secret: string): string {
  const h = b64urlEncode(utf8('{"alg":"HS256","typ":"JWT"}')); const p = b64urlEncode(utf8(JSON.stringify(payload)));
  return `${h}.${p}.${sign(h + '.' + p, secret)}`;
}

export type Verdict = { ok: true; claims: Record<string, unknown> } | { ok: false; error: string };
/** Same order as PyJWT: the signature is checked first, then the expiry. */
export function verify(token: string, secret: string, now: number): Verdict {
  const d = decodeToken(token);
  if ('error' in d) return { ok: false, error: d.error };
  if (sign(d.signingInput, secret) !== d.signature) return { ok: false, error: 'InvalidSignatureError: Signature verification failed' };
  const claims = d.payload as Record<string, unknown>;
  if (typeof claims.exp === 'number' && claims.exp <= now) return { ok: false, error: 'ExpiredSignatureError: Signature has expired' };
  return { ok: true, claims };
}
/** Replace the payload but keep the original header and signature, which is all an attacker without the secret can do. */
export function tamper(token: string, newPayloadJson: string): string {
  const [h, , s] = token.split('.');
  return `${h}.${b64urlEncode(utf8(newPayloadJson))}.${s}`;
}
