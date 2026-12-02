import { useEffect, useRef, useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { classify, fitExponent, growthFactor, presets, shapes, sizes, type Point, type Shape } from './complexity-lab';

type Run = { points: Point[]; state: 'idle' | 'running' | 'done' | 'error'; error?: string };
const idle: Run = { points: [], state: 'idle' };
const W = 560, H = 300, PAD = { l: 56, r: 16, t: 14, b: 36 };
const fmtMs = (v: number) => (v < 0.001 ? '<0.001' : v < 1 ? v.toFixed(3) : v < 100 ? v.toFixed(1) : Math.round(v).toString());

export default function ComplexityLab() {
  const [s, set, reset] = usePermalink('complexity-lab', { preset: 'duplicates', shape: '' as '' | Shape, max: 4096 });
  const preset = presets.find((p) => p.id === s.preset) ?? presets[0];
  const shape = (s.shape || preset.shape) as Shape;
  const [codes, setCodes] = useState<[string, string]>([preset.a.code, preset.b.code]);
  const [runs, setRuns] = useState<[Run, Run]>([idle, idle]);
  const workers = useRef<Worker[]>([]);
  useEffect(() => { setCodes([preset.a.code, preset.b.code]); setRuns([idle, idle]); }, [preset.id]);
  useEffect(() => () => workers.current.forEach((w) => w.terminate()), []);

  const patch = (i: 0 | 1, r: Partial<Run>) => setRuns((prev) => { const next: [Run, Run] = [prev[0], prev[1]]; next[i] = { ...next[i], ...r }; return next; });

  function run() {
    workers.current.forEach((w) => w.terminate());
    workers.current = [];
    setRuns([{ points: [], state: 'running' }, { points: [], state: 'running' }]);
    ([0, 1] as const).forEach((i) => {
      const w = new Worker(new URL('../runners/lab.worker.ts', import.meta.url), { type: 'module' });
      workers.current.push(w);
      const pts: Point[] = [];
      const timer = setTimeout(() => { w.terminate(); patch(i, { state: 'done', error: 'Stopped after 20 s — showing the sizes that finished.' }); }, 20000);
      w.onmessage = (e) => {
        if (e.data.error) { clearTimeout(timer); patch(i, { state: 'error', error: e.data.error }); return; }
        if (e.data.done) { clearTimeout(timer); patch(i, { state: 'done' }); return; }
        pts.push(e.data); patch(i, { points: [...pts] });
      };
      w.postMessage({ code: codes[i], shape, sizes: sizes(16, s.max), stopMs: 300 });
    });
  }

  const all = runs.flatMap((r) => r.points).filter((p) => p.ms > 0);
  const xs = all.map((p) => Math.log10(p.n)), ys = all.map((p) => Math.log10(p.ms));
  const [x0, x1] = all.length ? [Math.min(...xs), Math.max(...xs, Math.min(...xs) + 1)] : [1, 4];
  const [y0, y1] = all.length ? [Math.floor(Math.min(...ys)), Math.max(Math.ceil(Math.max(...ys)), Math.floor(Math.min(...ys)) + 1)] : [-3, 1];
  const px = (n: number) => PAD.l + ((Math.log10(n) - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
  const py = (ms: number) => H - PAD.b - ((Math.log10(ms) - y0) / (y1 - y0)) * (H - PAD.t - PAD.b);
  const fits = runs.map((r) => fitExponent(r.points));
  const names = [preset.a.name, preset.b.name];
  const running = runs.some((r) => r.state === 'running');
  const lastN = (r: Run) => r.points[r.points.length - 1]?.n;
  const a = runs[0].points.at(-1), b = runs[1].points.at(-1);
  const caption = a && b && a.n === b.n && a.ms > 0 && b.ms > 0
    ? `At n = ${a.n.toLocaleString()}: ${names[0]} took ${fmtMs(a.ms)} ms, ${names[1]} ${fmtMs(b.ms)} ms (${a.ms >= b.ms ? `${names[1]} is ≈ ${(a.ms / b.ms).toFixed(1)}× faster` : `${names[0]} is ≈ ${(b.ms / a.ms).toFixed(1)}× faster`}). Both axes are logarithmic, so a straight line's steepness is its exponent.`
    : 'Run both solutions to time them on growing inputs. Both axes are logarithmic: a straight line’s steepness is its exponent.';

  return (
    <VisualFrame title="Complexity Lab" onReset={reset} caption={caption}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Challenge <select value={preset.id} onChange={(e) => set({ ...s, preset: e.target.value, shape: '' })} className="rounded-sm border border-line-strong bg-surface">
          {presets.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <label>Input <select value={shape} onChange={(e) => set({ ...s, shape: e.target.value as Shape })} className="rounded-sm border border-line-strong bg-surface">
          {shapes.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
        <label>Max n <select value={s.max} onChange={(e) => set({ ...s, max: +e.target.value })} className="rounded-sm border border-line-strong bg-surface">
          {[1024, 4096, 16384, 65536].map((m) => <option key={m} value={m}>{m.toLocaleString()}</option>)}</select></label>
        <button type="button" onClick={run} disabled={running} className="rounded-md bg-play px-3 py-1 font-bold text-on-play disabled:opacity-60">{running ? 'Measuring…' : '▶ Measure'}</button>
      </div>
      <p className="mb-3 text-sm text-muted">{preset.blurb} Each solution receives an array <code>arr</code> and must define <code>solve(arr)</code>. Edit either one and measure again.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {([0, 1] as const).map((i) => (
          <div key={i} className="min-w-0">
            <label className="mb-1 flex items-center gap-2 text-sm font-semibold" htmlFor={`lab-code-${i}`}>
              <span aria-hidden="true" className="inline-block h-0.5 w-5" style={{ background: `var(--chart-${i === 0 ? 5 : 3})`, height: 3 }} />{names[i]}
            </label>
            <textarea id={`lab-code-${i}`} spellCheck={false} value={codes[i]} rows={9} onChange={(e) => setCodes((c) => (i === 0 ? [e.target.value, c[1]] : [c[0], e.target.value]))}
              className="w-full rounded-md border border-line-strong bg-surface p-2 font-mono text-xs" />
            {runs[i].error && <p role="alert" className="text-xs text-danger">{runs[i].error}</p>}
          </div>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Measured time against input size, both on logarithmic axes" className="mt-3 h-auto w-full">
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="var(--line-strong)" />
        <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="var(--line-strong)" />
        {Array.from({ length: Math.round(y1 - y0) + 1 }, (_, k) => y0 + k).map((e) => (
          <g key={e}><line x1={PAD.l} x2={W - PAD.r} y1={py(10 ** e)} y2={py(10 ** e)} stroke="var(--line)" /><text x={PAD.l - 6} y={py(10 ** e) + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">{fmtMs(10 ** e)} ms</text></g>
        ))}
        {Array.from({ length: Math.floor(x1) - Math.ceil(x0) + 1 }, (_, k) => Math.ceil(x0) + k).map((e) => (
          <text key={e} x={px(10 ** e)} y={H - PAD.b + 14} textAnchor="middle" fontSize="11" fill="var(--text-muted)">{(10 ** e).toLocaleString()}</text>
        ))}
        <text x={(W + PAD.l) / 2} y={H - 4} textAnchor="middle" fontSize="12" fill="var(--text-muted)">n (input size)</text>
        {runs.map((r, i) => r.points.length > 0 && (
          <g key={i} stroke={`var(--chart-${i === 0 ? 5 : 3})`} fill={`var(--chart-${i === 0 ? 5 : 3})`}>
            <polyline fill="none" strokeWidth="2.5" points={r.points.filter((p) => p.ms > 0).map((p) => `${px(p.n).toFixed(1)},${py(p.ms).toFixed(1)}`).join(' ')} />
            {r.points.filter((p) => p.ms > 0).map((p) => <circle key={p.n} cx={px(p.n)} cy={py(p.ms)} r="3" stroke="none" />)}
          </g>
        ))}
      </svg>
      <ul className="mt-2 grid gap-1 text-sm md:grid-cols-2">
        {([0, 1] as const).map((i) => {
          const f = fits[i];
          return <li key={i}><strong>{names[i]}</strong>: {f ? <>time ∝ n<sup>{f.slope.toFixed(2)}</sup> — {classify(f.slope)}. Ten times more data ≈ {growthFactor(f.slope, 10).toFixed(1)}× the time.{lastN(runs[i]) && lastN(runs[i])! < s.max ? ` Stopped at n = ${lastN(runs[i])!.toLocaleString()} (too slow).` : ''}</> : <span className="text-muted">not measured yet</span>}</li>;
        })}
      </ul>
      <p className="mt-2 text-xs text-muted">Timings come from your own browser, so they wobble. The shape of the line matters more than any single number. Very fast solutions can read as 0 at small n — that is clock resolution, not magic.</p>
    </VisualFrame>
  );
}
