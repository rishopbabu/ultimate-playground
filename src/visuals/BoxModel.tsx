import { VisualFrame, usePermalink } from './frame';

const layers = ['margin', 'border', 'padding'] as const;
const init = { margin: 24, border: 4, padding: 16, width: 160, boxSizing: 'content-box' as 'content-box' | 'border-box' };

export default function BoxModel() {
  const [s, set, reset] = usePermalink('box-model', init);
  const content = s.boxSizing === 'border-box' ? Math.max(0, s.width - 2 * (s.padding + s.border)) : s.width;
  const rendered = content + 2 * (s.padding + s.border);
  const total = rendered + 2 * s.margin;
  return (
    <VisualFrame title="Box model inspector" onReset={reset}
      caption={`With box-sizing: ${s.boxSizing}, width: ${s.width}px renders a ${rendered}px-wide box (content ${content}px) and takes ${total}px of space including margin.`}>
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="flex items-center justify-center overflow-auto py-2">
          <div className="relative border border-dashed border-warning" style={{ padding: s.margin }}>
            <span className="absolute left-1 top-0 text-[10px] text-muted">margin</span>
            <div className="relative border-info bg-canvas" style={{ borderWidth: s.border, borderStyle: 'solid', padding: s.padding }}>
              <span className="absolute left-1 top-0 text-[10px] text-muted">padding</span>
              <div className="flex h-16 items-center justify-center bg-brand text-xs text-on-brand" style={{ width: content }}>content {content}px</div>
            </div>
            {/* Signature dimension line: rendered width */}
            <div aria-hidden="true" className="relative mt-1 h-3 border-x border-ink" style={{ width: rendered }}>
              <div className="absolute top-1.5 w-full border-t border-ink" />
              <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 bg-surface px-1 text-[10px]">{rendered}px</span>
            </div>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {layers.map((k) => (
            <label key={k} className="block">{k}: {s[k]}px
              <input type="range" min={0} max={k === 'border' ? 20 : 48} value={s[k]} onChange={(e) => set({ ...s, [k]: +e.target.value })} className="block w-48" />
            </label>
          ))}
          <label className="block">width: {s.width}px
            <input type="range" min={60} max={260} value={s.width} onChange={(e) => set({ ...s, width: +e.target.value })} className="block w-48" />
          </label>
          <fieldset className="border-0 p-0"><legend>box-sizing</legend>
            {(['content-box', 'border-box'] as const).map((b) => (
              <label key={b} className="mr-3"><input type="radio" name="box-sizing" checked={s.boxSizing === b} onChange={() => set({ ...s, boxSizing: b })} /> {b}</label>
            ))}
          </fieldset>
          <pre className="m-0 rounded-md border border-line bg-canvas p-2 text-xs">{`.box {\n  box-sizing: ${s.boxSizing};\n  width: ${s.width}px;\n  padding: ${s.padding}px;\n  border: ${s.border}px solid;\n  margin: ${s.margin}px;\n}`}</pre>
        </div>
      </div>
    </VisualFrame>
  );
}
