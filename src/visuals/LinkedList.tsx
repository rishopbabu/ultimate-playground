import { useState } from 'react';
import { VisualFrame, useTimeline, usePermalink } from './frame';
import { trace, type Mode } from './linked-list-model';

const TITLES: Record<Mode, string> = { reverse: 'Reverse the list', middle: 'Find the middle (fast & slow)', cycle: 'Detect a cycle (fast & slow)' };
const COLORS: Record<string, string> = { prev: 'var(--chart-1)', curr: 'var(--chart-2)', next: 'var(--chart-3)', slow: 'var(--chart-5)', fast: 'var(--chart-1)', head: 'var(--chart-4)' };

export default function LinkedList() {
  const [s, set, reset] = usePermalink('linked-list', { mode: 'reverse' as Mode, n: 6, cycle: 2 });
  const [step, setStep] = useState(0);
  const cycleAt = s.mode === 'cycle' && s.cycle >= 0 && s.cycle < s.n ? s.cycle : -1;
  const steps = trace(s.mode, s.n, cycleAt);
  const cur = steps[Math.min(step, steps.length - 1)];
  const controls = useTimeline(steps.length, step, setStep);
  const change = (patch: Partial<typeof s>) => { set({ ...s, ...patch }); setStep(0); };
  const W = 90, x = (i: number) => 30 + i * W;
  const at = (i: number) => Object.entries(cur.ptrs).filter(([, v]) => v === i).map(([k]) => k);
  return (
    <VisualFrame title="Linked list pointers" onReset={() => { reset(); setStep(0); }}
      caption={`${TITLES[s.mode]}: ${cur.note} Pointers: ${Object.entries(cur.ptrs).map(([k, v]) => `${k} = ${v === -1 ? 'null' : v}`).join(', ')}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Routine <select value={s.mode} onChange={(e) => change({ mode: e.target.value as Mode })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(TITLES) as Mode[]).map((m) => <option key={m} value={m}>{TITLES[m]}</option>)}</select></label>
        <label>Nodes {s.n}<input type="range" min={2} max={8} value={s.n} onChange={(e) => change({ n: +e.target.value, cycle: Math.min(s.cycle, +e.target.value - 1) })} className="ml-2 w-24 align-middle" /></label>
        {s.mode === 'cycle' && <label>Tail links to <select value={s.cycle} onChange={(e) => change({ cycle: +e.target.value })} className="rounded-sm border border-line-strong bg-surface">
          <option value={-1}>nothing (no cycle)</option>{Array.from({ length: s.n }, (_, i) => <option key={i} value={i}>node {i}</option>)}</select></label>}
      </div>
      <svg viewBox={`0 0 ${30 + s.n * W + 10} 170`} role="img" aria-label={`Linked list of ${s.n} nodes. ${cur.note}`} className="h-auto w-full max-w-3xl">
        {Array.from({ length: s.n }, (_, i) => {
          const t = cur.next[i];
          return (
            <g key={i}>
              <rect x={x(i)} y={60} width={56} height={34} rx="4" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="2" />
              <text x={x(i) + 28} y={82} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text-primary)">{i}</text>
              {t === -1 ? <text x={x(i) + 28} y={52} textAnchor="middle" fontSize="11" fill="var(--text-muted)">→ null</text>
                : t === i + 1 ? <line x1={x(i) + 56} y1={77} x2={x(t) - 2} y2={77} stroke="var(--text-primary)" strokeWidth="2" markerEnd="url(#arr)" />
                : t === i - 1 ? <path d={`M${x(i) + 28} 94 Q${x(i) + 28 - W / 2} 130 ${x(t) + 28} 96`} fill="none" stroke="var(--text-primary)" strokeWidth="2" markerEnd="url(#arr)" />
                : <path d={`M${x(i) + 28} 60 Q${(x(i) + x(t)) / 2 + 28} 5 ${x(t) + 28} 58`} fill="none" stroke="var(--text-primary)" strokeWidth="2" markerEnd="url(#arr)" />}
              {at(i).map((p, k) => <text key={p} x={x(i) + 28} y={130 + k * 14 + 10} textAnchor="middle" fontSize="12" fontWeight="700" fill={COLORS[p] ?? 'var(--text-primary)'}>{p}</text>)}
            </g>
          );
        })}
        <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--text-primary)" /></marker></defs>
      </svg>
      <p className="m-0 text-xs text-muted">Arrows are <code>next</code> pointers; labels under a node are the pointer variables currently pointing at it.</p>
      {controls}
    </VisualFrame>
  );
}
