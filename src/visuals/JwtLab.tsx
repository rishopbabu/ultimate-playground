import { VisualFrame, usePermalink } from './frame';
import fx from './jwt-fixtures.json';
import { decodeToken, makeToken, tamper, verify } from './jwt-model';

const BASE = { ok: 'Valid token (ana, role user)', expired: 'Expired token (ana)', admin: 'Valid token (ben, role admin)' } as const;
type Key = keyof typeof BASE;
const pretty = (v: unknown) => JSON.stringify(v, null, 2);
const NOW_TEXT = new Date(fx.now * 1000).toISOString().slice(0, 10);

export default function JwtLab() {
  const [s, setAll, reset] = usePermalink('jwt-lab', { tok: 'ok', edit: '', resign: false, secret: 'server' });
  const set = (p: Partial<typeof s>) => setAll({ ...s, ...p });
  const base = fx.tokens[s.tok as Key];
  const baseDec = decodeToken(base);
  if ('error' in baseDec) return null;
  const original = pretty(baseDec.payload);
  const text = s.edit === '' ? original : s.edit;
  let jsonError = '';
  try { JSON.parse(text); } catch { jsonError = 'This is not valid JSON, so the token cannot be built.'; }
  const edited = !jsonError && s.edit !== '' && JSON.stringify(JSON.parse(text)) !== JSON.stringify(baseDec.payload);
  const token = !edited ? base : s.resign ? makeToken(JSON.parse(text), fx.secret) : tamper(base, JSON.stringify(JSON.parse(text)));
  const secret = s.secret === 'server' ? fx.secret : fx.wrongSecret;
  const v = verify(token, secret, fx.now);
  const dec = decodeToken(token);
  const parts = 'error' in dec ? ['', '', ''] : dec.parts;
  const claims = v.ok ? v.claims : null;
  const me = v.ok ? `200 {"user": "${claims!.sub}", "role": "${claims!.role}"}` : `401 {"detail": "${v.error.startsWith('Expired') ? 'Token expired' : 'Invalid token'}"}`;
  const admin = !v.ok ? me : claims!.role === 'admin' ? `200 {"hello": "${claims!.sub}"}` : '403 {"detail": "Admins only"}';
  const field = 'rounded-sm border border-line-strong bg-surface px-1 text-sm';
  return (
    <VisualFrame title="Take a token apart, change it, and see the server's verdict" onReset={reset}
      caption={`${BASE[s.tok as Key]}${edited ? ', payload edited' + (s.resign ? ' and re-signed with the server secret' : ' without re-signing') : ''}. ${v.ok ? 'The signature is valid and the token has not expired.' : v.error + '.'} GET /me gives ${me}. GET /admin gives ${admin}.`}>
      <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Starting tokens">
        {(Object.keys(BASE) as Key[]).map((k) => <button key={k} type="button" onClick={() => setAll({ tok: k, edit: '', resign: false, secret: s.secret })} aria-pressed={k === s.tok} className={`rounded-md border px-2 py-1 text-sm ${k === s.tok ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{BASE[k]}</button>)}
      </div>
      <p className="m-0 break-all rounded-md border border-line bg-surface p-2 font-mono text-xs" aria-label="The token"><span className="text-danger">{parts[0]}</span>.<span className="text-brand">{parts[1]}</span>.<span className="text-muted">{parts[2]}</span></p>
      <p className="m-0 mt-1 text-xs text-muted"><span className="text-danger">header</span> . <span className="text-brand">payload</span> . <span>signature</span>. The header and payload are only base64-encoded: anyone can read them.</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="min-w-0 space-y-2 text-sm">
          <p className="m-0 text-xs font-bold text-muted">Header</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{'error' in dec ? '' : pretty(dec.header)}</pre>
          <label className="block text-xs font-bold text-muted" htmlFor="jwt-payload">Payload (edit it to try to cheat)</label>
          <textarea id="jwt-payload" value={text} onChange={(e) => set({ edit: e.target.value })} rows={7} spellCheck={false} className="w-full rounded-sm border border-line-strong bg-surface p-2 font-mono text-xs" />
          {jsonError && <p role="alert" className="m-0 text-xs text-danger">{jsonError}</p>}
          <label className="flex items-center gap-1"><input type="checkbox" checked={s.resign} onChange={(e) => set({ resign: e.target.checked })} /> Re-sign it (only possible if you know the secret)</label>
          <label className="block">The server checks with <select className={field} value={s.secret} onChange={(e) => set({ secret: e.target.value })}><option value="server">its own secret</option><option value="other">a different secret</option></select></label>
        </div>
        <div className="min-w-0 space-y-2">
          <p className="m-0 text-xs font-bold text-muted">The server's verdict (pretending today is {NOW_TEXT})</p>
          <p role="status" className={`m-0 rounded-md border-2 p-2 text-sm font-bold ${v.ok ? 'border-brand' : 'border-danger text-danger'}`}>{v.ok ? 'Accepted: signature valid, not expired' : v.error}</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{`GET /me\n  ${me}\n\nGET /admin\n  ${admin}`}</pre>
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">The signature is computed here for real (HMAC-SHA-256). The three starting tokens were made by PyJWT in the browser, and this page's results match PyJWT's for each of them.</p>
    </VisualFrame>
  );
}
