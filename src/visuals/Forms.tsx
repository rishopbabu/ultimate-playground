import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { MODE_LABEL, type Mode, type, validate } from './forms-model';

export default function Forms() {
  const [s, set, reset] = usePermalink('forms', { mode: 'controlled' as Mode, text: 'Ana' });
  const [step, setStep] = useState(0);
  const steps = type(s.text, s.mode);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const error = s.mode === 'controlled' ? validate(cur.state) : '';
  return (
    <VisualFrame title="Controlled and uncontrolled inputs" onReset={() => { reset(); setStep(0); }} caption={`${cur.note} Renders so far: ${cur.renders}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Version <select value={s.mode} onChange={(e) => change({ mode: e.target.value as Mode })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(MODE_LABEL) as Mode[]).map((m) => <option key={m} value={m}>{MODE_LABEL[m]}</option>)}</select></label>
        <label>Keys to type <input value={s.text} maxLength={10} onChange={(e) => change({ text: e.target.value })} className="w-32 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
      </div>
      <div className="grid max-w-xl gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-line p-3">
          <p className="m-0 text-xs font-bold text-muted">What the user sees</p>
          <p className="m-0 mt-1 min-h-9 rounded-sm border border-line-strong bg-surface px-2 py-1 font-mono" aria-label="Input shows">{cur.shown || <span className="text-muted">(empty)</span>}{cur.char && <span className="ml-1 text-xs text-muted">typed “{cur.char}”</span>}</p>
          {s.mode === 'controlled' && <p className={`m-0 mt-1 text-sm ${error ? 'text-danger' : 'text-brand'}`}>{error || '✔ looks good'}</p>}
        </div>
        <div className="rounded-md border border-line p-3">
          <p className="m-0 text-xs font-bold text-muted">What React knows (state)</p>
          <p className="m-0 mt-1 min-h-9 rounded-sm border border-line-strong bg-surface px-2 py-1 font-mono" aria-label="State is">{cur.state === '' ? <span className="text-muted">""</span> : cur.state}</p>
          <p className="m-0 mt-1 text-sm">Renders: <strong>{cur.renders}</strong></p>
        </div>
      </div>
      {s.mode === 'stuck' && <p role="status" className="m-0 mt-2 max-w-xl rounded-md border border-danger p-2 text-sm text-danger">React warns: “You provided a `value` prop to a form field without an `onChange` handler.”</p>}
      <p className="m-0 mt-2 text-xs text-muted">Controlled means React state is the single source of truth for what the input shows. Validation is calculated from that state during rendering.</p>
      {controls}
    </VisualFrame>
  );
}
