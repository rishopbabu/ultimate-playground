import { VisualFrame, usePermalink } from './frame';

// Custom properties are inherited: set on :root, overridden on any element for its subtree.
const init = { brand: '#1f3fd9', radius: 8, space: 12, override: true, picked: false }; // design-ok (learner-editable default)

export default function CssVariables() {
  const [s, set, reset] = usePermalink('css-vars', init);
  const root = { '--brand': s.brand, '--radius': `${s.radius}px`, '--space': `${s.space}px` } as React.CSSProperties;
  return (
    <VisualFrame title="CSS custom properties & :has()" onReset={reset}
      caption={`Change one variable on :root and every card updates. ${s.override ? 'The .promo card overrides --brand for itself and its children only.' : 'No overrides: every card inherits from :root.'} ${s.picked ? 'The checked card is highlighted by .card:has(:checked) — a parent styled by its child.' : 'Tick a card to see :has() style the parent.'}`}>
      <div className="grid gap-4 md:grid-cols-[1fr_15rem]">
        <div className="cv-root grid gap-3 rounded-md bg-canvas p-3 sm:grid-cols-3" style={root}>
          {['Basic', 'Plus', 'Promo'].map((n) => (
            <label key={n} className={`cv-card ${n === 'Promo' && s.override ? 'cv-promo' : ''}`}>
              <strong>{n}</strong>
              <span className="cv-btn">Choose</span>
              <span className="text-xs"><input type="checkbox" checked={n === 'Plus' && s.picked} onChange={(e) => n === 'Plus' && set({ ...s, picked: e.target.checked })} disabled={n !== 'Plus'} /> {n === 'Plus' ? 'select me' : '—'}</span>
            </label>
          ))}
        </div>
        <div className="space-y-2 text-sm">
          <label className="flex items-center justify-between">--brand <input type="color" value={s.brand} onChange={(e) => set({ ...s, brand: e.target.value })} /></label>
          <label className="block">--radius: {s.radius}px<input type="range" min={0} max={24} value={s.radius} onChange={(e) => set({ ...s, radius: +e.target.value })} className="block w-full" /></label>
          <label className="block">--space: {s.space}px<input type="range" min={4} max={32} value={s.space} onChange={(e) => set({ ...s, space: +e.target.value })} className="block w-full" /></label>
          <label className="block"><input type="checkbox" checked={s.override} onChange={(e) => set({ ...s, override: e.target.checked })} /> .promo overrides --brand</label>
          <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs">{`:root {\n  --brand: ${s.brand};\n  --radius: ${s.radius}px;\n  --space: ${s.space}px;\n}\n.card { padding: var(--space);\n  border-radius: var(--radius); }\n.btn { background: var(--brand); }${s.override ? '\n.promo { --brand: deeppink; }' : ''}\n.card:has(:checked) {\n  outline: 3px solid var(--brand); }`}</pre>
        </div>
      </div>
    </VisualFrame>
  );
}
