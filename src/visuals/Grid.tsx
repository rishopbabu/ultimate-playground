import { VisualFrame, usePermalink } from './frame';

const columnPresets = ['repeat(3, 1fr)', '200px 1fr', '1fr 2fr 1fr', 'repeat(auto-fit, minmax(120px, 1fr))', 'repeat(4, 100px)'];
const layouts = {
  None: null,
  'Holy grail': { cols: '160px 1fr 160px', rows: 'auto 1fr auto', areas: '"head head head" "nav main side" "foot foot foot"', names: ['head', 'nav', 'main', 'side', 'foot'] },
  Dashboard: { cols: '1fr 1fr 1fr', rows: 'auto auto auto', areas: '"kpi kpi chart" "list list chart" "list list feed"', names: ['kpi', 'chart', 'list', 'feed'] },
} as const;
type Layout = keyof typeof layouts;
type S = { cols: string; gap: number; items: number; width: number; layout: Layout };
const init: S = { cols: 'repeat(3, 1fr)', gap: 8, items: 7, width: 100, layout: 'None' };

export default function Grid() {
  const [s, set, reset] = usePermalink<S>('grid', init);
  const L = layouts[s.layout];
  const style = L
    ? { display: 'grid', gridTemplateColumns: L.cols, gridTemplateRows: L.rows, gridTemplateAreas: L.areas, gap: s.gap }
    : { display: 'grid', gridTemplateColumns: s.cols, gap: s.gap };
  const css = L
    ? `.page {\n  display: grid;\n  grid-template-columns: ${L.cols};\n  grid-template-rows: ${L.rows};\n  grid-template-areas:\n    ${L.areas.split('" "').join('"\n    "')};\n  gap: ${s.gap}px;\n}\n${L.names.map((n) => `.${n} { grid-area: ${n}; }`).join('\n')}`
    : `.grid {\n  display: grid;\n  grid-template-columns: ${s.cols};\n  gap: ${s.gap}px;\n}`;
  return (
    <VisualFrame title="Grid playground" onReset={reset}
      caption={L ? `grid-template-areas draws the ${s.layout.toLowerCase()} layout as a text map; each item claims an area by name.`
        : s.cols.includes('auto-fit') ? 'auto-fit + minmax: as many 120px+ columns as fit; shrink the container to watch them wrap without media queries.'
        : `grid-template-columns: ${s.cols} — items fill the cells left to right, then wrap to the next row.`}>
      <div className="grid gap-4 md:grid-cols-[1fr_15rem]">
        <div className="overflow-auto">
          <div style={{ ...style, width: `${s.width}%` }} className="min-h-48 rounded-md border-2 border-dashed border-line-strong bg-canvas p-1">
            {L ? L.names.map((n) => <div key={n} style={{ gridArea: n }} className="flex min-h-12 items-center justify-center rounded-sm bg-brand text-sm font-bold text-on-brand">{n}</div>)
              : Array.from({ length: s.items }, (_, i) => <div key={i} className="flex min-h-12 items-center justify-center rounded-sm bg-brand text-sm font-bold text-on-brand">{i + 1}</div>)}
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <label className="block">Layout preset
            <select value={s.layout} onChange={(e) => set({ ...s, layout: e.target.value as Layout })} className="block w-full rounded-sm border border-line-strong bg-surface">
              {Object.keys(layouts).map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          {!L && <>
            <label className="block">grid-template-columns
              <select value={s.cols} onChange={(e) => set({ ...s, cols: e.target.value })} className="block w-full rounded-sm border border-line-strong bg-surface font-mono text-xs">
                {columnPresets.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">items: {s.items}<input type="range" min={1} max={12} value={s.items} onChange={(e) => set({ ...s, items: +e.target.value })} className="block w-full" /></label>
          </>}
          <label className="block">gap: {s.gap}px<input type="range" min={0} max={32} value={s.gap} onChange={(e) => set({ ...s, gap: +e.target.value })} className="block w-full" /></label>
          <label className="block">container width: {s.width}%<input type="range" min={30} max={100} value={s.width} onChange={(e) => set({ ...s, width: +e.target.value })} className="block w-full" /></label>
        </div>
      </div>
      <pre className="mt-3 rounded-md border border-line bg-surface p-2 text-xs">{css}</pre>
    </VisualFrame>
  );
}
