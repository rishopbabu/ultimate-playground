import { VisualFrame, usePermalink } from './frame';
import { METHODS, USERS, insights, stored, type MethodId } from './password-model';

export default function PasswordStorage() {
  const [s, set, reset] = usePermalink('password-storage', { m: 'plain' });
  const m = (METHODS.find((x) => x.id === s.m) ?? METHODS[0]).id as MethodId;
  const method = METHODS.find((x) => x.id === m)!;
  const notes = insights(m);
  return (
    <VisualFrame title="The database leaks: what does the attacker learn?" onReset={reset}
      caption={`${method.label}. ${notes.join(' ')}`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="How passwords are stored">
        {METHODS.map((x) => <button key={x.id} type="button" onClick={() => set({ m: x.id })} aria-pressed={x.id === m} className={`rounded-md border px-2 py-1 text-sm ${x.id === m ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.label}</button>)}
      </div>
      <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{method.code}</pre>
      <div className="mt-2 overflow-auto">
        <table className="w-full border-collapse text-xs">
          <caption className="text-left text-xs font-bold text-muted">The leaked users table</caption>
          <thead><tr><th scope="col" className="border border-line bg-surface px-1 py-0.5 text-left">user</th><th scope="col" className="border border-line bg-surface px-1 py-0.5 text-left">their real password</th><th scope="col" className="border border-line bg-surface px-1 py-0.5 text-left">stored value</th></tr></thead>
          <tbody>{USERS.map((u) => <tr key={u.name}><td className="border border-line px-1 py-0.5">{u.name}</td><td className="border border-line px-1 py-0.5 font-mono">{u.password}</td><td className="border border-line px-1 py-0.5 font-mono [overflow-wrap:anywhere]">{stored(m, u)}</td></tr>)}</tbody>
        </table>
      </div>
      <ul className="m-0 mt-2 space-y-1 pl-5 text-sm">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      <p className="m-0 mt-2 text-xs text-muted">The SHA-256 values were computed with real Python, and the argon2 strings were produced by the real argon2-cffi library in the browser (with weak demo settings) and checked there. Ana and Ben chose the same password on purpose.</p>
    </VisualFrame>
  );
}
