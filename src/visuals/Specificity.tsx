import { VisualFrame, usePermalink } from './frame';
import { cmp, specificity } from './specificity-score';

const presets: [string, string][] = [
  ['.btn.primary', '#submit'],
  ['nav a', 'a.link'],
  ['ul li:first-child', 'li.item'],
  [':where(#x) p', 'p'],
  ['body div p span', '.label'],
];
const cols = ['IDs', 'Classes · attrs · pseudo-classes', 'Elements · pseudo-elements'];

export default function Specificity() {
  const [s, set, reset] = usePermalink('specificity', { a: '.btn.primary', b: '#submit' });
  const sa = specificity(s.a), sb = specificity(s.b);
  const d = cmp(sa, sb);
  const winner = d > 0 ? 'a' : d < 0 ? 'b' : 'tie';
  const col = sa.findIndex((v, i) => v !== sb[i]);
  const why = winner === 'tie' ? 'Equal specificity: the rule written LATER in the stylesheet wins.'
    : `Compared column by column, left to right: the first difference is in "${cols[col]}" (${sa[col]} vs ${sb[col]}), so selector ${winner.toUpperCase()} wins. Later columns don't matter.`;
  const row = (key: 'a' | 'b', spec: number[]) => (
    <div className={`rounded-md border p-3 ${winner === key ? 'border-2 border-success' : 'border-line'}`}>
      <label className="block text-sm font-bold">Selector {key.toUpperCase()} {winner === key && <span className="text-success">✓ wins</span>}
        <input value={s[key]} onChange={(e) => set({ ...s, [key]: e.target.value })} spellCheck={false}
          className="mt-1 block w-full rounded-sm border border-line-strong bg-surface px-2 py-1 font-mono" />
      </label>
      <div className="mt-2 grid grid-cols-3 gap-2 text-center">
        {spec.map((v, i) => (
          <div key={i} className={`rounded-sm border p-1 ${i === col ? 'border-ink' : 'border-line'}`}>
            <div className="font-mono text-2xl font-bold">{v}</div>
            <div className="text-[10px] leading-tight text-muted">{cols[i]}</div>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <VisualFrame title="Specificity calculator" caption={why} onReset={reset}>
      <div className="grid gap-3 md:grid-cols-2">{row('a', sa)}{row('b', sb)}</div>
      <p className="mt-3 text-sm">Both rules set <code>color</code> on the same element:{' '}
        <span className={`rounded-sm px-2 py-0.5 font-bold ${winner === 'b' ? 'bg-danger text-on-danger' : 'bg-brand text-on-brand'}`}>
          {winner === 'b' ? 'B' : 'A'}'s colour applies{winner === 'tie' && ' (if A comes later)'}
        </span>
      </p>
      <div className="mt-2 flex flex-wrap gap-1">{presets.map(([a, b]) => <button key={a + b} type="button" onClick={() => set({ a, b })} className="rounded-sm border border-line-strong px-2 py-0.5 font-mono text-xs">{a} vs {b}</button>)}</div>
    </VisualFrame>
  );
}
