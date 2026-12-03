import { VisualFrame, usePermalink } from './frame';
import { SCHEMA, SCHEMA_CODE, parseBody, validateText, type FieldType } from './validation-model';

const PRESETS: { label: string; body: string }[] = [
  { label: 'Valid', body: '{"name": "Tea", "price": 3.5}' },
  { label: 'Missing price', body: '{"name": "Tea"}' },
  { label: 'Too short and negative', body: '{"name": "T", "price": -1}' },
  { label: 'Number as text', body: '{"name": "Tea", "price": "3.5"}' },
  { label: 'Word as number', body: '{"name": "Tea", "price": "cheap"}' },
  { label: 'Bad list item', body: '{"name": "Tea", "price": 1, "tags": ["a", 2]}' },
  { label: 'Broken JSON', body: '{"name": "Tea", ' },
  { label: 'Empty body', body: '' },
];
const TYPE_LABEL: Record<FieldType, string> = { str: 'str', float: 'float', bool: 'bool', 'list[str]': 'list[str]' };

export default function BodyValidation() {
  const [s, set, reset] = usePermalink('body-validation', { body: PRESETS[0].body });
  const parsed = parseBody(s.body);
  const res = validateText(s.body);
  const wholeBody = res.kind === 'malformed' || res.kind === 'empty';
  const errs = res.errors;
  const fieldErrors = (name: string) => (wholeBody ? [] : errs.filter((e) => e.loc[1] === name));
  const text = res.kind === 'valid' ? 'Every field passed: your function runs and receives a ready-made Item.'
    : res.kind === 'malformed' ? 'The body is not valid JSON, so FastAPI rejects it before looking at any field.'
    : res.kind === 'empty' ? 'There is no body at all, and this route requires one.'
    : `${errs.length} problem${errs.length === 1 ? '' : 's'}: your function never runs.`;
  return (
    <VisualFrame title="What does FastAPI do with this request body?" onReset={reset}
      caption={`Status ${res.status}. ${text}${errs.length ? ' ' + errs.map((e) => `${e.loc.join('.')}: ${e.msg}`).join('; ') + '.' : ''}`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Example bodies">
        {PRESETS.map((p) => <button key={p.label} type="button" onClick={() => set({ body: p.body })} aria-pressed={s.body === p.body} className={`rounded-md border px-2 py-1 text-sm ${s.body === p.body ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{p.label}</button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">The model you wrote</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{SCHEMA_CODE}</pre>
          <label className="mt-2 block text-xs font-bold text-muted" htmlFor="body-json">The JSON body the client sends (edit it)</label>
          <textarea id="body-json" value={s.body} onChange={(e) => set({ body: e.target.value })} rows={4} className="w-full rounded-sm border border-line-strong bg-surface p-2 font-mono text-xs" spellCheck={false} />
          {res.kind === 'malformed' && !parsed.ok && <p role="alert" className="m-0 text-xs text-danger">JSON problem: {parsed.error}</p>}
        </div>
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-muted">Field by field</p>
          <ul className="m-0 list-none space-y-1 p-0 text-sm" aria-label="Field checks">
            {SCHEMA.map((f) => {
              const e = fieldErrors(f.name);
              const present = (res.kind === 'invalid' || res.kind === 'valid') && parsed.ok && typeof parsed.value === 'object' && parsed.value !== null && f.name in (parsed.value as object);
              return (
                <li key={f.name} className={`rounded-sm border-l-4 bg-surface px-2 py-1 ${wholeBody ? 'border-line' : e.length ? 'border-danger' : 'border-brand'}`}>
                  <span className="font-mono">{f.name}: {TYPE_LABEL[f.type]}</span> <span className="text-xs text-muted">{f.required ? 'required' : 'optional'}</span>
                  <div className="text-xs">{wholeBody ? 'not checked' : e.length ? <span className="font-bold text-danger">✘ {e.map((x) => x.msg).join('; ')}</span> : <span className="text-brand">✔ {present ? 'valid' : 'missing, so the default is used'}</span>}</div>
                </li>
              );
            })}
          </ul>
          <p className="m-0 mt-2 text-xs font-bold text-muted">What your function receives, or what FastAPI replies</p>
          <pre className={`m-0 max-h-48 overflow-auto rounded-md border-2 bg-surface p-2 text-xs ${res.kind === 'valid' ? 'border-brand' : 'border-danger'}`}>{res.kind === 'valid' ? `201\n${JSON.stringify(res.value, null, 2)}` : `422\n${JSON.stringify({ detail: errs }, null, 2)}`}</pre>
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">Pydantic is lenient in one specific way: it converts what is safely convertible (the text "3.5" becomes 3.5, "yes" becomes True) but not what is not (a number is not a string, "cheap" is not a number). This model was checked against real FastAPI on 28 request bodies.</p>
    </VisualFrame>
  );
}
