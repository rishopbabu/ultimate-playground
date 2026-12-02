import { useEffect, useRef, useState } from 'react';

// Count-down for a level exam. It never blocks anything: the exam is for self-assessment, so time up is a nudge, not a lock.
export default function ExamTimer({ minutes }: { minutes: number }) {
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const alerted = useRef(false);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => { if (left === 0) setRunning(false); }, [left]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  const announce = left === 0 ? "Time's up" : left <= 300 && left % 60 === 0 && running ? `${left / 60} minutes left` : '';
  if (announce) alerted.current = true;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface p-3">
      <span role="timer" aria-label={`Time left ${mm} minutes ${ss} seconds`} className={`font-mono text-3xl ${left === 0 ? 'text-danger' : left <= 300 ? 'text-danger' : ''}`}>{mm}:{ss}</span>
      <button type="button" onClick={() => setRunning(!running)} disabled={left === 0} className="rounded-md bg-play px-3 py-1 font-bold text-on-play disabled:opacity-60">{running ? '❚❚ Pause' : left === total ? '▶ Start the clock' : '▶ Resume'}</button>
      <button type="button" onClick={() => { setRunning(false); setLeft(total); }} className="rounded-md border border-line-strong px-2 py-1 text-sm">Reset</button>
      <span className="text-sm text-muted">{minutes} minutes in total. Time up is a nudge, not a lock.</span>
      <span className="sr-only" aria-live="assertive">{announce}</span>
    </div>
  );
}
