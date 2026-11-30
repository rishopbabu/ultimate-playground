import { useState } from 'react';
import { VisualFrame, usePermalink, useTimeline } from './frame';
import { traces } from './event-loop-traces';

type Key = keyof typeof traces;

function Box({ title, items, tone, empty }: { title: string; items: string[]; tone: string; empty: string }) {
  return (
    <div className="rounded-md border border-line bg-surface p-2">
      <p className="m-0 text-xs font-bold text-muted">{title}</p>
      <ul className="m-0 mt-1 flex min-h-8 flex-col gap-1 p-0">
        {items.length ? items.map((x, i) => <li key={x + i} className={`list-none rounded-sm px-2 py-0.5 font-mono text-xs ${tone}`}>{x}</li>)
          : <li className="list-none text-xs text-muted">{empty}</li>}
      </ul>
    </div>
  );
}

export default function EventLoop({ preset = 'timeout-vs-promise' }: { preset?: Key }) {
  const [s, set, reset] = usePermalink('event-loop', { preset, step: 0 });
  const [predict, setPredict] = useState(false);
  const t = traces[s.preset as Key] ?? traces[preset];
  const step = Math.min(s.step, t.steps.length - 1);
  const cur = t.steps[step];
  const last = step === t.steps.length - 1;
  const controls = useTimeline(t.steps.length, step, (n) => set({ ...s, step: n }));
  return (
    <VisualFrame title={`Event loop · ${t.title}`} caption={cur.note} onReset={reset}>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        {(Object.keys(traces) as Key[]).map((k) => (
          <button key={k} type="button" onClick={() => set({ preset: k, step: 0 })}
            className={`rounded-sm border px-2 py-0.5 text-xs ${k === s.preset ? 'border-brand font-bold' : 'border-line-strong'}`}>{traces[k].title}</button>
        ))}
        <label className="ml-auto text-xs"><input type="checkbox" checked={predict} onChange={(e) => setPredict(e.target.checked)} /> Predict mode (hide console until the end)</label>
      </div>
      <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
        <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs leading-6" aria-label="Code">
          {t.code.split('\n').map((l, i) => (
            <div key={i} className={i + 1 === cur.line ? 'rounded-sm bg-play text-on-play' : ''}><span className="mr-2 inline-block w-4 text-right text-muted">{i + 1}</span>{l}</div>
          ))}
        </pre>
        <div className="grid gap-2 sm:grid-cols-2">
          <Box title="Call stack" items={[...cur.stack].reverse()} tone="bg-brand text-on-brand" empty="(empty)" />
          <Box title="Web APIs (timers, fetch…)" items={cur.webApis} tone="bg-canvas border border-line-strong" empty="—" />
          <Box title="Microtask queue (promises, await)" items={cur.micro} tone="bg-success text-on-success" empty="(empty)" />
          <Box title="Task queue (setTimeout, events)" items={cur.tasks} tone="bg-warning text-on-warning" empty="(empty)" />
        </div>
      </div>
      <div className="mt-2 rounded-md border border-line bg-surface p-2 font-mono text-xs" aria-label="Console">
        <span className="text-muted">console › </span>
        {predict && !last ? <span className="text-muted">hidden — what order will it print?</span> : cur.log.join('  ') || <span className="text-muted">(nothing yet)</span>}
      </div>
      {controls}
    </VisualFrame>
  );
}
