import { VisualFrame, usePermalink } from './frame';

const opts = {
  flexDirection: ['row', 'row-reverse', 'column', 'column-reverse'],
  justifyContent: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
  alignItems: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
  flexWrap: ['nowrap', 'wrap'],
} as const;
type S = { flexDirection: string; justifyContent: string; alignItems: string; flexWrap: string; gap: number; items: number; grow: number };
const init: S = { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'stretch', flexWrap: 'nowrap', gap: 8, items: 5, grow: 0 };
const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const presets: Record<string, Partial<S>> = {
  Navbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', items: 4, grow: 0 },
  'Centered hero': { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', items: 1 },
  'Card row (wrap)': { flexWrap: 'wrap', justifyContent: 'flex-start', items: 7, grow: 1 },
};

export default function Flexbox() {
  const [s, set, reset] = usePermalink<S>('flexbox', init);
  const main = s.flexDirection.startsWith('row') ? 'horizontal' : 'vertical';
  return (
    <VisualFrame title="Flexbox playground" onReset={reset}
      caption={`Main axis is ${main}${s.flexDirection.endsWith('reverse') ? ' (reversed)' : ''}. justify-content: ${s.justifyContent} spreads items along it; align-items: ${s.alignItems} places them across it.`}>
      <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
        <div className="h-72 overflow-auto rounded-md border-2 border-dashed border-line-strong bg-canvas p-1"
          style={{ display: 'flex', flexDirection: s.flexDirection as any, justifyContent: s.justifyContent, alignItems: s.alignItems, flexWrap: s.flexWrap as any, gap: s.gap }}>
          {Array.from({ length: s.items }, (_, i) => (
            <div key={i} className="flex min-w-12 items-center justify-center rounded-sm bg-brand px-3 text-sm font-bold text-on-brand"
              style={{ flexGrow: s.grow, minHeight: 24 + (i % 3) * 16, fontSize: 12 + (i % 2) * 6 }}>{i + 1}</div>
          ))}
        </div>
        <div className="space-y-2 text-sm">
          {(Object.keys(opts) as (keyof typeof opts)[]).map((k) => (
            <label key={k} className="block">{kebab(k)}
              <select value={s[k]} onChange={(e) => set({ ...s, [k]: e.target.value })} className="block w-full rounded-sm border border-line-strong bg-surface">
                {opts[k].map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
          ))}
          <label className="block">gap: {s.gap}px<input type="range" min={0} max={32} value={s.gap} onChange={(e) => set({ ...s, gap: +e.target.value })} className="block w-full" /></label>
          <label className="block">items: {s.items}<input type="range" min={1} max={10} value={s.items} onChange={(e) => set({ ...s, items: +e.target.value })} className="block w-full" /></label>
          <label className="block">flex-grow (items): {s.grow}<input type="range" min={0} max={2} value={s.grow} onChange={(e) => set({ ...s, grow: +e.target.value })} className="block w-full" /></label>
          <div className="flex flex-wrap gap-1">{Object.entries(presets).map(([n, p]) => <button key={n} type="button" onClick={() => set({ ...init, ...p })} className="rounded-sm border border-line-strong px-2 py-0.5 text-xs">{n}</button>)}</div>
        </div>
      </div>
      <pre className="mt-3 rounded-md border border-line bg-surface p-2 text-xs">{`.container {\n  display: flex;\n${(Object.keys(opts) as (keyof typeof opts)[]).map((k) => `  ${kebab(k)}: ${s[k]};`).join('\n')}\n  gap: ${s.gap}px;\n}\n.item { flex-grow: ${s.grow}; }`}</pre>
    </VisualFrame>
  );
}
