import { VisualFrame, usePermalink } from './frame';

type Pos = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
const explain: Record<Pos, string> = {
  static: 'static (the default): B sits in normal flow. top/left and z-index are ignored.',
  relative: 'relative: B is nudged from where it would normally be, and its original space is KEPT (C does not move up).',
  absolute: 'absolute: B leaves the flow (C moves up into its space) and is placed relative to the nearest positioned ancestor.',
  fixed: 'fixed: B is pinned to the viewport and ignores scrolling. (In this demo the frame stands in for the viewport.)',
  sticky: 'sticky: B scrolls normally until it reaches top, then sticks inside its container. Scroll the box to see it.',
};
type S = { pos: Pos; top: number; left: number; z: number; parentRelative: boolean };
const init: S = { pos: 'static', top: 20, left: 40, z: 0, parentRelative: true };

export default function Positioning() {
  const [s, set, reset] = usePermalink<S>('position', init);
  const anchor = s.pos === 'absolute' ? (s.parentRelative ? ' Its anchor is the container (position: relative).' : ' The container is not positioned, so B anchors to an outer ancestor and may fly out of the box.') : '';
  return (
    <VisualFrame title="Positioning playground" onReset={reset} caption={explain[s.pos] + anchor}>
      <div className="grid gap-4 md:grid-cols-[1fr_15rem]">
        {/* translateZ(0) makes this frame the containing block for "fixed", so the demo stays inside it. */}
        <div className="h-64 overflow-auto rounded-md border-2 border-dashed border-line-strong bg-canvas" style={{ transform: 'translateZ(0)' }}>
          <div className="m-3 rounded-md border border-line bg-surface p-3" style={{ position: s.parentRelative ? 'relative' : 'static' }}>
            <p className="m-0 mb-2 text-xs text-muted">container{s.parentRelative ? ' (position: relative)' : ''}</p>
            <div className="mb-2 rounded-sm bg-line p-3 text-sm font-bold">A</div>
            <div className="mb-2 rounded-sm bg-play p-3 text-sm font-bold text-on-play shadow-md"
              style={{ position: s.pos, top: s.pos === 'static' ? undefined : s.top, left: s.pos === 'static' || s.pos === 'sticky' ? undefined : s.left, zIndex: s.z, width: s.pos === 'absolute' || s.pos === 'fixed' ? 140 : undefined }}>
              B — position: {s.pos}
            </div>
            <div className="mb-2 rounded-sm bg-brand p-3 text-sm font-bold text-on-brand" style={{ position: 'relative', zIndex: 1 }}>C (z-index: 1)</div>
            {Array.from({ length: 8 }, (_, i) => <p key={i} className="m-0 py-1 text-xs text-muted">filler line {i + 1} — scroll me</p>)}
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <label className="block">position (B)
            <select value={s.pos} onChange={(e) => set({ ...s, pos: e.target.value as Pos })} className="block w-full rounded-sm border border-line-strong bg-surface">
              {(Object.keys(explain) as Pos[]).map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="block">top: {s.top}px<input type="range" min={0} max={120} value={s.top} onChange={(e) => set({ ...s, top: +e.target.value })} className="block w-full" /></label>
          <label className="block">left: {s.left}px<input type="range" min={0} max={200} value={s.left} onChange={(e) => set({ ...s, left: +e.target.value })} className="block w-full" /></label>
          <label className="block">z-index: {s.z}<input type="range" min={-1} max={3} value={s.z} onChange={(e) => set({ ...s, z: +e.target.value })} className="block w-full" /></label>
          <label className="block"><input type="checkbox" checked={s.parentRelative} onChange={(e) => set({ ...s, parentRelative: e.target.checked })} /> container is position: relative</label>
          <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs">{`.b {\n  position: ${s.pos};${s.pos !== 'static' ? `\n  top: ${s.top}px;` : ''}${s.pos !== 'static' && s.pos !== 'sticky' ? `\n  left: ${s.left}px;` : ''}\n  z-index: ${s.z};\n}`}</pre>
        </div>
      </div>
    </VisualFrame>
  );
}
