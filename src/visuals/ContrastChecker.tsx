import { VisualFrame, usePermalink } from './frame';
import { contrast, grade } from './contrast';

// Colour-blindness simulation matrices (Machado et al. 2009, severity 1.0), applied as SVG filters.
const SIMS: Record<string, string> = {
  none: '',
  protanopia: '0.152 1.053 -0.205 0 0  0.115 0.786 0.099 0 0  -0.004 -0.048 1.052 0 0  0 0 0 1 0',
  deuteranopia: '0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0',
  tritanopia: '1.256 -0.077 -0.179 0 0  -0.078 0.931 0.148 0 0  0.005 0.691 0.304 0 0  0 0 0 1 0',
  achromatopsia: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
};
const presets: [string, string, string][] = [
  ['Grey on white', '#999999', '#ffffff'], // design-ok
  ['Dark grey on white', '#595959', '#ffffff'], // design-ok
  ['White on brand blue', '#ffffff', '#1f3fd9'], // design-ok
  ['Red on green', '#d62828', '#2a9d3f'], // design-ok
  ['Yellow on white', '#f4d03f', '#ffffff'], // design-ok
];
const Badge = ({ ok, label }: { ok: boolean; label: string }) => (
  <span className={`rounded-sm px-2 py-0.5 text-xs font-bold ${ok ? 'bg-success text-on-success' : 'bg-danger text-on-danger'}`}>{ok ? '✓' : '✗'} {label}</span>
);

export default function ContrastChecker() {
  const [s, set, reset] = usePermalink('contrast', { fg: presets[0][1], bg: presets[0][2], sim: 'none' });
  const valid = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
  const fg = valid(s.fg) ? s.fg : '#000000', bg = valid(s.bg) ? s.bg : '#ffffff'; // design-ok
  const r = contrast(fg, bg);
  const g = grade(r);
  return (
    <VisualFrame title="Contrast checker & colour-blind simulator" onReset={reset}
      caption={`Contrast ${r.toFixed(2)}:1. ${g.aaNormal ? 'Passes' : 'Fails'} WCAG AA for body text (needs 4.5:1)${!g.aaNormal && g.aaLarge ? ', but passes for large text (3:1)' : ''}.${s.sim !== 'none' ? ` Simulating ${s.sim}.` : ''}`}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        {Object.entries(SIMS).filter(([, m]) => m).map(([id, m]) => <filter key={id} id={`cb-${id}`}><feColorMatrix type="matrix" values={m} /></filter>)}
      </svg>
      <div className="grid gap-4 md:grid-cols-[1fr_15rem]">
        <div className="rounded-md border border-line p-5" style={{ background: bg, color: fg, filter: s.sim === 'none' ? undefined : `url(#cb-${s.sim})` }}>
          <p className="m-0 text-2xl font-bold">Large heading text</p>
          <p className="m-0 mt-2">Body text: the quick brown fox jumps over the lazy dog. Can everyone read this comfortably?</p>
          <button type="button" className="mt-3 rounded-md border-2 px-3 py-1 font-bold" style={{ borderColor: fg, color: fg, background: 'transparent' }}>A button</button>
        </div>
        <div className="space-y-2 text-sm">
          <label className="flex items-center justify-between">Text <input type="color" value={fg} onChange={(e) => set({ ...s, fg: e.target.value })} /> <code>{fg}</code></label>
          <label className="flex items-center justify-between">Background <input type="color" value={bg} onChange={(e) => set({ ...s, bg: e.target.value })} /> <code>{bg}</code></label>
          <p className="m-0 font-mono text-3xl font-bold">{r.toFixed(2)}:1</p>
          <div className="flex flex-wrap gap-1"><Badge ok={g.aaNormal} label="AA body" /><Badge ok={g.aaLarge} label="AA large" /><Badge ok={g.aaaNormal} label="AAA body" /></div>
          <label className="block">Simulate vision
            <select value={s.sim} onChange={(e) => set({ ...s, sim: e.target.value })} className="block w-full rounded-sm border border-line-strong bg-surface">
              {Object.keys(SIMS).map((k) => <option key={k} value={k}>{k === 'none' ? 'typical vision' : k}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap gap-1">{presets.map(([n, f, b]) => <button key={n} type="button" onClick={() => set({ ...s, fg: f, bg: b })} className="rounded-sm border border-line-strong px-2 py-0.5 text-xs">{n}</button>)}</div>
        </div>
      </div>
    </VisualFrame>
  );
}
