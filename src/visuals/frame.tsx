import { useEffect, useRef, useState, type ReactNode } from 'react';

// Shareable state (PLAN §8.3): each visual's settings live in the URL hash as v-<id>=<json>, so a link reproduces it exactly.
export function usePermalink<T extends object>(id: string, initial: T) {
  const [state, setState] = useState<T>(initial);
  const ready = useRef(false);
  useEffect(() => {
    const raw = new URLSearchParams(location.hash.slice(1)).get(`v-${id}`);
    if (raw) try { setState({ ...initial, ...JSON.parse(raw) }); } catch {}
    ready.current = true;
  }, [id]);
  useEffect(() => {
    if (!ready.current) return;
    const p = new URLSearchParams(location.hash.slice(1));
    const json = JSON.stringify(state);
    json === JSON.stringify(initial) ? p.delete(`v-${id}`) : p.set(`v-${id}`, json); // only non-default state goes in the link
    history.replaceState(null, '', p.size ? `#${p}` : location.pathname + location.search);
  }, [id, state]);
  const reset = () => setState(initial);
  return [state, setState, reset] as const;
}

// Shell for every visual: title, caption (read by screen readers), permalink, crop-mark corners, blueprint grid.
export function VisualFrame({ title, caption, onReset, children }: { title: string; caption?: string; onReset?: () => void; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="relative my-6 min-w-0 rounded-lg border border-line bg-surface p-3 sm:p-4">
      <span aria-hidden="true" className="absolute left-1.5 top-1.5 h-2.5 w-2.5 border-l-2 border-t-2 border-brand" />
      <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b-2 border-r-2 border-brand" />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="m-0 text-lg">{title}</h3>
        <span className="ml-auto flex gap-2">
          {onReset && <button type="button" onClick={onReset} className="rounded-md border border-line-strong px-2 py-1 text-xs">Reset</button>}
          <button type="button" className="rounded-md border border-line-strong px-2 py-1 text-xs"
            onClick={async () => { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? 'Copied ✓' : 'Copy link'}
          </button>
        </span>
      </div>
      <div className="blueprint overflow-x-auto rounded-md border border-line p-2 sm:p-4">{children}</div>
      {caption && <figcaption aria-live="polite" className="mt-2 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

// Time controls (PLAN §8.3): play/pause/step/scrub/speed/reset; Space and ←/→ when focused.
export function useTimeline(steps: number, step: number, setStep: (n: number) => void) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    if (step >= steps - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setStep(step + 1), 900 / speed);
    return () => clearTimeout(t);
  }, [playing, step, steps, speed]);
  const go = (n: number) => setStep(Math.max(0, Math.min(steps - 1, n)));
  const controls = (
    <div role="group" aria-label="Playback" tabIndex={0} className="mt-3 flex flex-wrap items-center gap-2 text-sm"
      onKeyDown={(e) => {
        if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p); }
        if (e.key === 'ArrowRight') go(step + 1);
        if (e.key === 'ArrowLeft') go(step - 1);
      }}>
      <button type="button" onClick={() => go(step - 1)} aria-label="Step back" className="rounded-md border border-line-strong px-2 py-1">◀</button>
      <button type="button" onClick={() => { if (step >= steps - 1) setStep(0); setPlaying(!playing); }} className="rounded-md bg-play px-3 py-1 font-bold text-on-play">{playing ? '❚❚ Pause' : '▶ Play'}</button>
      <button type="button" onClick={() => go(step + 1)} aria-label="Step forward" className="rounded-md border border-line-strong px-2 py-1">▶</button>
      <input type="range" min={0} max={steps - 1} value={step} onChange={(e) => go(+e.target.value)} aria-label="Scrub" className="w-40" />
      <span className="text-muted">step {step + 1}/{steps}</span>
      <label className="ml-auto">Speed <select value={speed} onChange={(e) => setSpeed(+e.target.value)} className="rounded-sm border border-line-strong bg-surface">
        {[0.5, 1, 2, 4].map((s) => <option key={s} value={s}>{s}×</option>)}
      </select></label>
    </div>
  );
  return controls;
}
