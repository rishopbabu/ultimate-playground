import { useRef, useState } from 'react';
import { VisualFrame, usePermalink } from './frame';

const presets: Record<string, [number, number, number, number]> = {
  linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1], 'back-out (overshoot)': [0.34, 1.56, 0.64, 1],
};
const S = 200, PAD = 40; // plot size; y range -0.5..1.5 so overshoot is visible
const px = (x: number) => PAD + x * S;
const py = (y: number) => PAD + (1 - y) * S;

export default function Bezier() {
  const [s, set, reset] = usePermalink('bezier', { p: presets.ease as number[], ms: 800 });
  const [at, setAt] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<number | null>(null);
  const [x1, y1, x2, y2] = s.p;
  const fn = `cubic-bezier(${s.p.map((v) => +v.toFixed(2)).join(', ')})`;
  const move = (e: React.PointerEvent) => {
    if (drag.current === null) return;
    const r = svg.current!.getBoundingClientRect();
    const scale = (S + 2 * PAD) / r.width;
    const x = Math.min(1, Math.max(0, ((e.clientX - r.left) * scale - PAD) / S));
    const y = Math.min(1.5, Math.max(-0.5, 1 - ((e.clientY - r.top) * scale - PAD) / S));
    const p = [...s.p]; p[drag.current * 2] = x; p[drag.current * 2 + 1] = y;
    set({ ...s, p });
  };
  const num = (i: number, label: string, min: number, max: number) => (
    <label className="block">{label}<input type="number" step={0.05} min={min} max={max} value={+s.p[i].toFixed(2)}
      onChange={(e) => { const p = [...s.p]; p[i] = Math.min(max, Math.max(min, +e.target.value)); set({ ...s, p }); }}
      className="block w-20 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
  );
  return (
    <VisualFrame title="Easing curve editor" onReset={reset}
      caption={`${fn}: the curve maps time (→) to progress (↑). Steep = fast, flat = slow${y2 > 1 || y1 > 1 ? ', above the top line = overshoot' : ''}. Drag the yellow handles or type values.`}>
      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <svg ref={svg} viewBox={`0 0 ${S + 2 * PAD} ${S + 2 * PAD}`} className="w-64 touch-none rounded-md border border-line bg-surface"
          onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)} role="img" aria-label={`Easing curve ${fn}`}>
          <rect x={PAD} y={PAD} width={S} height={S} fill="none" stroke="var(--line-default)" />
          <path d={`M${px(0)},${py(0)} C${px(x1)},${py(y1)} ${px(x2)},${py(y2)} ${px(1)},${py(1)}`} fill="none" stroke="var(--chart-1)" strokeWidth="3" />
          <line x1={px(0)} y1={py(0)} x2={px(x1)} y2={py(y1)} stroke="var(--text-muted)" strokeDasharray="3 3" />
          <line x1={px(1)} y1={py(1)} x2={px(x2)} y2={py(y2)} stroke="var(--text-muted)" strokeDasharray="3 3" />
          {[[x1, y1], [x2, y2]].map(([x, y], i) => (
            <circle key={i} cx={px(x)} cy={py(y)} r="9" fill="var(--highlighter)" stroke="var(--text-primary)" strokeWidth="2" className="cursor-grab"
              onPointerDown={(e) => { drag.current = i; (e.target as Element).setPointerCapture(e.pointerId); }} />
          ))}
          <text x={PAD} y={S + PAD + 16} fontSize="11" fill="var(--text-muted)">time →</text>
        </svg>
        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap gap-2">{num(0, 'x1', 0, 1)}{num(1, 'y1', -0.5, 1.5)}{num(2, 'x2', 0, 1)}{num(3, 'y2', -0.5, 1.5)}</div>
          <div className="flex flex-wrap gap-1">{Object.entries(presets).map(([n, p]) => <button key={n} type="button" onClick={() => set({ ...s, p })} className="rounded-sm border border-line-strong px-2 py-0.5 text-xs">{n}</button>)}</div>
          <label className="block">duration: {s.ms} ms<input type="range" min={200} max={2000} step={100} value={s.ms} onChange={(e) => set({ ...s, ms: +e.target.value })} className="block w-48" /></label>
          <button type="button" onClick={() => setAt(!at)} className="rounded-md bg-play px-3 py-1 font-bold text-on-play">▶ Animate</button>
          {[['your curve', fn], ['linear', 'linear']].map(([label, timing]) => (
            <div key={label} className="relative h-8 rounded-sm bg-canvas">
              <span className="absolute right-2 top-1.5 text-xs text-muted">{label}</span>
              <span className="absolute top-1 h-6 w-6 rounded-full bg-brand" style={{ left: at ? 'calc(100% - 6rem)' : '0.25rem', transition: `left ${s.ms}ms ${timing}` }} />
            </div>
          ))}
          <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs">{`.panel {\n  transition: transform ${s.ms}ms ${fn};\n}\n@media (prefers-reduced-motion: reduce) {\n  .panel { transition: none; }\n}`}</pre>
        </div>
      </div>
    </VisualFrame>
  );
}
