import { VisualFrame, usePermalink } from './frame';
import { BOOL_TEXTS, INT_TEXTS, resolve, type FieldKind } from './settings-model';

const NONE = '(not set)';
const FIELDS = { int: { label: 'TODO_TOKEN_MINUTES (an int, default 15)', def: 15 }, bool: { label: 'TODO_DEBUG (a bool, default False)', def: false } } as const;
const SRC = { env: 'the real environment variable', dotenv: 'the .env file', default: 'the default written in the code' } as const;
const show = (t: string) => (t === '' ? '(empty text)' : JSON.stringify(t));

export default function SettingsResolver() {
  const [s, setAll, reset] = usePermalink('settings-resolver', { kind: 'int', env: NONE, dotenv: NONE });
  const set = (p: Partial<typeof s>) => setAll({ ...s, ...p });
  const kind = (s.kind === 'bool' ? 'bool' : 'int') as FieldKind;
  const texts = kind === 'int' ? INT_TEXTS : BOOL_TEXTS;
  const env = s.env === NONE || !texts.includes(s.env) ? null : s.env;
  const dotenv = s.dotenv === NONE || !texts.includes(s.dotenv) ? null : s.dotenv;
  const r = resolve(kind, env, dotenv, FIELDS[kind].def);
  const field = 'rounded-sm border border-line-strong bg-surface px-1 text-sm';
  const options = [NONE, ...texts];
  return (
    <VisualFrame title="Where does a setting come from, and is it valid?" onReset={reset}
      caption={`${FIELDS[kind].label}. Winner: ${SRC[r.source]}${r.text !== null ? ' (' + show(r.text) + ')' : ''}. ${r.result.ok ? 'Result: ' + String(r.result.value) + '.' : 'The app refuses to start: ' + r.result.msg}`}>
      <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Which setting">
        {(['int', 'bool'] as const).map((k) => <button key={k} type="button" onClick={() => setAll({ kind: k, env: NONE, dotenv: NONE })} aria-pressed={k === kind} className={`rounded-md border px-2 py-1 text-sm ${k === kind ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{FIELDS[k].label}</button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0 space-y-2 text-sm">
          <label className="block">Real environment variable <select className={field} value={env ?? NONE} onChange={(e) => set({ env: e.target.value })}>{options.map((o) => <option key={o} value={o}>{o === NONE ? o : show(o)}</option>)}</select></label>
          <label className="block">Line in the .env file <select className={field} value={dotenv ?? NONE} onChange={(e) => set({ dotenv: e.target.value })}>{options.map((o) => <option key={o} value={o}>{o === NONE ? o : show(o)}</option>)}</select></label>
          <p className="m-0 text-xs text-muted">Default in the code: {String(FIELDS[kind].def)}</p>
          <ol className="m-0 list-none space-y-1 p-0 text-xs" aria-label="Order of lookup">
            {(['env', 'dotenv', 'default'] as const).map((k, i) => <li key={k} className={`rounded-sm border-l-4 px-2 py-0.5 ${r.source === k ? 'border-brand bg-surface font-bold' : 'border-line text-muted'}`}>{i + 1}. {SRC[k]}{r.source === k ? '  ← used' : ''}</li>)}
          </ol>
        </div>
        <div className="min-w-0 space-y-2">
          <p className="m-0 text-xs font-bold text-muted">What your app gets</p>
          <p role="status" className={`m-0 rounded-md border-2 p-2 text-sm font-bold ${r.result.ok ? 'border-brand' : 'border-danger text-danger'}`}>{r.result.ok ? `settings.${kind === 'int' ? 'token_minutes' : 'debug'} = ${String(r.result.value)}` : 'ValidationError: ' + r.result.msg}</p>
          {!r.result.ok && <p className="m-0 text-xs text-muted">Error type: <code>{r.result.type}</code>. The app fails at start-up with a clear message instead of misbehaving later.</p>}
          {r.result.ok && r.text !== null && <p className="m-0 text-xs text-muted">The text {show(r.text)} from {SRC[r.source]} was converted to {kind === 'int' ? 'a whole number' : 'True or False'}.</p>}
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">The rules shown here match the real pydantic-settings library on every value you can pick (they were all run in the browser). Values are always text in the environment; the settings class converts them.</p>
    </VisualFrame>
  );
}
